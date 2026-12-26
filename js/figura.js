/* Motor de demostraciones: esqueleto 2D con huesos de longitud constante,
   cinemática inversa y músculos resaltados. Dibuja en Canvas, sin recursos externos.
   Unidades: 1 ≈ 1 cm. El suelo es y = 0 y hacia arriba es negativo. */
import { ANIM } from './animaciones.js';

export const H = { lum: 24, tho: 27, ua: 28, fa: 25, th: 43, sh: 41, ft: 15 };
const R = Math.PI / 180;
const up = a => [Math.sin(a * R), -Math.cos(a * R)];
const dn = a => [Math.sin(a * R), Math.cos(a * R)];
const add = (p, d, k = 1) => [p[0] + d[0] * k, p[1] + d[1] * k];
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const unit = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || 1; return [x / d, y / d, d]; };
const frente = d => [d[1], -d[0]];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function ik(a, target, l1, l2, lado) {
  let [x, y, d] = unit(a, target);
  d = clamp(d, Math.abs(l1 - l2) + .5, l1 + l2 - .15);
  const fin = [a[0] + x * d, a[1] + y * d];
  const c = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - c * c));
  const f = frente([x, y]);
  return [a, [a[0] + x * c + f[0] * h * lado, a[1] + y * c + f[1] * h * lado], fin];
}
function brazo(s, v, t) {
  if (v.a) { const e = add(s, dn(v.a[0]), H.ua); return [s, e, add(e, dn(v.a[0] + v.a[1]), H.fa)]; }
  let m = v.h;
  if (v.r) { const u = up(t), f = frente([-u[0], -u[1]]); m = add(add(s, u, v.r[0]), f, v.r[1]); }
  return ik(s, m, H.ua, H.fa, -1);
}
function pierna(c, v, pie) {
  let j;
  if (v.a) { const k = add(c, dn(v.a[0]), H.th); j = [c, k, add(k, dn(v.a[0] - v.a[1]), H.sh)]; }
  else j = ik(c, v.h, H.th, H.sh, 1);
  let f; if (pie === undefined) { const u = unit(j[1], j[2]); f = frente(u); } else f = [Math.cos(pie * R), Math.sin(pie * R)];
  return [...j, f];
}
export function resolver(p) {
  if (p.frontal) return resolverFrontal(p);
  const cad = p.p, mid = add(cad, up(p.l), H.lum), hom = add(mid, up(p.t), H.tho);
  return { cad, mid, hom, cuello: add(hom, up(p.n), 7), cab: add(hom, up(p.n), 17), n: p.n, t: p.t,
    an: brazo(hom, p.an, p.t), af: brazo(hom, p.af, p.t), ln: pierna(cad, p.ln, p.fn), lf: pierna(cad, p.lf, p.ff) };
}
function resolverFrontal(p) {
  const u = up(p.t), r = [-u[1], u[0]], cad = p.p, hom = add(cad, u, 51);
  const lado = (s, B, P) => {
    const sh = add(hom, r, 16 * s), hp = add(cad, r, 8 * s);
    const dir = a => { const q = dn(a * s); return p.abs ? q : q; };
    const e = add(sh, dir(B[0]), H.ua), m = add(e, dir(B[0] + B[1]), B[2] ?? H.fa);
    let k, a;
    if (P.h) { const U = unit(hp, P.h), d = Math.min(U[2], 83.9), hh = Math.sqrt(Math.max(0, 42 * 42 - d * d / 4)) * (P.k ?? .3); a = add(hp, U, d); k = add(mix(hp, a, .51), [-U[1] * -s, U[0] * -s], hh); }
    else { k = add(hp, dir(P.a[0]), H.th); a = add(k, dir(P.a[0] + P.a[1]), H.sh); }
    return { b: [sh, e, m], q: [hp, k, a] };
  };
  const D = lado(1, p.bd, p.pd), I = lado(-1, p.bi, p.pi);
  return { frontal: true, cad, hom, u, r, cab: add(hom, up(p.n ?? p.t), 18), D, I, pie: p.pie };
}

/* ---------- interpolación ---------- */
const suave = k => k * k * (3 - 2 * k);
function lerp(a, b, k) {
  if (typeof a === 'number') return a + (b - a) * k;
  if (Array.isArray(a)) return a.map((v, i) => lerp(v, b[i], k));
  if (a && typeof a === 'object') { const o = {}; for (const c in a) o[c] = c in b ? lerp(a[c], b[c], k) : a[c]; return o; }
  return a;
}
export function poseEn(an, f) {
  const K = an.k; f = ((f % 1) + 1) % 1;
  for (let i = 0; i < K.length - 1; i++) if (f >= K[i][0] && f <= K[i + 1][0]) {
    const span = K[i + 1][0] - K[i][0] || 1, q = (f - K[i][0]) / span;
    return lerp(K[i][1], K[i + 1][1], an.lineal ? q : suave(q));
  }
  return K[K.length - 1][1];
}

/* ---------- dibujo ---------- */
const C = { cuerpo: '#d2d2ce', torso: '#dcdcd8', lejos: '#62625f', cabeza: '#dcdcd8', zapato: '#f5f5f5', zapLejos: '#7a7a77', pri: '#C9F65B', sec: '#8ea653', util: '#3a3a3a', utilB: '#565656' };
function cono(x, a, ra, b, rb) {
  const g = Math.atan2(b[1] - a[1], b[0] - a[0]), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || .01, o = Math.acos(clamp((ra - rb) / d, -1, 1));
  x.beginPath(); x.arc(a[0], a[1], ra, g + o, g - o + 2 * Math.PI); x.arc(b[0], b[1], rb, g - o, g + o); x.closePath(); x.fill();
}
const disco = (x, p, r) => { x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fill(); };
/* músculo: elipse sobre el segmento a→b, desplazada hacia el frente (+) o atrás (−) */
function mus(x, a, b, pos, off, largo, ancho, col) {
  const u = unit(a, b), f = frente(u), c = add(mix(a, b, pos), f, off);
  x.fillStyle = col; x.beginPath(); x.ellipse(c[0], c[1], largo, ancho, Math.atan2(u[1], u[0]), 0, 7); x.fill();
}
function pie(x, a, f, col) {
  const s = [-f[1], f[0]]; const ab = s; // hacia la suela
  x.fillStyle = col; cono(x, add(add(a, f, -3), ab, 1), 4, add(add(a, f, H.ft - 2), ab, 2.3), 2.7);
}
function dibPierna(x, j, col, zap, M) {
  pie(x, j[2], j[3] || [1, 0], zap); x.fillStyle = col;
  cono(x, j[0], 10.5, j[1], 6.3); cono(x, j[1], 6.3, mix(j[1], j[2], .32), 6.6); cono(x, mix(j[1], j[2], .32), 6.6, j[2], 3.7);
  if (!M) return;
  if (M.isquios) mus(x, j[0], j[1], .52, -4.6, 15, 4, M.isquios);
  if (M.cuadriceps) mus(x, j[0], j[1], .5, 3.6, 17, 5, M.cuadriceps);
  if (M.gemelos) mus(x, j[1], j[2], .3, -3.1, 11, 3.9, M.gemelos);
}
function dibBrazo(x, j, col, M) {
  x.fillStyle = col; cono(x, j[0], 6.8, j[1], 4.9); cono(x, j[1], 4.9, j[2], 3.2); disco(x, add(j[2], unit(j[1], j[2]), 2.5), 4);
  if (!M) return;
  if (M.triceps) mus(x, j[0], j[1], .56, -2.5, 9.5, 3.3, M.triceps);
  if (M.biceps) mus(x, j[0], j[1], .56, 2.5, 9, 3.3, M.biceps);
  if (M.antebrazo) mus(x, j[1], j[2], .35, 0, 8, 3.4, M.antebrazo);
  if (M.hombros) { x.fillStyle = M.hombros; disco(x, mix(j[0], j[1], .06), 6.6); }
}
function mochila(x, c, ang, k = 1) {
  x.save(); x.translate(c[0], c[1]); x.rotate(ang); x.scale(k, k);
  x.fillStyle = C.util; x.beginPath(); x.roundRect(-13, -16, 26, 33, 7); x.fill();
  x.fillStyle = C.utilB; x.beginPath(); x.roundRect(-9, 1, 18, 12, 3); x.fill();
  x.strokeStyle = C.utilB; x.lineWidth = 2.4; x.beginPath(); x.arc(0, -16, 5, Math.PI, 0); x.stroke(); x.restore();
}
function utileria(x, an, s, capa) {
  for (const u of an.util || []) {
    if (u.t === 'silla' && capa === 0) { const [a, b] = u.x, y = u.y ?? -43; x.fillStyle = C.util; x.fillRect(a, y, b - a, 5); x.fillRect(a + 1, y, 4, -y); x.fillRect(b - 5, y, 4, -y); if (u.esp) { const e = u.esp < 0 ? a : b - 4; x.fillRect(e, y - 42, 4, 44); } }
    if (u.t === 'pared' && capa === 0) { x.fillStyle = C.util; x.fillRect(u.x - 5, u.y ?? -175, 5, -(u.y ?? -175)); }
    if (u.t === 'barra' && capa === 0) { x.fillStyle = C.utilB; disco(x, [u.x, u.y], 3.5); x.fillStyle = C.util; x.fillRect(u.x - 1.5, u.y - 26, 3, 26); }
    if (s.frontal) { if (u.t === 'botellas' && capa === 2) for (const L of [s.D, s.I]) { x.fillStyle = C.utilB; const h = L.b[2]; x.beginPath(); x.roundRect(h[0] - 4, h[1] - 3, 8, 17, 3); x.fill(); } continue; }
    if (u.t === 'mochila') {
      const m = s.an[2];
      if (u.en === 'mano' && capa === 2) mochila(x, [m[0] + (u.dx || 0), m[1] + (u.dy ?? 20)], (u.g || 0) * R);
      if (u.en === 'espalda' && capa === 1) { const e = mix(s.mid, s.hom, .5), b = frente(unit(s.mid, s.hom)); mochila(x, add(e, b, 19), Math.atan2(s.hom[1] - s.mid[1], s.hom[0] - s.mid[0]) + Math.PI / 2, .95); }
      if (u.en === 'pecho' && capa === 2) { const e = mix(s.mid, s.hom, .6), b = frente(unit(s.mid, s.hom)); mochila(x, add(e, b, -20), Math.atan2(s.hom[1] - s.mid[1], s.hom[0] - s.mid[0]) + Math.PI / 2, .85); }
    }
    if (u.t === 'mancuernas' && capa === 2) for (const m of [s.an[2]]) { x.fillStyle = C.utilB; disco(x, m, 6.5); x.fillStyle = C.util; disco(x, m, 3); }
  }
}
function cabeza(x, s, col) {
  x.fillStyle = col; cono(x, s.hom, 6, s.cuello, 4.6);
  const u = up(s.n), f = frente([-u[0], -u[1]]);
  cono(x, add(s.cab, u, 2), 9.3, add(add(s.cab, u, -4), f, 2), 6.6);
  cono(x, add(add(s.cab, u, .5), f, 7.6), 1.8, add(add(s.cab, u, -1.8), f, 9), 1.3);
}
export function dibujar(x, an, pose, M) {
  const s = resolver(pose);
  utileria(x, an, s, 0);
  if (s.frontal) return dibFrontal(x, an, s, M);
  dibBrazo(x, s.af, C.lejos); dibPierna(x, s.lf, C.lejos, C.zapLejos);
  utileria(x, an, s, 1);
  cabeza(x, s, C.cabeza);
  const pecho = add(mix(s.mid, s.hom, .62), frente(unit(s.hom, s.mid)), .8);
  x.fillStyle = C.torso; cono(x, pecho, 12.4, s.mid, 9.6); cono(x, s.mid, 9.6, s.cad, 11.2); cono(x, s.hom, 7.5, pecho, 12.2);
  if (M.espalda) mus(x, s.hom, s.mid, .5, -7, 14, 4.8, M.espalda);
  if (M.lumbar) mus(x, s.mid, s.cad, .4, -6, 11, 3.8, M.lumbar);
  if (M.pecho) mus(x, s.hom, s.mid, .36, 8.2, 9, 5, M.pecho);
  if (M.abdomen) mus(x, s.hom, s.cad, .64, 6.4, 14.5, 3.8, M.abdomen);
  if (M.oblicuos) mus(x, s.hom, s.cad, .68, 0, 10, 4, M.oblicuos);
  dibPierna(x, s.ln, C.cuerpo, C.zapato, M);
  if (M.gluteos) { const u = unit(s.hom, s.cad); x.fillStyle = M.gluteos; disco(x, add(add(s.cad, frente(u), -4.6), u, 1), 7.6); }
  if (M.cadera) { const u = unit(s.hom, s.cad); x.fillStyle = M.cadera; disco(x, add(add(s.cad, frente(u), 5), u, 1), 5.4); }
  utileria(x, an, s, 2);
  dibBrazo(x, s.an, C.cuerpo, M);
}
function dibFrontal(x, an, s, M) {
  const { D, I, u, r } = s;
  for (const L of [D, I]) {
    const j = L.q; x.fillStyle = C.zapato;
    if (s.pie === 'lado') pie(x, j[2], [r[0] * .5 + .3, r[1]], C.zapato); else { x.beginPath(); x.ellipse(j[2][0], j[2][1] + 1.5, 5, 4.6, 0, 0, 7); x.fill(); }
    x.fillStyle = C.cuerpo; cono(x, j[0], 10, j[1], 6.4); cono(x, j[1], 6.4, mix(j[1], j[2], .3), 6.7); cono(x, mix(j[1], j[2], .3), 6.7, j[2], 3.8);
    if (M.cuadriceps) mus(x, j[0], j[1], .52, 0, 17, 5.4, M.cuadriceps);
    if (M.aductores) mus(x, j[0], j[1], .42, L === D ? -4.5 : 4.5, 14, 3.4, M.aductores);
    if (M.gemelos) mus(x, j[1], j[2], .3, 0, 11, 4.6, M.gemelos);
  }
  const a = add(s.hom, r, 13), b = add(s.hom, r, -13), c = add(s.cad, r, 7), d = add(s.cad, r, -7), w1 = add(mix(s.hom, s.cad, .62), r, 6), w2 = add(mix(s.hom, s.cad, .62), r, -6);
  x.fillStyle = C.torso; cono(x, s.hom, 6, s.cab, 5);
  x.beginPath(); x.ellipse(s.cab[0], s.cab[1], 11.4, 8.8, Math.atan2(u[1], u[0]), 0, 7); x.fill();
  cono(x, a, 7.5, w1, 8); cono(x, b, 7.5, w2, 8); cono(x, w1, 8, c, 9); cono(x, w2, 8, d, 9);
  x.beginPath(); for (const p of [a, w1, c, d, w2, b]) x.lineTo(p[0], p[1]); x.closePath(); x.fill();
  if (M.pecho) for (const k of [1, -1]) { const p = add(mix(s.hom, s.cad, .2), r, 7.5 * k); x.fillStyle = M.pecho; disco(x, p, 7); }
  if (M.abdomen) mus(x, s.hom, s.cad, .62, 0, 14, 6, M.abdomen);
  if (M.oblicuos) for (const k of [1, -1]) mus(x, s.hom, s.cad, .66, 10.5 * k, 11, 3.4, M.oblicuos);
  if (M.gluteos) for (const k of [1, -1]) { x.fillStyle = M.gluteos; disco(x, add(s.cad, r, 12.5 * k), 5); }
  for (const L of [D, I]) {
    const j = L.b; x.fillStyle = C.cuerpo; cono(x, j[0], 7, j[1], 5); cono(x, j[1], 5, j[2], 3.3); disco(x, add(j[2], unit(j[1], j[2]), 2), 4);
    if (M.hombros) { x.fillStyle = M.hombros; disco(x, mix(j[0], j[1], .06), 7); }
  }
  utileria(x, an, s, 2);
}

/* ---------- encuadre ---------- */
const cajas = new Map();
function caja(id) {
  if (cajas.has(id)) return cajas.get(id);
  const an = ANIM[id]; let x0 = 1e9, x1 = -1e9, y0 = 1e9;
  const v = (p, r) => { x0 = Math.min(x0, p[0] - r); x1 = Math.max(x1, p[0] + r); y0 = Math.min(y0, p[1] - r); };
  for (let i = 0; i < 24; i++) {
    const s = resolver(poseEn(an, i / 24));
    v(s.cab, 12); v(s.cad, 13); v(s.hom, 14);
    if (s.frontal) for (const L of [s.D, s.I]) { L.b.forEach(p => v(p, 7)); L.q.forEach(p => v(p, 8)); }
    else for (const L of [s.an, s.af, s.ln, s.lf]) for (const p of L.slice(0, 3)) v(p, 9);
    for (const u of an.util || []) if (u.en === 'mano') v([s.an[2][0] + (u.dx || 0), s.an[2][1] + (u.dy ?? 20)], 17);
  }
  for (const u of an.util || []) { if (u.t === 'silla') { v([u.x[0], -40], 2); v([u.x[1], -40], 2); if (u.esp) v([u.x[0], (u.y ?? -43) - 42], 2); } if (u.t === 'pared') v([u.x - 6, -120], 2); if (u.t === 'barra') v([u.x, u.y - 24], 2); }
  const c = { x0, x1, y0, y1: 6 }; cajas.set(id, c); return c;
}

export function mapaMusculos(ej) { const M = {}; for (const m of ej.sec || []) M[m] = C.sec; for (const m of ej.pri || []) M[m] = C.pri; return M; }

/* Pinta un cuadro. fantasma = fracción cuya pose se muestra atenuada como referencia */
export function pintar(cv, id, M, f, fantasma) {
  const an = ANIM[id]; if (!an) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5), W = cv.clientWidth || 64, A = cv.clientHeight || 64;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(A * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(A * dpr); }
  const x = cv.getContext('2d'), c = caja(id), pad = Math.min(W, A) * .06;
  const arriba = W > 120 ? 36 : pad, e = Math.min((W - pad * 2) / (c.x1 - c.x0), (A - pad - arriba) / (c.y1 - c.y0), A / 118);
  const tx = W / 2 - e * (c.x0 + c.x1) / 2, alto = e * (c.y1 - c.y0), ty = A - Math.min(A - alto - arriba, Math.max(pad, (A - alto) / 2.6)) - e * c.y1;
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, A);
  if (W > 120) { x.fillStyle = '#2c2c2c'; x.fillRect(0, ty, W, 1.5); }
  const T = q => q.setTransform(dpr * e, 0, 0, dpr * e, dpr * tx, dpr * ty);
  if (fantasma != null) {
    const o = pintar.o || (pintar.o = document.createElement('canvas')); o.width = cv.width; o.height = cv.height;
    const q = o.getContext('2d'); T(q); dibujar(q, { ...an, util: [] }, poseEn(an, fantasma), {});
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = .13; x.drawImage(o, 0, 0); x.restore();
  }
  T(x); dibujar(x, an, poseEn(an, f), M);
}

/* Reproductor en bucle. Se detiene solo cuando el lienzo sale del documento o de la vista. */
export function animar(cv, ej, alCambiarFase) {
  const id = ej.anim, an = ANIM[id]; if (!an) return null;
  const M = mapaMusculos(ej), reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let modo = reducido ? 'inicio' : 'bucle', t = 0, prev = 0, visible = true, vivo = true, pausa = false, fase = null;
  const fin = an.fin ?? .5, io = new IntersectionObserver(e => { visible = e[0].isIntersecting; }); io.observe(cv);
  const cuadro = ahora => {
    if (!vivo) return; if (!cv.isConnected) { vivo = false; io.disconnect(); return; }
    const dt = Math.min(.1, (ahora - prev) / 1000 || 0); prev = ahora;
    if (visible && !document.hidden) {
      if (modo === 'bucle' && !pausa) t += dt / an.d;
      const f = modo === 'inicio' ? 0 : modo === 'final' ? fin : t % 1;
      pintar(cv, id, M, f, an.fijo ? null : (Math.abs(f - fin) < .25 ? 0 : fin));
      const nf = modo === 'inicio' ? 0 : modo === 'final' ? 1 : (an.fijo ? Math.floor(t * 1) % 2 : (f > fin * .45 && f < fin + (1 - fin) * .45 ? 1 : 0));
      if (nf !== fase) { fase = nf; alCambiarFase?.(fase); }
    }
    requestAnimationFrame(cuadro);
  };
  requestAnimationFrame(cuadro);
  return { modo(m) { modo = m; fase = null; if (m === 'bucle') t = 0; }, get actual() { return modo; }, pausar(v) { pausa = v; }, parar() { vivo = false; io.disconnect(); } };
}
