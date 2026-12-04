/* Vetor — revisão periódica da rotina (ciclos) e detecção de estagnação.
   Tudo é sugestão: nada muda nas fichas sem o usuário aprovar. */
(function () {
  'use strict';
  const { St } = V;
  const SKIP_MODES = ['reduzido', 'retorno', 'deload'];
  const MAJOR = ['Peito', 'Costas', 'Ombros', 'Quadríceps', 'Posteriores', 'Glúteos'];

  function score(ex, r) {
    const maxW = Math.max(...r.sets.map(s => s.w || 0));
    if (ex.bw && !maxW) return r.sets.reduce((n, s) => n + s.r, 0);
    return Math.max(...r.sets.map(s => V.e1rm(s.w || 0, s.r)));
  }
  // Estagnação: nas últimas 3 sessões normais, a melhor marca não superou (>1%) a melhor marca anterior.
  function stagnation(exId) {
    const ex = EXMAP[exId]; if (!ex || ex.hold || ex.cardio) return null;
    const recs = V.records(exId).filter(r => !SKIP_MODES.includes(r.mode));
    if (recs.length < 4) return null;
    const last3 = recs.slice(-3).map(r => score(ex, r)), before = recs.slice(0, -3).map(r => score(ex, r));
    const bb = Math.max(...before), bl = Math.max(...last3);
    if (bl <= bb * 1.01) return { bestBefore: bb, bestLast: bl, since: recs[recs.length - 3].date, bw: ex.bw && !recs.some(r => r.sets.some(s => s.w > 0)) };
    return null;
  }
  // Alterna faixas de repetições (variação de carga/estímulo)
  function altRange(ex, reps) {
    if (ex.hold) return reps.slice();
    if (ex.tipo === 'composto') return reps[1] <= 10 ? [10, 15] : [6, 10];
    return reps[1] <= 15 ? [12, 20] : [8, 12];
  }
  const nm = id => EXMAP[id].nome;
  const br = v => Number(v).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  function fatigueSignals() {
    const rec = V.recommendation();
    return rec.alerts.filter(a => a.lvl === 'warn' && /falha|Queda de desempenho/.test(a.t)).map(a => a.t);
  }

  function review(force) {
    const c = St.core.cycle, P = St.core.profile, sp = St.core.split, t = V.today();
    if (!c || !sp) return null;
    const weeks = V.daysBetween(c.start, t) / 7;
    const inDeload = c.deloadUntil && t <= c.deloadUntil;
    const due = !inDeload && (force || (weeks >= (P.cicloSemanas || 6) && !(c.snoozeUntil && t < c.snoozeUntil)));
    const props = [], reasons = [], seen = new Set();
    const tplSet = k => new Set(sp.tpl[k].slots.map(s => s.ex));
    const eff = (k, i, s) => { const r = V.resolveSlot(k, i, s, new Set(), {}); return r.ex || s.ex; };
    const altFor = (k, exId) => (EXMAP[exId].alts || []).find(a => V.avail(a).ok && !tplSet(k).has(a) && !EXMAP[a].cardio && !!EXMAP[a].bw === !!EXMAP[exId].bw);

    // 1) Desempenho: exercícios estagnados (vale a qualquer momento do ciclo)
    const seenEx = new Set();
    sp.order.forEach(k => sp.tpl[k].slots.forEach((s, i) => {
      const ex0 = eff(k, i, s); const st = stagnation(ex0); if (!st) return;
      const key = 'plat:' + ex0 + ':' + st.since; if (St.core.dismissed[key] || seenEx.has(ex0 + k)) return; seenEx.add(ex0 + k);
      const alt = altFor(k, ex0);
      const why = st.bw ? `Repetições estáveis nas últimas 3 sessões (${Math.round(st.bestLast)} vs ${Math.round(st.bestBefore)} antes).` : `Sem progresso nas últimas 3 sessões: melhor 1RM estimado ${br(st.bestLast)} kg vs ${br(st.bestBefore)} kg antes.`;
      if (alt) props.push({ id: `sw-${k}-${i}`, kind: 'swap', tpl: k, idx: i, ex: s.ex, shown: ex0, to: alt, reps: EXMAP[alt].reps.slice(), key, src: 'desempenho', title: `${sp.tpl[k].nome}: trocar ${nm(ex0)} por ${nm(alt)}`, why: why + ' Uma variação muda o estímulo e reinicia a progressão.' });
      else { const nr = altRange(EXMAP[ex0], s.reps); props.push({ id: `rp-${k}-${i}`, kind: 'reps', tpl: k, idx: i, ex: s.ex, shown: ex0, reps: nr, from: s.reps.slice(), key, src: 'desempenho', title: `${sp.tpl[k].nome}: ${nm(ex0)} em ${nr[0]}–${nr[1]} reps (antes ${s.reps[0]}–${s.reps[1]})`, why: why + ' Mudar a faixa de repetições altera carga e estímulo.' }); }
      seen.add(k + ':' + i);
    }));

    if (due) {
      reasons.push(force ? 'Revisão solicitada por você.' : `O ciclo ${c.n} completou ${Math.floor(weeks)} semanas (meta: ${P.cicloSemanas || 6}).`);
      const fat = fatigueSignals(); fat.forEach(f => reasons.push(f));
      // 2) Semana leve
      props.push({ id: 'deload', kind: 'deload', src: 'ciclo', title: 'Fazer 1 semana leve (deload) antes do novo ciclo', why: `Por 7 dias: metade das séries, cargas mantidas ou levemente menores e 3–4 repetições de reserva.${fat.length ? ' Recomendada pelos sinais de fadiga recentes.' : ' Prática comum para dissipar fadiga acumulada antes de novos estímulos.'}`, def: fat.length > 0 || c.n % 2 === 0 });
      sp.order.forEach(k => {
        const T = sp.tpl[k]; let rot = 0; const multi = [];
        T.slots.forEach((s, i) => {
          if (seen.has(k + ':' + i)) return; const ex0 = eff(k, i, s), ex = EXMAP[ex0]; if (ex.cardio) return;
          // 3) Acessórios: 1 variação por ficha a cada ciclo
          if (s.pri >= 2 && rot < 1) { const alt = altFor(k, ex0); if (alt) { rot++; props.push({ id: `rot-${k}-${i}`, kind: 'swap', tpl: k, idx: i, ex: s.ex, shown: ex0, to: alt, reps: EXMAP[alt].reps.slice(), src: 'ciclo', title: `${T.nome}: variar ${nm(ex0)} → ${nm(alt)}`, why: 'Exercício acessório: variar a cada ciclo diversifica o estímulo mantendo o mesmo grupo muscular.' }); return; } }
          // 4) Principais: alternar faixa de repetições (agrupado por ficha)
          if (s.pri === 1 && !ex.bw) { const nr = altRange(ex, s.reps); if (nr[0] !== s.reps[0]) multi.push({ idx: i, ex: s.ex, shown: ex0, reps: nr, from: s.reps.slice() }); }
        });
        if (multi.length) props.push({ id: `rr-${k}`, kind: 'repsMulti', tpl: k, items: multi, src: 'ciclo', title: `${T.nome}: alternar faixa dos principais — ${multi.map(m => `${nm(m.shown)} ${m.reps[0]}–${m.reps[1]}`).join('; ')}`, why: 'Os exercícios principais são mantidos para preservar a progressão; alternar a faixa de repetições entre ciclos (ex.: 6–10 ↔ 10–15) é uma forma simples de periodização.' });
      });
      // 5) Volume semanal por grupo
      const done = V.weeklySets(14), plan = V.plannedWeeklySets();
      const sessions14 = V.inPeriod(14).list.length, planned14 = P.dias.length * 2;
      const adherent = sessions14 >= planned14 * 0.75;
      let added = 0;
      if (adherent && !fat.length) MAJOR.forEach(G => {
        if (added >= 2 || (plan[G] || 0) >= 10) return;
        for (const k of sp.order) {
          const i = sp.tpl[k].slots.findIndex(s => s.pri === 1 && s.sets < 4 && EXMAP[s.ex].prim.some(m => V.MUSCLE_GROUP[m] === G));
          if (i >= 0) { const s = sp.tpl[k].slots[i]; added++; props.push({ id: `vs-${k}-${i}`, kind: 'sets', tpl: k, idx: i, ex: s.ex, to: s.sets + 1, from: s.sets, src: 'ciclo', title: `${sp.tpl[k].nome}: +1 série em ${nm(s.ex)} (${G})`, why: `${G}: ~${br(plan[G] || 0)} séries/semana planejadas (feitas nos últimos 14 dias: ~${br((done[G] || 0) / 2)}/semana) e boa regularidade. Mais volume tende a favorecer ganhos; aumenta ~2 min a sessão.` }); break; }
        }
      });
      if (fat.length) sp.order.forEach(k => sp.tpl[k].slots.forEach((s, i) => { if (s.pri === 3 && s.sets >= 3) props.push({ id: `vd-${k}-${i}`, kind: 'sets', tpl: k, idx: i, ex: s.ex, to: s.sets - 1, from: s.sets, src: 'ciclo', title: `${sp.tpl[k].nome}: −1 série em ${nm(s.ex)}`, why: 'Sinais de fadiga: reduzir volume de acessórios ajuda a recuperar.' }); }));
    }
    props.forEach(p => { if (p.def == null) p.def = true; });
    return { due, weeks, props, reasons, cycle: c, inDeload };
  }

  function apply(rv, ids) {
    const sp = St.core.split, sel = rv.props.filter(p => ids.includes(p.id)), changes = [];
    let deload = false;
    sel.forEach(p => {
      if (p.kind === 'deload') { deload = true; changes.push('Semana leve'); return; }
      if (p.kind === 'repsMulti') { p.items.forEach(m => { const s = sp.tpl[p.tpl].slots[m.idx]; if (s && s.ex === m.ex) s.reps = m.reps; }); changes.push(p.title); return; }
      const s = sp.tpl[p.tpl] && sp.tpl[p.tpl].slots[p.idx]; if (!s || s.ex !== p.ex) return;
      if (p.kind === 'swap') { s.ex = p.to; s.reps = p.reps; delete St.core.overrides[p.tpl + ':' + p.idx]; changes.push(p.title); }
      if (p.kind === 'reps') { s.reps = p.reps; changes.push(p.title); }
      if (p.kind === 'sets') { s.sets = p.to; changes.push(p.title); }
      if (p.key) St.core.dismissed[p.key] = V.today();
    });
    // sugestões de desempenho não escolhidas: não insistir na mesma estagnação
    rv.props.filter(p => p.key && !ids.includes(p.id)).forEach(p => { St.core.dismissed[p.key] = V.today(); });
    if (rv.due) {
      const c = St.core.cycle, t = V.today();
      c.history.push({ n: c.n, start: c.start, end: t, changes });
      c.n += 1; c.snoozeUntil = null;
      if (deload) { c.deloadUntil = V.addDays(t, 6); c.start = V.addDays(t, 7); } else { c.deloadUntil = null; c.start = t; }
    }
    V.save();
    return changes;
  }
  function snooze() { St.core.cycle.snoozeUntil = V.addDays(V.today(), 7); V.save(); }
  function dismissPerf(rv) { rv.props.filter(p => p.key).forEach(p => { St.core.dismissed[p.key] = V.today(); }); V.save(); }
  function endDeload() { St.core.cycle.deloadUntil = null; St.core.cycle.start = V.today(); V.save(); }

  window.Cycle = { stagnation, review, apply, snooze, dismissPerf, endDeload, altRange };
})();
