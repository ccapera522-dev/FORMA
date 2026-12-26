/* Poses clave de cada demostración.
   Ángulos del tronco (l, t, n): 0 = vertical, + = hacia delante (derecha).
   Extremidades: {h:[x,y]} = punto de apoyo (cinemática inversa), {a:[raíz, flexión]} = ángulos,
   {r:[arriba, frente]} = mano relativa al hombro. fn/ff: ángulo del pie cercano/lejano. */
const R = Math.PI / 180, AY = -17;
const cambia = p => ({ ...p, an: p.af, af: p.an, ln: p.lf, lf: p.ln, fn: p.ff, ff: p.fn });
const rep = (a, b, o = {}) => ({ d: o.d || 3, k: [[0, a], [.06, a], [.46, b], [.56, b], [.94, a], [1, a]], fin: .5, ...o });
const alt = (a, b, o = {}) => ({ d: 1.3, k: [[0, a], [.5, b], [1, a]], fin: .5, ...o });
const fijo = (a, b, o = {}) => ({ d: 3, k: [[0, a], [.5, b], [1, a]], fin: 0, fijo: true, ...o });
const V = (p, o) => ({ ...p, ...o });
const pies = (x = 0) => ({ ln: { h: [x + 1, -5] }, lf: { h: [x - 3, -5] }, fn: 0, ff: 0 });

const pie = { p: [0, -88.6], l: 0, t: 0, n: 0, an: { a: [2, 10] }, af: { a: [-4, 12] }, ...pies() };
/* cuerpo recto apoyado en las puntas: s = altura del hombro */
function plancha(s, mano, ax = -70, ay = AY, o = {}) {
  const th = Math.asin((s + ay) / 134.8), c = Math.cos(th), q = Math.sin(th), hip = [ax + 83.8 * c, ay - 83.8 * q], g = 90 - th / R;
  return { p: hip, l: g, t: g, n: g + 2, an: { h: mano }, af: { h: [mano[0] + 3, mano[1]] }, ln: { h: [ax, ay] }, lf: { h: [ax - 1, ay] }, fn: 78, ff: 78, ...o };
}
function rodillas(s, mano) {
  const kx = -40, ky = -7, th = Math.asin((s + ky) / 94), c = Math.cos(th), q = Math.sin(th), g = 90 - th / R, L = { a: [-g, 8 + th / R + 4] };
  return { p: [kx + 43 * c, ky - 43 * q], l: g, t: g, n: g + 2, an: { h: mano }, af: { h: [mano[0] + 3, mano[1]] }, ln: L, lf: L };
}
const PA = plancha(57, [56, -4]), PB = plancha(23, [56, -4]);
const sentB = { p: [-27, -47], l: 32, t: 36, n: 12, an: { a: [84, 4] }, af: { a: [80, 4] }, ...pies() };
const supino = { p: [0, -12], l: -90, t: -90, n: -90, an: { a: [84, 0] }, af: { a: [83, 0] }, ln: { h: [40, -5] }, lf: { h: [37, -5] }, fn: 0, ff: 0 };
const bis = { p: [-20, -80], l: 62, t: 66, n: 58, an: { h: [27, -49] }, af: { h: [29, -49] }, ...pies() };
const cuad = { p: [0, -49], l: 85, t: 85, n: 88, an: { h: [50, -4] }, af: { h: [53, -4] }, ln: { a: [0, 91] }, lf: { a: [0, 91] }, fn: 174, ff: 174 };
const nino = { p: [-40, -20], l: 84, t: 103, n: 100, an: { h: [58, -5] }, af: { h: [60, -5] }, ln: { a: [72, 163] }, lf: { a: [72, 163] }, fn: 174, ff: 174 };
const alto1 = { p: [0, -89], l: 2, t: 2, n: 0, an: { a: [-38, 85] }, af: { a: [38, 95] }, ln: { a: [84, 92] }, lf: { a: [1, 3] } };
const marcha1 = V(alto1, { an: { a: [-22, 40] }, af: { a: [26, 45] }, ln: { a: [55, 68] } });
const esc = V(plancha(57, [56, -4]), {}); esc.ln = { h: [14, -17] }; esc.fn = 60;
const bug = { p: [0, -12], l: -90, t: -90, n: -90, an: { a: [180, 0] }, af: { a: [180, 0] }, ln: { a: [176, 86] }, lf: { a: [176, 86] } };
const bici = { p: [0, -12], l: -78, t: -52, n: -36, an: { r: [13, 8] }, af: { r: [13, 8] }, ln: { a: [152, 112] }, lf: { a: [104, 4] } };
const zanA = { p: [15, -88.6], l: 0, t: 0, n: 0, an: { a: [6, 14] }, af: { a: [2, 14] }, ln: { h: [17, -5] }, lf: { h: [13, -5] }, fn: 0, ff: 0 };
const zanB = V(zanA, { p: [-6, -46], l: 5, t: 6, an: { a: [12, 60] }, af: { a: [-10, 50] }, lf: { h: [-47, -16] }, ff: 72 });
const F = (o) => ({ frontal: true, p: [0, -88.6], t: 0, bd: [8, 4], bi: [8, 4], pd: { h: [9, -5] }, pi: { h: [-9, -5] }, ...o });
const silla = (x0, x1, o) => ({ t: 'silla', x: [x0, x1], ...o });
const mo = (en, o) => ({ t: 'mochila', en, ...o });
const mBar = [4, -214];

export const ANIM = {
  flexion: rep(PA, PB),
  flexionRodillas: rep(rodillas(57, [38, -4]), rodillas(24, [38, -4])),
  flexionInclinada: rep(plancha(97, [43, -47]), plancha(64, [43, -47]), { util: [silla(34, 76)] }),
  flexionDeclinada: rep(plancha(57, [62, -4], -70, -60), plancha(24, [62, -4], -70, -60), { util: [silla(-94, -58)] }),
  flexionDiamante: rep(plancha(57, [47, -4]), plancha(24, [47, -4])),
  pica: rep({ p: [-12, -91], l: 128, t: 132, n: 140, an: { h: [37, -4] }, af: { h: [39, -4] }, ln: { h: [-42, AY] }, lf: { h: [-44, AY] }, fn: 72, ff: 72 },
    { p: [-3, -82], l: 138, t: 146, n: 158, an: { h: [37, -4] }, af: { h: [39, -4] }, ln: { h: [-42, AY] }, lf: { h: [-44, AY] }, fn: 72, ff: 72 }),
  pressSuelo: rep(V(supino, { an: { h: [-46, -31] }, af: { h: [-44, -31] } }), V(supino, { an: { h: [-50, -64] }, af: { h: [-48, -64] } }), { util: [mo('mano', { dy: -14, g: 90 })] }),
  sentadilla: rep(V(pie, { an: { a: [14, 8] }, af: { a: [10, 8] } }), sentB),
  sentadillaSilla: rep(V(pie, { an: { a: [14, 8] }, af: { a: [10, 8] } }), V(sentB, { p: [-33, -56], l: 26, t: 28 }), { util: [silla(-62, -24, { esp: -1 })] }),
  sentadillaMochila: rep(V(pie, { l: 3, t: 4, an: { r: [-14, 14] }, af: { r: [-14, 14] } }), V(sentB, { l: 40, t: 42, an: { r: [-14, 14] }, af: { r: [-14, 14] } }), { util: [mo('espalda')] }),
  sentadillaSalto: { d: 2.4, fin: .52, k: [[0, pie], [.32, V(sentB, { an: { a: [-35, 10] }, af: { a: [-38, 10] } })], [.52, V(pie, { p: [0, -116], an: { a: [165, 5] }, af: { a: [160, 5] }, ln: { h: [0, -32] }, lf: { h: [-3, -32] }, fn: 58, ff: 58 })], [.72, V(sentB, { p: [-15, -70], l: 18, t: 20, an: { a: [30, 20] }, af: { a: [26, 20] } })], [1, pie]] },
  zancada: { d: 3, fin: .5, k: [[0, zanA], [.05, zanA], [.24, V(zanA, { p: [8, -76], lf: { h: [-22, -20] }, ff: 45 })], [.45, zanB], [.55, zanB], [.76, V(zanA, { p: [8, -76], lf: { h: [-22, -20] }, ff: 45 })], [.95, zanA], [1, zanA]] },
  bulgara: rep({ p: [2, -86], l: 6, t: 6, n: 2, an: { a: [8, 20] }, af: { a: [2, 20] }, ln: { h: [10, -5] }, lf: { h: [-56, -52] }, fn: 0, ff: 150 }, { p: [-8, -52], l: 16, t: 17, n: 6, an: { a: [16, 62] }, af: { a: [8, 60] }, ln: { h: [10, -5] }, lf: { h: [-56, -52] }, fn: 0, ff: 165 }, { util: [silla(-82, -48)] }),
  talones: rep(pie, V(pie, { p: [4, -98], ln: { h: [5, -14.5] }, lf: { h: [1, -14.5] }, fn: 42, ff: 42 }), { d: 2.6 }),
  pared: fijo({ p: [-26, -49], l: 0, t: 0, n: 0, an: { a: [10, 40] }, af: { a: [6, 40] }, ln: { h: [17, -5] }, lf: { h: [15, -5] }, fn: 0, ff: 0 }, { p: [-26, -48.4], l: 0, t: 1, n: 1, an: { a: [11, 40] }, af: { a: [7, 40] }, ln: { h: [17, -5] }, lf: { h: [15, -5] }, fn: 0, ff: 0 }, { util: [{ t: 'pared', x: -39 }] }),
  remo: rep(bis, V(bis, { an: { h: [3, -79] }, af: { h: [5, -79] } }), { util: [mo('mano', { dy: 21 })] }),
  superman: rep({ p: [0, -12], l: 90, t: 90, n: 90, an: { a: [89, 0] }, af: { a: [88, 0] }, ln: { a: [-88, 2] }, lf: { a: [-88, 2] }, fn: 176, ff: 176 }, { p: [0, -12], l: 79, t: 66, n: 72, an: { a: [101, 0] }, af: { a: [99, 0] }, ln: { a: [-104, 3] }, lf: { a: [-102, 3] }, fn: 190, ff: 190 }),
  pesoMuerto: rep(V(pie, { an: { a: [6, 4] }, af: { a: [6, 4] } }), V(pie, { p: [-25, -80], l: 68, t: 71, n: 62, an: { a: [-2, 2] }, af: { a: [-2, 2] } }), { util: [mo('mano', { dy: 20 })] }),
  buenosDias: rep(V(pie, { an: { r: [-13, 14] }, af: { r: [-13, 14] } }), V(pie, { p: [-24, -81], l: 62, t: 65, n: 56, an: { r: [-13, 14] }, af: { r: [-13, 14] } }), { util: [mo('espalda')] }),
  dominada: rep({ p: [0, -110], l: 0, t: 0, n: 0, an: { h: mBar }, af: { h: mBar }, ln: { a: [-6, 35] }, lf: { a: [-8, 38] } }, { p: [-6, -143], l: -6, t: -10, n: -4, an: { h: mBar }, af: { h: mBar }, ln: { a: [-4, 42] }, lf: { a: [-6, 45] } }, { util: [{ t: 'barra', x: 4, y: -216 }], d: 3.4 }),
  press: rep(V(pie, { an: { h: [15, -143] }, af: { h: [17, -143] } }), V(pie, { an: { h: [3, -191] }, af: { h: [5, -191] } }), { util: [mo('mano', { dy: -14, g: 90 })] }),
  frontal: rep(pie, V(pie, { an: { a: [86, 6] }, af: { a: [84, 6] } }), { util: [mo('mano', { dy: 19 })] }),
  laterales: rep(F({ bd: [7, 4], bi: [7, 4] }), F({ bd: [82, 7], bi: [82, 7] }), { util: [{ t: 'botellas' }] }),
  curl: rep(V(pie, { an: { a: [0, 8] }, af: { a: [0, 8] } }), V(pie, { an: { a: [6, 132] }, af: { a: [6, 132] } }), { util: [mo('mano', { dy: 19 })] }),
  curlMancuernas: rep(V(pie, { an: { a: [0, 8] }, af: { a: [0, 8] } }), V(pie, { an: { a: [6, 136] }, af: { a: [6, 136] } }), { util: [{ t: 'mancuernas' }] }),
  extension: rep(V(pie, { an: { a: [172, 112] }, af: { a: [168, 112] } }), V(pie, { an: { a: [174, 8] }, af: { a: [170, 8] } }), { util: [mo('mano', { dy: 4, dx: -6 })] }),
  fondos: rep({ p: [-6, -47], l: -4, t: -4, n: 0, an: { h: [-17, -47] }, af: { h: [-15, -47] }, ln: { h: [52, -6] }, lf: { h: [49, -6] }, fn: -30, ff: -30 }, { p: [-2, -21], l: -8, t: -6, n: 0, an: { h: [-17, -47] }, af: { h: [-15, -47] }, ln: { h: [52, -6] }, lf: { h: [49, -6] }, fn: -30, ff: -30 }, { util: [silla(-54, -14)] }),
  abdominal: rep(V(supino, { an: { r: [13, 9] }, af: { r: [13, 9] } }), V(supino, { l: -80, t: -50, n: -32, an: { r: [13, 9] }, af: { r: [13, 9] } })),
  plancha: fijo(plancha(33, [0, 0], -70, AY, { an: { a: [0, 90] }, af: { a: [2, 88] } }), plancha(33.8, [0, 0], -70, AY, { an: { a: [0, 90] }, af: { a: [2, 88] } })),
  planchaRodillas: fijo(V(rodillas(33, [0, 0]), { an: { a: [0, 90] }, af: { a: [2, 88] } }), V(rodillas(33.8, [0, 0]), { an: { a: [0, 90] }, af: { a: [2, 88] } })),
  planchaLateral: fijo({ frontal: true, p: [6, -34], t: 72, n: 74, bd: [0, 90, 9], bi: [-168, 0], pd: { h: [-74, -9], k: 0 }, pi: { h: [-73, -15], k: 0 }, pie: 'lado' }, { frontal: true, p: [6, -35], t: 72.5, n: 74, bd: [0, 90, 9], bi: [-168, 0], pd: { h: [-74, -9], k: 0 }, pi: { h: [-73, -15], k: 0 }, pie: 'lado' }),
  escaladores: alt(esc, cambia(esc), { d: 1.2 }),
  bicho: { d: 4, fin: .25, k: [[0, bug], [.22, V(bug, { an: { a: [263, 0] }, lf: { a: [98, 4] } })], [.28, V(bug, { an: { a: [263, 0] }, lf: { a: [98, 4] } })], [.5, bug], [.72, V(bug, { af: { a: [263, 0] }, ln: { a: [98, 4] } })], [.78, V(bug, { af: { a: [263, 0] }, ln: { a: [98, 4] } })], [1, bug]] },
  elevacionPiernas: rep(V(supino, { ln: { a: [96, 3] }, lf: { a: [95, 3] }, fn: undefined, ff: undefined }), V(supino, { ln: { a: [172, 6] }, lf: { a: [170, 6] }, fn: undefined, ff: undefined })),
  bicicleta: alt(bici, cambia(bici), { d: 2 }),
  hueco: fijo({ p: [0, -12], l: -80, t: -62, n: -52, an: { a: [240, 0] }, af: { a: [238, 0] }, ln: { a: [106, 2] }, lf: { a: [105, 2] } }, { p: [0, -12], l: -79, t: -60, n: -50, an: { a: [242, 0] }, af: { a: [240, 0] }, ln: { a: [108, 2] }, lf: { a: [107, 2] } }),
  puente: rep(supino, V(supino, { p: [-8, -42], l: -124, t: -126, n: -92, an: { a: [84, 0] }, af: { a: [83, 0] } })),
  puenteUna: rep(V(supino, { lf: { a: [118, 4] }, ff: undefined }), V(supino, { p: [-8, -42], l: -124, t: -126, n: -92, lf: { a: [122, 4] }, ff: undefined })),
  patada: rep(cuad, V(cuad, { ln: { a: [-88, 88] }, fn: 182 })),
  jacks: { d: 1.2, fin: .5, k: [[0, F({ bd: [8, 6], bi: [8, 6] })], [.25, F({ p: [0, -95], bd: [85, 8], bi: [85, 8], pd: { h: [17, -13] }, pi: { h: [-17, -13] } })], [.5, F({ p: [0, -83], bd: [158, 12], bi: [158, 12], pd: { h: [31, -5] }, pi: { h: [-31, -5] } })], [.75, F({ p: [0, -95], bd: [85, 8], bi: [85, 8], pd: { h: [17, -13] }, pi: { h: [-17, -13] } })], [1, F({ bd: [8, 6], bi: [8, 6] })]] },
  zancadaLateral: rep(F({ bd: [20, 30], bi: [20, 30], pd: { h: [36, -5], k: 1 }, pi: { h: [-36, -5], k: 0 }, p: [0, -80] }), F({ p: [22, -52], t: 10, n: 4, bd: [30, 30], bi: [30, 30], pd: { h: [36, -5], k: 1 }, pi: { h: [-46, -5], k: 0 } })),
  altas: alt(alto1, cambia(alto1), { d: .9 }),
  marcha: alt(marcha1, cambia(marcha1), { d: 1.6 }),
  burpee: (() => {
    const M = [34, -4], I = V(pie, { an: { h: [8, -88] }, af: { h: [6, -88] } }), S = { p: [-20, -38], l: 56, t: 68, n: 60, an: { h: M }, af: { h: [37, -4] }, ln: { h: [1, -9] }, lf: { h: [-3, -9] }, fn: 18, ff: 18 }, P = plancha(57, M, -93.5);
    return { d: 4.2, fin: .42, k: [[0, I], [.2, S], [.36, P], [.48, P], [.64, S], [.8, V(I, { p: [0, -112], an: { h: [6, -217] }, af: { h: [4, -217] }, ln: { h: [0, -28] }, lf: { h: [-3, -28] }, fn: 58, ff: 58 })], [.92, V(I, { p: [-5, -82], l: 8, t: 8 })], [1, I]] };
  })(),
  gatoVaca: { d: 5, fin: .5, k: [[0, V(cuad, { l: 107, t: 63, n: 45 })], [.08, V(cuad, { l: 107, t: 63, n: 45 })], [.46, V(cuad, { p: [2, -50], l: 58, t: 113, n: 145 })], [.56, V(cuad, { p: [2, -50], l: 58, t: 113, n: 145 })], [1, V(cuad, { l: 107, t: 63, n: 45 })]] },
  nino: rep(cuad, nino, { d: 6 }),
  circulos: { d: 2.4, lineal: true, fin: .5, k: [[0, V(pie, { an: { a: [0, 4] }, af: { a: [-4, 4] } })], [1, V(pie, { an: { a: [360, 4] }, af: { a: [356, 4] } })]] },
  flexorCadera: rep({ p: [0, -49], l: 0, t: 0, n: 0, an: { h: [34, -56] }, af: { h: [32, -56] }, ln: { h: [38, -5] }, lf: { a: [0, 91] }, fn: 0, ff: 174 }, { p: [16, -44], l: -3, t: -4, n: 0, an: { h: [44, -52] }, af: { h: [42, -52] }, ln: { h: [38, -5] }, lf: { a: [-24, 67] }, fn: 0, ff: 174 }, { d: 6 }),
  isquios: rep(pie, V(pie, { p: [-13, -86], l: 112, t: 142, n: 160, an: { a: [6, 14] }, af: { a: [4, 14] } }), { d: 6 }),
  perro: rep(PA, { p: [-15, -91], l: 126, t: 126, n: 128, an: { h: [56, -4] }, af: { h: [59, -4] }, ln: { h: [-55, -10] }, lf: { h: [-56, -10] }, fn: 45, ff: 45 }, { d: 6 }),
  balanceo: alt(V(pie, { ln: { a: [-32, 18] }, fn: undefined, af: { h: [44, -118] }, an: { a: [30, 20] } }), V(pie, { ln: { a: [52, 6] }, fn: undefined, af: { h: [44, -118] }, an: { a: [-24, 14] } }), { d: 2.2, util: [{ t: 'pared', x: 52, y: -160 }] }),
  cuadricepsPie: fijo(V(pie, { ln: { a: [-6, 154] }, fn: undefined, an: { h: [-18, -86] }, af: { h: [44, -118] } }), V(pie, { ln: { a: [-10, 157] }, fn: undefined, an: { h: [-20, -87] }, af: { h: [44, -118] } }), { util: [{ t: 'pared', x: 52, y: -160 }] }),
};
