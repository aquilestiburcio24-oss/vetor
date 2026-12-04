/* Vetor — poses e equipamentos de cada exercício (P0 início, P1 meio, P2 fim da amplitude) */
(function () {
  const BENCH = { type: 'bench', x1: 50, x2: 165, y: 127 };
  const LYING = { h: [140, 117], t: 180, footAt: [176, 176], kb: -1 };
  const lying = o => Object.assign({}, LYING, o);
  const stand = (o) => Object.assign({ h: [118, 102], t: -90 }, o);
  const front = (o) => Object.assign({ h: [120, 102], th: 86, sh: 92 }, o);
  const seatedF = (o) => Object.assign({ h: [120, 128], thL: 12, th: 84, sh: 92 }, o);
  const curlP = [
    stand({ ua: 95, fa: 92 }), stand({ ua: 88, fa: 5 }), stand({ ua: 80, fa: -76 })
  ];
  const lp = (feet, shift) => ({
    view: 'side',
    poses: feet.map(f => ({ h: [96, 140], t: 210, footAt: f, kb: -1, ft: -135, ua: 35, fa: 70 })),
    props: [{ type: 'lpseat', a: [42, 131], b: [90, 155], c: [116, 155], back: true }, { type: 'legpress', ang: -45, rail: [140, 106], shift: shift || 0, back: true }],
    track: 'A'
  });
  const plank = (h) => ({ h, torsoTo: [70, 144], footAt: [192, 172], ua: 90, fa: 0, ft: 30 });
  const push = (S, h) => ({ h, torsoTo: S, footAt: [206, 172], handAt: [92, 172], eb: -1, ft: 40 });

  window.ILL = {
    'supino-barra': {
      poses: [lying({ handAt: [95, 64], eb: 1 }), lying({ handAt: [105, 84], eb: 1 }), lying({ handAt: [112, 101], eb: 1 })],
      props: [{ type: 'rack', x: 86, y: 62, pin: 112, back: true }, BENCH, { type: 'barbell', r: 13, front: true }],
      track: 'W', arrows: ['Desça até o peito', 'Empurre']
    },
    'supino-halteres': {
      poses: [lying({ handAt: [94, 66], eb: 1 }), lying({ handAt: [103, 86], eb: 1 }), lying({ handAt: [110, 106], eb: 1 })],
      props: [BENCH, { type: 'db', both: true, front: true }],
      track: 'W', arrows: ['Desça controlando', 'Empurre']
    },
    'supino-inclinado-halteres': {
      poses: [0, 1, 2].map(i => ({ h: [132, 119], t: 210, footAt: [172, 176], kb: -1, handAt: [[98, 44], [108, 66], [112, 91]][i], eb: 1 })),
      props: [{ type: 'incline', at: [125, 131], ang: 30, len: 64, seat: 34, back: true }, { type: 'db', both: true, front: true }],
      track: 'W', arrows: ['Desça controlando', 'Empurre']
    },
    'flexao-bracos': {
      poses: [push([92, 119], [133.7, 138.4]), push([94, 136], [137.8, 150.1]), push([96, 152], [141.3, 160.2])],
      props: [{ type: 'mat', x1: 70, x2: 220 }], track: 'S', arrows: ['Desça o peito', 'Empurre o chão']
    },
    'crucifixo-crossover': {
      view: 'front',
      poses: [front({ handAt: [186, 44], eb: 1 }), front({ ua: 40, fa: 72 }), front({ handAt: [124, 92], eb: -1 })],
      props: [{ type: 'tower', x: 14, y1: 20, back: true }, { type: 'tower', x: 226, y1: 20, back: true }, { type: 'cable', from: [222, 28], to: 'W', from2: [18, 28], to2: 'Wl', back: true }],
      track: 'W', arrows: ['Abrace em arco', 'Abra controlando'], bend: -1
    },
    'puxada-alta': {
      view: 'front',
      poses: [seatedF({ handAt: [160, 34], eb: 1 }), seatedF({ handAt: [161, 58], eb: 1 }), seatedF({ handAt: [160, 80], eb: 1 })],
      props: [{ type: 'rect', x: 40, y: 4, w: 160, h: 7, cls: 'eqbg', back: true }, { type: 'stool', x: 94, y: 133, w: 52, back: true }, { type: 'cableMid', from: [120, 8], back: true }, { type: 'rect', x: 98, y: 120, w: 44, h: 7, front: true }, { type: 'barH', ext: 22, front: true }],
      track: 'W', arrows: ['Puxe até o peito', 'Suba controlando'], bend: -1
    },
    'puxada-supinada': {
      view: 'front',
      poses: [seatedF({ handAt: [142, 30], eb: 1 }), seatedF({ handAt: [143, 56], eb: 1 }), seatedF({ handAt: [142, 80], eb: 1 })],
      props: [{ type: 'rect', x: 40, y: 4, w: 160, h: 7, cls: 'eqbg', back: true }, { type: 'stool', x: 94, y: 133, w: 52, back: true }, { type: 'cableMid', from: [120, 8], back: true }, { type: 'rect', x: 98, y: 120, w: 44, h: 7, front: true }, { type: 'barH', ext: 18, front: true }],
      track: 'W', arrows: ['Puxe até o peito', 'Suba controlando'], bend: -1
    },
    'remada-baixa': {
      poses: [{ h: [86, 139], t: -75, footAt: [166, 152], kb: -1, handAt: [150, 102], eb: 1 },
        { h: [86, 139], t: -85, footAt: [166, 152], kb: -1, handAt: [128, 110], eb: 1 },
        { h: [86, 139], t: -95, footAt: [166, 152], kb: -1, handAt: [101, 116], eb: 1 }],
      props: [{ type: 'tower', x: 188, y1: 100, back: true }, { type: 'stool', x: 58, y: 146, w: 56, back: true }, { type: 'rect', x: 170, y: 128, w: 8, h: 36, back: true }, { type: 'cable', from: [182, 130], to: 'W', handle: true, back: true }],
      track: 'W', arrows: ['Puxe ao abdômen', 'Estenda controlando']
    },
    'remada-apoiada': {
      poses: [{ h: [96, 110], t: -40, footAt: [70, 176], kb: 1, handAt: [134, 134], eb: 1 },
        { h: [96, 110], t: -40, footAt: [70, 176], kb: 1, handAt: [127, 118], eb: 1 },
        { h: [96, 110], t: -40, footAt: [70, 176], kb: 1, handAt: [118, 102], eb: 1 }],
      props: [{ type: 'line', a: [104, 121], b: [140, 91], w: 8, back: true }, { type: 'line', a: [118, 110], b: [118, 178], w: 4, back: true }, { type: 'line', a: [96, 178], b: [150, 178], w: 4, back: true }, { type: 'db', both: true, front: true }],
      track: 'W', arrows: ['Puxe os cotovelos', 'Desça controlando'], bend: -1
    },
    'elevacao-lateral': {
      view: 'front',
      poses: [front({ ua: 78, fa: 82 }), front({ ua: 38, fa: 42 }), front({ ua: -4, fa: 0 })],
      props: [{ type: 'dbF', front: true }], track: 'W', arrows: ['Eleve até o ombro', 'Desça controlando'], bend: -1
    },
    'desenvolvimento-halteres': {
      view: 'front',
      poses: [seatedF({ ua: 2, fa: -90 }), seatedF({ ua: -30, fa: -88 }), seatedF({ ua: -64, fa: -82 })],
      props: [{ type: 'rect', x: 106, y: 56, w: 28, h: 74, cls: 'eqbg', back: true }, { type: 'stool', x: 94, y: 133, w: 52, back: true }, { type: 'dbF', front: true }],
      track: 'W', arrows: ['Empurre para cima', 'Desça até a orelha']
    },
    'face-pull': {
      poses: [{ h: [100, 102], t: -88, ua: -6, fa: -6 }, { h: [100, 102], t: -88, ua: 70, uaS: 0.25, fa: -22 }, { h: [100, 102], t: -88, ua: 172, uaS: 0.85, fa: -14 }],
      props: [{ type: 'tower', x: 214, y1: 20, back: true }, { type: 'cable', from: [208, 50], to: 'W', back: true }, { type: 'rope', front: true }],
      track: 'W', arrows: ['Puxe ao rosto', 'Estenda'], bend: -1
    },
    'rosca-barra': { poses: curlP, props: [{ type: 'barbell', r: 9, front: true }], track: 'W', arrows: ['Flexione', 'Desça controlando'] },
    'rosca-halteres': { poses: curlP, props: [{ type: 'db', both: true, front: true }], track: 'W', arrows: ['Flexione', 'Desça controlando'] },
    'rosca-martelo': { poses: curlP, props: [{ type: 'db', both: true, r: 5, front: true }], track: 'W', arrows: ['Flexione (pegada neutra)', 'Desça controlando'] },
    'rosca-crossover': {
      poses: curlP.map(p => Object.assign({}, p, { h: [108, 102] })),
      props: [{ type: 'tower', x: 206, y1: 60, back: true }, { type: 'cable', from: [200, 168], to: 'W', handle: true, back: true }],
      track: 'W', arrows: ['Flexione', 'Desça controlando']
    },
    'triceps-polia': {
      poses: [{ h: [104, 102], t: -80, ua: 98, fa: -40 }, { h: [104, 102], t: -80, ua: 98, fa: 20 }, { h: [104, 102], t: -80, ua: 98, fa: 82 }],
      props: [{ type: 'tower', x: 202, y1: 14, back: true }, { type: 'cable', from: [196, 22], to: 'W', handle: true, back: true }],
      track: 'W', arrows: ['Estenda os cotovelos', 'Suba controlando']
    },
    'triceps-frances': {
      poses: [0, 1, 2].map(i => ({ h: [108, 125], t: -90, footAt: [150, 176], kb: -1, ua: [-92, -100, -106][i], fa: [-90, 180, 100][i] })),
      props: [{ type: 'stool', x: 84, y: 132, w: 48, back: true }, { type: 'db', r: 7, front: true }],
      track: 'W', arrows: ['Desça atrás da cabeça', 'Estenda'], bend: -1
    },
    'triceps-testa': {
      poses: [lying({ ua: -82, fa: -88 }), lying({ ua: -92, fa: -150 }), lying({ ua: -100, fa: 168 })],
      props: [BENCH, { type: 'db', both: true, front: true }],
      track: 'W', arrows: ['Flexione os cotovelos', 'Estenda'], bend: 1
    },
    'leg-press': Object.assign(lp([[150, 98], [141, 107], [132, 116]]), { arrows: ['Desça controlando', 'Empurre a plataforma'] }),
    'leg-press-pes-altos': Object.assign(lp([[148, 92], [139, 101], [130, 110]], 12), { arrows: ['Desça controlando', 'Empurre com os calcanhares'] }),
    'panturrilha-leg-press': {
      poses: [-150, -128, -104].map(ft => ({ h: [96, 140], t: 210, footAt: [152, 95], kb: -1, ft, ua: 35, fa: 70 })),
      props: [{ type: 'lpseat', a: [42, 131], b: [90, 155], c: [116, 155], back: true }, { type: 'legpress', ang: -45, rail: [140, 106], shift: 6, back: true }],
      track: 'Toe', arrows: ['Empurre com a ponta dos pés', 'Retorne alongando']
    },
    'panturrilha-em-pe': {
      poses: [[-20, 169.8, 117.7], [18, 163, 119.7], [55, 157, 121.7]].map(([ft, ay, ax]) => ({ h: [ax, ay - 74], t: -90, th: 90, sh: 90, ft, ua: 93, fa: 90 })),
      props: [{ type: 'step', x: 118, y: 168, w: 34 }, { type: 'db', both: true, front: true }],
      track: 'h', arrows: ['Suba na ponta dos pés', 'Desça alongando'], bend: -1
    },
    'agachamento-parede-bola': {
      poses: [[84, 102], [84, 117], [84, 132]].map(h => ({ h, t: -91, footAt: [108, 176], kb: -1, ua: 70, fa: 10 })),
      props: [{ type: 'wall', x: 42 }, { type: 'ballBack', f: 0.45, r: 15, back: true }],
      track: 'h', arrows: ['Desça rolando a bola', 'Suba'], bend: 1
    },
    'agachamento-goblet': {
      poses: [{ h: [112, 102], t: -90 }, { h: [106, 122], t: -78 }, { h: [100, 140], t: -68 }].map(p => Object.assign(p, { footAt: [122, 176], kb: -1, handRel: [14, 22], eb: 1 })),
      props: [{ type: 'db', r: 7, front: true }],
      track: 'h', arrows: ['Desça entre os joelhos', 'Suba'], bend: 1
    },
    'terra-romeno-halteres': {
      poses: [{ h: [116, 102], t: -90 }, { h: [106, 104], t: -62 }, { h: [96, 106], t: -35 }].map(p => Object.assign(p, { footAt: [120, 176], kb: -1, ua: 92, fa: 90 })),
      props: [{ type: 'db', both: true, front: true }],
      track: 'h', arrows: ['Quadril para trás', 'Estenda o quadril'], bend: 1
    },
    'pull-through': {
      poses: [{ h: [100, 106], t: -32, handAt: [112, 134] }, { h: [106, 104], t: -60, handAt: [114, 120] }, { h: [114, 102], t: -92, handAt: [120, 106] }].map(p => Object.assign(p, { footAt: [126, 176], kb: -1, eb: 1 })),
      props: [{ type: 'tower', x: 20, y1: 90, back: true }, { type: 'cable', from: [26, 168], to: 'W', handle: true, back: true }],
      track: 'h', arrows: ['Estenda o quadril', 'Quadril para trás'], bend: -1
    },
    'flexao-joelhos-bola': {
      poses: [{ h: [100, 150], footAt: [170, 143] }, { h: [102, 140], footAt: [154, 140] }, { h: [104, 132], footAt: [138, 140] }].map(p => Object.assign(p, { torsoTo: [52, 166], kb: -1, ua: 8, fa: 2, ft: -40 })),
      props: [{ type: 'mat', x1: 20, x2: 120 }, { type: 'ball', at: 'A', dx: 4, r: 17, floor: true, back: true }],
      track: 'A', arrows: ['Puxe a bola', 'Estenda as pernas'], bend: 1
    },
    'elevacao-pelvica': {
      poses: [{ h: [100, 158], torsoTo: [68, 124] }, { h: [108, 140], torsoTo: [68, 122] }, { h: [114, 121], torsoTo: [68, 120] }].map(p => Object.assign(p, { footAt: [148, 176], kb: -1, ua: 70, fa: 100 })),
      props: [{ type: 'bench', x1: 16, x2: 70, y: 128 }, { type: 'barbell', at: 'h', r: 14, dy: -17, front: true }],
      track: 'h', arrows: ['Empurre o quadril', 'Desça controlando'], bend: -1
    },
    'ponte-gluteos': {
      poses: [{ h: [100, 168] }, { h: [101, 155] }, { h: [102, 142] }].map(p => Object.assign(p, { torsoTo: [54, 168], footAt: [140, 176], kb: -1, ua: 6, fa: 0 })),
      props: [{ type: 'mat', x1: 20, x2: 170 }], track: 'h', arrows: ['Eleve o quadril', 'Desça'], bend: -1
    },
    'prancha': {
      static: true, poses: [plank([114.8, 154.6]), plank([114, 168]), plank([114, 128])],
      props: [{ type: 'mat', x1: 40, x2: 215 }], labels: ['Correto: corpo alinhado', 'Erro: quadril caído', 'Erro: quadril alto'], marks: ['ok', 'wrong', 'wrong']
    },
    'dead-bug': {
      poses: [{ ua: -90, fa: -90, ua2: -90, fa2: -90, th: -90, sh: 0, th2: -90, sh2: 0 },
        { ua: -128, fa: -130, ua2: -90, fa2: -90, th: -90, sh: 0, th2: -50, sh2: -4 },
        { ua: -168, fa: -172, ua2: -90, fa2: -90, th: -90, sh: 0, th2: -10, sh2: -4 }].map(p => Object.assign({ h: [116, 167], t: 180, ft: -70, ft2: -10 }, p)),
      props: [{ type: 'mat', x1: 30, x2: 200 }], track: 'W', arrows: ['Estenda braço e perna opostos', 'Retorne'], bend: 1
    },
    'pallof-press': {
      poses: [{ handRel: [14, 26] }, { handRel: [30, 20] }, { handRel: [51, 8] }].map(p => Object.assign(p, { h: [118, 102], t: -90, footAt: [126, 176], foot2At: [108, 176], kb: -1, eb: 1 })),
      props: [{ type: 'tower', x: 36, y1: 40, back: true }, { type: 'cable', from: [42, 84], to: 'W', handle: true, back: true }],
      track: 'W', arrows: ['Empurre sem girar', 'Retorne ao peito']
    },
    'bicicleta': {
      crank: { c: [150, 150], r: 17 },
      poses: [-90, 0, 90].map(a => ({ h: [112, 90], t: -62, handAt: [178, 84], eb: 1, footAt: [150 + 17 * Math.cos(a * Math.PI / 180) - 2, 150 + 17 * Math.sin(a * Math.PI / 180) - 3], kb: -1, ft: 8 })),
      props: [{ type: 'bike', crank: [150, 150], seat: [112, 97], bar: [178, 82], back: true }, { type: 'pedal', crank: [150, 150], front: true }],
      static: true, labels: ['Pedal no alto', 'Empurre à frente', 'Pedal embaixo: joelho levemente flexionado'], marks: ['', '', 'ok']
    }
  };
})();
