/* Vetor — motor de ilustrações didáticas (SVG paramétrico)
   Boneco articulado em vista lateral ou frontal, poses por ângulos absolutos
   (graus, convenção SVG: 0 = direita, 90 = baixo, -90 = cima) ou por alvos (IK). */
(function () {
  const L = { T: 46, UA: 28, FA: 26, TH: 38, SH: 36, FT: 11 };
  const FLOOR = 178;
  const rad = d => d * Math.PI / 180;
  const dir = a => [Math.cos(rad(a)), Math.sin(rad(a))];
  const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
  const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const f1 = n => Math.round(n * 10) / 10;

  function ik(B, P, L1, L2, bend) {
    const d0 = dist(B, P), a = ang(B, P);
    if (d0 >= L1 + L2 - 0.01) return [a, a];
    const d = Math.max(d0, Math.abs(L1 - L2) + 0.01);
    const c = Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)));
    const a1 = a + bend * Math.acos(c) * 180 / Math.PI;
    const J = add(B, dir(a1), L1);
    return [a1, ang(J, P)];
  }

  // Resolve uma pose declarativa em ângulos
  function resolve(p, view) {
    const r = Object.assign({}, p);
    r.h = p.h.slice();
    if (p.torsoTo) r.t = ang(r.h, p.torsoTo);
    if (r.t == null) r.t = -90;
    const S = view === 'front' ? [r.h[0] + 16, r.h[1] - 44] : add(r.h, dir(r.t), L.T);
    const legBase = view === 'front' ? [r.h[0] + 8, r.h[1]] : r.h;
    const doHand = (key, eb, uk, fk) => {
      let tgt = p[key];
      if (p[key + 'Rel']) tgt = [S[0] + p[key + 'Rel'][0], S[1] + p[key + 'Rel'][1]];
      if (!tgt) return;
      const [a1, a2] = ik(S, tgt, L.UA, L.FA, eb);
      r[uk] = a1; r[fk] = a2;
    };
    doHand('handAt', p.eb || 1, 'ua', 'fa');
    doHand('hand2At', p.eb2 || p.eb || 1, 'ua2', 'fa2');
    const doFoot = (key, kb, tk, sk) => {
      if (!p[key]) return;
      const thl = p.thL || L.TH;
      const [a1, a2] = ik(legBase, p[key], thl, L.SH, kb);
      r[tk] = a1; r[sk] = a2;
    };
    doFoot('footAt', p.kb || -1, 'th', 'sh');
    doFoot('foot2At', p.kb2 || p.kb || -1, 'th2', 'sh2');
    const def = { ua: 90, fa: 90, th: 90, sh: 90, ft: 0, hd: 0 };
    for (const k in def) if (r[k] == null) r[k] = def[k];
    ['ua', 'fa', 'th', 'sh', 'ft'].forEach(k => { if (r[k + '2'] == null) r[k + '2'] = r[k]; });
    return r;
  }

  function lerpAng(a, b, t) {
    let d = ((b - a + 540) % 360) - 180;
    return a + d * t;
  }
  function lerpPose(A, B, t) {
    const o = Object.assign({}, A);
    o.h = [A.h[0] + (B.h[0] - A.h[0]) * t, A.h[1] + (B.h[1] - A.h[1]) * t];
    ['t', 'hd', 'ua', 'fa', 'th', 'sh', 'ft', 'ua2', 'fa2', 'th2', 'sh2', 'ft2'].forEach(k => o[k] = lerpAng(A[k], B[k], t));
    if (A.uaS != null || B.uaS != null) o.uaS = (A.uaS ?? 1) + ((B.uaS ?? 1) - (A.uaS ?? 1)) * t;
    if (A.thL != null) o.thL = A.thL + ((B.thL ?? A.thL) - A.thL) * t;
    return o;
  }

  function joints(r, view) {
    const J = { h: r.h };
    const thl = r.thL || L.TH;
    if (view === 'front') {
      const cx = r.h[0];
      J.S = [cx + 16, r.h[1] - 44]; J.Sl = [cx - 16, r.h[1] - 44];
      J.head = [cx, r.h[1] - 60];
      J.E = add(J.S, dir(r.ua), L.UA); J.W = add(J.E, dir(r.fa), L.FA);
      J.El = add(J.Sl, dir(180 - r.ua), L.UA); J.Wl = add(J.El, dir(180 - r.fa), L.FA);
      J.Hp = [cx + 8, r.h[1]]; J.Hpl = [cx - 8, r.h[1]];
      J.K = add(J.Hp, dir(r.th), thl); J.A = add(J.K, dir(r.sh), L.SH);
      J.Kl = add(J.Hpl, dir(180 - r.th), thl); J.Al = add(J.Kl, dir(180 - r.sh), L.SH);
      J.Toe = add(J.A, dir(r.ft), 7); J.Toel = add(J.Al, dir(180 - r.ft), 7);
    } else {
      J.S = add(r.h, dir(r.t), L.T);
      J.head = add(J.S, dir(r.t + r.hd), 15);
      J.E = add(J.S, dir(r.ua), L.UA * (r.uaS ?? 1)); J.W = add(J.E, dir(r.fa), L.FA);
      J.E2 = add(J.S, dir(r.ua2), L.UA * (r.uaS ?? 1)); J.W2 = add(J.E2, dir(r.fa2), L.FA);
      J.K = add(r.h, dir(r.th), thl); J.A = add(J.K, dir(r.sh), L.SH); J.Toe = add(J.A, dir(r.ft), L.FT);
      J.K2 = add(r.h, dir(r.th2), thl); J.A2 = add(J.K2, dir(r.sh2), L.SH); J.Toe2 = add(J.A2, dir(r.ft2), L.FT);
    }
    return J;
  }

  const seg = (a, b, w, cls) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke-width="${w}" class="${cls}" stroke-linecap="round"/>`;
  const circ = (c, r, cls, extra = '') => `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${r}" class="${cls}" ${extra}/>`;

  function bodySide(J) {
    const off = [3, -3];
    const o = p => add(p, off);
    let s = '';
    // membros do lado distante (mais claros)
    s += seg(o(J.h), o(J.K2), 13, 'fg2') + seg(o(J.K2), o(J.A2), 10, 'fg2') + seg(o(J.A2), o(J.Toe2), 6, 'fg2');
    s += seg(o(J.S), o(J.E2), 10, 'fg2') + seg(o(J.E2), o(J.W2), 8, 'fg2') + circ(o(J.W2), 4.5, 'fg2f');
    // tronco
    s += seg(J.h, J.S, 21, 'fg') + seg(J.S, add(J.S, dir(ang(J.S, J.head)), 5), 9, 'fg');
    s += circ(J.head, 9.5, 'fgf');
    // lado próximo
    s += seg(J.h, J.K, 14, 'fg') + seg(J.K, J.A, 10.5, 'fg') + seg(J.A, J.Toe, 6.5, 'fg');
    s += seg(J.S, J.E, 14, 'halo') + seg(J.E, J.W, 12, 'halo') + circ(J.W, 6.6, 'halof');
    s += seg(J.S, J.E, 10.5, 'fg') + seg(J.E, J.W, 8.5, 'fg') + circ(J.W, 4.8, 'fgf');
    // linhas articulares sutis
    s += circ(J.K, 2, 'jt') + circ(J.E, 1.8, 'jt') + circ(J.h, 2.2, 'jt');
    return s;
  }
  function bodyFront(J) {
    const cx = J.h[0], y = J.h[1];
    let s = '';
    s += seg(J.Hpl, J.Kl, 13, 'fg') + seg(J.Kl, J.Al, 10, 'fg') + seg(J.Al, J.Toel, 6, 'fg');
    s += seg(J.Hp, J.K, 13, 'fg') + seg(J.K, J.A, 10, 'fg') + seg(J.A, J.Toe, 6, 'fg');
    s += `<path class="fgf" d="M${cx - 19} ${y - 46} Q${cx} ${y - 50} ${cx + 19} ${y - 46} L${cx + 14} ${y - 14} L${cx + 15} ${y + 4} L${cx - 15} ${y + 4} L${cx - 14} ${y - 14} Z"/>`;
    s += seg([cx, y - 46], [cx, y - 52], 9, 'fg') + circ(J.head, 9.5, 'fgf');
    s += seg(J.El, J.Wl, 11.5, 'halo') + seg(J.E, J.W, 11.5, 'halo');
    s += seg(J.Sl, J.El, 10, 'fg') + seg(J.El, J.Wl, 8, 'fg') + circ(J.Wl, 4.6, 'fgf');
    s += seg(J.S, J.E, 10, 'fg') + seg(J.E, J.W, 8, 'fg') + circ(J.W, 4.6, 'fgf');
    return s;
  }

  // ---------- Equipamentos ----------
  function prop(p, J) {
    const P = k => (typeof k === 'string' ? J[k] : k);
    switch (p.type) {
      case 'bench': {
        const { x1, x2, y } = p;
        return `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="7" rx="3" class="eq"/>` +
          seg([x1 + 10, y + 7], [x1 + 10, FLOOR], 4, 'eqs') + seg([x2 - 10, y + 7], [x2 - 10, FLOOR], 4, 'eqs');
      }
      case 'incline': {
        const o = p.at, back = add(o, dir(180 + p.ang), p.len), seat = [o[0] + p.seat, o[1]];
        return seg(o, back, 7, 'eqs') + seg(o, seat, 7, 'eqs') + seg([o[0] + 6, o[1] + 4], [o[0] + 6, FLOOR], 4, 'eqs') +
          seg(add(o, dir(180 + p.ang), p.len * 0.6), [o[0] - p.len * 0.45, FLOOR], 3, 'eqs');
      }
      case 'stool': return `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="7" rx="3" class="eq"/>` + seg([p.x + p.w / 2, p.y + 7], [p.x + p.w / 2, FLOOR], 5, 'eqs') + seg([p.x + 4, FLOOR], [p.x + p.w - 4, FLOOR], 4, 'eqs');
      case 'rack': return seg([p.x, FLOOR], [p.x, p.y - 12], 4, 'eqs') + seg([p.x, p.y], [p.x + 7, p.y - 4], 3, 'eqs') + (p.pin ? seg([p.x - 6, p.pin], [p.x + 30, p.pin], 3, 'pin') : '');
      case 'barbell': { const c = P(p.at || 'W'); const cc = p.dy ? [c[0], c[1] + p.dy] : c; return circ(cc, p.r || 13, 'plate') + circ(cc, 3, 'eqf'); }
      case 'bar': { const c = P(p.at || 'W'); return seg([c[0] - (p.w || 10), c[1]], [c[0] + (p.w || 10), c[1]], 3, 'eqs') + circ(c, 3, 'eqf'); }
      case 'db': {
        const c = P(p.at || 'W'), r = p.r || 6;
        let s = circ(c, r, 'plate') + circ(c, 2, 'eqf');
        if (p.both && J.W2) { const c2 = add(J.W2, [3, -3]); s = circ(c2, r, 'plate2') + s; }
        return s;
      }
      case 'dbF': { // halteres na vista frontal (eixo horizontal)
        const one = c => `<rect x="${f1(c[0] - 9)}" y="${f1(c[1] - 2)}" width="18" height="4" rx="2" class="eqf"/><rect x="${f1(c[0] - 11)}" y="${f1(c[1] - 5)}" width="5" height="10" rx="2" class="eqf"/><rect x="${f1(c[0] + 6)}" y="${f1(c[1] - 5)}" width="5" height="10" rx="2" class="eqf"/>`;
        return one(J.W) + one(J.Wl);
      }
      case 'barH': { // barra horizontal entre as mãos (vista frontal)
        const a = J.Wl, b = J.W, ext = p.ext || 14;
        return seg([a[0] - ext, a[1]], [b[0] + ext, b[1]], 4, 'eqs') + (p.plates ? `<rect x="${f1(a[0] - ext - 6)}" y="${f1(a[1] - 14)}" width="7" height="28" rx="2" class="eqf"/><rect x="${f1(b[0] + ext - 1)}" y="${f1(b[1] - 14)}" width="7" height="28" rx="2" class="eqf"/>` : '');
      }
      case 'tower': return `<rect x="${p.x - 5}" y="${p.y1}" width="10" height="${FLOOR - p.y1}" rx="3" class="eqbg"/>`;
      case 'cable': {
        const a = p.from, b = P(p.to || 'W');
        let s = circ(a, 4, 'eqf') + `<line x1="${a[0]}" y1="${a[1]}" x2="${f1(b[0])}" y2="${f1(b[1])}" class="cbl"/>`;
        if (p.to2) { const b2 = P(p.to2); s += `<line x1="${p.from2 ? p.from2[0] : a[0]}" y1="${p.from2 ? p.from2[1] : a[1]}" x2="${f1(b2[0])}" y2="${f1(b2[1])}" class="cbl"/>` + (p.from2 ? circ(p.from2, 4, 'eqf') : ''); }
        if (p.handle) s += seg([b[0] - 6, b[1]], [b[0] + 6, b[1]], 4, 'eqs');
        return s;
      }
      case 'rope': { const b = P('W'); return seg(add(b, [-2, -6]), add(b, [2, 6]), 4, 'eqs'); }
      case 'legpress': {
        const foot = J.A, Ta = J.Toe, u = dir(p.ang), n = dir(p.ang - 90);
        const mid = [(foot[0] + Ta[0]) / 2, (foot[1] + Ta[1]) / 2];
        const c = add(mid, u, 4);
        const p1 = add(c, n, 22), p2 = add(c, n, -18);
        const railA = add(add(p.rail, n, -26), u, -40), railB = add(add(p.rail, n, -26), u, 70);
        return seg(railA, railB, 5, 'eqbgs') + seg(p1, p2, 7, 'eqs') + seg(add(c, u, 6), add(add(c, u, 6), n, -24), 4, 'eqs') + circ(add(add(c, u, 14), n, -6), 9, 'plate');
      }
      case 'lpseat': { // assento/encosto do leg press
        return seg(p.a, p.b, 8, 'eqs') + seg(p.b, p.c, 8, 'eqs') + seg([p.b[0] + 4, p.b[1] + 4], [p.b[0] + 4, FLOOR], 5, 'eqs') + seg([p.b[0] - 30, FLOOR], [p.b[0] + 110, FLOOR], 5, 'eqs');
      }
      case 'ball': {
        let c = p.c;
        if (p.at) { const a = P(p.at); c = [a[0] + (p.dx || 0), a[1] + (p.dy || 0)]; }
        if (p.floor) c = [c[0], FLOOR - p.r];
        return circ(c, p.r, 'ballc') + `<path d="M${f1(c[0] - p.r * 0.7)} ${f1(c[1] - p.r * 0.2)} Q${f1(c[0])} ${f1(c[1] + p.r * 0.4)} ${f1(c[0] + p.r * 0.7)} ${f1(c[1] - p.r * 0.2)}" class="ballline"/>`;
      }
      case 'ballBack': {
        const d = dir(J.t), n = [d[1], -d[0]];
        const c = add(add(J.h, d, L.T * p.f), n, 10 + p.r);
        return circ(c, p.r, 'ballc');
      }
      case 'wall': return `<rect x="${p.x - 8}" y="20" width="8" height="${FLOOR - 20}" class="eqbg"/>`;
      case 'mat': return `<rect x="${p.x1}" y="${FLOOR - 3}" width="${p.x2 - p.x1}" height="4" rx="2" class="mat"/>`;
      case 'step': return `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${FLOOR - p.y}" rx="2" class="eq"/>`;
      case 'bike': {
        const c = p.crank;
        return seg([c[0] - 46, FLOOR], [c[0] + 60, FLOOR], 6, 'eqs') + seg([c[0] - 34, FLOOR], p.seat, 6, 'eqs') + seg([c[0] + 46, FLOOR], p.bar, 6, 'eqs') +
          `<rect x="${p.seat[0] - 14}" y="${p.seat[1] - 5}" width="26" height="6" rx="3" class="eqf"/>` + circ([c[0] + 34, c[1] + 2], 20, 'eqbgc') + circ(c, 4, 'eqf') + seg(p.bar, [p.bar[0] + 10, p.bar[1] - 4], 5, 'eqs');
      }
      case 'pedal': { const a = J.A, c = p.crank; return seg(c, a, 3, 'eqs') + seg([a[0] - 5, a[1] + 3], [a[0] + 7, a[1] + 3], 4, 'eqs'); }
      case 'kneepad': return `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="7" rx="3" class="eq"/>` + seg([p.x + p.w / 2, p.y + 7], [p.x + p.w / 2, FLOOR], 4, 'eqs');
      case 'rect': return `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${p.rx ?? 3}" class="${p.cls || 'eq'}"/>`;
      case 'line': return seg(p.a, p.b, p.w || 7, p.cls || 'eqs');
      case 'cableMid': { const m = [(J.W[0] + J.Wl[0]) / 2, (J.W[1] + J.Wl[1]) / 2]; return circ(p.from, 5, 'eqf') + `<line x1="${p.from[0]}" y1="${p.from[1]}" x2="${f1(m[0])}" y2="${f1(m[1])}" class="cbl"/>`; }
      default: return '';
    }
  }

  function arrow(a, b, bendK, lbl) {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len, k = bendK * Math.min(len, 60) * 0.35;
    const c = [mx + nx * k, my + ny * k];
    const tang = ang(c, b), hd1 = add(b, dir(tang + 150), 7), hd2 = add(b, dir(tang - 150), 7);
    let lp = [c[0] + nx * 9 * Math.sign(bendK || 1), c[1] + ny * 9 * Math.sign(bendK || 1)];
    lp = [Math.max(30, Math.min(210, lp[0])), Math.max(12, Math.min(172, lp[1]))];
    return `<path d="M${f1(a[0])} ${f1(a[1])} Q${f1(c[0])} ${f1(c[1])} ${f1(b[0])} ${f1(b[1])}" class="arw"/><path d="M${f1(hd1[0])} ${f1(hd1[1])} L${f1(b[0])} ${f1(b[1])} L${f1(hd2[0])} ${f1(hd2[1])}" class="arw"/>` +
      (lbl ? `<text x="${f1(lp[0])}" y="${f1(lp[1])}" class="arwt" text-anchor="middle">${lbl}</text>` : '');
  }

  function render(ex, idx, opts = {}) {
    const view = ex.view || 'side';
    const R = (ex._res = ex._res || ex.poses.map(p => resolve(p, view)));
    let pose;
    if (idx && typeof idx === 'object' && ex.crank) {
      const c = ex.crank.c, rr = ex.crank.r, a = idx.crank;
      const ped = [c[0] + rr * Math.cos(rad(a)), c[1] + rr * Math.sin(rad(a))];
      pose = resolve(Object.assign({}, ex.poses[0], { footAt: [ped[0] - 2, ped[1] - 3] }), view);
    } else if (typeof idx === 'number' && Number.isInteger(idx)) pose = R[idx];
    else {
      // idx fracionário: 0→1→2 ao longo do ciclo
      const t = idx; const i = Math.min(1, Math.floor(t)); pose = lerpPose(R[i], R[i + 1], t - i);
    }
    const J = joints(pose, view); J.t = pose.t;
    let s = `<line x1="0" y1="${FLOOR + 3}" x2="240" y2="${FLOOR + 3}" class="floor"/>`;
    const props = ex.props || [];
    props.filter(p => p.back).forEach(p => s += prop(p, J));
    props.filter(p => !p.back && !p.front).forEach(p => s += prop(p, J));
    s += view === 'front' ? bodyFront(J) : bodySide(J);
    props.filter(p => p.front).forEach(p => s += prop(p, J));
    if (opts.arrows && ex.track && !ex.static) {
      const k = ex.track, a = joints(R[0], view)[k], b = joints(R[2], view)[k];
      const bend = ex.bend ?? 1;
      if (opts.arrows === 'down') s += arrow(a, b, bend, '');
      else if (opts.arrows === 'up') s += arrow(b, a, bend, '');
      else { s += arrow(a, b, bend, ''); }
    }
    if (opts.mark === 'wrong') s += `<g class="xmark"><circle cx="218" cy="22" r="13"/><path d="M212 16 L224 28 M224 16 L212 28"/></g>`;
    if (opts.mark === 'ok') s += `<g class="okmark"><circle cx="218" cy="22" r="13"/><path d="M211 22 L216 27 L225 17"/></g>`;
    return `<svg viewBox="0 0 240 190" class="fig-svg" role="img" aria-label="${opts.label || ex.nome}">${s}</svg>`;
  }

  // ---------- Mapa muscular ----------
  const MAP = {
    front: {
      peitoral: [['e', 41, 53, 9.5, 7], ['e', 59, 53, 9.5, 7]],
      deltoide_ant: [['e', 30.5, 47, 5, 6.5], ['e', 69.5, 47, 5, 6.5]],
      deltoide_lat: [['e', 26.5, 50, 3, 6], ['e', 73.5, 50, 3, 6]],
      biceps: [['e', 27, 67, 4.3, 9.5], ['e', 73, 67, 4.3, 9.5]],
      antebraco: [['e', 24, 91, 3.8, 11], ['e', 76, 91, 3.8, 11]],
      abdomen: [['r', 44, 63, 12, 33, 4]],
      obliquos: [['e', 39, 81, 3.5, 11], ['e', 61, 81, 3.5, 11]],
      quadriceps: [['e', 42, 130, 6.5, 19], ['e', 58, 130, 6.5, 19]],
      adutores: [['e', 47.5, 120, 2.4, 9], ['e', 52.5, 120, 2.4, 9]],
      panturrilhas: [['e', 41.5, 170, 4, 12], ['e', 58.5, 170, 4, 12]],
    },
    back: {
      trapezio: [['p', 'M150 31 L138 43 L150 66 L162 43 Z']],
      deltoide_post: [['e', 130.5, 47, 5, 6.5], ['e', 169.5, 47, 5, 6.5]],
      deltoide_lat: [['e', 126.5, 50, 3, 6], ['e', 173.5, 50, 3, 6]],
      triceps: [['e', 127, 67, 4.3, 9.5], ['e', 173, 67, 4.3, 9.5]],
      antebraco: [['e', 124, 91, 3.8, 11], ['e', 176, 91, 3.8, 11]],
      romboides: [['e', 144, 55, 3.5, 7], ['e', 156, 55, 3.5, 7]],
      dorsais: [['p', 'M137 56 Q134 72 143 90 L148 84 L146 62 Z'], ['p', 'M163 56 Q166 72 157 90 L152 84 L154 62 Z']],
      lombar: [['e', 146.5, 93, 3, 8], ['e', 153.5, 93, 3, 8]],
      gluteos: [['e', 143, 110, 7, 8.5], ['e', 157, 110, 7, 8.5]],
      posteriores: [['e', 142.5, 136, 6, 17], ['e', 157.5, 136, 6, 17]],
      panturrilhas: [['e', 142, 168, 5.5, 12], ['e', 158, 168, 5.5, 12]],
    }
  };
  function silhouette(cx) {
    const c = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" class="mb"/>`;
    const cap = (x1, y1, x2, y2, w) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${w}" class="mbs" stroke-linecap="round"/>`;
    return c(cx, 18, 10) + cap(cx, 26, cx, 36, 9) +
      `<path class="mb" d="M${cx - 22} ${40} Q${cx} ${35} ${cx + 22} ${40} L${cx + 17} ${78} L${cx + 15} ${100} L${cx + 16} ${116} L${cx - 16} ${116} L${cx - 15} ${100} L${cx - 17} ${78} Z"/>` +
      cap(cx - 23, 45, cx - 26, 100, 10) + cap(cx + 23, 45, cx + 26, 100, 10) +
      cap(cx - 8, 112, cx - 8, 192, 14) + cap(cx + 8, 112, cx + 8, 192, 14);
  }
  function muscleMap(prim, sec) {
    const shape = (s, cls) => s[0] === 'e' ? `<ellipse cx="${s[1]}" cy="${s[2]}" rx="${s[3]}" ry="${s[4]}" class="${cls}"/>` :
      s[0] === 'r' ? `<rect x="${s[1]}" y="${s[2]}" width="${s[3]}" height="${s[4]}" rx="${s[5]}" class="${cls}"/>` : `<path d="${s[1]}" class="${cls}"/>`;
    let s = silhouette(50) + silhouette(150);
    ['front', 'back'].forEach(v => {
      for (const m in MAP[v]) {
        const cls = prim.includes(m) ? 'mp' : sec.includes(m) ? 'ms' : 'mn';
        MAP[v][m].forEach(sh => s += shape(sh, cls));
      }
    });
    s += `<text x="50" y="206" class="mt" text-anchor="middle">Frente</text><text x="150" y="206" class="mt" text-anchor="middle">Costas</text>`;
    return `<svg viewBox="0 0 200 210" class="map-svg" role="img" aria-label="Mapa de músculos trabalhados">${s}</svg>`;
  }

  window.Fig = { render, muscleMap, resolve, L, FLOOR };
})();
