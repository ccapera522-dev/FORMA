/* Reglas de negocio puras: plan, estadísticas, progresión y recuperación.
   Todo indicador sale de D.sesiones / D.actividades; aquí no hay valores inventados. */
import { D, perfil, ajustes, rutina, ejercicio, ejOAusente } from './datos.js';
import { hoy, mas, dia, lunes, clave, fecha, suma, media, fCorta, fMes, fMesCorto, DIAS, dec, plural } from './util.js';

/* ---------- plan ---------- */
const vigente = (lista, f) => { let r = null; for (const x of [...(lista || [])].sort((a, b) => a.desde < b.desde ? -1 : 1)) if (x.desde <= f) r = x; return r; };
export const metaDe = f => (vigente(perfil().metas, f) || perfil().metas[0]).valor;
export const semanaPlan = (f = hoy()) => vigente(perfil().planes, f)?.semana || {};
export const conVigencia = (lista, valor) => [...lista.filter(x => x.desde !== hoy()), { desde: hoy(), ...valor }];
export function planDe(f) {
  const o = D.dias.find(x => x.id === f);
  if (o) return { rutinas: (o.rutinas || []).filter(rutina), descanso: !!o.descanso, propio: true };
  const r = semanaPlan(f)[dia(f)]; return { rutinas: r && rutina(r) ? [r] : [], descanso: false, propio: false };
}
export const sesionesDe = f => D.sesiones.filter(s => s.fecha === f);
export function pendientesDe(f) { const h = sesionesDe(f).map(s => s.rutinaId); return planDe(f).rutinas.filter(r => { const i = h.indexOf(r); if (i >= 0) { h.splice(i, 1); return false; } return true; }); }
export function proximo(desde = hoy()) { for (let i = 0; i < 60; i++) { const f = mas(desde, i), p = f < hoy() ? [] : pendientesDe(f); if (p.length) return { fecha: f, rutina: rutina(p[0]) }; } return null; }

/* ---------- duración estimada ---------- */
export function pasosDe(r) {
  const P = [], ejs = r.ejercicios || [];
  const suave = (l, fase) => l.forEach(i => P.push({ tipo: 'trabajo', fase, ...copia(i), vuelta: 1, serie: 1 }));
  suave(r.calentamiento || [], 'calentamiento');
  for (let v = 1; v <= r.vueltas; v++) ejs.forEach((i, k) => {
    for (let s = 1; s <= (i.series || 1); s++) {
      P.push({ tipo: 'trabajo', fase: 'principal', ...copia(i), vuelta: v, serie: s });
      const ult = k === ejs.length - 1 && s === (i.series || 1);
      const seg = ult ? (v < r.vueltas ? r.descansoVuelta : 0) : (i.descanso ?? r.descanso);
      if (seg > 0) P.push({ tipo: 'descanso', seg, entreVueltas: ult });
    }
  });
  suave(r.estiramiento || [], 'estiramiento');
  return P;
}
const copia = i => { const e = ejOAusente(i.ej); return { ej: i.ej, nombre: e.nombre, modo: e.modo, objetivo: i.valor, series: i.series || 1, peso: i.peso || 0, conPeso: !!e.conPeso, porLado: !!e.porLado }; };
export const duracionEstimada = r => Math.max(1, Math.round(suma(pasosDe(r).map(p => p.tipo === 'descanso' ? p.seg : p.modo === 'tiempo' ? p.objetivo + 5 : Math.max(15, p.objetivo * (p.ej === 'escaladores' ? 1 : 2.7)))) / 60));

/* ---------- indicadores ---------- */
export const completas = (a = '0', b = '9') => D.sesiones.filter(s => s.estado === 'completa' && s.fecha >= a && s.fecha < b);
export function racha() {
  let l = lunes(hoy()), n = completas(l, mas(l, 7)).length >= metaDe(mas(l, 6)) ? 1 : 0;
  for (l = mas(l, -7); completas(l, mas(l, 7)).length >= metaDe(mas(l, 6)); l = mas(l, -7)) n++;
  return n;
}
export const progresoSemana = (f = hoy()) => { const l = lunes(f); return { hechas: completas(l, mas(l, 7)).length, meta: metaDe(mas(l, 6)) }; };
export const ultimaSesion = () => [...D.sesiones].sort((a, b) => b.inicio - a.inicio)[0];
export const series = s => s.series.filter(x => x.fase === 'principal' && !x.saltado && x.hecho > 0);

export const PERIODOS = { semana: 'Semana', mes: 'Mes', trimestre: 'Trimestre', anio: 'Año' };
export function rango(tipo, atras = 0) {
  const h = fecha(hoy()); let a, b, titulo, cubos = [];
  if (tipo === 'semana') { a = mas(lunes(hoy()), -7 * atras); b = mas(a, 7); titulo = `${fCorta(a)} a ${fCorta(mas(b, -1))}`; for (let i = 0; i < 7; i++) cubos.push({ a: mas(a, i), b: mas(a, i + 1), et: DIAS[i + 1][0].toUpperCase(), largo: DIAS[i + 1] }); }
  else {
    const m = tipo === 'mes' ? 1 : tipo === 'trimestre' ? 3 : 12, base = tipo === 'mes' ? h.getMonth() : tipo === 'trimestre' ? Math.floor(h.getMonth() / 3) * 3 : 0;
    const i = new Date(h.getFullYear(), base - m * atras, 1, 12), f = new Date(i.getFullYear(), i.getMonth() + m, 1, 12); a = clave(i); b = clave(f);
    titulo = tipo === 'mes' ? fMes(a) : tipo === 'anio' ? String(i.getFullYear()) : `${fMesCorto(a)} a ${fMesCorto(mas(b, -1))} ${i.getFullYear()}`;
    if (tipo === 'anio') for (let k = 0; k < 12; k++) { const x = clave(new Date(i.getFullYear(), k, 1, 12)); cubos.push({ a: x, b: clave(new Date(i.getFullYear(), k + 1, 1, 12)), et: fMesCorto(x)[0].toUpperCase(), largo: fMesCorto(x) }); }
    else for (let x = lunes(a); x < b; x = mas(x, 7)) { const y = x < a ? a : x, z = mas(x, 7) > b ? b : mas(x, 7); cubos.push({ a: y, b: z, et: String(fecha(y).getDate()), largo: `${fCorta(y)} a ${fCorta(mas(z, -1))}` }); }
  }
  return { a, b, titulo, cubos };
}
const en = (l, a, b) => l.filter(x => x.fecha >= a && x.fecha < b);
export function resumen(a, b) {
  const S = en(D.sesiones, a, b), A = en(D.actividades, a, b), rpe = S.map(s => s.cierre?.esfuerzo).filter(Boolean);
  let sem = 0, ok = 0; const limite = mas(lunes(hoy()), 7), ini = [perfil().creado, ...D.sesiones.map(s => s.fecha)].sort()[0];
  for (let l = lunes(a); l < b && l < limite; l = mas(l, 7)) { if (mas(l, 7) <= ini) continue; const n = completas(l, mas(l, 7)).length, m = metaDe(mas(l, 6)); if (l === lunes(hoy()) && n < m) continue; sem++; if (n >= m) ok++; }
  const dias = Math.max(1, Math.round((fecha(b < mas(hoy(), 1) ? b : mas(hoy(), 1)) - fecha(a > ini ? a : ini)) / 864e5));
  const comp = S.filter(s => s.estado === 'completa').length;
  return { completas: comp, parciales: S.length - comp, ms: suma(S.map(s => s.activoMs)), esfuerzo: media(rpe), frecuencia: comp / Math.max(1, dias / 7), semanas: sem, cumplidas: ok, reps: suma(S.flatMap(series).filter(x => x.modo === 'reps').map(x => x.hecho)), iso: suma(S.flatMap(series).filter(x => x.modo === 'tiempo').map(x => x.hecho)), km: suma(A.map(x => x.km || 0)), minAct: suma(A.map(x => x.min || 0)), actividades: A.length };
}
/* Una fila por sesión en la que aparece el ejercicio */
export function historial(id, a = '0', b = '9') {
  return en(D.sesiones, a, b).map(s => { const x = series(s).filter(q => q.ej === id); return x.length && { fecha: s.fecha, inicio: s.inicio, sesion: s.id, mejor: Math.max(...x.map(q => q.hecho)), total: suma(x.map(q => q.hecho)), peso: Math.max(...x.map(q => q.peso || 0)), volumen: suma(x.map(q => q.hecho * (q.peso || 0))), objetivo: Math.max(...x.map(q => q.objetivo)), series: x.length }; }).filter(Boolean).sort((p, q) => p.inicio - q.inicio);
}
export function ejerciciosUsados(a = '0', b = '9') { const m = new Map(); for (const s of en(D.sesiones, a, b)) for (const x of series(s)) m.set(x.ej, x.nombre); return [...m].map(([id, nombre]) => ({ id, nombre: ejercicio(id)?.nombre || nombre, h: historial(id, a, b) })); }
export function records(id) {
  const h = historial(id); if (!h.length) return null; const mx = k => h.reduce((p, q) => q[k] > p[k] ? q : p);
  return { mejor: mx('mejor'), total: mx('total'), peso: mx('peso').peso > 0 ? mx('peso') : null };
}
/* Récords logrados en una sesión frente a todas las anteriores (la primera vez no cuenta como récord) */
export function recordsDe(s) {
  return [...new Set(series(s).map(x => x.ej))].flatMap(id => {
    const h = historial(id), yo = h.find(x => x.sesion === s.id), ant = h.filter(x => x.inicio < s.inicio); if (!yo || !ant.length) return [];
    const e = ejOAusente(id, s.series.find(x => x.ej === id)?.nombre), r = [], m = Math.max(...ant.map(x => x.mejor)), p = Math.max(...ant.map(x => x.peso));
    if (yo.peso > p) r.push(`${e.nombre}: ${dec(yo.peso)} kg (antes ${dec(p)} kg)`); if (yo.mejor > m && yo.peso >= p) r.push(`${e.nombre}: ${yo.mejor} ${e.modo === 'tiempo' ? 's' : 'repeticiones'} en una serie (antes ${m})`); return r;
  });
}

/* ---------- recuperación ---------- */
export function recuperacion() {
  const m = []; let nivel = 0; const b = ajustes().modulos.bienestar ? [...D.bienestar].filter(x => x.id >= mas(hoy(), -1)).sort((x, y) => x.id < y.id ? 1 : -1)[0] : null, u = ultimaSesion();
  const sube = (n, t) => { nivel = Math.max(nivel, n); m.push(t); };
  if (b) {
    if (b.molestia) sube(3, `Registraste molestias${b.zona ? ': ' + b.zona : ''}.`);
    if (b.sueno != null && b.sueno < 6) sube(2, `Dormiste ${dec(b.sueno)} horas.`);
    if (b.fatiga >= 4) sube(2, 'La fatiga muscular es alta.'); if (b.energia && b.energia <= 2) sube(1, 'Tu energía está baja.'); if (b.descanso && b.descanso <= 2) sube(1, 'El descanso fue de baja calidad.');
  }
  if (u && u.fecha >= mas(hoy(), -2)) { if (u.cierre?.dolor?.hay) sube(3, `En tu última sesión registraste molestias${u.cierre.dolor.zona ? ': ' + u.cierre.dolor.zona : ''}.`); if (u.cierre?.esfuerzo >= 9) sube(2, `Tu última sesión fue muy exigente (${u.cierre.esfuerzo} de 10).`); if (u.fecha >= mas(hoy(), -1) && nivel < 2) m.push(u.fecha === hoy() ? 'Hoy ya entrenaste.' : 'Ayer entrenaste.'); }
  const T = [
    ['Todo en orden', b || u ? 'No hay señales que aconsejen cambiar tu plan.' : 'Registra cómo te sientes para recibir sugerencias.'],
    ['Escucha a tu cuerpo', 'Mantén las cantidades de hoy, sin subirlas.'],
    ['Baja la intensidad', 'Haz una vuelta menos, elige variantes sencillas o cambia la sesión por movilidad.'],
    ['Prioriza la recuperación', 'No entrenes la zona con molestias. Si persisten o empeoran, consulta a un profesional de la salud.'],
  ];
  return { nivel, titulo: T[nivel][0], texto: T[nivel][1], motivos: m, registro: b };
}

/* ---------- progresión: reglas transparentes ---------- */
export const REGLAS = [
  ['Subir', 'Las 2 últimas sesiones con el objetivo actual se completaron con buena técnica, esfuerzo de 7 o menos y sin molestias.'],
  ['Añadir una vuelta', 'Las 4 últimas sesiones de la rutina se completaron con esfuerzo de 6 o menos y buena técnica. Máximo 4 vueltas.'],
  ['Mantener o reducir', 'La última sesión tuvo esfuerzo de 9 o 10, o registraste fatiga alta o menos de 6 horas de sueño.'],
  ['Variante más sencilla', 'En las 2 últimas sesiones hiciste menos del 80 % del objetivo.'],
  ['Detener', 'Registraste molestias en un ejercicio durante tu última sesión con él.'],
];
export function sugerencias() {
  const out = [], oc = ajustes().ocultas || {}, rec = recuperacion();
  for (const r of D.rutinas) {
    const S = D.sesiones.filter(s => s.rutinaId === r.id).sort((a, b) => b.inicio - a.inicio), u = S[0]; if (!u) continue;
    const pon = x => { const id = `${r.id}|${x.tipo}|${x.ej || ''}|${x.base}`; if (!oc[id]) out.push({ id, rutinaId: r.id, rutina: r.nombre, ...x }); };
    const freno = u.cierre?.esfuerzo >= 9 || rec.nivel >= 2; let suben = 0;
    if (freno && u.fecha >= mas(hoy(), -7)) pon({ tipo: 'reducir', base: u.id, titulo: r.vueltas > 1 ? `Haz ${plural(r.vueltas - 1, 'vuelta')} en la próxima sesión` : 'Mantén las cantidades actuales', motivo: rec.nivel >= 2 ? rec.motivos.join(' ') : `La última sesión tuvo esfuerzo ${u.cierre.esfuerzo} de 10.`, regla: 2, cambio: r.vueltas > 1 ? { campo: 'vueltas', de: r.vueltas, a: r.vueltas - 1 } : null });
    r.ejercicios.forEach((it, idx) => {
      const e = ejercicio(it.ej); if (!e) return;
      const con = S.filter(s => s.series.some(x => x.ej === it.ej && x.fase === 'principal')), c0 = con[0]; if (!c0) return;
      if (c0.cierre?.dolor?.ejercicios?.includes(it.ej)) { const alt = e.facil.map(ejercicio)[0]; return pon({ tipo: 'dolor', ej: it.ej, base: c0.id, titulo: `Deja ${e.nombre} por ahora`, motivo: `Registraste molestias${c0.cierre.dolor.zona ? ' (' + c0.cierre.dolor.zona + ')' : ''} con este ejercicio. No lo repitas mientras duela; consulta a un profesional si persiste.`, regla: 4, cambio: { campo: 'quitar', idx, ej: it.ej, de: e.nombre, a: 'fuera de la rutina' }, alt: alt?.id }); }
      const q = con.slice(0, 2).map(s => ({ s, x: s.series.filter(k => k.ej === it.ej && k.fase === 'principal') })), igual = q.filter(k => k.x.every(z => z.objetivo === it.valor && (z.peso || 0) >= (it.peso || 0)));
      if (igual.length < 2) return;
      const cumple = k => suma(k.x.map(z => z.saltado ? 0 : Math.min(z.hecho, z.objetivo))) / suma(k.x.map(z => z.objetivo));
      if (igual.every(k => cumple(k) < .8)) { const f = e.facil.map(ejercicio)[0], menos = Math.max(1, Math.round(it.valor * .8)); return pon({ tipo: 'facil', ej: it.ej, base: q[0].s.id, titulo: f ? `Prueba ${f.nombre}` : `Baja ${e.nombre} a ${menos}`, motivo: `Completaste ${Math.round(cumple(igual[0]) * 100)} % y ${Math.round(cumple(igual[1]) * 100)} % de ${e.nombre} en tus 2 últimas sesiones.`, regla: 3, cambio: f ? { campo: 'ej', idx, ej: it.ej, de: e.nombre, a: f.nombre, nuevo: f.id, valor: f.modo === e.modo ? it.valor : f.valor } : { campo: 'valor', idx, ej: it.ej, de: it.valor, a: menos } }); }
      const bien = k => cumple(k) >= 1 && k.s.estado === 'completa' && k.s.cierre?.tecnica === 'buena' && k.s.cierre?.esfuerzo <= 7 && !k.s.cierre?.dolor?.hay;
      if (freno || suben >= 2 || !igual.every(bien)) return;
      suben++; const esf = igual.map(k => k.s.cierre.esfuerzo).join(' y '), mot = `2 sesiones completas con buena técnica y esfuerzo ${esf} de 10.`;
      const tope = e.modo === 'tiempo' ? 60 : e.porLado ? 60 : e.nivel === 1 ? 25 : 20, sal = e.modo === 'tiempo' ? 5 : e.porLado ? 2 : Math.max(1, Math.round(it.valor * .1));
      if (e.conPeso && it.valor >= 15) pon({ tipo: 'subir', ej: it.ej, base: q[0].s.id, titulo: `${e.nombre}: sube a ${dec((it.peso || 0) + 1)} kg`, motivo: mot, regla: 0, cambio: { campo: 'peso', idx, ej: it.ej, de: it.peso || 0, a: (it.peso || 0) + 1 } });
      else if (it.valor + sal <= tope) pon({ tipo: 'subir', ej: it.ej, base: q[0].s.id, titulo: `${e.nombre}: sube a ${it.valor + sal}${e.modo === 'tiempo' ? ' s' : ''}`, motivo: mot, regla: 0, cambio: { campo: 'valor', idx, ej: it.ej, de: it.valor, a: it.valor + sal } });
      else { const d = e.dificil.map(ejercicio).find(x => x && ['ninguno', 'mochila', 'silla'].includes(x.equipo)); if (d) pon({ tipo: 'subir', ej: it.ej, base: q[0].s.id, titulo: `Pasa a ${d.nombre}`, motivo: mot + ` Ya haces ${it.valor}${e.modo === 'tiempo' ? ' s' : ''}.`, regla: 0, cambio: { campo: 'ej', idx, ej: it.ej, de: e.nombre, a: d.nombre, nuevo: d.id, valor: d.valor } }); else suben--; }
    });
    const c4 = S.slice(0, 4);
    if (!freno && r.vueltas < 4 && r.id !== 'movilidad' && c4.length === 4 && c4.every(s => s.estado === 'completa' && s.cierre?.esfuerzo <= 6 && s.cierre?.tecnica === 'buena' && !s.cierre?.dolor?.hay && (s.vueltas || 0) >= r.vueltas)) pon({ tipo: 'vuelta', base: u.id, titulo: `Añade una vuelta: ${r.vueltas + 1} en total`, motivo: '4 sesiones completas con esfuerzo de 6 o menos.', regla: 1, cambio: { campo: 'vueltas', de: r.vueltas, a: r.vueltas + 1 } });
  }
  const orden = { dolor: 0, reducir: 1, facil: 2, vuelta: 3, subir: 4 };
  return out.sort((a, b) => orden[a.tipo] - orden[b.tipo]);
}
/* Devuelve una copia de la rutina con el cambio; quien llama la guarda solo si la persona confirma. */
export function aplicar(r, c) {
  const n = structuredClone(r), it = c.idx != null ? n.ejercicios[c.idx] : null; if (c.idx != null && it?.ej !== c.ej) return null;
  if (c.campo === 'vueltas') n.vueltas = c.a; else if (c.campo === 'valor') it.valor = c.a; else if (c.campo === 'peso') it.peso = c.a; else if (c.campo === 'quitar') { n.ejercicios.splice(c.idx, 1); if (!n.ejercicios.length) return null; } else if (c.campo === 'ej') Object.assign(it, { ej: c.nuevo, valor: c.valor, peso: 0 });
  return n;
}
