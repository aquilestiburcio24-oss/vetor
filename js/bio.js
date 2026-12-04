/* Vetor — composição corporal (balança), análise integrada e relatório em PDF */
(function () {
  'use strict';
  const { St } = V;
  const FIELDS = [
    ['peso', 'Peso', 'kg', 20, 300], ['imc', 'IMC', '', 10, 70], ['gordura_pct', 'Gordura', '%', 2, 70], ['gordura_kg', 'Massa de gordura', 'kg', 0.5, 200],
    ['mme_pct', 'Massa muscular esquelética', '%', 10, 80], ['mme_kg', 'Massa muscular esquelética', 'kg', 5, 120], ['musc_pct', 'Massa muscular (registro)', '%', 20, 100], ['musc_kg', 'Massa muscular', 'kg', 10, 150],
    ['agua_pct', 'Água', '%', 30, 80], ['agua_kg', 'Água', 'kg', 10, 120], ['visceral', 'Gordura visceral (índice)', '', 0, 60], ['ossos_kg', 'Massa óssea', 'kg', 0.5, 10],
    ['tmb', 'Metabolismo basal', 'kcal', 600, 5000], ['proteina_pct', 'Proteína', '%', 5, 40], ['idade_metab', 'Idade metabólica', 'anos', 10, 100], ['lbm_kg', 'Massa magra (LBM)', 'kg', 15, 200],
    ['altura_cm', 'Altura', 'cm', 100, 230], ['idade', 'Idade', 'anos', 10, 100]];
  const FMAP = Object.fromEntries(FIELDS.map(f => [f[0], f]));

  const PROMPT = `A(s) imagem(ns) é(são) captura(s) de tela de um aplicativo de balança de bioimpedância, em português.
Leia SOMENTE os números exibidos; não calcule nem estime nada que não esteja escrito. Ignore rótulos de classificação como "Saudável", "Baixo", "Alto", "Excelente".
Responda apenas com um objeto JSON com exatamente estas chaves (número com ponto decimal, ou null se o item não aparecer):
{"data": "AAAA-MM-DD ou null", "peso": n, "imc": n, "gordura_pct": n, "gordura_kg": n, "mme_pct": n, "mme_kg": n, "musc_pct": n, "musc_kg": n, "agua_pct": n, "agua_kg": n, "visceral": n, "ossos_kg": n, "tmb": n, "proteina_pct": n, "idade_metab": n, "lbm_kg": n, "altura_cm": n, "idade": n}
Correspondência de rótulos: "Peso(Kg)"→peso; "IMC"→imc; "Gordura(%)"→gordura_pct; "Peso da gordura(Kg)"→gordura_kg; "Percentual da massa muscular esquelética(%)"→mme_pct; "Peso da massa muscular esquelética(Kg)"→mme_kg; "Registro de massa muscular(%)" ou "Taxa muscular(%)"→musc_pct; "Peso da massa muscular(Kg)" ou "Massa muscular(Kg)"→musc_kg; "Água(%)"→agua_pct; "Peso da água(Kg)"→agua_kg; "Gordura visceral"→visceral; "Ossos(Kg)" ou "Massa óssea"→ossos_kg; "Metabolismo" ou "TMB"→tmb; "Proteína(%)"→proteina_pct; "Idade metabólica"→idade_metab; "LBM(Kg)" ou "Massa magra"→lbm_kg; "Altura(cm)"→altura_cm; "Idade real" ou "Idade"→idade. "Obesidade(%)" não deve ser incluído.`;

  function clean(o) {
    const out = {};
    FIELDS.forEach(([k, , , mn, mx]) => { const v = o && o[k]; const n = typeof v === 'string' ? parseFloat(v.replace(',', '.')) : v; out[k] = (typeof n === 'number' && isFinite(n) && n >= mn && n <= mx) ? Math.round(n * 100) / 100 : null; });
    const d = o && typeof o.data === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.data) && o.data <= V.today() ? o.data : null;
    return { vals: out, data: d };
  }
  async function extract(files) {
    const sample = window.claude && window.claude.use ? await window.claude.use('sample') : null;
    if (!sample) throw { code: 'indisponivel' };
    const lim = await sample.limits().catch(() => null);
    if (!lim || !lim.images) throw { code: 'images_unavailable' };
    const imgs = Array.from(files).slice(0, lim.images.maxCount || 1);
    const res = await sample.json(PROMPT, { images: imgs });
    return clean(res);
  }

  // ---------- análise ----------
  const sorted = () => (St.core.bio || []).slice().sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.id < b.id ? -1 : 1);
  function heightM() { const b = sorted().filter(x => x.altura_cm).pop(); const h = b ? b.altura_cm : St.core.profile.altura; return h ? h / 100 : null; }
  function weightAt(date) {
    const all = [...sorted().filter(b => b.peso).map(b => ({ date: b.date, peso: b.peso })), ...(St.core.medidas || []).filter(m => m.peso).map(m => ({ date: m.date, peso: m.peso }))].sort((a, b) => a.date < b.date ? -1 : 1);
    const before = all.filter(x => x.date <= date); return before.length ? before[before.length - 1].peso : (all[0] ? all[0].peso : null);
  }
  function bioAt(date) { const b = sorted().filter(x => x.date <= date); return b.length ? b[b.length - 1] : null; }
  function e1At(exId, date) { const r = V.records(exId).filter(x => x.date <= date && x.sets.some(s => s.w > 0)); if (!r.length) return null; const x = r[r.length - 1]; return { v: Math.max(...x.sets.map(s => V.e1rm(s.w, s.r))), date: x.date, w: V.topW(x) }; }
  const MAIN = ['supino-barra', 'supino-halteres', 'supino-inclinado-halteres', 'puxada-alta', 'puxada-supinada', 'remada-baixa', 'remada-apoiada', 'leg-press', 'leg-press-pes-altos', 'elevacao-pelvica', 'terra-romeno-halteres', 'desenvolvimento-halteres'];

  function analyze(days) {
    const t = V.today(), from = V.addDays(t, -(days - 1));
    const bios = sorted(); const inP = bios.filter(b => b.date >= from);
    const L = bios[bios.length - 1] || null;
    const F = inP.length >= 2 ? inP[0] : (bios.length >= 2 ? bios[bios.length - 2] : null);
    const h = heightM(); const peso = weightAt(t);
    const out = { from, to: t, L, F, h, peso, deltas: [], lifts: [], idx: [], notes: [], training: {} };
    // treino no período
    const { list } = V.inPeriod(days);
    out.training = { sessions: list.length, volume: list.reduce((n, s) => n + s.volume, 0), sets: list.reduce((n, s) => n + s.setsDone, 0) };
    let planned = 0; const st = from < St.core.createdAt ? St.core.createdAt : from; for (let d = st; d <= t; d = V.addDays(d, 1)) if (St.core.profile.dias.includes(V.pdate(d).getDay())) planned++;
    out.training.planned = planned; out.training.reg = planned ? Math.min(100, Math.round(list.length / planned * 100)) : null;
    // composição
    if (L && F) ['peso', 'gordura_pct', 'gordura_kg', 'lbm_kg', 'mme_kg', 'musc_kg', 'agua_pct', 'visceral'].forEach(k => { if (L[k] != null && F[k] != null) out.deltas.push({ k, label: FMAP[k][1], unit: FMAP[k][2], a: F[k], b: L[k], d: Math.round((L[k] - F[k]) * 100) / 100 }); });
    // índices de composição
    if (L && L.lbm_kg && h) { const ffmi = L.lbm_kg / (h * h); out.idx.push({ k: 'FFMI (índice de massa livre de gordura)', v: V.r1(ffmi), extra: `ajustado à altura de 1,80 m: ${V.r1(ffmi + 6.3 * (1.8 - h))}`, ref: 'Kouri et al., 1995' }); }
    const cint = (St.core.medidas || []).filter(m => m.cintura).sort((a, b) => a.date < b.date ? -1 : 1).pop();
    if (cint && h) { const r = cint.cintura / (h * 100); out.idx.push({ k: 'Relação cintura/altura', v: Math.round(r * 100) / 100, extra: r < 0.5 ? 'abaixo de 0,5 (faixa associada a menor risco cardiometabólico)' : '0,5 ou mais: vale acompanhar', ref: 'Ashwell et al., 2012' }); }
    if (L && L.gordura_kg != null && L.lbm_kg) out.idx.push({ k: 'Razão massa magra / gordura', v: V.r1(L.lbm_kg / L.gordura_kg), extra: 'kg de massa magra por kg de gordura (estimativa da balança)' });
    // força relativa
    const ids = MAIN.filter(id => V.records(id).some(r => r.sets.some(s => s.w > 0)));
    ids.forEach(id => {
      const now = e1At(id, t); if (!now) return;
      const pw = weightAt(now.date), lb = bioAt(now.date);
      const row = { id, nome: EXMAP[id].nome, e1: V.r1(now.v), rel: pw ? Math.round(now.v / pw * 100) / 100 : null, perLbm: lb && lb.lbm_kg ? Math.round(now.v / lb.lbm_kg * 100) / 100 : null, perMme: lb && lb.mme_kg ? Math.round(now.v / lb.mme_kg * 100) / 100 : null };
      const past = e1At(id, V.addDays(from, -1)) || (() => { const r = V.records(id).filter(x => x.date >= from && x.sets.some(s => s.w > 0)); return r.length >= 2 ? { v: Math.max(...r[0].sets.map(s => V.e1rm(s.w, s.r))), date: r[0].date } : null; })();
      if (past && past.date !== now.date) { row.e1Prev = V.r1(past.v); row.dPct = V.r1((now.v - past.v) / past.v * 100); const pw0 = weightAt(past.date); if (pw0 && pw) row.relPrev = Math.round(past.v / pw0 * 100) / 100; }
      out.lifts.push(row);
    });
    // leituras (regras simples, com ressalvas)
    const D = k => (out.deltas.find(x => x.k === k) || {}).d;
    const dl = D('lbm_kg') ?? D('mme_kg'), dg = D('gordura_kg'), dgp = D('gordura_pct'), dp = D('peso');
    const strUp = out.lifts.filter(l => l.dPct != null).map(l => l.dPct); const avgStr = strUp.length ? strUp.reduce((a, b) => a + b, 0) / strUp.length : null;
    out.avgStr = avgStr != null ? V.r1(avgStr) : null;
    if (!bios.length) out.notes.push('Nenhuma medição de composição corporal registrada. Importe a foto da balança para cruzar com o desempenho.');
    else if (!F) out.notes.push('Há apenas uma medição. Registre outras nas mesmas condições (ex.: ao acordar, após ir ao banheiro, antes de comer e de treinar) para acompanhar tendências.');
    if (dl != null && dg != null) {
      if (dl > 0 && dg <= 0) out.notes.push('Tendência compatível com recomposição corporal: massa magra estimada subiu e gordura não aumentou.');
      else if (dl > 0 && dg > 0) out.notes.push('Ganho de peso com aumento de massa magra e de gordura estimadas.');
      else if (dl < 0 && dg < 0) out.notes.push('Perda de peso com redução de gordura e de massa magra estimadas. Manter progressão de cargas ajuda a preservar massa magra.');
      else if (dl <= 0 && dg > 0) out.notes.push('Gordura estimada subiu sem aumento de massa magra no período.');
    }
    if (dgp != null && Math.abs(dgp) < 1) out.notes.push(`Variação de gordura de ${dgp > 0 ? '+' : ''}${dgp} ponto percentual: pequena, pode estar dentro da oscilação da própria medição.`);
    if (avgStr != null) {
      if (avgStr > 0 && (dp == null || Math.abs(dp) < 1)) out.notes.push(`Força estimada ${avgStr > 0 ? '+' : ''}${V.r1(avgStr)}% em média com peso estável: força relativa em alta.`);
      else if (avgStr > 0 && dl != null && dl < 0) out.notes.push('A força subiu mesmo com queda de massa magra estimada. Hidratação influencia a bioimpedância; observe a tendência por várias medições.');
      else if (avgStr <= 0 && out.training.reg != null && out.training.reg < 60) out.notes.push('Força estável ou em queda com regularidade abaixo de 60% dos treinos planejados: a frequência é o primeiro ponto a ajustar.');
      else if (avgStr <= 0) out.notes.push('Força estável ou em queda no período: confira sono, recuperação e as sugestões de revisão da rotina.');
    }
    return out;
  }

  // ---------- PDF mínimo (Helvetica, WinAnsi) ----------
  const WID = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
  const SPECIAL = { '–': 0x96, '—': 0x97, '•': 0x95, '“': 0x93, '”': 0x94, '‘': 0x91, '’': 0x92, '…': 0x85, '€': 0x80 };
  const REPL = { '→': '->', '←': '<-', '≥': '>=', '≤': '<=', '−': '-', '≈': '~', '✓': 'v', '⇄': '/', 'Δ': 'Var. ', '′': "'" };
  function codes(str) {
    const out = []; for (const ch0 of String(str)) {
      const ch = REPL[ch0] != null ? REPL[ch0] : ch0;
      for (const ch2 of ch) { const c = ch2.codePointAt(0); if (SPECIAL[ch2]) out.push(SPECIAL[ch2]); else if (c >= 32 && c <= 255) out.push(c); else out.push(63); }
    } return out;
  }
  const base = c => { if (c < 127) return c; const s = String.fromCharCode(c).normalize('NFD')[0]; const b = s.charCodeAt(0); return b < 127 ? b : 110; };
  function tw(str, size, bold) { let w = 0; codes(str).forEach(c => { const b = base(c); w += (WID[b - 32] || 556); }); return w / 1000 * size * (bold ? 1.06 : 1); }
  const hex = str => codes(str).map(c => c.toString(16).padStart(2, '0')).join('');
  const rgb = c => c.map(v => (v / 255).toFixed(3)).join(' ');
  const INK = [16, 21, 28], MUT = [91, 101, 115], ACC = [47, 68, 230], LINE = [227, 230, 235], OK = [15, 138, 72], WARN = [163, 95, 0], BAD = [204, 47, 54];
  function PDF() {
    const W = 595.28, H = 841.89, M = 44; const pages = []; let pg = null, y = 0;
    const self = {
      W, H, M, get y() { return y; }, set y(v) { y = v; },
      page() { pg = []; pages.push(pg); y = M; return self; },
      ensure(h) { if (!pg || y + h > H - M - 14) self.page(); },
      text(x, yy, s, size = 10, bold = false, col = INK) { pg.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${rgb(col)} rg ${x.toFixed(2)} ${(H - yy).toFixed(2)} Td <${hex(s)}> Tj ET`); },
      rect(x, yy, w, h, col) { pg.push(`${rgb(col)} rg ${x.toFixed(2)} ${(H - yy - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`); },
      line(x1, y1, x2, y2, col = LINE, lw = 0.8) { pg.push(`${rgb(col)} RG ${lw} w ${x1.toFixed(2)} ${(H - y1).toFixed(2)} m ${x2.toFixed(2)} ${(H - y2).toFixed(2)} l S`); },
      wrap(s, size, bold, maxW) { const words = String(s).split(/\s+/); const lines = []; let cur = ''; words.forEach(w => { const t = cur ? cur + ' ' + w : w; if (tw(t, size, bold) > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }); if (cur) lines.push(cur); return lines; },
      para(s, o = {}) { const size = o.size || 10, lh = size * 1.4, x = o.x || M, mw = o.w || (W - 2 * M - (x - M)); const ls = self.wrap(s, size, o.bold, mw); ls.forEach(l => { self.ensure(lh); self.text(x, y + size, l, size, o.bold, o.col || INK); y += lh; }); y += o.after ?? 4; },
      h1(s) { self.ensure(40); self.text(M, y + 22, s, 22, true); y += 32; },
      h2(s) { self.ensure(34); y += 8; self.text(M, y + 14, s, 13, true, ACC); y += 20; self.line(M, y, W - M, y); y += 8; },
      table(cols, rows, widths, o = {}) {
        const size = o.size || 9, lh = size * 1.35, tot = W - 2 * M; const ws = widths.map(f => f * tot);
        const drawRow = (cells, bold, col) => {
          const wrapped = cells.map((c, i) => self.wrap(c == null ? '—' : String(c), size, bold, ws[i] - 6));
          const h = Math.max(...wrapped.map(l => l.length)) * lh + 6; self.ensure(h);
          let x = M; wrapped.forEach((ls, i) => { ls.forEach((l, j) => { const right = i > 0 && o.right !== false; const tx = right ? x + ws[i] - 3 - tw(l, size, bold) : x + 3; self.text(tx, y + 4 + size + j * lh, l, size, bold, col || INK); }); x += ws[i]; });
          y += h; self.line(M, y, W - M, y);
        };
        drawRow(cols, true, MUT); rows.forEach(r => drawRow(r, false)); y += 8;
      },
      bars(data, o = {}) {
        const h = o.h || 90, tot = W - 2 * M; self.ensure(h + 30); const max = Math.max(1, ...data.map(d => d.v), o.ref || 0);
        const n = data.length || 1, bw = Math.min(26, tot / n - 4), top = y + 6;
        if (o.ref) { const ry = top + h - o.ref / max * h; self.line(M, ry, W - M, ry, WARN, 0.8); self.text(W - M - tw(o.refLabel || '', 7), ry - 3, o.refLabel || '', 7, false, WARN); }
        data.forEach((d, i) => { const cx = M + tot * (i + 0.5) / n, bh = d.v / max * h; self.rect(cx - bw / 2, top + h - bh, bw, Math.max(bh, d.v > 0 ? 1 : 0), d.col || ACC); const every = Math.ceil(n / 10); if (i % every === 0 || i === n - 1) { self.text(cx - tw(d.k, 7) / 2, top + h + 10, d.k, 7, false, MUT); } });
        self.line(M, top + h, W - M, top + h); y = top + h + 18;
      },
      build() {
        const n = pages.length; pages.forEach((p, i) => { p.push(`BT /F1 8 Tf ${rgb(MUT)} rg ${M} 24 Td <${hex('Vetor · relatório gerado em ' + new Date().toLocaleDateString('pt-BR'))}> Tj ET`); const s = `Página ${i + 1} de ${n}`; p.push(`BT /F1 8 Tf ${rgb(MUT)} rg ${(W - M - tw(s, 8)).toFixed(2)} 24 Td <${hex(s)}> Tj ET`); });
        const objs = []; const add = s => { objs.push(s); return objs.length; };
        add('<< /Type /Catalog /Pages 2 0 R >>'); add('PAGES');
        add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
        add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
        const kids = [];
        pages.forEach(p => { const content = p.join('\n'); const c = add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`); const pid = add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${c} 0 R >>`); kids.push(pid); });
        objs[1] = `<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
        let out = '%PDF-1.4\n'; const offs = [];
        objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
        const xref = out.length;
        out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
        out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
        return new TextEncoder().encode(out);
      }
    };
    return self.page();
  }

  const fmt = (v, d = 1) => v == null ? '—' : Number(v).toLocaleString('pt-BR', { maximumFractionDigits: d });
  const sgn = v => v == null ? '—' : (v > 0 ? '+' : '') + fmt(v, 2);
  function report(days) {
    const P = St.core.profile, A = analyze(days), rec = V.recommendation();
    const fd = s => V.pdate(s).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const d = PDF();
    d.h1('Relatório de desempenho e composição corporal');
    d.para(`${P.nome ? P.nome + ' · ' : ''}Período: ${fd(A.from)} a ${fd(A.to)} (${days} dias) · Objetivo: ${V.OBJ[P.objetivo]} · ${P.dias.length}x/semana`, { col: MUT });
    d.h2('Resumo do treino');
    d.table(['Indicador', 'Valor'], [['Sessões concluídas', A.training.sessions], ['Sessões planejadas no período', A.training.planned], ['Regularidade', A.training.reg == null ? '—' : A.training.reg + '%'], ['Séries realizadas', A.training.sets], ['Volume (kg x reps)', fmt(A.training.volume, 0)], ['Variação média do 1RM estimado', A.avgStr == null ? '—' : (A.avgStr > 0 ? '+' : '') + fmt(A.avgStr) + '%'], ['Ciclo atual', `${St.core.cycle ? St.core.cycle.n : 1} (desde ${St.core.cycle ? fd(St.core.cycle.start) : '—'})`]], [0.6, 0.4]);
    const wk = []; let w = V.weekStart(A.from); while (w <= A.to) { const e = V.addDays(w, 6); wk.push({ k: V.pdate(w).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), v: St.sessions.filter(s => s.date >= w && s.date <= e).length }); w = V.addDays(w, 7); }
    if (wk.length > 1) { d.para('Treinos por semana (linha: meta do perfil)', { size: 9, col: MUT, after: 0 }); d.bars(wk, { h: 70, ref: P.dias.length, refLabel: 'meta ' + P.dias.length }); }
    d.h2('Progressão por exercício');
    const ex = [...new Set(St.sessions.flatMap(s => s.items.filter(i => i.sets.some(x => x.done)).map(i => i.ex)))];
    const rows = ex.map(id => { const r = V.records(id).filter(x => x.date >= A.from); if (!r.length) return null; const f = r[0], l = r[r.length - 1]; const bw = EXMAP[id].bw && !l.sets.some(s => s.w > 0); const be = x => Math.max(...x.sets.map(s => V.e1rm(s.w, s.r))); const st = Cycle.stagnation(id); return [EXMAP[id].nome, r.length, bw ? f.sets.map(s => s.r).join('/') : `${V.topW(f)} kg x ${f.sets.map(s => s.r).join('/')}`, bw ? l.sets.map(s => s.r).join('/') : `${V.topW(l)} kg x ${l.sets.map(s => s.r).join('/')}`, bw ? '—' : (r.length > 1 ? `${fmt(be(f))} -> ${fmt(be(l))}` : fmt(be(l))), st ? 'estagnado' : '']; }).filter(Boolean);
    if (rows.length) d.table(['Exercício', 'Sessões', 'Primeira', 'Última', '1RM estim. (kg)', 'Status'], rows, [0.3, 0.09, 0.17, 0.17, 0.15, 0.12], { size: 8 }); else d.para('Sem registros de exercícios no período.', { col: MUT });
    d.para('1RM estimado pela fórmula de Epley a partir das séries registradas; é uma estimativa, não um teste máximo.', { size: 8, col: MUT });
    d.h2('Composição corporal (balança de bioimpedância)');
    if (A.L) {
      d.para(`Última medição: ${fd(A.L.date)}${A.F ? ` · comparada com ${fd(A.F.date)}` : ''}`, { size: 9, col: MUT });
      const keys = FIELDS.map(f => f[0]).filter(k => A.L[k] != null);
      d.table(['Medida', A.F ? fd(A.F.date) : '', fd(A.L.date), 'Variação'], keys.map(k => [FMAP[k][1] + (FMAP[k][2] ? ` (${FMAP[k][2]})` : ''), A.F ? fmt(A.F[k], 2) : '—', fmt(A.L[k], 2), A.F && A.F[k] != null ? sgn(Math.round((A.L[k] - A.F[k]) * 100) / 100) : '—']), [0.46, 0.18, 0.18, 0.18]);
    } else d.para('Nenhuma medição registrada.', { col: MUT });
    d.h2('Índices integrados');
    if (A.lifts.length) d.table(['Exercício', '1RM estim. (kg)', 'x peso corporal', 'x massa magra', 'x musc. esquelética', 'Var. no período'], A.lifts.map(l => [l.nome, fmt(l.e1), l.rel != null ? fmt(l.rel, 2) + (l.relPrev != null ? ` (antes ${fmt(l.relPrev, 2)})` : '') : '—', l.perLbm != null ? fmt(l.perLbm, 2) : '—', l.perMme != null ? fmt(l.perMme, 2) : '—', l.dPct != null ? (l.dPct > 0 ? '+' : '') + fmt(l.dPct) + '%' : '—']), [0.3, 0.13, 0.17, 0.13, 0.14, 0.13], { size: 8 });
    else d.para('Registre cargas nos exercícios principais para calcular a força relativa.', { col: MUT });
    if (A.idx.length) d.table(['Índice', 'Valor', 'Observação'], A.idx.map(i => [i.k, fmt(i.v, 2), i.extra + (i.ref ? ` (${i.ref})` : '')]), [0.34, 0.14, 0.52]);
    d.h2('Leitura dos dados');
    (A.notes.length ? A.notes : ['Sem observações automáticas para o período.']).forEach(n => d.para('• ' + n));
    rec.alerts.forEach(a => d.para('• ' + a.t, { col: a.lvl === 'bad' ? BAD : a.lvl === 'warn' ? WARN : INK }));
    const rv = Cycle.review(); if (rv && rv.props.length) { d.para(`Sugestões de ajuste pendentes no app: ${rv.props.length}.`, { bold: true }); rv.props.slice(0, 8).forEach(p => d.para('– ' + p.title, { size: 9 })); }
    d.h2('Notas metodológicas');
    ['Balanças de bioimpedância estimam composição corporal por equações; os valores variam com hidratação, refeições, horário e treino recente. Compare medições feitas nas mesmas condições e observe tendências, não uma leitura isolada (Kyle et al., 2004, ESPEN).',
      'Força relativa = 1RM estimado dividido pelo peso corporal, pela massa magra ou pela massa muscular esquelética mais próximos da data do treino.',
      'FFMI = massa magra / altura² (Kouri et al., 1995). Relação cintura/altura usa a medida de cintura com fita registrada no app (Ashwell et al., 2012).',
      'Este relatório é uma ferramenta de acompanhamento e não substitui avaliação de profissional de educação física, nutrição ou saúde.'].forEach(s => d.para(s, { size: 8.5, col: MUT }));
    return d.build();
  }
  function reportText(days) {
    const A = analyze(days); const L = [];
    L.push(`Relatório Vetor — ${A.from} a ${A.to}`);
    L.push(`Treino: ${A.training.sessions} sessões (regularidade ${A.training.reg ?? '—'}%), ${A.training.sets} séries, volume ${A.training.volume}. Variação média do 1RM estimado: ${A.avgStr ?? '—'}%.`);
    if (A.L) L.push('Composição (' + A.L.date + '): ' + FIELDS.filter(f => A.L[f[0]] != null).map(f => `${f[1]} ${A.L[f[0]]}${f[2]}`).join('; '));
    A.deltas.forEach(x => L.push(`${x.label}: ${x.a} → ${x.b} (${x.d > 0 ? '+' : ''}${x.d} ${x.unit})`));
    A.lifts.forEach(l => L.push(`${l.nome}: 1RM est. ${l.e1} kg; ${l.rel ?? '—'}× peso; ${l.perLbm ?? '—'}× massa magra${l.dPct != null ? `; ${l.dPct > 0 ? '+' : ''}${l.dPct}%` : ''}`));
    A.idx.forEach(i => L.push(`${i.k}: ${i.v} — ${i.extra}`));
    A.notes.forEach(n => L.push('• ' + n));
    return L.join('\n');
  }
  window.Bio = { FIELDS, FMAP, clean, extract, analyze, report, reportText, sorted, heightM };
})();
