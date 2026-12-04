/* Vetor — interface */
(function () {
  'use strict';
  const { St } = V;
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtD = (s, o) => V.pdate(s).toLocaleDateString('pt-BR', o || { day: 'numeric', month: 'short' });
  const fmtMin = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const fmtN = n => Number(n).toLocaleString('pt-BR');
  const DOW = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const ic = {
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', treino: '<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>', ex: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h11"/>',
    evo: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', check: '<path d="M5 12l5 5 9-10"/>', play: '<path d="M7 5l12 7-12 7z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>', swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>', alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>', bike: '<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="M6 16l4-8h5l3 8M10 8l4 8"/>', back: '<path d="M15 5l-7 7 7 7"/>', chev: '<path d="M9 5l7 7-7 7"/>', up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', skip: '<path d="M5 5l9 7-9 7zM18 5v14"/>'
  };
  const I = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ic[n]}</svg>`;
  let evoBio = 'peso', tab = 'inicio', evoDays = 30, evoEx = null, evoMed = 'peso', exFilter = 'Todos', exQuery = '', previewTpl = null, rest = null, figState = null, perfilSec = null;

  // ---------- infraestrutura ----------
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); }
  function modal(html, cls = '') { const m = $('#modal'); m.innerHTML = `<div class="mbg" data-a="closeModal"></div><div class="mbox ${cls}" role="dialog" aria-modal="true">${html}</div>`; m.classList.add('on'); }
  function closeModal() { const m = $('#modal'); m.classList.remove('on'); m.innerHTML = ''; }
  function confirmBox(title, text, okLabel, fn, danger) {
    modal(`<h3>${title}</h3><p class="mut">${text}</p><div class="row end"><button class="btn ghost" data-a="closeModal">Cancelar</button><button class="btn ${danger ? 'bad' : ''}" data-a="confirmOk">${okLabel}</button></div>`);
    A.confirmOk = () => { closeModal(); fn(); };
  }
  function go(t) { tab = t; if (location.hash !== '#' + t) history.replaceState(null, '', '#' + t); render(); window.scrollTo(0, 0); }
  const unitOf = ex => ex.hold ? 's' : ex.cardio ? 'min' : 'reps';
  const restTxt = s => s >= 60 ? (s % 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} min` : `${s / 60} min`) : `${s} s`;

  const SA = !!window.VETOR_STANDALONE;
  // Salva um arquivo: pela capacidade do Claude ou, fora dele, por download direto do navegador
  async function saveFile(filename, data, mime) {
    const dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null;
    if (dl) { await dl.save({ filename, data }); return 'saved'; }
    const blob = new Blob([data], { type: mime }); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000); return 'saved';
  }
  // ---------- gráficos SVG ----------
  function drawChart(host, kind, data, o = {}) {
    const svg = host.querySelector('svg'); const tip = host.querySelector('.tip');
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight; if (!W) return;
      const pl = 46, pr = 10, pt = 12, pb = 24, iw = W - pl - pr, ih = H - pt - pb;
      let ys = [];
      if (kind === 'bar') ys = data.map(d => d.v); else data.forEach(s => s.pts.forEach(p => ys.push(p.y)));
      if (o.ref) ys.push(o.ref);
      let max = Math.max(1, ...ys), min = kind === 'bar' ? 0 : Math.min(...ys);
      if (kind === 'line') { const pad = (max - min) * 0.15 || max * 0.1 || 1; min = Math.max(0, min - pad); max += pad; }
      const nice = v => { const p = Math.pow(10, Math.floor(Math.log10(v || 1))); return Math.ceil(v / p * 2) / 2 * p; };
      if (kind === 'bar') max = nice(max);
      const y = v => pt + ih - (v - min) / (max - min || 1) * ih;
      let s = '';
      for (let i = 0; i <= 3; i++) { const v = min + (max - min) * i / 3; s += `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${pl - 6}" y="${y(v) + 4}" class="axt" text-anchor="end">${fmtN(max - min > 20 ? Math.round(v) : Math.round(v * 10) / 10)}</text>`; }
      const hits = [];
      if (kind === 'bar') {
        const n = data.length, bw = Math.max(3, Math.min(28, iw / n - 4));
        data.forEach((d, i) => {
          const cx = pl + iw * (i + 0.5) / n, h = Math.max(d.v > 0 ? 2 : 0, ih - (y(d.v) - pt));
          s += `<path d="M${cx - bw / 2} ${pt + ih} v${-Math.max(0, h - 4)} q0 -4 4 -4 h${bw - 8} q4 0 4 4 v${Math.max(0, h - 4)} z" class="bar${d.hi ? ' hi' : ''}"/>`;
          const every = Math.ceil(n / (W < 520 ? 5 : 9));
          if (i % every === 0 || i === n - 1) s += `<text x="${cx}" y="${H - 6}" class="axt" text-anchor="middle">${esc(d.k)}</text>`;
          hits.push({ x0: cx - iw / n / 2, x1: cx + iw / n / 2, cx, cy: y(d.v), t: d.t });
        });
      } else {
        const xs = []; data.forEach(se => se.pts.forEach(p => xs.push(p.x)));
        const x0 = Math.min(...xs), x1 = Math.max(...xs); const x = v => pl + (x1 === x0 ? iw / 2 : (v - x0) / (x1 - x0) * iw);
        data.forEach((se, si) => {
          if (!se.pts.length) return;
          s += `<path d="${se.pts.map((p, i) => (i ? 'L' : 'M') + x(p.x) + ' ' + y(p.y)).join('')}" class="ln ln${si}" ${se.dash ? 'stroke-dasharray="5 4"' : ''}/>`;
          se.pts.forEach(p => { s += `<circle cx="${x(p.x)}" cy="${y(p.y)}" r="4" class="dot dot${si}"/>`; hits.push({ cx: x(p.x), cy: y(p.y), t: p.t }); });
        });
        const first = new Date(x0), last = new Date(x1);
        s += `<text x="${pl}" y="${H - 6}" class="axt">${first.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}</text><text x="${W - pr}" y="${H - 6}" class="axt" text-anchor="end">${last.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}</text>`;
      }
      if (o.ref) s += `<line x1="${pl}" x2="${W - pr}" y1="${y(o.ref)}" y2="${y(o.ref)}" class="ref"/><text x="${W - pr}" y="${y(o.ref) - 5}" class="axt ref-t" text-anchor="end">${esc(o.refLabel || '')}</text>`;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = s;
      host._hits = hits;
    };
    const show = ev => {
      const r = svg.getBoundingClientRect(), px = ev.clientX - r.left; const hs = host._hits || []; if (!hs.length) return;
      let best = hs[0]; hs.forEach(h => { if (Math.abs(h.cx - px) < Math.abs(best.cx - px)) best = h; });
      tip.textContent = best.t; tip.style.left = Math.min(r.width - 150, Math.max(0, best.cx - 70)) + 'px'; tip.style.top = Math.max(0, best.cy - 46) + 'px'; tip.classList.add('on');
    };
    svg.onpointermove = show; svg.onpointerdown = show; svg.onpointerleave = () => tip.classList.remove('on');
    const ro = new ResizeObserver(draw); ro.observe(svg); draw();
  }
  const chartBox = (id, h = 200) => `<div class="fig" id="${id}" style="height:${h}px"><svg></svg><div class="tip"></div></div>`;

  // ---------- INÍCIO ----------
  function vHome() {
    const P = St.core.profile; const rec = V.recommendation(); const t = V.today();
    const dt = V.pdate(t).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    let hero = '';
    if (St.active) {
      const a = St.active; const tot = a.items.reduce((n, i) => n + i.sets.length, 0), dn = a.items.reduce((n, i) => n + i.sets.filter(s => s.done).length, 0);
      hero = `<section class="hero"><div class="hero-k">Treino em andamento</div><h2>${esc(a.nome)}</h2><p>${dn} de ${tot} séries concluídas · ${Math.round(V.elapsedMs() / 60e3)} min registrados. Seus registros estão salvos.</p><div class="bar-p"><i style="width:${tot ? dn / tot * 100 : 0}%"></i></div><button class="btn big inv" data-a="goTreino">${I('play')} Continuar treino</button></section>`;
    } else {
      const plan = V.planSession(rec.nxt, rec.mode === 'retorno' ? 'retorno' : 'normal');
      const T = St.core.split.tpl[rec.nxt];
      const muscles = [...new Set(plan.items.flatMap(it => EXMAP[it.ex].prim.map(m => V.MUSCLE_GROUP[m]).filter(Boolean)))];
      const doneToday = rec.doneToday.length;
      const head = doneToday ? `<div class="hero-k">Treino de hoje concluído ✓</div><h2>${esc(rec.doneToday[0].nome)}</h2><p>Próximo da sequência: <b>${esc(T.nome)}</b>. Descanse e volte no próximo dia planejado.</p>`
        : rec.planned ? `<div class="hero-k">Treino recomendado para hoje</div><h2>${esc(T.nome)}</h2><p>${esc(T.foco)}</p>`
          : `<div class="hero-k">Dia de descanso planejado</div><h2>Recuperação ativa</h2><p>Sugestão: 20–30 min de bicicleta em intensidade moderada, ou descanso. Se preferir treinar, o próximo da sequência é <b>${esc(T.nome)}</b>.</p>`;
      const ds = doneToday ? rec.doneToday[rec.doneToday.length - 1] : null;
      if (ds) hero = `<section class="hero calm">${head}<div class="hero-stats"><span>${ds.setsDone} séries</span><span>${fmtN(ds.volume)} kg·reps</span><span>${ds.durMin} min</span></div><div class="row"><button class="btn ghost inv-g" data-a="viewSess" data-id="${ds.id}">Ver resumo</button><button class="btn ghost inv-g" data-a="previewTpl" data-t="${rec.nxt}">Próxima ficha</button></div></section>`;
      else hero = `<section class="hero ${!rec.planned ? 'calm' : ''}">${head}
        <div class="hero-stats"><span>${I('clock')} ~${plan.est} min</span><span>${plan.items.length} exercícios</span>${rec.mode === 'retorno' ? '<span class="pill">Retorno</span>' : ''}</div>
        <div class="chips">${muscles.map(m => `<span class="chip sm">${m}</span>`).join('')}</div>
        <div class="row"><button class="btn big inv" data-a="startFlow" data-t="${rec.nxt}">${I('play')} ${rec.planned ? 'Começar treino' : 'Treinar assim mesmo'}</button><button class="btn ghost inv-g" data-a="previewTpl" data-t="${rec.nxt}">Ver ficha</button></div>
        ${rec.reasons.map(r => `<p class="why">${esc(r)}</p>`).join('')}</section>`;
    }
    // semana
    const ws = V.weekStart(t); let wk = '';
    for (let i = 0; i < 7; i++) {
      const d = V.addDays(ws, i), wd = V.pdate(d).getDay(); const done = St.sessions.filter(s => s.date === d); const pl = P.dias.includes(wd); const cd = St.core.cardio.filter(c => c.date === d).reduce((n, c) => n + c.min, 0);
      wk += `<div class="wd ${d === t ? 'today' : ''} ${done.length ? 'done' : ''} ${pl ? 'pl' : ''}"><span>${DOW[wd]}</span><b>${V.pdate(d).getDate()}</b><i>${done.length ? I('check') : pl ? '•' : ''}</i>${cd ? `<em>${cd}′</em>` : ''}</div>`;
    }
    const cMin = St.core.cardio.filter(c => c.date >= ws).reduce((n, c) => n + c.min, 0);
    const meta = P.cardioMeta || 150;
    const lastS = St.sessions[St.sessions.length - 1];
    return `<header class="top"><div><div class="mut cap">${dt}</div><h1>${P.nome ? 'Olá, ' + esc(P.nome) : 'Vetor'}</h1></div><span class="sync ${St.cloud.status}" data-a="goPerfilDados">${syncTxt()}</span></header>
      ${hero}
      ${reviewCard()}
      ${SA && St.sessions.length && (!St.core.lastBackup || V.daysBetween(St.core.lastBackup, t) >= 14) ? `<div class="alert warn">${I('alert')}<p>Seus dados ficam só neste aparelho. ${St.core.lastBackup ? `Último backup em ${fmtD(St.core.lastBackup)}.` : 'Você ainda não fez backup.'} <button class="lnk" data-a="exportDl">Baixar backup agora</button></p></div>` : ''}
      ${rec.alerts.map(al => `<div class="alert ${al.lvl}">${I(al.lvl === 'bad' || al.lvl === 'warn' ? 'alert' : 'info')}<p>${esc(al.t)}</p></div>`).join('')}
      <section class="card"><div class="row sb"><h3>Esta semana</h3><span class="mut">${rec.weekDone} de ${rec.plannedWeek} treinos</span></div>${St.core.cycle ? `<p class="mut sm">Ciclo ${St.core.cycle.n} · ${(() => { const wk = Math.max(1, Math.floor(V.daysBetween(St.core.cycle.start, t) / 7) + 1), mx = P.cicloSemanas || 6; return wk > mx ? `revisão disponível (semana ${wk})` : `semana ${wk} de ${mx}`; })()}${St.core.cycle.deloadUntil && t <= St.core.cycle.deloadUntil ? ' · semana leve' : ''}</p>` : ''}<div class="week">${wk}</div></section>
      <section class="card"><div class="row sb"><h3>${I('bike')} Atividade aeróbica</h3><span class="mut num">${cMin} / ${meta} min</span></div>
        <div class="bar-p"><i style="width:${Math.min(100, cMin / meta * 100)}%"></i></div>
        <p class="mut sm">A OMS recomenda 150–300 min/semana de atividade aeróbica moderada (ou 75–150 min vigorosa) além do fortalecimento muscular. Quatro sessões de musculação de 30 min sozinhas não cobrem essa meta.</p>
        <button class="btn ghost" data-a="addCardio">${I('plus')} Registrar cardio</button></section>
      <section class="card two"><div><span class="mut sm">Sessões concluídas</span><b class="big num">${St.sessions.length}</b></div><div><span class="mut sm">Último treino</span><b class="num">${lastS ? esc(lastS.nome) + ' · ' + fmtD(lastS.date) : '—'}</b></div></section>`;
  }
  function reviewCard() {
    if (St.active) return '';
    const rv = Cycle.review(); const c = St.core.cycle; if (!rv || !rv.props.length) return '';
    const nSw = rv.props.filter(p => p.kind === 'swap').length, nRp = rv.props.filter(p => p.kind === 'reps').length;
    return `<section class="card rv"><div class="row sb"><h3>${I('swap')} ${rv.due ? `Revisão do ciclo ${c.n}` : 'Ajustes sugeridos'}</h3><span class="pill">${rv.props.length}</span></div>
      <p class="sm">${rv.due ? `Seu ciclo completou ${Math.floor(rv.weeks)} semanas. Há sugestões de troca de exercícios (${nSw}), de faixas de repetições (${nRp})${rv.props.some(p => p.kind === 'deload') ? ' e de semana leve' : ''}.` : `Exercício(s) sem progresso nas últimas sessões: ${[...new Set(rv.props.map(p => EXMAP[p.ex].nome))].join(', ')}.`}</p>
      <button class="btn" data-a="review">Ver sugestões</button></section>`;
  }
  function syncTxt() { const s = St.cloud.status; return s === 'nuvem' ? 'Salvo na sua conta' : s === 'sincronizando' ? 'Sincronizando…' : s === 'erro' ? 'Erro de sincronização' : s === 'offline' ? 'Offline · salvo no aparelho' : 'Salvo neste aparelho'; }

  // ---------- TREINO ----------
  function vTreino() {
    if (St.active) return vLive();
    const order = St.core.split.order; const sel = previewTpl || V.nextTpl();
    const plan = V.planSession(sel, 'normal');
    return `<header class="top"><div><div class="mut cap">Treino</div><h1>${esc(plan.nome)}</h1></div></header>
      <div class="seg scroll">${order.map(k => `<button class="${k === sel ? 'on' : ''}" data-a="previewTpl" data-t="${k}">${esc(St.core.split.tpl[k].nome)}${k === V.nextTpl() ? ' ·  próximo' : ''}</button>`).join('')}</div>
      <section class="card"><p class="mut">${esc(plan.foco)}</p><div class="hero-stats dark"><span>${I('clock')} ~${plan.est} min</span><span>${plan.items.length} exercícios</span><span>${plan.items.reduce((n, i) => n + i.sets, 0)} séries</span></div>
      ${plan.estFull > plan.est ? `<p class="sm mut">Completa: ~${plan.estFull} min. Os itens marcados “se houver tempo” ficam pendentes se o tempo acabar.</p>` : ''}
      ${plan.notes.length ? `<div class="alert info">${I('info')}<p>${plan.notes.map(esc).join('<br>')}</p></div>` : ''}
      ${groupsOf(plan.items).map(g => `<div class="grp">${g.length > 1 ? `<div class="grp-h">Bi-set ${g[0].pair}: alterne as séries, descanse ao fim de cada rodada</div>` : ''}${g.map(it => planRow(it)).join('')}</div>`).join('')}
      <button class="btn big" data-a="startFlow" data-t="${sel}">${I('play')} Iniciar ${esc(plan.nome)}</button></section>
      <p class="mut sm pad">A ordem da divisão pode ser alterada em Perfil → Divisão de treino.</p>`;
  }
  function planRow(it) {
    const ex = EXMAP[it.ex]; const sg = V.suggest(it.ex, it.reps, 'normal');
    return `<div class="prow" data-a="openEx" data-id="${it.ex}"><div class="mini">${Fig.render(ILL_EX(it.ex), 0)}</div><div class="grow"><b>${esc(ex.nome)}</b><span class="mut sm">${it.sets} × ${it.reps[0]}–${it.reps[1]} ${unitOf(ex)} · descanso ${restTxt(it.rest)}${sg.w ? ` · ${sg.w} kg` : ''}</span>${it.optional ? '<span class="pill sm">Se houver tempo</span>' : ''}${it.pendPrev ? '<span class="pill warn sm">Pendente da última vez</span>' : ''}</div>${I('chev', 'mut')}</div>`;
  }
  function groupsOf(items) {
    const m = new Map(); items.forEach((it, i) => { const k = it.pair || ('_' + i); if (!m.has(k)) m.set(k, []); m.get(k).push(Object.assign({ _i: i }, it)); });
    return [...m.values()].sort((a, b) => Math.min(...a.map(x => x.pri === 0 ? 0 : 1)) - Math.min(...b.map(x => x.pri === 0 ? 0 : 1)));
  }
  function nextStep(a) {
    for (const g of groupsOf(a.items)) {
      const its = g.map(x => a.items[x._i]).filter(x => x.status !== 'skipped' && !x.closed);
      const mx = Math.max(0, ...its.map(x => x.sets.length));
      for (let r = 0; r < mx; r++) for (const x of its) if (x.sets[r] && !x.sets[r].done) return { it: x, r };
    }
    return null;
  }
  function vLive() {
    const a = St.active; const tot = a.items.reduce((n, i) => n + (i.status === 'skipped' ? 0 : i.sets.length), 0), dn = a.items.reduce((n, i) => n + i.sets.filter(s => s.done).length, 0);
    return `<header class="top live"><div><div class="mut cap">${a.mode === 'reduzido' ? 'Sessão reduzida' : a.mode === 'retorno' ? 'Sessão de retorno' : a.mode === 'deload' ? 'Semana leve' : 'Treino de hoje'}</div><h1>${esc(a.nome)}</h1></div><div class="timer num" id="elapsed">${fmtMin(V.elapsedMs() / 1000)}</div></header>
      <div class="sticky-p"><div class="bar-p"><i style="width:${tot ? dn / tot * 100 : 0}%"></i></div><span class="mut sm">${dn}/${tot} séries · ${a.items.filter(i => i.status === 'done').length}/${a.items.length} exercícios</span></div>
      ${a.notes && a.notes.length ? `<div class="alert info">${I('info')}<p>${a.notes.map(esc).join('<br>')}</p></div>` : ''}
      <section class="card ex ${a.warm ? 'is-done' : ''}"><div class="row sb"><div><b>Aquecimento</b><p class="mut sm">3–5 min de bicicleta leve + 1–2 séries de aproximação no primeiro exercício (≈50% e 75% da carga de trabalho).</p></div><button class="tick ${a.warm ? 'on' : ''}" data-a="warm" aria-label="Concluir aquecimento">${I('check')}</button></div></section>
      ${groupsOf(a.items).map(g => `<div class="grp">${g.length > 1 ? `<div class="grp-h">Bi-set ${g[0].pair}: ${g.map(x => esc(EXMAP[x.ex].nome)).join(' ⇄ ')}</div>` : ''}${g.map(x => liveCard(x._i)).join('')}</div>`).join('')}
      <section class="card"><b>${I('bike')} Bicicleta ao final (opcional)</b><p class="mut sm">Se sobrar tempo, 5–10 min em ritmo moderado contam para sua meta aeróbica semanal.</p><label class="fld inl">Minutos <input type="number" inputmode="numeric" min="0" max="180" value="${esc(a.cardioMin)}" data-i="cardioMin"></label></section>
      <div class="row stack"><button class="btn big" data-a="finish">${I('check')} Finalizar treino</button><button class="btn ghost" data-a="pause">Pausar e sair (continua depois)</button><button class="btn ghost bad-t" data-a="discard">Descartar sessão</button></div>`;
  }
  function liveCard(i) {
    const a = St.active, it = a.items[i], ex = EXMAP[it.ex];
    const sg = V.suggest(it.ex, it.reps, a.mode);
    const recs = V.records(it.ex); const last = recs[recs.length - 1];
    const allDone = it.sets.length && it.sets.every(s => s.done);
    const u = unitOf(ex);
    if (it.status === 'skipped') return `<section class="card ex skipped"><div class="row sb"><div><b>${esc(ex.nome)}</b><p class="mut sm">Pulado — ficará como pendente.</p></div><button class="btn ghost sm" data-a="unskip" data-i="${i}">Desfazer</button></div></section>`;
    if (it.closed) {
      const sum = it.sets.filter(s => s.done).map(s => ex.bw && !+s.w ? `${s.r}` : `${s.w}×${s.r}`).join(' · ');
      return `<section class="card ex is-done"><div class="row sb"><div><b>${I('check', 'ok')} ${esc(ex.nome)}</b><p class="mut sm num">${sum}${it.rir != null ? ' · ' + V.RIR.find(r => r[0] === it.rir)[1] : ''}${it.pain ? ' · dor registrada' : ''}</p></div><button class="btn ghost sm" data-a="reopen" data-i="${i}">Editar</button></div></section>`;
    }
    let sug = '';
    if (sg.msg) {
      const pending = (sg.kind === 'subir' || sg.kind === 'reduzir') && !sg.decided;
      sug = `<div class="sug ${sg.kind}"><p>${esc(sg.msg)}</p>${pending ? `<div class="row wrap"><button class="btn sm" data-a="dec" data-i="${i}" data-c="aceita">Aceitar ${sg.nw} kg</button><button class="btn ghost sm" data-a="dec" data-i="${i}" data-c="mantida">Manter ${sg.from} kg</button><label class="fld inl sm">Ajustar <input type="number" step="0.5" inputmode="decimal" id="adj${i}" value="${sg.nw}"><button class="btn ghost sm" data-a="dec" data-i="${i}" data-c="ajustada">OK</button></label></div>` : sg.decided ? `<p class="sm mut">Decisão: ${sg.decided} (${sg.w} kg).</p>` : ''}</div>`;
    }
    const rows = it.sets.map((s, k) => {
      const prev = last && last.sets[k] ? (ex.bw && !last.sets[k].w ? `${last.sets[k].r}` : `${last.sets[k].w}×${last.sets[k].r}`) : '—';
      return `<div class="srow ${s.done ? 'on' : ''}"><span class="sn">${k + 1}</span><span class="prev num">${prev}</span>
        <input class="num" type="number" inputmode="decimal" step="0.5" min="0" placeholder="${ex.bw ? '+kg' : 'kg'}" value="${esc(s.w)}" data-i="setW" data-x="${i}" data-k="${k}" aria-label="Carga série ${k + 1}">
        <input class="num" type="number" inputmode="numeric" min="0" placeholder="${it.reps[0]}–${it.reps[1]}" value="${esc(s.r)}" data-i="setR" data-x="${i}" data-k="${k}" aria-label="${u} série ${k + 1}">
        <button class="tick ${s.done ? 'on' : ''}" data-a="tick" data-i="${i}" data-k="${k}" aria-label="Concluir série ${k + 1}">${I('check')}</button></div>`;
    }).join('');
    const fin = allDone || it.finishing ? `<div class="fin"><b>Como foi?</b><div class="chips">${V.RIR.map(r => `<button class="chip ${it.rir === r[0] ? 'on' : ''}" data-a="rir" data-i="${i}" data-v="${r[0]}">${r[1]} <small>${r[2]}</small></button>`).join('')}</div>
      <div class="chips"><button class="chip ${it.tech ? 'on' : ''}" data-a="tech" data-i="${i}" data-v="1">Técnica sólida</button><button class="chip ${!it.tech ? 'on' : ''}" data-a="tech" data-i="${i}" data-v="0">Técnica insegura</button><button class="chip ${it.pain ? 'on bad' : ''}" data-a="pain" data-i="${i}">Senti dor</button></div>
      ${it.pain ? `<div class="alert bad">${I('alert')}<p>Dor aguda, em pontada, que irradia ou com formigamento: interrompa o exercício. O app vai tirar este exercício das próximas recomendações até você liberar. Se persistir, procure um profissional de saúde.</p></div><label class="fld">Região <select data-i="painReg" data-x="${i}"><option value="">Selecione</option>${V.REGIONS.map(([k, n]) => `<option value="${k}" ${it.painReg === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}
      <label class="fld">Observações <textarea rows="2" data-i="note" data-x="${i}" placeholder="Ex.: pegada mais fechada, banco na 3ª posição">${esc(it.note)}</textarea></label>
      <button class="btn" data-a="closeEx" data-i="${i}">${I('check')} Concluir exercício</button></div>` : '';
    const letter = it.pair ? it.pair : '';
    return `<section class="card ex" id="ex${i}"><div class="row sb top-al"><button class="exn" data-a="openEx" data-id="${it.ex}"><span class="mini">${Fig.render(ILL_EX(it.ex), 0)}</span><span><b>${esc(ex.nome)}</b><span class="mut sm">${it.sets.length} × ${it.reps[0]}–${it.reps[1]} ${u} · descanso ${restTxt(it.rest)} · ${letter ? 'bi-set ' + letter : 'série simples'}</span></span></button>
      <div class="acts"><button class="icb" data-a="swap" data-i="${i}" aria-label="Trocar exercício">${I('swap')}</button><button class="icb" data-a="skip" data-i="${i}" aria-label="Pular exercício">${I('skip')}</button></div></div>
      ${it.optional ? '<span class="pill sm">Se houver tempo</span>' : ''}${it.pendPrev ? '<span class="pill warn sm">Pendente da última sessão</span>' : ''}${it.sub ? `<span class="pill sm">Substitui ${esc(EXMAP[it.sub.from].nome)}</span>` : ''}
      ${sug}
      <div class="shead"><span>Série</span><span>Anterior</span><span>${ex.bw ? 'Carga extra' : 'kg'}</span><span>${u}</span><span></span></div>${rows}
      <div class="row sb"><div class="row"><button class="btn ghost sm" data-a="addSet" data-i="${i}">${I('plus')} Série</button><button class="btn ghost sm" data-a="rmSet" data-i="${i}">${I('minus')} Série</button></div>${!allDone && !it.finishing ? `<button class="btn ghost sm" data-a="finishing" data-i="${i}">Encerrar exercício</button>` : ''}</div>${fin}</section>`;
  }

  // ---------- EXERCÍCIOS ----------
  function vEx() {
    const q = exQuery.trim().toLowerCase();
    const list = EXS.filter(e => (exFilter === 'Todos' || e.grupo === exFilter) && (!q || e.nome.toLowerCase().includes(q) || e.grupo.toLowerCase().includes(q)));
    return `<header class="top"><div><div class="mut cap">Biblioteca ilustrada</div><h1>Exercícios</h1></div></header>
      <input class="search" type="search" placeholder="Buscar exercício ou grupo" value="${esc(exQuery)}" data-i="exq" aria-label="Buscar">
      <div class="seg scroll">${['Todos', ...V.GROUPS].map(g => `<button class="${g === exFilter ? 'on' : ''}" data-a="exf" data-g="${g}">${g}</button>`).join('')}</div>
      <div class="exgrid">${list.map(e => { const av = V.avail(e.id); return `<button class="excard" data-a="openEx" data-id="${e.id}"><span class="fig-s">${Fig.render(ILL_EX(e.id), e.id === 'prancha' ? 0 : 1)}</span><b>${esc(e.nome)}</b><span class="mut sm">${e.grupo} · ${e.tipo}</span>${!av.ok ? `<span class="pill sm warn">${esc(av.why)}</span>` : ''}</button>`; }).join('') || '<p class="mut">Nenhum exercício encontrado.</p>'}</div>`;
  }
  function ILL_EX(id) { const e = EXMAP[id], il = ILL[id]; if (!il) return { nome: e.nome, poses: [{ h: [118, 102] }, { h: [118, 102] }, { h: [118, 102] }], props: [] }; if (!il.nome) { il.nome = e.nome; il.view = il.view || 'side'; } return il; }
  function openEx(id) {
    const e = EXMAP[id], il = ILL_EX(id); const av = V.avail(id); const recs = V.records(id);
    figState = { id, phase: 0, play: !il.static, t: 0, last: 0 };
    const labels = il.static ? il.labels : ['1 · Posição inicial', '2 · Meio do movimento', '3 · Fim da amplitude'];
    const steps = [['Posição do corpo', e.exec.corpo], ['Mãos e pés', e.exec.maos], ['Coluna', e.exec.coluna], ['Início', e.exec.inicio], ['Descida / retorno (excêntrica)', e.exec.desc], ['Subida / esforço (concêntrica)', e.exec.sub], ['Respiração', e.exec.resp], ['Finalização', e.exec.fim]];
    const eqN = e.eq.length ? e.eq.map(k => V.EQUIP.find(x => x[0] === k)[1]).join(', ') : 'Nenhum (peso corporal)';
    const hist = recs.slice(-5).reverse();
    const sh = $('#sheet');
    sh.innerHTML = `<div class="sh-in" role="dialog" aria-label="${esc(e.nome)}"><header class="sh-top"><button class="icb" data-a="closeSheet" aria-label="Fechar">${I('back')}</button><div><div class="mut cap">${e.grupo} · ${e.tipo}</div><h2>${esc(e.nome)}</h2></div></header>
      ${!av.ok ? `<div class="alert warn">${I('alert')}<p>${esc(av.why)}.</p></div>` : ''}
      <section class="player"><div class="figbig" id="figbig"></div>
        <div class="phases">${[0, 1, 2].map(p => `<button class="ph ${!figState.play && figState.phase === p ? 'on' : ''}" data-a="phase" data-p="${p}"><span class="thumb">${Fig.render(il, p, { arrows: il.static ? 0 : p === 1 ? 'down' : p === 2 ? 'up' : 0, mark: (il.marks || [])[p] })}</span><small>${labels[p]}</small></button>`).join('')}</div>
        <div class="row sb"><p class="cap-t" id="figcap"></p>${il.static && !il.crank ? '' : `<button class="btn ghost sm" data-a="figPlay" id="figbtn">${I(figState.play ? 'pause' : 'play')} ${figState.play ? 'Pausar' : 'Animar'}</button>`}</div>
        ${il.arrows ? `<p class="sm mut">Seta azul: direção do movimento. ${esc(il.arrows[0])} (2) → ${esc(il.arrows[1])} (3).</p>` : ''}</section>
      <section class="card"><h3>Músculos envolvidos</h3><div class="mapwrap">${Fig.muscleMap(e.prim, e.sec)}<div><p><span class="lg p"></span><b>Principal:</b> ${e.prim.map(m => V.MUSCLES[m]).join(', ')}</p>${e.sec.length ? `<p><span class="lg s"></span><b>Secundários:</b> ${e.sec.map(m => V.MUSCLES[m]).join(', ')}</p>` : ''}</div></div></section>
      <section class="card"><h3>Identificação</h3><dl class="dl"><dt>Grupo principal</dt><dd>${e.grupo}</dd><dt>Secundários</dt><dd>${e.sec.length ? e.sec.map(m => V.MUSCLES[m]).join(', ') : '—'}</dd><dt>Equipamentos</dt><dd>${eqN}</dd><dt>Classificação</dt><dd>${e.tipo === 'cardio' ? 'Aeróbico' : e.tipo === 'composto' ? 'Composto (multiarticular)' : 'Isolado (monoarticular)'}</dd><dt>Faixa usual</dt><dd>${e.reps[0]}–${e.reps[1]} ${unitOf(e)}${e.porLado ? ' por lado' : ''} · descanso: padrão do seu perfil (${restTxt(St.core.profile ? St.core.profile.descanso || 60 : 60)})</dd></dl></section>
      <section class="card"><h3>Execução passo a passo</h3><ol class="steps">${steps.map(([k, v]) => `<li><b>${k}</b><span>${esc(v)}</span></li>`).join('')}</ol></section>
      <section class="card"><h3>Erros comuns</h3><ul class="errs">${e.erros.map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ul></section>
      <section class="card"><h3>Riscos</h3><ul class="bul">${e.riscos.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
        <div class="split2"><div class="okbox"><b>Desconforto comum</b><p>Queimação muscular durante a série, cansaço, respiração acelerada que normaliza no descanso, dor muscular tardia leve a moderada 24–72 h depois.</p></div><div class="badbox"><b>Interrompa o exercício</b><p>Dor aguda ou em pontada, dor na articulação, dor que irradia, formigamento ou dormência, tontura, dor ou aperto no peito, falta de ar desproporcional, palpitações.</p></div></div></section>
      <section class="card"><h3>Dicas de segurança</h3><ul class="bul">${e.dicas.map(r => `<li>${esc(r)}</li>`).join('')}<li>Técnica antes de carga: aumente o peso apenas quando a execução estiver consistente.</li></ul></section>
      ${e.alts.length ? `<section class="card"><h3>Alternativas na sua academia</h3><div class="chips">${e.alts.map(x => { const a2 = V.avail(x); return `<button class="chip ${a2.ok ? '' : 'dim'}" data-a="openEx" data-id="${x}">${esc(EXMAP[x].nome)}${a2.ok ? '' : ' · indisponível'}</button>`; }).join('')}</div></section>` : ''}
      <section class="card"><h3>Seu histórico</h3>${hist.length ? `<ul class="hist">${hist.map(r => `<li><span>${fmtD(r.date)}</span><span class="num">${r.sets.map(s => (s.w ? s.w + '×' : '') + s.r).join(' · ')}</span></li>`).join('')}</ul>` : '<p class="mut">Ainda sem registros deste exercício.</p>'}</section>
      <p class="mut sm pad">Conteúdo educativo. Não substitui avaliação presencial de profissional de educação física ou de saúde.</p></div>`;
    sh.classList.add('on'); sh.scrollTop = 0; document.body.classList.add('lock');
    if (location.hash !== '#ex-' + id) history.replaceState(null, '', '#ex-' + id);
    drawFig(); cancelAnimationFrame(openEx.raf); openEx.raf = requestAnimationFrame(animFig);
  }
  function drawFig() {
    if (!figState) return; const il = ILL_EX(figState.id); const box = $('#figbig'); if (!box) return;
    const cap = $('#figcap');
    if (figState.play) {
      if (il.crank) box.innerHTML = Fig.render(il, { crank: figState.t * 120 });
      else { const c = figState.t % 4; const v = c < 2 ? c : 4 - c; const e = v < 1 ? v : v; box.innerHTML = Fig.render(il, Math.min(1.999, e)); }
      if (cap) cap.textContent = il.crank ? 'Pedalada contínua' : 'Animação do movimento completo';
    } else {
      const p = figState.phase; box.innerHTML = Fig.render(il, p, { arrows: il.static ? 0 : p === 1 ? 'down' : p === 2 ? 'up' : 0, mark: (il.marks || [])[p] });
      if (cap) cap.textContent = il.static ? il.labels[p] : ['Posição inicial', 'Meio do movimento — ' + (il.arrows || [''])[0], 'Fim da amplitude — em seguida: ' + (il.arrows || ['', ''])[1]][p];
    }
  }
  function animFig(ts) {
    if (!figState || !$('#sheet').classList.contains('on')) return;
    if (figState.play && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const dt = figState.last ? (ts - figState.last) / 1000 : 0; figState.t += dt * (ILL_EX(figState.id).crank ? 1.4 : 0.9); drawFig(); }
    figState.last = ts; openEx.raf = requestAnimationFrame(animFig);
  }

  // ---------- EVOLUÇÃO ----------
  function vEvo() {
    const P = St.core.profile; const { from, list } = V.inPeriod(evoDays);
    const vol = list.reduce((n, s) => n + s.volume, 0);
    const weeks = Math.max(1, evoDays / 7);
    const startD = from < St.core.createdAt ? St.core.createdAt : from;
    let planned = 0; for (let d = startD; d <= V.today(); d = V.addDays(d, 1)) if (P.dias.includes(V.pdate(d).getDay())) planned++;
    const reg = planned ? Math.min(100, Math.round(list.length / planned * 100)) : null;
    const cardio = St.core.cardio.filter(c => c.date >= from).reduce((n, c) => n + c.min, 0);
    const exIds = [...new Set(St.sessions.flatMap(s => s.items.filter(i => i.sets.some(x => x.done && +x.w > 0)).map(i => i.ex)))];
    if (!evoEx || !exIds.includes(evoEx)) evoEx = exIds[0] || null;
    const ws = V.weeklySets(7), pws = V.plannedWeeklySets();
    const groups = V.GROUPS.filter(g => g !== 'Cardio');
    const strength = exIds.map(id => { const r = V.records(id).filter(x => x.date >= from && x.sets.some(s => s.w > 0)); if (r.length < 2) return null; const best = rr => Math.max(...rr.sets.map(s => V.e1rm(s.w, s.r))); const a = best(r[0]), b = best(r[r.length - 1]); return { id, a, b, d: (b - a) / a * 100 }; }).filter(Boolean).sort((x, y) => y.d - x.d);
    const meds = St.core.medidas.slice().sort((a, b) => a.date < b.date ? -1 : 1);
    const empty = !St.sessions.length;
    return `<header class="top"><div><div class="mut cap">Acompanhamento</div><h1>Minha Evolução</h1></div></header>
      <div class="seg">${[[7, '7 dias'], [30, '30 dias'], [90, '90 dias'], [365, '12 meses']].map(([d, l]) => `<button class="${d === evoDays ? 'on' : ''}" data-a="evoD" data-d="${d}">${l}</button>`).join('')}</div>
      ${empty ? '<div class="empty"><b>Sem dados ainda</b><p class="mut">Os gráficos usam apenas os treinos que você registrar. Conclua sua primeira sessão para começar a acompanhar.</p></div>' : ''}
      <section class="kpis"><div><span>Sessões</span><b class="num">${list.length}</b></div><div><span>Média/semana</span><b class="num">${(list.length / weeks).toFixed(1).replace('.', ',')}</b></div><div><span>Regularidade</span><b class="num">${reg == null ? '—' : reg + '%'}</b><small>${planned} planejadas</small></div><div><span>Volume</span><b class="num">${fmtN(vol)}</b><small>kg × reps</small></div><div><span>Cardio</span><b class="num">${cardio}</b><small>min no período</small></div></section>
      ${vAnalysis()}
      ${vBio()}
      ${list.length ? `<section class="card"><h3>Volume por ${evoDays > 30 ? 'semana' : 'sessão'}</h3><p class="mut sm">Soma de carga × repetições das séries concluídas (exercícios com carga externa).</p>${chartBox('chVol')}</section>
      <section class="card"><h3>Treinos por semana</h3><p class="mut sm">Linha tracejada: dias planejados no seu perfil.</p>${chartBox('chFreq', 170)}</section>` : ''}
      <section class="card"><h3>Cargas e repetições por exercício</h3>${exIds.length ? `<select class="sel" data-i="evoEx">${exIds.map(id => `<option value="${id}" ${id === evoEx ? 'selected' : ''}>${esc(EXMAP[id].nome)}</option>`).join('')}</select>
        <div class="legend"><span><i class="lg0"></i>Maior carga da sessão (kg)</span><span><i class="lg1"></i>1RM estimado (Epley) — estimativa, não medição</span></div>${chartBox('chEx')}${chartBox('chReps', 150)}<p class="mut sm">Abaixo: total de repetições nas séries concluídas da sessão.</p>` : '<p class="mut">Registre cargas nos treinos para ver a evolução por exercício.</p>'}</section>
      ${strength.length ? `<section class="card"><h3>Desenvolvimento de força (estimado)</h3><p class="mut sm">Variação do 1RM estimado entre a primeira e a última sessão do período. É um cálculo a partir das suas séries, não um teste de força.</p><ul class="hist">${strength.slice(0, 8).map(s => `<li><span>${esc(EXMAP[s.id].nome)}</span><span class="num ${s.d >= 0 ? 'ok' : 'bad-t'}">${V.r1(s.a)} → ${V.r1(s.b)} kg (${s.d >= 0 ? '+' : ''}${V.r1(s.d)}%)</span></li>`).join('')}</ul></section>` : ''}
      <section class="card"><h3>Séries por grupo muscular</h3><p class="mut sm">Últimos 7 dias (realizado) vs. planejado por semana. Músculos secundários contam meia série. Revisões indicam relação dose-resposta entre volume semanal e hipertrofia, com ~10 séries/semana ou mais associadas a ganhos maiores; o ideal varia por pessoa.</p>
        <div class="gs">${groups.map(g => { const d = ws[g] || 0, p = pws[g] || 0, mx = Math.max(16, p, d); return `<div class="gsr"><span>${g}</span><div class="gbar"><i style="width:${d / mx * 100}%"></i><em style="left:${p / mx * 100}%"></em></div><b class="num">${fmtN(V.r1(d))} / ${fmtN(V.r1(p))}</b></div>`; }).join('')}</div></section>
      <section class="card"><h3>Medidas corporais</h3><p class="mut sm">Opcional. Registre quando quiser; apenas valores informados por você aparecem aqui.</p>
        <form class="medf" data-f="med"><label class="fld">Data <input type="date" name="date" value="${V.today()}" max="${V.today()}"></label>${[['peso', 'Peso (kg)'], ['cintura', 'Cintura (cm)'], ['quadril', 'Quadril (cm)'], ['peito', 'Peito (cm)'], ['braco', 'Braço (cm)']].map(([k, l]) => `<label class="fld">${l}<input type="number" step="0.1" inputmode="decimal" name="${k}"></label>`).join('')}<button class="btn" type="submit">${I('plus')} Salvar medidas</button></form>
        ${meds.length ? `<div class="seg sm">${['peso', 'cintura', 'quadril', 'peito', 'braco'].map(k => `<button class="${k === evoMed ? 'on' : ''}" data-a="evoM" data-k="${k}">${k === 'braco' ? 'braço' : k}</button>`).join('')}</div>${chartBox('chMed', 170)}
        <div class="scroll"><table class="tbl"><thead><tr><th>Data</th><th>Peso</th><th>Cintura</th><th>Quadril</th><th>Peito</th><th>Braço</th><th></th></tr></thead><tbody>${meds.slice().reverse().map(m => `<tr><td>${fmtD(m.date)}</td>${['peso', 'cintura', 'quadril', 'peito', 'braco'].map(k => `<td class="num">${m[k] ?? '—'}</td>`).join('')}<td><button class="icb sm" data-a="delMed" data-id="${m.id}" aria-label="Excluir">${I('x')}</button></td></tr>`).join('')}</tbody></table></div>` : ''}</section>
      <section class="card"><h3>Histórico de sessões</h3>${St.sessions.length ? `<ul class="slist">${St.sessions.slice().reverse().slice(0, 60).map(s => `<li><button data-a="viewSess" data-id="${s.id}"><span><b>${esc(s.nome)}</b><small class="mut">${fmtD(s.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</small></span><span class="num mut">${s.setsDone} séries · ${s.durMin} min</span></button></li>`).join('')}</ul>` : '<p class="mut">Nenhuma sessão concluída.</p>'}</section>`;
  }
  function vAnalysis() {
    const A = Bio.analyze(evoDays);
    const lifts = A.lifts.slice(0, 6);
    return `<section class="card an"><h3>Análise integrada</h3><p class="mut sm">Cruza seu desempenho nos exercícios com a composição corporal da balança no período selecionado.</p>
      ${lifts.length ? `<ul class="lifts">${lifts.map(l => `<li><b>${esc(l.nome)}</b><span class="num">1RM est. ${fmtN(l.e1)} kg${l.rel != null ? ` · ${fmtN(l.rel)}× peso` : ''}${l.perLbm != null ? ` · ${fmtN(l.perLbm)}× massa magra` : ''}${l.dPct != null ? ` · <em class="${l.dPct > 0 ? 'ok' : l.dPct < 0 ? 'bad-t' : ''}">${l.dPct > 0 ? '+' : ''}${fmtN(l.dPct)}%</em>` : ''}</span></li>`).join('')}</ul><p class="mut sm">Força relativa = 1RM estimado ÷ peso corporal (ou ÷ massa magra) mais próximo da data do treino.</p>` : '<p class="mut sm">Registre cargas nos exercícios principais para calcular força relativa.</p>'}
      ${A.idx.length ? `<div class="idx">${A.idx.map(i => `<div><span>${esc(i.k)}</span><b class="num">${fmtN(i.v)}</b><small class="mut">${esc(i.extra)}</small></div>`).join('')}</div>` : ''}
      ${A.deltas.length ? `<div class="deltas">${A.deltas.map(x => `<span>${esc(x.label)} <b class="num">${x.d > 0 ? '+' : ''}${fmtN(x.d)}${x.unit === '%' ? ' p.p.' : ' ' + x.unit}</b></span>`).join('')}</div>` : ''}
      ${A.notes.length ? `<ul class="bul sm">${A.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
      <p class="mut sm">Valores da balança são estimativas por bioimpedância e variam com hidratação, horário e alimentação: compare medições feitas nas mesmas condições.</p>
      <div class="row wrap"><button class="btn" data-a="exportPdf">Exportar relatório (PDF)</button><button class="btn ghost" data-a="copyReport">Copiar resumo</button></div><p class="mut sm">O relatório cobre o período selecionado acima (${evoDays === 365 ? '12 meses' : evoDays + ' dias'}).</p></section>`;
  }
  function vBio() {
    const bios = Bio.sorted(); const L = bios[bios.length - 1], Pv = bios[bios.length - 2];
    const key = ['peso', 'gordura_pct', 'lbm_kg', 'mme_kg', 'gordura_kg', 'agua_pct', 'visceral'];
    const lbl = k => Bio.FMAP[k][1] + (Bio.FMAP[k][2] ? ` (${Bio.FMAP[k][2]})` : '');
    return `<section class="card"><h3>Composição corporal (balança)</h3><p class="mut sm">${SA ? 'Anexe a foto ou captura de tela da sua balança para preencher os valores com ela à vista. A imagem não fica armazenada.' : 'Envie a foto ou captura de tela da sua balança: os valores são lidos automaticamente e você confere antes de salvar. A imagem não fica armazenada.'}</p>
      <div class="row wrap"><label class="btn">${I('plus')} Importar foto da balança<input type="file" accept="image/*" multiple data-i="bioFile" hidden></label><button class="btn ghost" data-a="bioManual">Inserir manualmente</button></div>
      ${L ? `<div class="idx">${key.filter(k => L[k] != null).map(k => `<div><span>${esc(lbl(k))}</span><b class="num">${fmtN(L[k])}</b>${Pv && Pv[k] != null ? `<small class="mut">${L[k] - Pv[k] > 0 ? '+' : ''}${fmtN(Math.round((L[k] - Pv[k]) * 100) / 100)} desde ${fmtD(Pv.date)}</small>` : `<small class="mut">${fmtD(L.date)}</small>`}</div>`).join('')}</div>
        ${bios.length > 1 ? `<div class="seg sm scroll">${key.map(k => `<button class="${k === evoBio ? 'on' : ''}" data-a="evoB" data-k="${k}">${esc(Bio.FMAP[k][1])}</button>`).join('')}</div>${chartBox('chBio', 170)}` : ''}
        <ul class="slist">${bios.slice().reverse().slice(0, 20).map(b => `<li><button data-a="viewBio" data-id="${b.id}"><span><b>${fmtD(b.date, { day: 'numeric', month: 'short', year: 'numeric' })}</b><small class="mut">${b.origem === 'foto' ? 'importado da foto' : 'manual'}</small></span><span class="num mut">${b.peso != null ? fmtN(b.peso) + ' kg' : ''}${b.gordura_pct != null ? ' · ' + fmtN(b.gordura_pct) + '% gordura' : ''}</span></button></li>`).join('')}</ul>` : '<p class="mut sm">Nenhuma medição ainda.</p>'}</section>`;
  }
  function bioForm(vals, date, urls, origem, warn, id) {
    vals = vals || {};
    modal(`<h3>${id ? 'Editar medição' : 'Confira os valores'}</h3>${urls && urls.length ? `<div class="thumbs">${urls.map(u => `<img src="${u}" alt="Imagem da balança">`).join('')}</div>` : ''}
      ${warn ? `<div class="alert warn">${I('alert')}<p>${esc(warn)}</p></div>` : ''}${origem === 'foto' && !warn ? `<div class="alert info">${I('info')}<p>Valores lidos da imagem. Confira cada um antes de salvar; campos vazios não foram encontrados.</p></div>` : ''}
      <form data-f="bio" class="form"><input type="hidden" name="origem" value="${origem}"><input type="hidden" name="id" value="${id || ''}"><label class="fld">Data da medição<input type="date" name="date" value="${date || V.today()}" max="${V.today()}" required></label>
      <div class="bgrid">${Bio.FIELDS.map(([k, n, un]) => `<label class="fld">${esc(n)}${un ? ` (${un})` : ''}<input type="number" step="0.01" inputmode="decimal" name="${k}" value="${vals[k] ?? ''}"></label>`).join('')}</div>
      <div class="row end">${id ? `<button type="button" class="btn ghost bad-t" data-a="delBio" data-id="${id}">Excluir</button>` : ''}<button type="button" class="btn ghost" data-a="closeModal">Cancelar</button><button class="btn" type="submit">Salvar medição</button></div></form>`);
  }
  async function bioImport(files) {
    const urls = files.map(f => URL.createObjectURL(f)); const tok = {}; bioImport.cur = tok;
    if (SA) { bioForm({ altura_cm: St.core.profile.altura || '' }, null, urls, 'foto', 'Nesta versão independente não há leitura automática: digite os valores olhando a imagem acima.'); return; }
    modal(`<h3>Lendo a imagem…</h3><div class="thumbs">${urls.map(u => `<img src="${u}" alt="">`).join('')}</div><p class="mut sm">O Claude está lendo os números da balança. Pode levar alguns segundos; no primeiro uso o app pede sua autorização.</p><button class="btn ghost" data-a="closeModal">Cancelar</button>`);
    try { const r = await Bio.extract(files); if (bioImport.cur !== tok || !$('#modal').classList.contains('on')) return; const n = Object.values(r.vals).filter(v => v != null).length; bioForm(r.vals, r.data, urls, 'foto', n ? null : 'Nenhum valor foi reconhecido nesta imagem. Preencha manualmente ou tente outra foto mais nítida.'); }
    catch (e) {
      if (bioImport.cur !== tok || !$('#modal').classList.contains('on')) return;
      const m = { indisponivel: 'A leitura automática só funciona com o app aberto pelo Claude.', images_unavailable: 'Este acesso não permite enviar imagens para leitura.', not_granted: 'A leitura automática não foi autorizada.', rate_limited: 'Muitas leituras seguidas; tente novamente em instantes.', invalid_json: 'Não consegui ler os valores desta imagem.', image_rejected: 'Imagem não aceita (formato ou tamanho).' }[e && e.code] || 'Não foi possível ler a imagem.';
      bioForm({}, null, urls, 'manual', m + ' Você pode preencher os valores abaixo olhando a imagem.');
    }
  }
  function reviewModal(force) {
    const rv = Cycle.review(force); if (!rv || !rv.props.length) { toast(rv && rv.inDeload ? 'Você está na semana leve; a revisão vem depois.' : 'Nenhuma sugestão no momento.'); return; }
    A._rv = rv;
    modal(`<h3>${rv.due ? `Revisão do ciclo ${rv.cycle.n}` : 'Sugestões pelo seu desempenho'}</h3>${rv.reasons.map(r => `<p class="mut sm">${esc(r)}</p>`).join('')}
      <p class="sm">Marque o que quer aplicar. Nada muda sem sua confirmação e o histórico é mantido.</p>
      <div class="props">${rv.props.map(p => `<label class="prop"><input type="checkbox" value="${p.id}" ${p.def ? 'checked' : ''}><span><em class="tag ${p.src}">${p.src === 'desempenho' ? 'Desempenho' : 'Ciclo'}</em><b>${esc(p.title)}</b><small class="mut">${esc(p.why)}</small></span></label>`).join('')}</div>
      <div class="row stack"><button class="btn" data-a="rvApply">Aplicar selecionadas</button>${rv.due && !force ? '<button class="btn ghost" data-a="rvSnooze">Lembrar em 1 semana</button>' : ''}<button class="btn ghost" data-a="rvLater">${rv.due ? 'Fechar' : 'Dispensar estas sugestões'}</button></div>`);
  }
  function mountEvo() {
    const { from, list } = V.inPeriod(evoDays);
    if ($('#chVol')) {
      let data;
      if (evoDays > 30) { const m = new Map(); list.forEach(s => { const w = V.weekStart(s.date); m.set(w, (m.get(w) || 0) + s.volume); }); data = [...m.entries()].sort().map(([w, v]) => ({ k: fmtD(w), v, t: `Semana de ${fmtD(w)}: ${fmtN(v)} kg·reps` })); }
      else data = list.map(s => ({ k: fmtD(s.date), v: s.volume, t: `${s.nome} · ${fmtD(s.date)}: ${fmtN(s.volume)} kg·reps` }));
      drawChart($('#chVol'), 'bar', data);
      const wk = []; let w = V.weekStart(from); const P = St.core.profile;
      while (w <= V.today()) { const e = V.addDays(w, 6); const n = St.sessions.filter(s => s.date >= w && s.date <= e).length; wk.push({ k: fmtD(w), v: n, t: `Semana de ${fmtD(w)}: ${n} treino(s)` }); w = V.addDays(w, 7); }
      drawChart($('#chFreq'), 'bar', wk, { ref: P.dias.length, refLabel: `meta ${P.dias.length}` });
    }
    if ($('#chEx') && evoEx) {
      const r = V.records(evoEx).filter(x => x.date >= from);
      const pts = r.map(x => ({ x: x.endedAt, y: V.topW(x), t: `${fmtD(x.date)}: ${V.topW(x)} kg · ${x.sets.map(s => s.r).join(', ')} reps` }));
      const e1 = r.map(x => { const b = Math.max(...x.sets.map(s => V.e1rm(s.w, s.r))); return { x: x.endedAt, y: V.r1(b), t: `${fmtD(x.date)}: 1RM estimado ${V.r1(b)} kg` }; });
      if (pts.length) { drawChart($('#chEx'), 'line', [{ pts }, { pts: e1, dash: true }]); drawChart($('#chReps'), 'bar', r.map(x => { const n = x.sets.reduce((a, s) => a + s.r, 0); return { k: fmtD(x.date), v: n, t: `${fmtD(x.date)}: ${n} repetições` }; })); }
      else { $('#chEx').innerHTML = '<p class="mut pad">Sem registros deste exercício no período.</p>'; $('#chReps').remove(); }
    }
    if ($('#chBio')) {
      const pts = Bio.sorted().filter(b => b[evoBio] != null).map(b => ({ x: V.pdate(b.date).getTime(), y: b[evoBio], t: `${fmtD(b.date)}: ${fmtN(b[evoBio])} ${Bio.FMAP[evoBio][2]}` }));
      if (pts.length) drawChart($('#chBio'), 'line', [{ pts }]); else $('#chBio').innerHTML = '<p class="mut pad">Sem valores desta medida.</p>';
    }
    if ($('#chMed')) {
      const pts = St.core.medidas.filter(m => m[evoMed] != null).sort((a, b) => a.date < b.date ? -1 : 1).map(m => ({ x: V.pdate(m.date).getTime(), y: m[evoMed], t: `${fmtD(m.date)}: ${m[evoMed]} ${evoMed === 'peso' ? 'kg' : 'cm'}` }));
      if (pts.length) drawChart($('#chMed'), 'line', [{ pts }]); else $('#chMed').innerHTML = '<p class="mut pad">Sem valores desta medida.</p>';
    }
  }

  // ---------- PERFIL ----------
  function vPerfil() {
    const P = St.core.profile; const sp = St.core.split;
    const sec = (id, title, body) => `<section class="card acc ${perfilSec === id ? 'open' : ''}"><button class="acc-h" data-a="psec" data-s="${id}"><h3>${title}</h3>${I(perfilSec === id ? 'up' : 'down')}</button>${perfilSec === id ? `<div class="acc-b">${body()}</div>` : ''}</section>`;
    return `<header class="top"><div><div class="mut cap">Configurações</div><h1>Perfil</h1></div></header>
      <section class="card"><div class="dl2"><span>Objetivo</span><b>${V.OBJ[P.objetivo]}</b><span>Nível</span><b>${V.NIVEL[P.nivel]}</b><span>Frequência</span><b>${P.dias.length}×/semana · ${P.dias.map(d => DOW[d]).join(', ')}</b><span>Duração</span><b>~${P.duracao} min</b><span>Divisão</span><b>${sp.tipo === 'fb' ? 'Corpo inteiro (A/B)' : 'Superior / Inferior (A/B)'}</b></div></section>
      ${sec('perfil', 'Meu perfil e preferências', perfilForm)}
      ${sec('equip', 'Equipamentos e incrementos de carga', equipForm)}
      ${sec('div', 'Divisão de treino (fichas)', splitEditor)}
      ${sec('seg', 'Segurança, limitações e liberações', safetySec)}
      ${sec('cardio', 'Atividade aeróbica', cardioSec)}
      ${sec('dados', 'Dados, backup e sincronização', dataSec)}
      ${sec('fontes', 'Fontes científicas e metodologia', sourcesSec)}
      <p class="mut sm pad">O Vetor é uma ferramenta de orientação e acompanhamento. Não diagnostica lesões ou doenças e não substitui avaliação presencial de profissional de educação física ou de saúde quando necessária.</p>`;
  }
  function perfilForm() {
    const P = St.core.profile;
    return `<form data-f="perfil" class="form"><label class="fld">Nome (opcional)<input name="nome" value="${esc(P.nome)}" maxlength="40"></label>
      <label class="fld">Objetivo<select name="objetivo">${Object.entries(V.OBJ).map(([k, v]) => `<option value="${k}" ${P.objetivo === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="fld">Experiência<select name="nivel">${Object.entries(V.NIVEL).map(([k, v]) => `<option value="${k}" ${P.nivel === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <fieldset class="fld"><legend>Dias de treino</legend><div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(d => `<label class="chip ck"><input type="checkbox" name="dias" value="${d}" ${P.dias.includes(d) ? 'checked' : ''}>${DOW[d]}</label>`).join('')}</div></fieldset>
      <label class="fld">Tempo por sessão (min)<input type="number" name="duracao" min="15" max="120" value="${P.duracao}"></label>
      <label class="fld">Divisão<select name="divisao"><option value="ul" ${P.divisao === 'ul' ? 'selected' : ''}>Superior/Inferior A/B (3–5 dias)</option><option value="fb" ${P.divisao === 'fb' ? 'selected' : ''}>Corpo inteiro A/B (2–3 dias)</option></select></label>
      <label class="chip ck"><input type="checkbox" name="bilateral" ${P.bilateral ? 'checked' : ''}> Preferir exercícios bilaterais</label>
      <label class="fld">Descanso padrão entre séries e entre exercícios<select name="descanso">${[45, 60, 75, 90, 120, 150, 180].map(s => `<option value="${s}" ${(P.descanso || 60) === s ? 'selected' : ''}>${restTxt(s)}</option>`).join('')}</select></label>
      <label class="fld">Revisão da rotina a cada (semanas)<select name="cicloSemanas">${[4, 5, 6, 7, 8, 10, 12].map(s => `<option value="${s}" ${(P.cicloSemanas || 6) === s ? 'selected' : ''}>${s} semanas</option>`).join('')}</select></label>
      <label class="fld">Altura (cm, opcional)<input type="number" name="altura" min="100" max="230" value="${P.altura || ''}"></label>
      <label class="fld">Meta aeróbica semanal (min)<input type="number" name="cardioMeta" min="0" max="600" value="${P.cardioMeta || 150}"></label>
      <label class="fld">Observações sobre restrições<textarea name="obsRestr" rows="2">${esc(P.obsRestr)}</textarea></label>
      <div class="row wrap"><button class="btn" type="submit">Salvar perfil</button></div>
      <p class="sm mut">Mudar o descanso padrão aplica o novo valor a todos os exercícios das fichas. Mudanças em objetivo, nível, dias, duração ou divisão podem regenerar as fichas — você escolhe ao salvar.</p></form>`;
  }
  function equipForm() {
    const P = St.core.profile;
    return `<form data-f="equip" class="form"><div class="chips col">${V.EQUIP.map(([k, n]) => `<label class="chip ck"><input type="checkbox" name="eq" value="${k}" ${P.equip[k] ? 'checked' : ''}>${n}</label>`).join('')}</div>
      <label class="fld">Travas de segurança ou auxílio no supino com barra<select name="travas"><option value="sim" ${P.travas === 'sim' ? 'selected' : ''}>Sim, uso travas ou tenho auxílio</option><option value="nao" ${P.travas === 'nao' ? 'selected' : ''}>Não</option><option value="nao_sei" ${P.travas === 'nao_sei' ? 'selected' : ''}>Não sei</option></select></label>
      <p class="sm mut">Sem travas ou auxílio confirmados, o supino com barra é substituído pelo supino com halteres.</p>
      <div class="grid2">${[['halteres', 'Menor salto dos halteres (kg)'], ['barra', 'Menor salto na barra (kg, total)'], ['cabo', 'Salto das polias (kg)'], ['maquina', 'Salto no leg press (kg)']].map(([k, l]) => `<label class="fld">${l}<input type="number" step="0.5" min="0.5" name="inc_${k}" value="${P.incr[k]}"></label>`).join('')}</div>
      <button class="btn" type="submit">Salvar equipamentos</button></form>`;
  }
  function splitEditor() {
    const sp = St.core.split;
    const exOpts = sel => EXS.filter(e => !e.cardio).map(e => `<option value="${e.id}" ${e.id === sel ? 'selected' : ''}>${esc(e.nome)}</option>`).join('');
    const c = St.core.cycle, t0 = V.today();
    const cyc = c ? `<div class="cyc"><b>Ciclo ${c.n}</b> · desde ${fmtD(c.start)} · revisão a cada ${St.core.profile.cicloSemanas || 6} semanas${c.deloadUntil && t0 <= c.deloadUntil ? ` · semana leve até ${fmtD(c.deloadUntil)} <button class="lnk" data-a="endDeload">encerrar</button>` : ''}
      ${c.history.length ? `<details><summary class="sm">Histórico de ciclos (${c.history.length})</summary><ul class="bul sm">${c.history.slice().reverse().map(h => `<li>Ciclo ${h.n}: ${fmtD(h.start)} a ${fmtD(h.end)}${h.changes.length ? ' — ' + h.changes.map(esc).join('; ') : ' — sem mudanças'}</li>`).join('')}</ul></details>` : ''}
      <button class="btn ghost sm" data-a="reviewNow">${I('swap')} Revisar rotina agora</button></div>` : '';
    return cyc + `<p class="sm mut">Ordem da sequência (o próximo treino é sempre o seguinte ao último concluído — dias perdidos não acumulam):</p>
      <ol class="order">${sp.order.map((k, i) => `<li><b>${esc(sp.tpl[k].nome)}</b><span><button class="icb sm" data-a="ordUp" data-i="${i}" aria-label="Subir">${I('up')}</button><button class="icb sm" data-a="ordDn" data-i="${i}" aria-label="Descer">${I('down')}</button></span></li>`).join('')}</ol>
      ${sp.order.map(k => { const T = sp.tpl[k]; return `<div class="tpl"><div class="row sb"><h4>${esc(T.nome)}</h4><span class="mut sm">~${V.planSession(k).estFull} min (completa)</span></div>
        ${T.slots.map((s, i) => `<div class="slot"><select data-i="slEx" data-t="${k}" data-x="${i}">${exOpts(s.ex)}</select>
          <div class="slot-f"><label>Séries<input type="number" min="1" max="6" value="${s.sets}" data-i="slN" data-t="${k}" data-x="${i}" data-f="sets"></label><label>Reps mín<input type="number" min="1" max="60" value="${s.reps[0]}" data-i="slN" data-t="${k}" data-x="${i}" data-f="lo"></label><label>Reps máx<input type="number" min="1" max="90" value="${s.reps[1]}" data-i="slN" data-t="${k}" data-x="${i}" data-f="hi"></label><label>Descanso (s)<input type="number" min="15" max="300" step="15" value="${s.rest}" data-i="slN" data-t="${k}" data-x="${i}" data-f="rest"></label><label>Bi-set<select data-i="slP" data-t="${k}" data-x="${i}">${['', 'A', 'B', 'C', 'D', 'E'].map(p => `<option value="${p}" ${s.pair === p ? 'selected' : ''}>${p || '—'}</option>`).join('')}</select></label><label>Prioridade<select data-i="slPr" data-t="${k}" data-x="${i}">${[[1, 'Alta'], [2, 'Média'], [3, 'Baixa']].map(([v, l]) => `<option value="${v}" ${s.pri === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
          <button class="btn ghost sm bad-t" data-a="slDel" data-t="${k}" data-x="${i}">${I('x')} Remover</button></div>`).join('')}
        <button class="btn ghost sm" data-a="slAdd" data-t="${k}">${I('plus')} Adicionar exercício</button></div>`; }).join('')}
      <button class="btn ghost" data-a="regen">Regenerar fichas a partir do perfil</button>`;
  }
  function safetySec() {
    const pain = Object.entries(St.core.flags.pain); const P = St.core.profile;
    const caut = EXS.filter(e => e.cautela);
    return `<p class="sm">Regiões com limitação ou desconforto:</p><form data-f="restr"><div class="chips">${V.REGIONS.map(([k, n]) => `<label class="chip ck"><input type="checkbox" name="r" value="${k}" ${P.restricoes.includes(k) ? 'checked' : ''}>${n}</label>`).join('')}</div><button class="btn sm" type="submit">Salvar</button></form>
      <h4>Exercícios marcados com dor</h4>${pain.length ? `<ul class="hist">${pain.map(([id, f]) => `<li><span>${esc(EXMAP[id].nome)} <small class="mut">${fmtD(f.date)}${f.reg ? ' · ' + f.reg : ''}</small></span><button class="btn ghost sm" data-a="unpain" data-id="${id}">Liberar</button></li>`).join('')}</ul>` : '<p class="mut sm">Nenhum.</p>'}
      <h4>Exercícios com cautela</h4><p class="sm mut">Desativados quando há a restrição correspondente. Libere apenas se tiver boa tolerância e execução adequada.</p>
      <ul class="hist">${caut.map(e => `<li><span>${esc(e.nome)} <small class="mut">cautela: ${e.cautela}</small></span><button class="btn ghost sm" data-a="allow" data-id="${e.id}">${St.core.allow[e.id] ? 'Desativar' : 'Liberar'}</button></li>`).join('')}</ul>
      <div class="alert info">${I('info')}<p>${P.parqSim ? 'No questionário inicial você respondeu “sim” a pelo menos uma pergunta de prontidão. Recomenda-se conversar com um médico ou profissional qualificado antes de aumentar a intensidade.' : 'Questionário de prontidão inicial sem respostas positivas.'} <button class="lnk" data-a="redoParq">Refazer questionário</button></p></div>`;
  }
  function cardioSec() {
    const c = St.core.cardio.slice().sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 30);
    return `<p class="sm mut">Recomendação de saúde pública (OMS/ACSM): 150–300 min/semana moderados ou 75–150 min vigorosos, ou combinação equivalente. Sugestão prática para sua rotina: 5–10 min de bicicleta após os treinos quando houver tempo e 2 sessões de 20–30 min em dias livres.</p>
      <button class="btn" data-a="addCardio">${I('plus')} Registrar atividade</button>
      ${c.length ? `<ul class="hist">${c.map(x => `<li><span>${fmtD(x.date)} · ${esc(x.tipo)} <small class="mut">${x.int}</small></span><span class="num">${x.minReal ?? x.min} min${x.int === 'vigorosa' ? ` (conta ${x.min})` : ''} <button class="icb sm" data-a="delCardio" data-id="${x.id}" aria-label="Excluir">${I('x')}</button></span></li>`).join('')}</ul>` : ''}`;
  }
  function dataSec() {
    const C = St.cloud;
    if (SA) return `<p><b>Armazenamento:</b> versão independente — os dados ficam somente neste aparelho, no armazenamento do navegador/app instalado. Não há cópia em nuvem.</p>
      <div class="alert warn">${I('alert')}<p>Trocar de celular, limpar os dados do navegador ou desinstalar o app apaga o histórico. Baixe um backup regularmente${St.core.lastBackup ? ` (último: ${fmtD(St.core.lastBackup)})` : ' (nenhum feito ainda)'}.</p></div>
      ${St.persisted === false ? `<p class="sm mut">O navegador não garantiu armazenamento permanente; instalar o app na tela inicial costuma ajudar.</p>` : ''}
      <p class="sm mut">${St.sessions.length} sessões · ${St.core.medidas.length} medidas · ${(St.core.bio || []).length} medições da balança · ${St.core.cardio.length} registros de cardio.</p>
      <div class="row wrap"><button class="btn" data-a="exportDl">Baixar backup (.json)</button><button class="btn ghost" data-a="exportCopy">Copiar backup</button></div>
      <h4>Restaurar / importar histórico</h4><p class="sm mut">Use o backup exportado na versão do Claude (Perfil → Dados → Baixar backup) para trazer todo o histórico.</p><label class="fld">Arquivo .json<input type="file" accept="application/json,.json" data-i="importFile"></label><label class="fld">ou cole o conteúdo<textarea rows="3" id="impTxt" placeholder='{"app":"vetor",...}'></textarea></label><button class="btn ghost" data-a="importTxt">Restaurar do texto</button>
      <h4>Apagar tudo</h4><button class="btn ghost bad-t" data-a="wipe">Apagar todos os dados</button>`;
    return `<p><b>Armazenamento:</b> ${C.status === 'nuvem' ? 'salvo na sua conta Claude (persiste entre aparelhos e ao recarregar) e com cópia neste aparelho.' : C.status === 'erro' ? 'erro ao sincronizar com a conta (' + esc(C.err || '') + '). Seus dados continuam salvos neste aparelho.' : 'salvo neste aparelho (armazenamento local do navegador). Abra pelo Claude com sua conta para sincronizar.'}</p>
      ${C.localErr ? '<div class="alert warn">' + I('alert') + '<p>O armazenamento local deste navegador não está disponível. Faça backups regulares.</p></div>' : ''}
      <p class="sm mut">${St.sessions.length} sessões · ${St.core.medidas.length} medidas · ${St.core.cardio.length} registros de cardio.</p>
      <div class="row wrap"><button class="btn" data-a="exportDl">Baixar backup (.json)</button><button class="btn ghost" data-a="exportCopy">Copiar backup</button></div>
      <h4>Restaurar backup</h4><label class="fld">Arquivo .json<input type="file" accept="application/json,.json" data-i="importFile"></label><label class="fld">ou cole o conteúdo<textarea rows="3" id="impTxt" placeholder='{"app":"vetor",...}'></textarea></label><button class="btn ghost" data-a="importTxt">Restaurar do texto</button>
      <h4>Apagar tudo</h4><button class="btn ghost bad-t" data-a="wipe">Apagar todos os dados</button>`;
  }
  const REFS = [
    ['American College of Sports Medicine. Progression models in resistance training for healthy adults. Med Sci Sports Exerc. 2009;41(3):687–708.', '10.1249/MSS.0b013e3181915670', 'Sobrecarga progressiva, faixas de repetições, frequência e intervalos.'],
    ['Garber CE et al. (ACSM). Quantity and quality of exercise for developing and maintaining cardiorespiratory, musculoskeletal, and neuromotor fitness in apparently healthy adults. Med Sci Sports Exerc. 2011;43(7):1334–59.', '10.1249/MSS.0b013e318213fefb', 'Recomendações gerais de força e aeróbico.'],
    ['Bull FC et al. World Health Organization 2020 guidelines on physical activity and sedentary behaviour. Br J Sports Med. 2020;54:1451–62.', '10.1136/bjsports-2020-102955', 'Meta de 150–300 min/semana de atividade aeróbica moderada.'],
    ['Schoenfeld BJ, Ogborn D, Krieger JW. Dose-response relationship between weekly resistance training volume and increases in muscle mass: a systematic review and meta-analysis. J Sports Sci. 2017;35(11):1073–82.', '10.1080/02640414.2016.1210197', 'Volume semanal por grupo muscular.'],
    ['Schoenfeld BJ, Ogborn D, Krieger JW. Effects of resistance training frequency on measures of muscle hypertrophy: a systematic review and meta-analysis. Sports Med. 2016;46(11):1689–97.', '10.1007/s40279-016-0543-8', 'Treinar cada grupo ~2×/semana.'],
    ['Grgic J et al. Effect of resistance training frequency on gains in muscular strength: a systematic review and meta-analysis. Sports Med. 2018;48(5):1207–20.', '10.1007/s40279-018-0872-x', 'Frequência e força.'],
    ['Grgic J et al. Effects of rest interval duration in resistance training on measures of muscular strength: a systematic review. Sports Med. 2018;48(1):137–51.', '10.1007/s40279-017-0788-x', 'Intervalos entre séries.'],
    ['Schoenfeld BJ et al. Longer interset rest periods enhance muscle strength and hypertrophy in resistance-trained men. J Strength Cond Res. 2016;30(7):1805–12.', '10.1519/JSC.0000000000001272', 'Descansos mais longos nos compostos.'],
    ['Refalo MC et al. Influence of resistance training proximity-to-failure on skeletal muscle hypertrophy: a systematic review with meta-analysis. Sports Med. 2023;53(3):649–65.', '10.1007/s40279-022-01784-y', 'Proximidade da falha (RIR).'],
    ['Grgic J et al. Effects of resistance training performed to repetition failure or non-failure on muscular strength and hypertrophy: a systematic review and meta-analysis. J Sport Health Sci. 2022;11(2):202–11.', '10.1016/j.jshs.2021.01.007', 'Falha não é necessária em todas as séries.'],
    ['Schoenfeld BJ et al. Strength and hypertrophy adaptations between low- vs. high-load resistance training: a systematic review and meta-analysis. J Strength Cond Res. 2017;31(12):3508–23.', '10.1519/JSC.0000000000002200', 'Faixas de carga/repetições.'],
    ['Schoenfeld BJ, Grgic J. Effects of range of motion on muscle development during resistance training interventions: a systematic review. SAGE Open Med. 2020;8:2050312120901559.', '10.1177/2050312120901559', 'Amplitude de movimento.'],
    ['Robbins DW et al. Agonist-antagonist paired set resistance training: a brief review. J Strength Cond Res. 2010;24(10):2873–82.', '10.1519/JSC.0b013e3181f00bfc', 'Bi-sets agonista-antagonista para economizar tempo.'],
    ['Weakley JJS et al. The effects of traditional, superset, and tri-set resistance training structures on perceived intensity and physiological responses. Eur J Appl Physiol. 2017;117(9):1877–89.', '10.1007/s00421-017-3680-3', 'Eficiência das séries combinadas.'],
    ['Zourdos MC et al. Novel resistance training–specific rating of perceived exertion scale measuring repetitions in reserve. J Strength Cond Res. 2016;30(1):267–75.', '10.1519/JSC.0000000000001049', 'Escala de repetições de reserva.'],
    ['Helms ER et al. Application of the repetitions in reserve-based rating of perceived exertion scale for resistance training. Strength Cond J. 2016;38(4):42–9.', '10.1519/SSC.0000000000000218', 'Uso prático do RIR.'],
    ['Moesgaard L et al. Effects of periodization on strength and muscle hypertrophy in volume-equated resistance training programs: a systematic review and meta-analysis. Sports Med. 2022;52(7):1647–66.', '10.1007/s40279-021-01636-1', 'Variação planejada entre ciclos.'],
    ['Kouri EM, Pope HG, Katz DL, Oliva P. Fat-free mass index in users and nonusers of anabolic-androgenic steroids. Clin J Sport Med. 1995;5(4):223–8.', '10.1097/00042752-199510000-00003', 'Cálculo do FFMI.'],
    ['Kyle UG et al. Bioelectrical impedance analysis — part II: utilization in clinical practice (ESPEN). Clin Nutr. 2004;23(6):1430–53.', '10.1016/j.clnu.2004.09.012', 'Limitações da bioimpedância.'],
    ['Ashwell M, Gunn P, Gibson S. Waist-to-height ratio is a better screening tool than waist circumference and BMI for adult cardiometabolic risk factors: systematic review and meta-analysis. Obes Rev. 2012;13(3):275–86.', '10.1111/j.1467-789X.2011.00952.x', 'Relação cintura/altura.'],
    ['Fradkin AJ, Zazryn TR, Smoliga JM. Effects of warming-up on physical performance: a systematic review with meta-analysis. J Strength Cond Res. 2010;24(1):140–8.', '10.1519/JSC.0b013e3181c643a0', 'Aquecimento.']
  ];
  function sourcesSec() {
    return `<h4>Como o Vetor aplica as evidências</h4><ul class="bul">
      <li><b>Frequência:</b> cada grupo muscular é treinado cerca de 2×/semana (divisão superior/inferior A/B).</li>
      <li><b>Volume:</b> séries semanais por grupo são exibidas em Evolução; não há um número único ideal.</li>
      <li><b>Intensidade:</b> séries com 1–3 repetições de reserva (RIR); falha não é incentivada em todas as séries.</li>
      <li><b>Progressão dupla:</b> primeiro repetições até o topo da faixa, depois carga — sempre como sugestão que você aceita, recusa ou ajusta.</li>
      <li><b>Descanso:</b> padrão de 1 min entre séries e entre exercícios, por sua preferência, alternando exercícios de grupos opostos (bi-sets). Revisões indicam que descansos mais longos (~2–3 min) podem favorecer força e hipertrofia em exercícios compostos; dá para ajustar por exercício nas fichas.</li>
      <li><b>Ciclos:</b> a cada ${St.core.profile.cicloSemanas || 6} semanas o app propõe variar acessórios, alternar faixas de repetições dos principais, ajustar volume e uma semana leve. Em programas com volume equiparado, variar carga e repetições favoreceu ganhos de força, sem diferença clara na hipertrofia (Moesgaard et al., 2022).</li>
      <li><b>Estagnação:</b> se a melhor marca estimada de um exercício não melhora em 3 sessões, o app sugere uma variação ou outra faixa de repetições.</li>
      <li><b>Composição corporal:</b> valores de bioimpedância são estimativas; o app compara tendências e calcula força relativa, FFMI e relação cintura/altura.</li>
      <li><b>Aeróbico:</b> meta semanal da OMS acompanhada separadamente.</li>
      <li><b>Limites:</b> as divisões propostas são pontos de partida; respostas individuais variam.</li></ul>
      <h4>Referências</h4><ol class="refs">${REFS.map(([t, d, u]) => `<li>${esc(t)} <a href="https://doi.org/${d}" target="_blank" rel="noopener">doi:${d}</a><small class="mut"> — ${u}</small></li>`).join('')}
      <li>Haff GG, Triplett NT (eds.). Essentials of Strength Training and Conditioning (NSCA). 4ª ed. Human Kinetics; 2016. <a href="https://www.nsca.com/" target="_blank" rel="noopener">nsca.com</a></li>
      <li>Warburton DER et al. PAR-Q+ — The Physical Activity Readiness Questionnaire for Everyone. <a href="https://eparmedx.com/" target="_blank" rel="noopener">eparmedx.com</a> <small class="mut">— base das perguntas de prontidão (adaptadas).</small></li></ol>`;
  }

  // ---------- ONBOARDING ----------
  const PARQ = ['Algum médico já disse que você tem problema cardíaco ou pressão alta?', 'Você sente dor no peito em repouso, nas atividades do dia a dia ou ao se exercitar?', 'Você perde o equilíbrio por tontura ou perdeu a consciência nos últimos 12 meses?', 'Você tem diagnóstico de outra condição crônica?', 'Você usa medicamentos prescritos para uma condição crônica?', 'Você tem problema ósseo, articular ou muscular que pode piorar com atividade física?', 'Algum médico já disse que você só deve se exercitar com supervisão médica?'];
  let ob = null;
  function vOnb() {
    const d = ob.d, st = ob.step, N = 7;
    const steps = [
      () => `<div class="onb-hero"><div class="logo">${logo()}</div><h1>Vetor</h1><p>Seu personal trainer digital: ficha do dia, técnica ilustrada, progressão de cargas e evolução — com base em evidências.</p></div><div class="alert info">${I('info')}<p>Ferramenta de orientação e acompanhamento. Não diagnostica lesões ou doenças e não substitui avaliação presencial de profissional de educação física ou de saúde quando necessária.</p></div><label class="fld">Como quer ser chamado? (opcional)<input id="o_nome" value="${esc(d.nome)}" maxlength="40"></label>${SA ? `<div class="card"><b>Já usa o Vetor no Claude?</b><p class="sm mut">Importe o backup (.json) exportado lá para trazer perfil, fichas e todo o histórico.</p><label class="btn ghost">Importar backup<input type="file" accept="application/json,.json" data-i="importFile" hidden></label></div>` : ''}`,
      () => `<h2>Objetivo e experiência</h2><p class="mut">Pré-preenchido com o que você informou. Ajuste se quiser.</p><div class="opts">${Object.entries(V.OBJ).map(([k, v]) => `<button class="opt ${d.objetivo === k ? 'on' : ''}" data-a="obSet" data-k="objetivo" data-v="${k}">${v}</button>`).join('')}</div><h3>Experiência</h3><div class="opts row3">${Object.entries(V.NIVEL).map(([k, v]) => `<button class="opt ${d.nivel === k ? 'on' : ''}" data-a="obSet" data-k="nivel" data-v="${k}">${v}</button>`).join('')}</div>`,
      () => `<h2>Frequência e tempo</h2><h3>Dias de treino</h3><div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(x => `<button class="chip ${d.dias.includes(x) ? 'on' : ''}" data-a="obDay" data-v="${x}">${DOW[x]}</button>`).join('')}</div><p class="sm mut">${d.dias.length} dias/semana. Com 4 dias, divisão Superior/Inferior A/B; com 2–3, corpo inteiro tende a encaixar melhor.</p>
        <h3>Divisão</h3><div class="opts"><button class="opt ${d.divisao === 'ul' ? 'on' : ''}" data-a="obSet" data-k="divisao" data-v="ul">Superior / Inferior A/B</button><button class="opt ${d.divisao === 'fb' ? 'on' : ''}" data-a="obSet" data-k="divisao" data-v="fb">Corpo inteiro A/B</button></div>
        <label class="fld">Tempo disponível por sessão (min)<input type="number" id="o_dur" min="15" max="120" value="${d.duracao}"></label>`,
      () => `<h2>Equipamentos</h2><p class="mut">Desmarque o que não existir. Exercícios que dependem de itens ausentes não serão recomendados.</p><div class="chips col">${V.EQUIP.map(([k, n]) => `<button class="chip ck2 ${d.equip[k] ? 'on' : ''}" data-a="obEq" data-v="${k}">${I('check')} ${n}${k === 'inclinavel' ? ' <small>(permite supino inclinado)</small>' : ''}</button>`).join('')}</div>
        <h3>Supino com barra: travas de segurança ou auxílio?</h3><div class="opts row3">${[['sim', 'Sim'], ['nao', 'Não'], ['nao_sei', 'Não sei']].map(([k, v]) => `<button class="opt ${d.travas === k ? 'on' : ''}" data-a="obSet" data-k="travas" data-v="${k}">${v}</button>`).join('')}</div><p class="sm mut">Sem travas ou auxílio, usaremos supino com halteres (mais seguro treinando sozinho).</p>`,
      () => `<h2>Preferências e restrições</h2><div class="chips col"><button class="chip ck2 ${d.bilateral ? 'on' : ''}" data-a="obTog" data-k="bilateral">${I('check')} Preferir exercícios bilaterais (evitar unilaterais)</button></div>
        <h3>Limitações ou desconfortos atuais</h3><div class="chips">${V.REGIONS.map(([k, n]) => `<button class="chip ${d.restricoes.includes(k) ? 'on' : ''}" data-a="obReg" data-v="${k}">${n}</button>`).join('')}</div>
        <label class="fld">Observações<textarea id="o_obs" rows="2">${esc(d.obsRestr)}</textarea></label>
        <h3>Prontidão para atividade física</h3><p class="sm mut">Perguntas adaptadas do PAR-Q+.</p>${PARQ.map((q, i) => `<div class="pq"><span>${q}</span><div class="seg sm"><button class="${ob.parq[i] === false ? 'on' : ''}" data-a="obPq" data-i="${i}" data-v="0">Não</button><button class="${ob.parq[i] === true ? 'on' : ''}" data-a="obPq" data-i="${i}" data-v="1">Sim</button></div></div>`).join('')}
        ${ob.parq.some(x => x) ? `<div class="alert warn">${I('alert')}<p>Você respondeu “sim” a pelo menos uma pergunta. O PAR-Q+ recomenda conversar com um médico ou profissional qualificado antes de iniciar ou intensificar o treinamento. Você pode seguir usando o app, com cargas moderadas.</p></div>` : ''}`,
      () => { const sp = V.buildSplit(d); const ids = [...new Set(sp.order.flatMap(k => sp.tpl[k].slots.map(s => s.ex)))].filter(id => !EXMAP[id].bw); return `<h2>Cargas iniciais</h2><p class="mut">Opcional. Informe apenas cargas que você já usa com boa técnica. Deixe em branco para registrar durante as primeiras sessões — nada é inventado.</p>${ids.map(id => `<label class="fld inl wide"><span>${esc(EXMAP[id].nome)}</span><input type="number" step="0.5" min="0" inputmode="decimal" placeholder="kg" data-i="obLoad" data-id="${id}" value="${ob.loads[id] ?? ''}"></label>`).join('')}`; },
      () => { const pr = Object.assign({}, d); const sp = V.buildSplit(pr); return `<h2>Sua programação</h2><p class="mut">${sp.order.length} fichas em sequência, ${d.dias.length} dias por semana (${d.dias.map(x => DOW[x]).join(', ')}).</p>${sp.order.map(k => `<div class="tplv"><b>${esc(sp.tpl[k].nome)}</b><span class="mut sm">${esc(sp.tpl[k].foco)}</span><span class="sm">${sp.tpl[k].slots.map(s => EXMAP[s.ex].nome).join(' · ')}</span></div>`).join('')}<p class="sm mut">Substituições automáticas (equipamentos, segurança e restrições) aparecem na ficha do dia. Você pode editar tudo depois em Perfil.</p>`; }
    ];
    return `<div class="onb-in"><div class="dots">${Array.from({ length: N }, (_, i) => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</div>${steps[st]()}
      <div class="row sb onb-nav">${st ? `<button class="btn ghost" data-a="obBack">Voltar</button>` : '<span></span>'}<button class="btn" data-a="obNext">${st === N - 1 ? 'Gerar programação e começar' : 'Continuar'}</button></div></div>`;
  }
  function obCapture() { const g = id => document.getElementById(id); if (g('o_nome')) ob.d.nome = g('o_nome').value.trim(); if (g('o_dur')) ob.d.duracao = Math.max(15, Math.min(120, +g('o_dur').value || 30)); if (g('o_obs')) ob.d.obsRestr = g('o_obs').value; }
  function startOnb(onlyParq) { ob = { step: onlyParq ? 4 : 0, d: onlyParq ? V.clone(St.core.profile) : V.defaultProfile(), parq: [], loads: {}, onlyParq }; renderOnb(); }
  function renderOnb() { const o = $('#onb'); if (!ob) { o.classList.remove('on'); o.innerHTML = ''; return; } o.innerHTML = vOnb(); o.classList.add('on'); }
  const logo = () => `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="14" class="lg-bg"/><path d="M12 30 L22 20 L28 26 L38 14" class="lg-ln"/><path d="M31 14 H38 V21" class="lg-ln"/></svg>`;

  // ---------- render ----------
  function render() {
    if (!St.core.profile) { $('#app').classList.add('pre'); if (!ob) startOnb(); return; }
    $('#app').classList.remove('pre');
    const v = $('#view');
    v.innerHTML = tab === 'inicio' ? vHome() : tab === 'treino' ? vTreino() : tab === 'exercicios' ? vEx() : tab === 'evolucao' ? vEvo() : vPerfil();
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
    const tb = document.querySelector('#tabs [data-t="treino"]'); tb.classList.toggle('live', !!St.active);
    if (tab === 'evolucao') mountEvo();
    renderRest();
  }
  function renderRest() {
    const r = $('#restbar'); document.body.classList.toggle('has-rest', !!(rest && St.active)); if (!rest || !St.active) { r.classList.remove('on'); r.innerHTML = ''; return; }
    const left = (rest.end - Date.now()) / 1000;
    r.classList.add('on');
    r.innerHTML = `<div class="rb-in ${left <= 0 ? 'go' : ''}"><div><small>${left > 0 ? esc(rest.label) : 'Descanso concluído'}</small><b class="num">${left > 0 ? fmtMin(left) : 'Próxima série'}</b>${rest.next ? `<small>${esc(rest.next)}</small>` : ''}</div><div class="row"><button class="icb inv" data-a="rest" data-d="-15">−15</button><button class="icb inv" data-a="rest" data-d="15">+15</button><button class="icb inv" data-a="restX" aria-label="Fechar">${I('x')}</button></div><i style="width:${Math.max(0, Math.min(100, left / rest.total * 100))}%"></i></div>`;
    if (left <= 0 && !rest.buzzed) { rest.buzzed = true; try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) { } }
  }
  setInterval(() => { const e = $('#elapsed'); if (e) e.textContent = fmtMin(V.elapsedMs() / 1000); if (rest) { renderRest(); if (Date.now() - rest.end > 30000) { rest = null; renderRest(); } } }, 500);

  // ---------- ações ----------
  const act = () => { V.touch(); V.saveActive(); };
  const A = {
    closeModal, closeSheet: () => { $('#sheet').classList.remove('on'); document.body.classList.remove('lock'); figState = null; if (location.hash.startsWith('#ex-')) history.replaceState(null, '', '#' + tab); },
    goTreino: () => go('treino'), goPerfilDados: () => { perfilSec = 'dados'; go('perfil'); },
    previewTpl: el => { previewTpl = el.dataset.t; go('treino'); },
    openEx: el => openEx(el.dataset.id),
    phase: el => { figState.play = false; figState.phase = +el.dataset.p; drawFig(); document.querySelectorAll('.ph').forEach(b => b.classList.toggle('on', +b.dataset.p === figState.phase)); const b = $('#figbtn'); if (b) b.innerHTML = I('play') + ' Animar'; },
    figPlay: () => { figState.play = !figState.play; figState.last = 0; drawFig(); $('#figbtn').innerHTML = I(figState.play ? 'pause' : 'play') + (figState.play ? ' Pausar' : ' Animar'); document.querySelectorAll('.ph').forEach(b => b.classList.toggle('on', !figState.play && +b.dataset.p === figState.phase)); },
    exf: el => { exFilter = el.dataset.g; render(); },
    startFlow: el => readiness(el.dataset.t),
    warm: () => { St.active.warm = !St.active.warm; act(); render(); },
    tick: el => {
      const a = St.active, it = a.items[+el.dataset.i], k = +el.dataset.k, s = it.sets[k], ex = EXMAP[it.ex];
      if (!s.done) {
        if (s.r === '' || +s.r <= 0) { toast(ex.hold ? 'Informe os segundos realizados.' : 'Informe as repetições realizadas.'); const inp = document.querySelector(`[data-i="setR"][data-x="${el.dataset.i}"][data-k="${k}"]`); inp && inp.focus(); return; }
        if (!ex.bw && (s.w === '' || +s.w < 0)) { toast('Informe a carga (kg).'); const inp = document.querySelector(`[data-i="setW"][data-x="${el.dataset.i}"][data-k="${k}"]`); inp && inp.focus(); return; }
        s.done = true; s.t = Date.now();
        for (let j = k + 1; j < it.sets.length; j++) if (!it.sets[j].done && it.sets[j].w === '' && s.w !== '') it.sets[j].w = s.w;
        // descanso padrão (1 min) após cada série, inclusive antes de trocar de exercício
        const nx = nextStep(a); const r = it.rest || (St.core.profile.descanso || 60);
        rest = nx ? { end: Date.now() + r * 1000, total: r, label: nx.it === it ? 'Descanso entre séries' : 'Descanso · troca de exercício', next: `Depois: ${EXMAP[nx.it.ex].nome} — série ${nx.r + 1}` } : null;
      } else s.done = false;
      act(); render();
    },
    addSet: el => { const it = St.active.items[+el.dataset.i]; const l = it.sets[it.sets.length - 1]; it.sets.push({ w: l ? l.w : '', r: '', done: false }); it.closed = false; act(); render(); },
    rmSet: el => { const it = St.active.items[+el.dataset.i]; if (it.sets.length > 1) { const l = it.sets[it.sets.length - 1]; if (l.done) { toast('A última série já foi concluída.'); return; } it.sets.pop(); act(); render(); } },
    finishing: el => { St.active.items[+el.dataset.i].finishing = true; act(); render(); },
    rir: el => { const it = St.active.items[+el.dataset.i]; it.rir = +el.dataset.v; act(); render(); },
    tech: el => { St.active.items[+el.dataset.i].tech = el.dataset.v === '1'; act(); render(); },
    pain: el => { const it = St.active.items[+el.dataset.i]; it.pain = !it.pain; act(); render(); },
    closeEx: el => { const it = St.active.items[+el.dataset.i]; if (!it.sets.some(s => s.done)) { it.status = 'pending'; it.finishing = false; toast('Nenhuma série concluída: o exercício ficará pendente.'); } else { it.status = 'done'; it.closed = true; it.finishing = false; } act(); render(); },
    reopen: el => { const it = St.active.items[+el.dataset.i]; it.closed = false; act(); render(); },
    skip: el => { const it = St.active.items[+el.dataset.i]; confirmBox('Pular exercício?', `${EXMAP[it.ex].nome} ficará como pendente e será priorizado na próxima ${St.active.nome}.`, 'Pular', () => { it.status = 'skipped'; act(); render(); }); },
    unskip: el => { St.active.items[+el.dataset.i].status = 'pending'; act(); render(); },
    dec: el => {
      const i = +el.dataset.i, it = St.active.items[i], sg = V.suggest(it.ex, it.reps, St.active.mode), c = el.dataset.c;
      const w = c === 'aceita' ? sg.nw : c === 'mantida' ? sg.from : +($('#adj' + i).value);
      if (!(w >= 0)) { toast('Valor inválido.'); return; }
      V.decide(it.ex, sg, c, w); it.sets.forEach(s => { if (!s.done) s.w = w; }); act(); render(); toast('Decisão registrada.');
    },
    swap: el => {
      const i = +el.dataset.i, it = St.active.items[i], ex = EXMAP[it.ex];
      const used = new Set(St.active.items.map(x => x.ex));
      const cands = [...new Set([...(ex.alts || []), ...EXS.filter(e => e.grupo === ex.grupo).map(e => e.id)])].filter(id => id !== it.ex && !EXMAP[id].cardio);
      modal(`<h3>Trocar ${esc(ex.nome)}</h3><p class="mut sm">Alternativas compatíveis com sua academia.</p><div class="list">${cands.map(id => { const a = V.avail(id); return `<button class="prow ${a.ok && !used.has(id) ? '' : 'dim'}" ${a.ok && !used.has(id) ? `data-a="swapTo" data-i="${i}" data-id="${id}"` : 'disabled'}><span class="mini">${Fig.render(ILL_EX(id), 0)}</span><span class="grow"><b>${esc(EXMAP[id].nome)}</b><small class="mut">${a.ok ? (used.has(id) ? 'Já está na sessão' : EXMAP[id].grupo) : esc(a.why)}</small></span></button>`; }).join('')}</div>
        <label class="chip ck"><input type="checkbox" id="swAlways"> Trocar também nas próximas vezes desta ficha</label><button class="btn ghost" data-a="closeModal">Cancelar</button>`);
    },
    swapTo: el => {
      const i = +el.dataset.i, it = St.active.items[i], id = el.dataset.id, always = $('#swAlways') && $('#swAlways').checked;
      if (it.sets.some(s => s.done)) { toast('Já há séries concluídas; adicione o novo exercício após terminar este.'); return; }
      const sg = V.suggest(id, it.reps, St.active.mode);
      it.sub = { from: it.ex, why: 'troca manual' }; it.ex = id; it.sets = it.sets.map(() => ({ w: sg.w ?? '', r: '', done: false }));
      if (always) { St.core.overrides[St.active.tpl + ':' + it.key] = id; V.save(); }
      closeModal(); act(); render(); toast(always ? 'Trocado nesta e nas próximas sessões.' : 'Trocado apenas hoje.');
    },
    rest: el => { if (rest) { rest.end += +el.dataset.d * 1000; rest.total = Math.max(rest.total, (rest.end - Date.now()) / 1000); rest.buzzed = false; renderRest(); } },
    restX: () => { rest = null; renderRest(); },
    pause: () => { V.touch(); V.saveActive(); rest = null; go('inicio'); toast('Sessão pausada. Seus registros estão salvos.'); },
    discard: () => confirmBox('Descartar sessão?', 'Todos os registros desta sessão em andamento serão apagados. Sessões concluídas não são afetadas.', 'Descartar', () => { St.active = null; V.saveActive(); rest = null; go('inicio'); }, true),
    finish: () => {
      const a = St.active; const pend = a.items.filter(it => !it.sets.some(s => s.done) || it.status === 'skipped');
      const unclosed = a.items.filter(it => it.sets.some(s => s.done) && !it.closed);
      const go2 = () => { const s = V.finishSession(); rest = null; summary(s); go('inicio'); };
      if (!a.items.some(it => it.sets.some(s => s.done))) { toast('Conclua pelo menos uma série para finalizar, ou descarte a sessão.'); return; }
      const msgs = []; if (pend.length) msgs.push(`${pend.length} exercício(s) sem séries ficarão pendentes e serão priorizados na próxima ${a.nome}: ${pend.map(p => EXMAP[p.ex].nome).join(', ')}.`); if (unclosed.length) msgs.push(`${unclosed.length} exercício(s) sem avaliação de dificuldade serão salvos assim mesmo.`);
      if (msgs.length) confirmBox('Finalizar treino?', msgs.join(' '), 'Finalizar', go2); else go2();
    },
    addCardio: () => {
      modal(`<h3>Registrar atividade aeróbica</h3><form data-f="cardio" class="form"><label class="fld">Data<input type="date" name="date" value="${V.today()}" max="${V.today()}"></label><label class="fld">Minutos<input type="number" name="min" min="1" max="600" required inputmode="numeric"></label><label class="fld">Atividade<select name="tipo"><option>Bicicleta ergométrica</option><option>Caminhada</option><option>Corrida</option><option>Natação</option><option>Outra</option></select></label><label class="fld">Intensidade<select name="int"><option value="moderada">Moderada (consegue conversar)</option><option value="vigorosa">Vigorosa (frases curtas)</option></select></label><p class="sm mut">Minutos vigorosos contam em dobro para a meta, conforme a equivalência da OMS.</p><div class="row end"><button type="button" class="btn ghost" data-a="closeModal">Cancelar</button><button class="btn" type="submit">Salvar</button></div></form>`);
    },
    delCardio: el => { St.core.cardio = St.core.cardio.filter(c => c.id !== el.dataset.id); V.save(); render(); },
    delMed: el => confirmBox('Excluir medida?', 'Este registro será removido.', 'Excluir', () => { St.core.medidas = St.core.medidas.filter(c => c.id !== el.dataset.id); V.save(); render(); }, true),
    evoD: el => { evoDays = +el.dataset.d; render(); }, evoB: el => { evoBio = el.dataset.k; render(); },
    review: () => reviewModal(false), reviewNow: () => reviewModal(true),
    rvApply: () => { const ids = [...document.querySelectorAll('.prop input:checked')].map(i => i.value); if (!ids.length) { toast('Nenhuma sugestão marcada.'); return; } const ch = Cycle.apply(A._rv, ids); closeModal(); render(); toast(`${ch.length} ajuste(s) aplicado(s). Histórico preservado.`); },
    rvSnooze: () => { Cycle.snooze(); closeModal(); render(); toast('Lembraremos em 1 semana.'); },
    rvLater: () => { if (!A._rv.due) Cycle.dismissPerf(A._rv); closeModal(); render(); },
    endDeload: () => confirmBox('Encerrar semana leve?', 'O novo ciclo começa hoje com as cargas e séries normais.', 'Encerrar', () => { Cycle.endDeload(); render(); }),
    bioManual: () => bioForm({ altura_cm: St.core.profile.altura || '' }, null, null, 'manual'),
    viewBio: el => { const b = St.core.bio.find(x => x.id === el.dataset.id); if (b) bioForm(b, b.date, null, b.origem || 'manual', null, b.id); },
    delBio: el => { const id = el.dataset.id; closeModal(); confirmBox('Excluir medição?', 'Esta medição de composição corporal será removida.', 'Excluir', () => { St.core.bio = St.core.bio.filter(x => x.id !== id); V.save(); render(); }, true); },
    exportPdf: async () => {
      let bytes; try { bytes = Bio.report(evoDays); } catch (e) { console.error(e); toast('Erro ao gerar o relatório.'); return; }
      window.__lastPdf = bytes;
      try { await saveFile(`vetor-relatorio-${V.today()}.pdf`, bytes, 'application/pdf'); toast('Relatório salvo.'); }
      catch (e) { const c = e && e.code; toast(c === 'declined' ? 'Download cancelado.' : c === 'host_unavailable' ? 'Este app não salva arquivos aqui; abra pelo navegador ou computador.' : 'Não foi possível salvar o PDF. Use “Copiar resumo”.'); }
    },
    copyReport: async () => { const t = Bio.reportText(evoDays); try { await navigator.clipboard.writeText(t); toast('Resumo copiado.'); } catch (e) { modal(`<h3>Resumo</h3><textarea rows="10" class="full" readonly>${esc(t)}</textarea><button class="btn" data-a="closeModal">Fechar</button>`); } }, evoM: el => { evoMed = el.dataset.k; render(); },
    viewSess: el => sessDetail(el.dataset.id),
    delSess: el => confirmBox('Excluir sessão?', 'A sessão e seus registros serão removidos do histórico.', 'Excluir', async () => { await V.deleteSession(el.dataset.id); render(); }, true),
    psec: el => { perfilSec = perfilSec === el.dataset.s ? null : el.dataset.s; render(); },
    ordUp: el => { const o = St.core.split.order, i = +el.dataset.i; if (i > 0) { [o[i - 1], o[i]] = [o[i], o[i - 1]]; V.save(); render(); } },
    ordDn: el => { const o = St.core.split.order, i = +el.dataset.i; if (i < o.length - 1) { [o[i + 1], o[i]] = [o[i], o[i + 1]]; V.save(); render(); } },
    slDel: el => { const T = St.core.split.tpl[el.dataset.t]; if (T.slots.length <= 1) return; T.slots.splice(+el.dataset.x, 1); clearOverrides(el.dataset.t); V.save(); render(); },
    slAdd: el => { St.core.split.tpl[el.dataset.t].slots.push({ ex: 'prancha', sets: 2, reps: [30, 45], rest: 45, pair: '', pri: 3 }); V.save(); render(); },
    regen: () => confirmBox('Regenerar fichas?', 'As fichas serão recriadas a partir do perfil atual. Edições manuais e trocas fixas serão perdidas; o histórico é mantido.', 'Regenerar', () => { St.core.split = V.buildSplit(St.core.profile); St.core.overrides = {}; V.save(); render(); toast('Fichas regeneradas.'); }),
    unpain: el => { delete St.core.flags.pain[el.dataset.id]; V.save(); render(); toast('Exercício liberado. Retome com carga moderada.'); },
    allow: el => { const id = el.dataset.id; if (St.core.allow[id]) delete St.core.allow[id]; else St.core.allow[id] = true; V.save(); render(); },
    redoParq: () => startOnb(true),
    exportCopy: async () => { try { await navigator.clipboard.writeText(backupJson()); St.core.lastBackup = V.today(); V.save(); toast('Backup copiado. Cole em um local seguro.'); } catch (e) { modal(`<h3>Copiar backup</h3><p class="mut sm">Selecione e copie o texto abaixo.</p><textarea rows="8" class="full" readonly>${esc(backupJson())}</textarea><button class="btn" data-a="closeModal">Fechar</button>`); } },
    exportDl: async () => {
      try { await saveFile(`vetor-backup-${V.today()}.json`, backupJson(), 'application/json'); St.core.lastBackup = V.today(); V.save(); toast('Backup salvo.'); } catch (e) { toast('Download não concluído. Use “Copiar backup”.'); }
    },
    importTxt: () => doImport($('#impTxt').value),
    wipe: () => confirmBox('Apagar todos os dados?', 'Perfil, fichas, histórico, medidas e cardio serão apagados deste aparelho e da sua conta. Faça um backup antes, se quiser.', 'Apagar tudo', async () => {
      const ids = St.sessions.map(s => s.id); St.sessions = []; St.active = null; const del = (St.core.deleted || []).concat(ids); St.core = V.newCore(); St.core.deleted = del; St.core.updatedAt = Date.now();
      V.saveLocal(); V.saveActive(); if (St.cloud.db) { try { await St.cloud.db.doc(`data/users/${St.cloud.uid}/core`).set({ v: 1, updatedAt: St.core.updatedAt, data: St.core }); for (const id of ids) await St.cloud.db.doc(`data/users/${St.cloud.uid}/core/sessions/${id}`).delete(); } catch (e) { } }
      ob = null; tab = 'inicio'; render();
    }, true),
    // onboarding
    obSet: el => { obCapture(); ob.d[el.dataset.k] = el.dataset.v; renderOnb(); },
    obDay: el => { obCapture(); const v = +el.dataset.v, d = ob.d.dias; const i = d.indexOf(v); if (i >= 0) d.splice(i, 1); else d.push(v); d.sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)); renderOnb(); },
    obEq: el => { obCapture(); ob.d.equip[el.dataset.v] = !ob.d.equip[el.dataset.v]; renderOnb(); },
    obTog: el => { obCapture(); ob.d[el.dataset.k] = !ob.d[el.dataset.k]; renderOnb(); },
    obReg: el => { obCapture(); const r = ob.d.restricoes, v = el.dataset.v, i = r.indexOf(v); if (i >= 0) r.splice(i, 1); else r.push(v); renderOnb(); },
    obPq: el => { obCapture(); ob.parq[+el.dataset.i] = el.dataset.v === '1'; renderOnb(); },
    obBack: () => { obCapture(); ob.step = Math.max(0, ob.step - 1); renderOnb(); $('#onb').scrollTop = 0; },
    obNext: () => {
      obCapture();
      if (ob.step === 2 && !ob.d.dias.length) { toast('Escolha pelo menos um dia.'); return; }
      if (ob.step === 4 && ob.parq.filter(x => x != null).length < PARQ.length) { toast('Responda às perguntas de prontidão.'); return; }
      if (ob.onlyParq && ob.step === 4) { St.core.profile.parqSim = ob.parq.some(x => x); St.core.profile.restricoes = ob.d.restricoes; St.core.profile.obsRestr = ob.d.obsRestr; St.core.profile.bilateral = ob.d.bilateral; V.save(); ob = null; renderOnb(); render(); return; }
      if (ob.step < 6) { ob.step++; renderOnb(); $('#onb').scrollTop = 0; return; }
      const d = ob.d; d.parqSim = ob.parq.some(x => x); d.criadoEm = V.today();
      St.core.profile = d; St.core.split = V.buildSplit(d); St.core.createdAt = V.today();
      Object.entries(ob.loads).forEach(([k, v]) => { if (v !== '' && +v > 0) St.core.initLoads[k] = +v; });
      V.migrate(); V.save(); ob = null; renderOnb(); tab = 'inicio'; render(); toast('Programação gerada.');
    }
  };
  function clearOverrides(t) { Object.keys(St.core.overrides).forEach(k => { if (k.startsWith(t + ':')) delete St.core.overrides[k]; }); }
  function backupJson() { return JSON.stringify({ app: 'vetor', v: 1, exportedAt: new Date().toISOString(), core: St.core, sessions: St.sessions }, null, 1); }
  function doImport(txt) {
    let o; try { o = JSON.parse(txt); } catch (e) { toast('Arquivo inválido.'); return; }
    if (!o || o.app !== 'vetor' || !o.core || !Array.isArray(o.sessions)) { toast('Este arquivo não é um backup do Vetor.'); return; }
    confirmBox('Restaurar backup?', `Substitui perfil, fichas e configurações e mescla ${o.sessions.length} sessões ao histórico atual.`, 'Restaurar', () => {
      St.core = Object.assign(V.newCore(), o.core); const map = new Map(St.sessions.map(s => [s.id, s])); o.sessions.forEach(s => { if (s && s.id && Array.isArray(s.items)) map.set(s.id, s); });
      St.sessions = [...map.values()].sort((a, b) => a.endedAt - b.endedAt); St.core.deleted = (St.core.deleted || []).filter(id => !map.has(id));
      V.migrate(); V.save(); St.sessions.forEach(s => V.saveSession(s)); if (ob) { ob = null; renderOnb(); } tab = 'inicio'; render(); toast(`Backup restaurado: ${St.sessions.length} sessões.`);
    });
  }
  function readiness(tplId) {
    const rec = V.recommendation();
    const st = { sono: 1, energia: 1, doms: 0, regs: [], red: false };
    const draw = () => {
      const plan = V.planSession(tplId, 'normal', st.regs);
      const sugRed = (st.sono === 0 && st.energia === 0) || st.doms === 2 || rec.mode === 'sugerir-reduzido';
      const q = (k, label, opts) => `<div class="pq"><span>${label}</span><div class="seg sm">${opts.map(([v, l]) => `<button class="${st[k] === v ? 'on' : ''}" data-a="rdy" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div></div>`;
      modal(`<h3>Check-in rápido</h3><p class="mut sm">Ajuda a adaptar a sessão. Você decide no final.</p>
        ${q('sono', 'Sono na última noite', [[0, 'Ruim'], [1, 'OK'], [2, 'Bom']])}${q('energia', 'Energia agora', [[0, 'Baixa'], [1, 'Normal'], [2, 'Alta']])}${q('doms', 'Dor muscular tardia', [[0, 'Nenhuma'], [1, 'Leve'], [2, 'Forte']])}
        <div class="pq col"><span>Desconforto articular hoje? (opcional)</span><div class="chips">${V.REGIONS.map(([k, n]) => `<button class="chip ${st.regs.includes(k) ? 'on' : ''}" data-a="rdyReg" data-v="${k}">${n}</button>`).join('')}</div></div>
        ${st.regs.length ? `<div class="alert info">${I('info')}<p>Exercícios que sobrecarregam ${st.regs.join(', ')} serão substituídos hoje. ${plan.notes.length ? plan.notes.map(esc).join(' ') : ''}</p></div>` : ''}
        <label class="chip ck bad"><input type="checkbox" id="rdyRed" ${st.red ? 'checked' : ''} data-a="rdyRedT"> Dor no peito, tontura, falta de ar incomum ou mal-estar agora</label>
        ${st.red ? `<div class="alert bad">${I('alert')}<p>Com esses sintomas, não treine hoje. Procure atendimento médico, especialmente se forem intensos ou persistentes.</p></div><button class="btn ghost" data-a="closeModal">Não treinar hoje</button>` : `
        ${sugRed ? `<div class="alert warn">${I('alert')}<p>Pelos sinais informados${rec.mode === 'sugerir-reduzido' ? ' e pela queda recente de desempenho' : ''}, sugerimos uma sessão reduzida: 1 série a menos nos exercícios principais, sem buscar progressão hoje.</p></div>` : ''}
        <div class="row stack">${rec.mode === 'deload' ? `<button class="btn" data-a="rdyGo" data-m="deload">Semana leve (recomendada)</button>` : ''}${rec.mode === 'retorno' ? `<button class="btn" data-a="rdyGo" data-m="retorno">Sessão de retorno (recomendada)</button>` : ''}<button class="btn ${sugRed || rec.mode === 'retorno' || rec.mode === 'deload' ? 'ghost' : ''}" data-a="rdyGo" data-m="normal">Sessão normal</button><button class="btn ${sugRed && rec.mode !== 'retorno' && rec.mode !== 'deload' ? '' : 'ghost'}" data-a="rdyGo" data-m="reduzido">Sessão reduzida${sugRed ? ' (sugerida)' : ''}</button></div>`}`);
    };
    A.rdy = el => { st[el.dataset.k] = +el.dataset.v; draw(); };
    A.rdyReg = el => { const v = el.dataset.v, i = st.regs.indexOf(v); if (i >= 0) st.regs.splice(i, 1); else st.regs.push(v); draw(); };
    A.rdyRedT = el => { st.red = $('#rdyRed').checked; draw(); };
    A.rdyGo = el => { const plan = V.planSession(tplId, el.dataset.m, st.regs); V.startSession(plan, { sono: st.sono, energia: st.energia, doms: st.doms, regs: st.regs }); closeModal(); previewTpl = null; go('treino'); };
    draw();
  }
  function summary(s) {
    const c = V.compare(s); const prev = c.prev;
    const dv = prev ? s.volume - prev.volume : null;
    modal(`<div class="sum-h"><div class="hero-k">Treino concluído</div><h2>${esc(s.nome)}</h2></div>
      <div class="kpis sm"><div><span>Exercícios</span><b class="num">${s.exDone}/${s.exTotal}</b></div><div><span>Séries</span><b class="num">${s.setsDone}</b></div><div><span>Volume</span><b class="num">${fmtN(s.volume)}</b><small>kg × reps</small></div><div><span>Duração</span><b class="num">${s.durMin} min</b></div></div>
      ${prev ? `<p><b>Comparação com ${esc(prev.nome)} de ${fmtD(prev.date)}:</b> volume ${dv >= 0 ? '+' : ''}${fmtN(dv)} (${prev.volume ? (dv >= 0 ? '+' : '') + Math.round(dv / prev.volume * 100) + '%' : '—'}), séries ${s.setsDone - prev.setsDone >= 0 ? '+' : ''}${s.setsDone - prev.setsDone}, duração ${s.durMin - prev.durMin >= 0 ? '+' : ''}${s.durMin - prev.durMin} min.</p>` : '<p class="mut">Primeira sessão desta ficha — a comparação aparece a partir da próxima.</p>'}
      ${c.prs.length ? `<div class="alert ok">${I('check')}<p>Nova maior carga: ${c.prs.map(p => `${esc(EXMAP[p.ex].nome)} ${p.w} kg (antes ${p.prev} kg)`).join('; ')}.</p></div>` : ''}
      <ul class="hist">${c.rows.map(r => `<li><span>${esc(EXMAP[r.ex].nome)}</span><span class="num">${r.best.w ? r.best.w + '×' : ''}${r.best.r}${r.pb ? ` <small class="mut">antes ${r.pb.w ? r.pb.w + '×' : ''}${r.pb.r}</small>` : ''}</span></li>`).join('')}</ul>
      ${s.pending.length ? `<div class="alert info">${I('info')}<p>Pendentes (serão priorizados na próxima ${esc(s.nome)}): ${s.pending.map(p => esc(EXMAP[p].nome)).join(', ')}.</p></div>` : ''}
      ${s.items.some(i => i.pain) ? `<div class="alert bad">${I('alert')}<p>Você registrou dor. Os exercícios marcados saem das recomendações até você liberar no Perfil. Se a dor persistir, procure um profissional de saúde.</p></div>` : ''}
      <button class="btn big" data-a="closeModal">Fechar</button>`, 'sum');
  }
  function sessDetail(id) {
    const s = St.sessions.find(x => x.id === id); if (!s) return;
    modal(`<h3>${esc(s.nome)}</h3><p class="mut sm">${fmtD(s.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · ${s.durMin} min · ${fmtN(s.volume)} kg·reps${s.mode !== 'normal' ? ' · ' + s.mode : ''}</p>
      <ul class="hist">${s.items.map(it => `<li><span>${esc(EXMAP[it.ex].nome)}${it.status !== 'done' ? ' <small class="mut">(' + (it.status === 'skipped' ? 'pulado' : 'pendente') + ')</small>' : ''}${it.note ? `<small class="mut"> — ${esc(it.note)}</small>` : ''}</span><span class="num">${it.sets.filter(x => x.done).map(x => (x.w ? x.w + '×' : '') + x.r).join(' · ') || '—'}</span></li>`).join('')}</ul>
      <div class="row sb"><button class="btn ghost bad-t" data-a="delSess" data-id="${s.id}">Excluir</button><button class="btn" data-a="closeModal">Fechar</button></div>`);
  }

  // ---------- eventos ----------
  document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (!el) return; const f = A[el.dataset.a]; if (f) { if (el.tagName !== 'INPUT') e.preventDefault(); f(el, e); } });
  document.addEventListener('click', e => { const b = e.target.closest('#tabs button'); if (b) { if (b.dataset.t !== 'treino') previewTpl = null; go(b.dataset.t); } });
  const IN = {
    setW: el => { const it = St.active.items[+el.dataset.x]; it.sets[+el.dataset.k].w = el.value === '' ? '' : +el.value; act(); },
    setR: el => { const it = St.active.items[+el.dataset.x]; it.sets[+el.dataset.k].r = el.value === '' ? '' : +el.value; act(); },
    note: el => { St.active.items[+el.dataset.x].note = el.value.slice(0, 300); act(); },
    painReg: el => { St.active.items[+el.dataset.x].painReg = el.value; act(); },
    cardioMin: el => { St.active.cardioMin = el.value; act(); },
    exq: el => { exQuery = el.value; const pos = el.selectionStart; render(); const n = document.querySelector('.search'); n.focus(); n.setSelectionRange(pos, pos); },
    evoEx: el => { evoEx = el.value; render(); },
    slEx: el => { St.core.split.tpl[el.dataset.t].slots[+el.dataset.x].ex = el.value; delete St.core.overrides[el.dataset.t + ':' + el.dataset.x]; V.save(); },
    slN: el => { const s = St.core.split.tpl[el.dataset.t].slots[+el.dataset.x]; const v = Math.max(1, +el.value || 1); if (el.dataset.f === 'lo') s.reps[0] = Math.min(v, s.reps[1]); else if (el.dataset.f === 'hi') s.reps[1] = Math.max(v, s.reps[0]); else s[el.dataset.f] = v; V.save(); },
    slP: el => { St.core.split.tpl[el.dataset.t].slots[+el.dataset.x].pair = el.value; V.save(); },
    slPr: el => { St.core.split.tpl[el.dataset.t].slots[+el.dataset.x].pri = +el.value; V.save(); },
    obLoad: el => { ob.loads[el.dataset.id] = el.value; },
    bioFile: el => { const f = [...(el.files || [])]; el.value = ''; if (f.length) bioImport(f); },
    importFile: el => { const f = el.files && el.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => doImport(String(r.result)); r.readAsText(f); }
  };
  document.addEventListener('input', e => { const el = e.target.closest('[data-i]'); if (el && IN[el.dataset.i] && !['slEx', 'slP', 'slPr', 'evoEx', 'painReg', 'importFile', 'bioFile'].includes(el.dataset.i)) IN[el.dataset.i](el); });
  document.addEventListener('change', e => { const el = e.target.closest('[data-i]'); if (el && IN[el.dataset.i] && ['slEx', 'slP', 'slPr', 'evoEx', 'painReg', 'importFile', 'slN', 'bioFile'].includes(el.dataset.i)) { IN[el.dataset.i](el); if (['slEx', 'slP', 'slPr', 'slN'].includes(el.dataset.i)) render(); } });
  document.addEventListener('submit', e => {
    const f = e.target.closest('form[data-f]'); if (!f) return; e.preventDefault(); const fd = new FormData(f); const P = St.core.profile;
    if (f.dataset.f === 'cardio') { const min = +fd.get('min'); if (!(min > 0)) { toast('Informe os minutos.'); return; } const int = fd.get('int'); St.core.cardio.push({ id: V.uid(), date: fd.get('date') || V.today(), min: int === 'vigorosa' ? min * 2 : min, minReal: min, tipo: fd.get('tipo'), int }); V.save(); closeModal(); render(); toast('Atividade registrada.'); }
    if (f.dataset.f === 'med') { const m = { id: V.uid(), date: fd.get('date') || V.today() }; let any = false; ['peso', 'cintura', 'quadril', 'peito', 'braco'].forEach(k => { const v = fd.get(k); if (v !== '' && +v > 0) { m[k] = +v; any = true; } }); if (!any) { toast('Preencha ao menos uma medida.'); return; } St.core.medidas.push(m); V.save(); render(); toast('Medidas salvas.'); }
    if (f.dataset.f === 'bio') {
      const id = fd.get('id'); const b = { id: id || V.uid(), date: fd.get('date') || V.today(), origem: fd.get('origem') || 'manual' }; let any = false;
      Bio.FIELDS.forEach(([k, , , mn, mx]) => { const v = fd.get(k); if (v !== '' && v != null) { const n = +v; if (isFinite(n) && n >= mn && n <= mx) { b[k] = n; any = true; } } });
      if (!any) { toast('Preencha ao menos um valor válido.'); return; }
      if (id) St.core.bio = St.core.bio.map(x => x.id === id ? b : x); else St.core.bio.push(b);
      if (b.altura_cm) P.altura = b.altura_cm;
      V.save(); closeModal(); render(); toast('Medição salva.');
    }
    if (f.dataset.f === 'perfil') {
      const oldRest = P.descanso || 60; P.descanso = Math.max(15, Math.min(300, +fd.get('descanso') || 60)); P.cicloSemanas = Math.max(3, Math.min(12, +fd.get('cicloSemanas') || 6)); const alt = +fd.get('altura'); if (alt >= 100 && alt <= 230) P.altura = alt;
      if (P.descanso !== oldRest) Object.values(St.core.split.tpl).forEach(t => t.slots.forEach(s => { s.rest = P.descanso; }));
      const old = JSON.stringify([P.objetivo, P.nivel, P.dias, P.duracao, P.divisao]);
      P.nome = String(fd.get('nome') || '').slice(0, 40); P.objetivo = fd.get('objetivo'); P.nivel = fd.get('nivel'); P.dias = fd.getAll('dias').map(Number).sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)); if (!P.dias.length) P.dias = [1];
      P.duracao = Math.max(15, Math.min(120, +fd.get('duracao') || 30)); P.divisao = fd.get('divisao'); P.bilateral = !!fd.get('bilateral'); P.cardioMeta = +fd.get('cardioMeta') || 150; P.obsRestr = fd.get('obsRestr');
      V.save(); render();
      if (old !== JSON.stringify([P.objetivo, P.nivel, P.dias, P.duracao, P.divisao])) confirmBox('Atualizar as fichas?', 'Você mudou parâmetros que influenciam a programação. Regenerar as fichas aplica as mudanças (edições manuais serão substituídas). Se preferir, mantenha as fichas atuais.', 'Regenerar fichas', () => { St.core.split = V.buildSplit(P); St.core.overrides = {}; V.save(); render(); toast('Fichas atualizadas.'); });
      else toast('Perfil salvo.');
    }
    if (f.dataset.f === 'equip') { const on = new Set(fd.getAll('eq')); V.EQUIP.forEach(([k]) => P.equip[k] = on.has(k)); P.travas = fd.get('travas'); ['halteres', 'barra', 'cabo', 'maquina'].forEach(k => P.incr[k] = Math.max(0.5, +fd.get('inc_' + k) || P.incr[k])); V.save(); render(); toast('Equipamentos salvos.'); }
    if (f.dataset.f === 'restr') { P.restricoes = fd.getAll('r'); V.save(); render(); toast('Restrições salvas.'); }
  });
  window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h.startsWith('ex-') && EXMAP[h.slice(3)]) openEx(h.slice(3)); else if (['inicio', 'treino', 'exercicios', 'evolucao', 'perfil'].includes(h) && h !== tab) { tab = h; render(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('#modal').classList.contains('on')) closeModal(); else if ($('#sheet').classList.contains('on')) A.closeSheet(); } });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && St.active) { V.touch(); V.saveActive(); } });

  // ---------- início ----------
  V.loadLocal();
  const h = location.hash.slice(1);
  if (['inicio', 'treino', 'exercicios', 'evolucao', 'perfil'].includes(h)) tab = h;
  if (St.active && !h) tab = 'treino';
  render();
  if (h.startsWith('ex-') && EXMAP[h.slice(3)] && St.core.profile) openEx(h.slice(3));
  St.listeners.push(() => { if (!$('#modal').classList.contains('on') && !document.activeElement.matches('input,textarea,select')) { if (St.core.profile && ob && !ob.onlyParq) { ob = null; renderOnb(); } render(); } else { const s = document.querySelector('.sync'); if (s) { s.textContent = syncTxt(); s.className = 'sync ' + St.cloud.status; } } });
  V.initCloud();
  window.__vetor = { A, render };
})();
