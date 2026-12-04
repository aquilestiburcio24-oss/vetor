/* Vetor — dados, persistência e motor de recomendação */
(function () {
  'use strict';
  // ---------- utilidades de data ----------
  const pad = n => String(n).padStart(2, '0');
  const dstr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => dstr(new Date());
  const pdate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const daysBetween = (a, b) => Math.round((pdate(b) - pdate(a)) / 864e5);
  const addDays = (s, n) => { const d = pdate(s); d.setDate(d.getDate() + n); return dstr(d); };
  const weekStart = s => { const d = pdate(s); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return dstr(d); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const clone = o => JSON.parse(JSON.stringify(o));
  const roundTo = (x, s) => Math.round(x / s) * s;
  const r1 = x => Math.round(x * 10) / 10;

  // ---------- catálogos ----------
  const EQUIP = [['puxada', 'Estação de puxada alta'], ['remada', 'Estação de remada baixa'], ['legpress', 'Leg press'], ['crossover', 'Crossover (polias)'],
    ['barra', 'Barra para supino'], ['banco', 'Banco de supino (reto)'], ['inclinavel', 'Banco com ajuste de inclinação'], ['cavalete', 'Cavalete e suporte para barra'],
    ['anilhas', 'Anilhas'], ['halteres', 'Halteres'], ['bike', 'Bicicleta ergométrica'], ['colchonete', 'Colchonete'], ['bola', 'Bola de exercício']];
  const REGIONS = [['lombar', 'Lombar'], ['joelho', 'Joelho'], ['ombro', 'Ombro'], ['cotovelo', 'Cotovelo'], ['punho', 'Punho'], ['quadril', 'Quadril'], ['pescoco', 'Pescoço']];
  const MUSCLES = { peitoral: 'Peitoral', deltoide_ant: 'Deltoide anterior', deltoide_lat: 'Deltoide lateral', deltoide_post: 'Deltoide posterior', biceps: 'Bíceps', triceps: 'Tríceps', antebraco: 'Antebraço', abdomen: 'Abdômen', obliquos: 'Oblíquos', quadriceps: 'Quadríceps', adutores: 'Adutores', panturrilhas: 'Panturrilhas', trapezio: 'Trapézio', dorsais: 'Dorsais (latíssimo)', romboides: 'Romboides / meio das costas', lombar: 'Eretores da coluna', gluteos: 'Glúteos', posteriores: 'Posteriores de coxa' };
  const GROUPS = ['Peito', 'Costas', 'Ombros', 'Bíceps', 'Tríceps', 'Quadríceps', 'Posteriores', 'Glúteos', 'Panturrilhas', 'Core', 'Cardio'];
  const MUSCLE_GROUP = { peitoral: 'Peito', dorsais: 'Costas', romboides: 'Costas', trapezio: 'Costas', deltoide_ant: 'Ombros', deltoide_lat: 'Ombros', deltoide_post: 'Ombros', biceps: 'Bíceps', triceps: 'Tríceps', quadriceps: 'Quadríceps', posteriores: 'Posteriores', gluteos: 'Glúteos', panturrilhas: 'Panturrilhas', abdomen: 'Core', obliquos: 'Core' };
  const OBJ = { equilibrio: 'Equilíbrio entre força, estética e saúde', forca: 'Prioridade em força', estetica: 'Prioridade em estética (hipertrofia)', saude: 'Prioridade em saúde e condicionamento' };
  const NIVEL = { iniciante: 'Iniciante', intermediario: 'Intermediário', avancado: 'Avançado' };
  const RIR = [[4, 'Fácil', '4+ reps sobrando'], [2, 'Moderado', '2–3 sobrando'], [1, 'Difícil', '1 sobrando'], [0, 'Falha', '0 sobrando']];

  const S = (ex, sets, lo, hi, rest, pair, pri) => ({ ex, sets, reps: [lo, hi], rest, pair, pri });
  function baseTemplates() {
    return {
      UA: { nome: 'Superior A', foco: 'Ênfase em peitoral, costas, ombros, bíceps e tríceps', reg: 'sup', slots: [S('supino-barra', 3, 6, 10, 120, 'A', 1), S('puxada-alta', 3, 8, 12, 90, 'A', 1), S('desenvolvimento-halteres', 2, 8, 12, 90, 'B', 2), S('remada-baixa', 2, 10, 12, 90, 'B', 1), S('rosca-barra', 2, 10, 15, 60, 'C', 3), S('triceps-polia', 2, 10, 15, 60, 'C', 3)] },
      LA: { nome: 'Inferior A', foco: 'Ênfase em quadríceps, glúteos, posteriores de coxa e panturrilhas', reg: 'inf', slots: [S('leg-press', 3, 8, 12, 120, 'A', 1), S('panturrilha-leg-press', 3, 10, 15, 60, 'A', 2), S('elevacao-pelvica', 3, 8, 12, 90, 'B', 1), S('dead-bug', 2, 6, 10, 45, 'B', 3), S('agachamento-parede-bola', 2, 10, 15, 75, 'C', 2), S('prancha', 2, 30, 45, 45, 'C', 3)] },
      UB: { nome: 'Superior B', foco: 'Ênfase em costas, peitoral, ombros, bíceps e tríceps', reg: 'sup', slots: [S('remada-apoiada', 3, 8, 12, 90, 'A', 1), S('supino-inclinado-halteres', 3, 8, 12, 90, 'A', 1), S('puxada-supinada', 2, 10, 12, 90, 'B', 1), S('crucifixo-crossover', 2, 12, 15, 60, 'B', 2), S('elevacao-lateral', 2, 12, 20, 60, 'C', 2), S('face-pull', 2, 12, 15, 60, 'C', 2), S('rosca-martelo', 2, 10, 15, 60, 'D', 3), S('triceps-frances', 2, 10, 15, 60, 'D', 3)] },
      LB: { nome: 'Inferior B', foco: 'Ênfase em posteriores de coxa, glúteos, quadríceps e panturrilhas', reg: 'inf', slots: [S('terra-romeno-halteres', 3, 8, 12, 105, 'A', 1), S('pallof-press', 2, 8, 12, 45, 'A', 3), S('leg-press-pes-altos', 3, 10, 15, 105, 'B', 1), S('panturrilha-em-pe', 3, 10, 20, 60, 'B', 2), S('flexao-joelhos-bola', 3, 8, 15, 75, 'C', 2)] },
      FA: { nome: 'Corpo inteiro A', foco: 'Membros superiores e inferiores na mesma sessão', reg: 'full', slots: [S('supino-halteres', 3, 8, 12, 90, 'A', 1), S('puxada-alta', 3, 8, 12, 90, 'A', 1), S('leg-press', 3, 8, 12, 120, 'B', 1), S('prancha', 2, 30, 45, 45, 'B', 3), S('elevacao-pelvica', 2, 8, 12, 90, 'C', 2), S('elevacao-lateral', 2, 12, 20, 60, 'C', 2)] },
      FB: { nome: 'Corpo inteiro B', foco: 'Membros superiores e inferiores na mesma sessão', reg: 'full', slots: [S('remada-baixa', 3, 8, 12, 90, 'A', 1), S('supino-inclinado-halteres', 3, 8, 12, 90, 'A', 1), S('terra-romeno-halteres', 3, 8, 12, 105, 'B', 1), S('dead-bug', 2, 6, 10, 45, 'B', 3), S('flexao-joelhos-bola', 2, 8, 15, 60, 'C', 2), S('face-pull', 2, 12, 15, 60, 'C', 2), S('rosca-halteres', 2, 10, 15, 60, 'D', 3), S('triceps-polia', 2, 10, 15, 60, 'D', 3)] }
    };
  }
  function buildSplit(profile) {
    const T = baseTemplates();
    const tipo = profile.divisao || 'ul';
    const order = tipo === 'fb' ? ['FA', 'FB'] : ['UA', 'LA', 'UB', 'LB'];
    const tpl = {};
    order.forEach(k => {
      const t = clone(T[k]);
      t.slots.forEach(s => {
        const ex = EXMAP[s.ex];
        if (profile.objetivo === 'forca' && ex.tipo === 'composto' && s.pri === 1) { s.reps = [5, 8]; s.rest = Math.max(s.rest, 150); }
        if (profile.objetivo === 'estetica' && ex.tipo === 'composto' && s.reps[0] < 8) s.reps = [8, 12];
        if (profile.nivel === 'iniciante' && s.sets > 2 && s.pri > 1) s.sets = 2;
        if ((profile.duracao || 30) >= 45 && s.pri === 1) s.sets += 1;
        s.rest = profile.descanso || 60;
      });
      tpl[k] = t;
    });
    return { tipo, order, tpl };
  }
  function newCore() { return { v: 2, bio: [], cycle: null, dismissed: {}, updatedAt: 0, profile: null, split: null, targets: {}, initLoads: {}, flags: { pain: {} }, allow: {}, overrides: {}, cardio: [], medidas: [], deleted: [], createdAt: today() }; }
  function defaultProfile() {
    const equip = {}; EQUIP.forEach(([k]) => equip[k] = k !== 'inclinavel');
    return { nome: '', objetivo: 'equilibrio', nivel: 'intermediario', dias: [1, 2, 4, 5], duracao: 30, divisao: 'ul', bilateral: true, restricoes: ['lombar'], obsRestr: 'Evitar agachamentos que provoquem sobrecarga ou desconforto lombar.', equip, travas: 'nao_sei', incr: { halteres: 2, barra: 2, cabo: 5, maquina: 5 }, parq: {}, cardioMeta: 150, descanso: 60, cicloSemanas: 6 };
  }

  // ---------- estado e persistência ----------
  const LS = 'vetor.v1';
  const St = { core: newCore(), sessions: [], active: null, activeAt: 0, cloud: { status: 'local', db: null, uid: null, q: {} }, listeners: [] };
  function loadLocal() {
    try {
      const raw = localStorage.getItem(LS);
      if (raw) { const o = JSON.parse(raw); if (o.core) St.core = Object.assign(newCore(), o.core); St.sessions = o.sessions || []; St.active = o.active || null; St.activeAt = o.activeAt || 0; }
    } catch (e) { St.cloud.localErr = true; }
    if (migrate()) saveLocal();
  }
  // migração de dados de versões anteriores (preserva todo o histórico)
  function migrate() {
    const c = St.core; let changed = false;
    if (!c.bio) { c.bio = []; changed = true; }
    if (!c.dismissed) { c.dismissed = {}; changed = true; }
    if (c.profile && (c.v || 1) < 2) {
      c.profile.descanso = 60; c.profile.cicloSemanas = c.profile.cicloSemanas || 6;
      if (c.split) Object.values(c.split.tpl).forEach(t => t.slots.forEach(s => { s.rest = 60; }));
      c.v = 2; changed = true;
    }
    if (c.profile && !c.cycle) { c.cycle = { n: 1, start: c.createdAt || today(), deloadUntil: null, snoozeUntil: null, history: [] }; changed = true; }
    return changed;
  }
  function saveLocal() { try { localStorage.setItem(LS, JSON.stringify({ core: St.core, sessions: St.sessions, active: St.active, activeAt: St.activeAt })); } catch (e) { St.cloud.localErr = true; } }
  const base = () => 'data/users/' + St.cloud.uid;
  function cloudWrite(path, data) {
    const C = St.cloud; if (!C.db) return;
    const q = C.q[path] || (C.q[path] = { pending: null, busy: false, t: 0 });
    q.pending = data; clearTimeout(q.t); q.t = setTimeout(() => flush(path), 600);
  }
  async function flush(path) {
    const C = St.cloud, q = C.q[path]; if (!q || q.busy || !q.pending) return;
    const d = q.pending; q.pending = null; q.busy = true;
    try { await C.db.doc(path).set(d); C.status = 'nuvem'; }
    catch (e) {
      const code = e && e.code;
      if (code === 'unavailable' || code === 'resource_exhausted') { if (!q.pending) q.pending = d; setTimeout(() => flush(path), 1500 + Math.random() * 1500); }
      else { C.status = 'erro'; C.err = code || String(e); }
      emit();
    }
    q.busy = false; if (q.pending) flush(path);
  }
  function save() { St.core.updatedAt = Date.now(); saveLocal(); cloudWrite(base() + '/core', { v: 1, updatedAt: St.core.updatedAt, data: St.core }); emit(); }
  function saveActive() { St.activeAt = Date.now(); saveLocal(); cloudWrite(base() + '/active', { updatedAt: St.activeAt, a: St.active }); }
  function saveSession(s) { saveLocal(); cloudWrite(base() + '/core/sessions/' + s.id, s); }
  async function deleteSession(id) {
    St.sessions = St.sessions.filter(s => s.id !== id); St.core.deleted.push(id); save();
    if (St.cloud.db) { try { await St.cloud.db.doc(base() + '/core/sessions/' + id).delete(); } catch (e) { } }
  }
  function emit() { St.listeners.forEach(f => { try { f(); } catch (e) { console.error(e); } }); }
  const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej({ code: 'timeout' }), ms))]);
  async function initCloud() {
    const C = St.cloud;
    if (!window.claude || typeof window.claude.use !== 'function') { C.status = 'local'; return false; }
    try {
      const [user, db] = await Promise.all([window.claude.use('user'), window.claude.use('db')]);
      if (!user || !db) { C.status = 'local'; return false; }
      const id = await user.id(); if (!id) { C.status = 'local'; return false; }
      C.db = db; C.uid = id; C.status = 'sincronizando'; emit();
      const b = 'data/users/' + id;
      const [c, a, s] = await withTimeout(Promise.all([db.doc(b + '/core').get(), db.doc(b + '/active').get(), db.collection(b + '/core/sessions').get()]), 12000);
      // núcleo: versão mais recente vence
      const rc = c.exists ? c.data() : null;
      if (rc && rc.data && (rc.updatedAt || 0) > (St.core.updatedAt || 0)) St.core = Object.assign(newCore(), clone(rc.data));
      else if (St.core.profile) cloudWrite(b + '/core', { v: 1, updatedAt: St.core.updatedAt || Date.now(), data: St.core });
      // sessões: união por id
      const del = new Set(St.core.deleted || []);
      const map = new Map(St.sessions.map(x => [x.id, x]));
      const remoteIds = new Set();
      s.docs.forEach(d => { const v = clone(d.data()); remoteIds.add(v.id); if (!del.has(v.id) && !map.has(v.id)) map.set(v.id, v); });
      St.sessions = [...map.values()].filter(x => !del.has(x.id)).sort((x, y) => (x.endedAt || 0) - (y.endedAt || 0));
      St.sessions.forEach(x => { if (!remoteIds.has(x.id)) cloudWrite(b + '/core/sessions/' + x.id, x); });
      // sessão em andamento
      const ra = a.exists ? a.data() : null;
      if (ra && (ra.updatedAt || 0) > (St.activeAt || 0)) { St.active = ra.a ? clone(ra.a) : null; St.activeAt = ra.updatedAt; }
      else if (St.active) cloudWrite(b + '/active', { updatedAt: St.activeAt || Date.now(), a: St.active });
      if (St.active && St.sessions.some(x => x.id === St.active.id)) St.active = null;
      if (migrate()) save();
      saveLocal(); C.status = 'nuvem'; emit(); return true;
    } catch (e) {
      C.status = (e && e.code === 'timeout') ? 'offline' : 'erro'; C.err = e && (e.code || e.message); emit(); return false;
    }
  }

  // ---------- histórico ----------
  function records(exId) {
    const out = [];
    St.sessions.forEach(s => s.items.forEach(it => {
      if (it.ex !== exId || it.status === 'skipped') return;
      const sets = it.sets.filter(x => x.done && (+x.r > 0));
      if (!sets.length) return;
      out.push({ sid: s.id, date: s.date, endedAt: s.endedAt, sets: sets.map(x => ({ w: +x.w || 0, r: +x.r })), rir: it.rir, tech: it.tech !== false, pain: !!it.pain, range: it.reps, mode: s.mode });
    }));
    return out.sort((a, b) => a.endedAt - b.endedAt);
  }
  const topW = rec => Math.max(...rec.sets.map(s => s.w));
  const e1rm = (w, r) => w * (1 + r / 30); // Epley — estimativa
  function stepFor(ex) { const P = St.core.profile || defaultProfile(); return ex.step === 'corporal' ? 0 : (P.incr[ex.step] || 2); }

  // Progressão dupla: sugere, nunca aplica sozinha
  function suggest(exId, range, mode) {
    const ex = EXMAP[exId]; const [lo, hi] = range;
    const recs = records(exId); const last = recs[recs.length - 1];
    const step = stepFor(ex);
    const init = St.core.initLoads[exId];
    const unit = ex.hold ? 's' : 'reps';
    if (St.core.flags.pain[exId]) return { kind: 'dor', w: last ? topW(last) : (init || null), msg: 'Você registrou dor neste exercício. Ele fica fora das recomendações até você liberar no perfil.' };
    if (!last) {
      if (ex.bw || ex.cardio) return { kind: 'novo', w: null, msg: ex.cardio ? '' : `Sem histórico. Busque ${lo}–${hi} ${unit} com 1–3 repetições de reserva.` };
      if (init) return { kind: 'ref', w: init, msg: `Carga inicial informada por você: ${init} kg. Ajuste se necessário.` };
      return { kind: 'novo', w: null, msg: `Sem histórico: escolha uma carga que permita ${lo}–${hi} repetições deixando 2–3 de reserva e registre.` };
    }
    const W = topW(last);
    const atW = last.sets.filter(s => s.w === W);
    const allTop = atW.length >= Math.min(2, last.sets.length) && last.sets.every(s => s.r >= hi);
    const anyLow = last.sets.some(s => s.r < lo);
    const tgt = St.core.targets[exId];
    const decided = tgt && tgt.basis === last.sid ? tgt : null;
    const prevTxt = last.sets.map(s => s.r).join(', ');
    if (ex.bw && !W) {
      if (allTop) return { kind: 'reps', w: 0, msg: `Você atingiu o topo da faixa (${prevTxt} ${unit}). Progrida com mais tempo sob tensão, pausas ou uma variação mais difícil.` };
      return { kind: 'reps', w: 0, msg: `Última vez: ${prevTxt} ${unit}. Tente +1 ${ex.hold ? '5 s' : 'repetição'} mantendo a técnica.` };
    }
    if (mode === 'deload') return { kind: 'manter', w: decided ? decided.w : W, msg: 'Semana leve (deload): mantenha a carga ou use um pouco menos, com 3–4 repetições de reserva. Sem buscar progressão.' };
    if (mode === 'reduzido' || mode === 'retorno') return { kind: 'manter', w: decided ? decided.w : W, msg: mode === 'retorno' ? 'Sessão de retorno: use ~10% menos carga e mantenha 2–3 repetições de reserva.' : 'Sessão reduzida: mantenha a carga, sem buscar progressão hoje.', retW: mode === 'retorno' && step ? Math.max(step, roundTo(W * 0.9, step)) : null };
    if (allTop) {
      if (last.rir === 0) return { kind: 'consolidar', w: W, msg: `Topo da faixa atingido (${prevTxt}), mas no limite (falha). Repita ${W} kg buscando as mesmas repetições com 1–2 de reserva antes de subir.` };
      if (!last.tech) return { kind: 'consolidar', w: W, msg: 'Topo da faixa atingido, mas você marcou a técnica como insegura. Consolide a execução antes de subir.' };
      const lower = ['Quadríceps', 'Posteriores', 'Glúteos'].includes(ex.grupo) && ex.tipo === 'composto';
      let inc = step || 1;
      if (lower && W * 0.05 > inc * 1.5) inc = roundTo(W * 0.05, step);
      const nw = r1(W + inc), pct = Math.round(inc / W * 100);
      const warn = pct > 10 ? ` O menor salto disponível equivale a ~${pct}%: se as repetições caírem abaixo de ${lo}, volte para ${W} kg e alongue a faixa (+2 reps) antes de subir.` : '';
      return { kind: 'subir', w: decided ? decided.w : W, from: W, nw, decided: decided && decided.choice, basis: last.sid, msg: `Você fez ${prevTxt} reps com ${W} kg — topo da faixa com margem. Sugestão: ${nw} kg, voltando a buscar ${lo} reps.${warn}` };
    }
    if (anyLow) {
      const prev = recs[recs.length - 2];
      if (prev && topW(prev) === W && prev.sets.some(s => s.r < lo)) {
        const nw = step ? Math.max(step, roundTo(W * 0.9, step)) : W;
        return { kind: 'reduzir', w: decided ? decided.w : W, from: W, nw, decided: decided && decided.choice, basis: last.sid, msg: `Duas sessões seguidas abaixo de ${lo} reps com ${W} kg. Sugestão: reduzir para ${nw} kg (~10%) e reconstruir. Verifique também sono e recuperação.` };
      }
      return { kind: 'manter', w: W, msg: `Última vez: ${prevTxt} reps com ${W} kg. Mantenha a carga e busque chegar a ${lo} reps em todas as séries.` };
    }
    return { kind: 'manter', w: decided ? decided.w : W, msg: `Última vez: ${prevTxt} reps com ${W} kg. Mantenha a carga e tente +1 rep nas primeiras séries (meta: ${hi}).` };
  }
  function decide(exId, s, choice, w) { St.core.targets[exId] = { basis: s.basis, choice, w: +w, at: today() }; save(); }

  // ---------- disponibilidade / substituição ----------
  function avail(id, opt = {}) {
    const ex = EXMAP[id]; const P = St.core.profile || defaultProfile();
    const miss = ex.eq.filter(k => !P.equip[k]);
    if (miss.length) return { ok: false, why: 'Equipamento indisponível: ' + miss.map(k => (EQUIP.find(e => e[0] === k) || [k, k])[1]).join(', ') };
    if (St.core.flags.pain[id]) return { ok: false, why: 'Marcado com dor' };
    if (ex.cautela && (P.restricoes || []).includes(ex.cautela) && !St.core.allow[id]) return { ok: false, why: 'Desativado por restrição ' + ex.cautela + ' (pode liberar no perfil)' };
    if (id === 'supino-barra' && P.travas !== 'sim') return { ok: false, why: 'Sem travas de segurança ou auxílio confirmados' };
    if (opt.regions && opt.regions.length && ex.stress.some(r => opt.regions.includes(r))) return { ok: false, why: 'Sobrecarrega região com desconforto hoje' };
    return { ok: true };
  }
  function resolveSlot(tplId, i, slot, used, opt) {
    const want = St.core.overrides[tplId + ':' + i] || slot.ex;
    const chain = [want, ...(EXMAP[want].alts || []), slot.ex, ...(EXMAP[slot.ex].alts || [])];
    let why = null;
    for (const c of chain) {
      if (used.has(c)) continue;
      const a = avail(c, opt);
      if (a.ok) return { ex: c, sub: c !== want ? { from: want, why } : null };
      if (!why) why = a.why;
    }
    return { ex: null, sub: { from: want, why: why || 'Sem alternativa disponível' } };
  }

  // ---------- estimativa de tempo ----------
  function workSec(it) { const ex = EXMAP[it.ex]; if (ex.hold) return (it.reps[0] + it.reps[1]) / 2 + 10; return ((it.reps[0] + it.reps[1]) / 2) * 3.5 + 8; }
  function estimate(items) {
    let t = 240; const groups = {};
    items.forEach(it => { if (it.skipOpt) return; (groups[it.pair] = groups[it.pair] || []).push(it); });
    Object.values(groups).forEach(g => {
      t += 30 * g.length; // ajuste de equipamento/carga
      g.forEach(it => { t += it.sets * (workSec(it) + it.rest); });
    });
    return Math.round(t / 60);
  }

  // ---------- montagem da sessão ----------
  function lastOfTpl(tplId) { for (let i = St.sessions.length - 1; i >= 0; i--) if (St.sessions[i].tpl === tplId) return St.sessions[i]; return null; }
  function planSession(tplId, mode = 'normal', regions = []) {
    const T = St.core.split.tpl[tplId]; const P = St.core.profile;
    const used = new Set(); const items = []; const notes = [];
    const lastT = lastOfTpl(tplId); const pend = new Set(lastT ? lastT.pending || [] : []);
    T.slots.forEach((slot, i) => {
      const r = resolveSlot(tplId, i, slot, used, { regions });
      if (!r.ex) { notes.push(`${EXMAP[slot.ex].nome}: removido (${r.sub.why}).`); return; }
      used.add(r.ex);
      let sets = slot.sets;
      const reps = r.sub ? EXMAP[r.ex].reps.slice() : slot.reps.slice(), restS = slot.rest || (P.descanso || 60);
      if (mode === 'deload') sets = Math.max(1, Math.ceil(sets * 0.5));
      if ((mode === 'reduzido' || mode === 'retorno') && sets >= 3) sets -= 1;
      const sg = suggest(r.ex, reps, mode);
      let w = sg.w; if (sg.retW) w = sg.retW;
      const ex = EXMAP[r.ex];
      items.push({ key: i, ex: r.ex, sets, reps, rest: restS, pair: slot.pair, pri: pend.has(r.ex) || pend.has(slot.ex) ? 0 : slot.pri, pendPrev: pend.has(r.ex) || pend.has(slot.ex), sub: r.sub,
        w: w ?? '', status: 'pending', setsLog: Array.from({ length: sets }, () => ({ w: ex.bw && !w ? '' : (w ?? ''), r: '', done: false })) });
      if (r.sub) notes.push(`${EXMAP[r.sub.from].nome} → ${ex.nome} (${r.sub.why || 'substituição'}).`);
    });
    // prioridade vs. tempo disponível
    const limit = (P.duracao || 30) + 2;
    let est = estimate(items);
    const order = items.slice().sort((a, b) => b.pri - a.pri || b.key - a.key);
    for (const it of order) { if (est <= limit || it.pri <= 1) break; it.optional = true; it.skipOpt = true; est = estimate(items); }
    items.forEach(it => delete it.skipOpt);
    return { tpl: tplId, nome: T.nome, foco: T.foco, items, notes, est, estFull: estimate(items), mode };
  }
  function startSession(plan, readiness) {
    St.active = { id: uid(), tpl: plan.tpl, nome: plan.nome, date: today(), startedAt: Date.now(), lastAct: Date.now(), activeMs: 0, mode: plan.mode, readiness, notes: plan.notes,
      warm: false, cardioMin: '', items: plan.items.map(it => ({ ex: it.ex, key: it.key, reps: it.reps, rest: it.rest, pair: it.pair, pri: it.pri, optional: !!it.optional, pendPrev: it.pendPrev, sub: it.sub, status: 'pending', sets: it.setsLog, rir: null, tech: true, pain: false, painReg: '', note: '' })) };
    saveActive();
  }
  function touch() { const a = St.active; if (!a) return; const now = Date.now(); a.activeMs += Math.min(now - (a.lastAct || now), 10 * 60e3); a.lastAct = now; }
  const elapsedMs = () => { const a = St.active; if (!a) return 0; return a.activeMs + Math.min(Date.now() - (a.lastAct || Date.now()), 10 * 60e3); };
  function volumeOf(items) { let v = 0; items.forEach(it => it.sets.forEach(s => { if (s.done && +s.w > 0 && +s.r > 0 && !EXMAP[it.ex].hold) v += (+s.w) * (+s.r); })); return Math.round(v); }
  function finishSession() {
    const a = St.active; touch();
    const items = a.items.map(it => ({ ex: it.ex, reps: it.reps, pair: it.pair, status: it.sets.some(s => s.done) ? (it.status === 'skipped' ? 'skipped' : 'done') : (it.status === 'skipped' ? 'skipped' : 'pending'), sets: it.sets.map(s => ({ w: s.w === '' ? '' : +s.w, r: s.r === '' ? '' : +s.r, done: !!s.done })), rir: it.rir, tech: it.tech, pain: it.pain, painReg: it.painReg, note: it.note, sub: it.sub || null }));
    const pending = items.filter(it => it.status === 'pending').map(it => it.ex);
    const s = { id: a.id, tpl: a.tpl, nome: a.nome, date: a.date, startedAt: a.startedAt, endedAt: Date.now(), durMin: Math.max(1, Math.round(a.activeMs / 60e3)), mode: a.mode, readiness: a.readiness, warm: a.warm,
      items, pending, volume: volumeOf(a.items), setsDone: a.items.reduce((n, it) => n + it.sets.filter(x => x.done).length, 0), exDone: items.filter(i => i.status === 'done').length, exTotal: items.length };
    items.forEach(it => { if (it.pain) St.core.flags.pain[it.ex] = { date: s.date, reg: it.painReg || '' }; });
    if (+a.cardioMin > 0) St.core.cardio.push({ id: uid(), date: s.date, min: +a.cardioMin, tipo: 'Bicicleta (após o treino)', int: 'moderada' });
    St.sessions.push(s); saveSession(s);
    St.active = null; saveActive(); save();
    return s;
  }
  function compare(s) {
    const prev = St.sessions.filter(x => x.tpl === s.tpl && x.endedAt < s.endedAt).pop();
    const out = { prev, rows: [], prs: [] };
    s.items.forEach(it => {
      if (it.status !== 'done') return;
      const done = it.sets.filter(x => x.done && x.r > 0);
      if (!done.length) return;
      const best = done.reduce((b, x) => (e1rm(x.w || 0, x.r) > e1rm(b.w || 0, b.r) ? x : b));
      const pi = prev && prev.items.find(p => p.ex === it.ex);
      let pb = null; if (pi) { const pd = pi.sets.filter(x => x.done && x.r > 0); if (pd.length) pb = pd.reduce((b, x) => (e1rm(x.w || 0, x.r) > e1rm(b.w || 0, b.r) ? x : b)); }
      out.rows.push({ ex: it.ex, best, pb });
      const hist = records(it.ex).filter(r => r.sid !== s.id);
      const histMax = hist.length ? Math.max(...hist.map(topW)) : null;
      const curMax = Math.max(...done.map(x => x.w || 0));
      if (histMax != null && curMax > histMax) out.prs.push({ ex: it.ex, w: curMax, prev: histMax });
    });
    return out;
  }

  // ---------- recomendação do dia ----------
  function nextTpl() {
    const order = St.core.split.order; const last = St.sessions[St.sessions.length - 1];
    if (!last || !order.includes(last.tpl)) return order[0];
    return order[(order.indexOf(last.tpl) + 1) % order.length];
  }
  function recommendation() {
    const P = St.core.profile; const t = today(); const wd = pdate(t).getDay();
    const order = St.core.split.order; const nxt = nextTpl();
    const last = St.sessions[St.sessions.length - 1];
    const planned = P.dias.includes(wd);
    const doneToday = St.sessions.filter(s => s.date === t);
    const ws = weekStart(t);
    const weekDone = St.sessions.filter(s => s.date >= ws && s.date <= t).length;
    let plannedSoFar = 0; const cStart = St.core.createdAt && St.core.createdAt > ws ? St.core.createdAt : ws; for (let d = cStart; d <= t; d = addDays(d, 1)) if (P.dias.includes(pdate(d).getDay())) plannedSoFar++;
    const plannedWeek = P.dias.length;
    const reasons = []; const alerts = [];
    let mode = 'normal';
    const since = last ? daysBetween(last.date, t) : null;
    const cyc = St.core.cycle;
    if (cyc && cyc.deloadUntil && t <= cyc.deloadUntil) { mode = 'deload'; alerts.push({ lvl: 'info', t: `Semana leve (deload) até ${pdate(cyc.deloadUntil).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}: metade das séries e 3–4 repetições de reserva. Depois começa o ciclo ${cyc.n}.` }); }
    if (last && since >= 10) { mode = 'retorno'; alerts.push({ lvl: 'info', t: `Seu último treino foi há ${since} dias. Sugerimos uma sessão de retorno: 1 série a menos nos exercícios principais e cargas ~10% menores.` }); }
    if (last) {
      const T = St.core.split.tpl[nxt];
      reasons.push(`Sequência da divisão: o último treino foi ${last.nome} (${since === 0 ? 'hoje' : since === 1 ? 'ontem' : 'há ' + since + ' dias'}); o próximo é ${T.nome}.`);
      const lastSameReg = St.sessions.filter(s => St.core.split.tpl[s.tpl] && St.core.split.tpl[s.tpl].reg === T.reg && T.reg !== 'full').pop();
      if (lastSameReg && daysBetween(lastSameReg.date, t) < 2) alerts.push({ lvl: 'warn', t: `Os mesmos grupos musculares foram treinados há menos de 48 h (${lastSameReg.nome}). Se possível, aguarde mais um dia ou prefira cardio leve hoje.` });
    } else reasons.push('Primeiro treino: comece pela primeira sessão da divisão.');
    if (plannedSoFar > weekDone && weekDone < plannedWeek) {
      const behind = plannedSoFar - weekDone - (planned && !doneToday.length ? 1 : 0);
      if (behind > 0) alerts.push({ lvl: 'info', t: `Você está ${behind} treino(s) atrás nesta semana. A sequência continua de onde parou — nada é acumulado no dia seguinte. Se quiser, use um dia livre para recuperar, mantendo ~48 h entre treinos dos mesmos grupos.` });
    }
    // fadiga / desempenho
    const recent = St.sessions.slice(-3);
    const failHeavy = recent.length >= 2 && recent.slice(-2).every(s => { const d = s.items.filter(i => i.status === 'done'); return d.length && d.filter(i => i.rir === 0).length / d.length >= 0.5; });
    if (failHeavy) alerts.push({ lvl: 'warn', t: 'Nas duas últimas sessões, metade ou mais dos exercícios foi até a falha. Manter 1–3 repetições de reserva tende a produzir resultados semelhantes com menos fadiga.' });
    const drop = perfDrop();
    if (drop) { alerts.push({ lvl: 'warn', t: drop }); if (mode === 'normal') mode = 'sugerir-reduzido'; }
    const poorReady = recent.slice(-2).filter(s => s.readiness && (s.readiness.sono === 0 || s.readiness.energia === 0)).length >= 2;
    if (poorReady) alerts.push({ lvl: 'info', t: 'Sono ou energia baixos nos dois últimos check-ins. Considere uma sessão reduzida e priorize recuperação.' });
    const painList = Object.keys(St.core.flags.pain);
    if (painList.length) alerts.push({ lvl: 'bad', t: `Exercício(s) com dor registrada: ${painList.map(i => EXMAP[i].nome).join(', ')}. Eles ficam fora das recomendações até você liberar no Perfil. Dor persistente merece avaliação de um profissional de saúde.` });
    return { nxt, planned, doneToday, weekDone, plannedWeek, reasons, alerts, mode, since };
  }
  function perfDrop() {
    const last = St.sessions[St.sessions.length - 1]; if (!last) return null;
    const prev = St.sessions.filter(s => s.tpl === last.tpl && s.endedAt < last.endedAt).pop(); if (!prev) return null;
    let cmp = 0, worse = 0;
    last.items.forEach(it => {
      const p = prev.items.find(x => x.ex === it.ex); if (!p || it.status !== 'done' || p.status !== 'done') return;
      const a = it.sets.filter(s => s.done), b = p.sets.filter(s => s.done); if (!a.length || !b.length) return;
      const wa = Math.max(...a.map(s => +s.w || 0)), wb = Math.max(...b.map(s => +s.w || 0));
      const ra = a.reduce((n, s) => n + (+s.r || 0), 0), rb = b.reduce((n, s) => n + (+s.r || 0), 0);
      cmp++; if (wa <= wb && ra <= rb - 2) worse++;
    });
    if (cmp >= 3 && worse / cmp >= 0.5) return `Queda de desempenho em ${worse} de ${cmp} exercícios em relação ao ${prev.nome} anterior. Pode ser fadiga acumulada: considere uma sessão reduzida ou uma semana mais leve.`;
    return null;
  }

  // ---------- agregações para a evolução ----------
  function inPeriod(days) { const t = today(); const from = addDays(t, -(days - 1)); return { from, to: t, list: St.sessions.filter(s => s.date >= from && s.date <= t) }; }
  function weeklySets(days = 7) {
    const { list } = inPeriod(days); const g = {};
    list.forEach(s => s.items.forEach(it => {
      const n = it.sets.filter(x => x.done).length; if (!n) return; const ex = EXMAP[it.ex]; if (ex.cardio) return;
      const seen = new Set();
      ex.prim.forEach(m => { const G = MUSCLE_GROUP[m]; if (G && !seen.has(G)) { g[G] = (g[G] || 0) + n; seen.add(G); } });
      ex.sec.forEach(m => { const G = MUSCLE_GROUP[m]; if (G && !seen.has(G)) { g[G] = (g[G] || 0) + n * 0.5; seen.add(G); } });
    }));
    return g;
  }
  function plannedWeeklySets() {
    const g = {}; const sp = St.core.split; const perWeek = (St.core.profile.dias.length) / sp.order.length;
    sp.order.forEach(k => sp.tpl[k].slots.forEach(sl => {
      const ex = EXMAP[sl.ex]; const seen = new Set();
      ex.prim.forEach(m => { const G = MUSCLE_GROUP[m]; if (G && !seen.has(G)) { g[G] = (g[G] || 0) + sl.sets * perWeek; seen.add(G); } });
      ex.sec.forEach(m => { const G = MUSCLE_GROUP[m]; if (G && !seen.has(G)) { g[G] = (g[G] || 0) + sl.sets * 0.5 * perWeek; seen.add(G); } });
    }));
    return g;
  }

  window.V = { resolveSlot, migrate, St, EQUIP, REGIONS, MUSCLES, GROUPS, OBJ, NIVEL, RIR, MUSCLE_GROUP, today, pdate, dstr, addDays, daysBetween, weekStart, uid, clone, r1, roundTo,
    newCore, defaultProfile, buildSplit, baseTemplates, loadLocal, saveLocal, save, saveActive, saveSession, deleteSession, initCloud,
    records, topW, e1rm, suggest, decide, avail, planSession, startSession, touch, elapsedMs, volumeOf, finishSession, compare, recommendation, nextTpl, estimate, inPeriod, weeklySets, plannedWeeklySets, lastOfTpl, stepFor };
})();
