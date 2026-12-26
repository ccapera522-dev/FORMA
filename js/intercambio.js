/* Exportación, importación, respaldos y textos para asistentes de IA. Documentado en docs/ESQUEMA.md */
import { D, TABLAS, todasFotos, catalogo, ejercicio, rutina, perfil } from './datos.js';
import { GRUPOS, EQUIPO, NIVEL } from './ejercicios.js';
import { hoy, mas, lunes, uid, esFecha, DIAS, fLarga, fCorta, dec, plural, minutos, reloj, suma } from './util.js';
import { resumen, series, sesionesDe, progresoSemana, semanaPlan, recordsDe } from './logica.js';

export const FORMATO_R = 'forma-rutinas', FORMATO_B = 'forma-respaldo', VER = 1;
const aURL = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(b); });
export async function respaldo(fotos) {
  const t = {}; for (const n of TABLAS) if (n !== 'fotos' && n !== 'kv') t[n] = D[n];
  t.kv = Object.entries(D.kv).filter(([k]) => ['perfil', 'ajustes'].includes(k)).map(([id, v]) => ({ id, v }));
  if (fotos) t.fotos = await Promise.all((await todasFotos()).map(async f => ({ ...f, blob: undefined, datos: await aURL(f.blob) })));
  return { formato: FORMATO_B, version: VER, fecha: new Date().toISOString(), incluyeFotos: !!fotos, tablas: t };
}
const obj = x => x && typeof x === 'object' && !Array.isArray(x), n0 = x => typeof x === 'number' && Number.isFinite(x) && x >= 0, tx = x => typeof x === 'string';
const itemOK = i => obj(i) && tx(i.ej) && n0(i.valor);
const VALIDA = {
  kv: x => ['perfil', 'ajustes'].includes(x.id) && obj(x.v) && (x.id !== 'perfil' || (Array.isArray(x.v.metas) && x.v.metas.length && x.v.metas.every(m => esFecha(m.desde) && n0(m.valor)) && Array.isArray(x.v.planes) && x.v.planes.every(p => esFecha(p.desde) && obj(p.semana)))),
  rutinas: x => tx(x.nombre) && n0(x.vueltas) && x.vueltas >= 1 && x.vueltas <= 10 && n0(x.descanso) && n0(x.descansoVuelta) && Array.isArray(x.ejercicios) && [x.ejercicios, x.calentamiento || [], x.estiramiento || []].every(l => Array.isArray(l) && l.every(itemOK)),
  sesiones: x => esFecha(x.fecha) && n0(x.inicio) && n0(x.activoMs) && ['completa', 'parcial'].includes(x.estado) && Array.isArray(x.series) && x.series.every(s => obj(s) && tx(s.ej) && n0(s.hecho) && n0(s.objetivo)),
  actividades: x => esFecha(x.fecha) && tx(x.tipo) && n0(x.min), dias: x => esFecha(x.id) && Array.isArray(x.rutinas), cuerpo: x => esFecha(x.fecha), bienestar: x => esFecha(x.id),
  fotos: x => esFecha(x.fecha) && tx(x.datos) && /^data:image\/(jpeg|png|webp);base64,/.test(x.datos),
  ejercicios: x => tx(x.nombre) && Array.isArray(x.grupos) && ['reps', 'tiempo'].includes(x.modo) && ['pri', 'sec', 'pasos', 'errores', 'facil', 'dificil'].every(k => Array.isArray(x[k])),
};
export function leerJSON(texto) {
  let t = String(texto).trim(); const c = t.match(/```(?:json)?\s*([\s\S]*?)```/i); if (c) t = c[1].trim(); else if (t[0] !== '{' && t.includes('{')) t = t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1);
  try { return { dato: JSON.parse(t) }; } catch (e) { return { error: 'El texto no es JSON válido. Copia la respuesta completa, desde la primera llave hasta la última.' }; }
}
export async function prepararRespaldo(j) {
  if (!obj(j) || j.formato !== FORMATO_B || !obj(j.tablas)) return { error: 'Este archivo no es un respaldo de FORMA.' };
  if (!(j.version >= 1 && j.version <= VER)) return { error: 'El respaldo viene de una versión más reciente. Actualiza FORMA y vuelve a intentarlo.' };
  const t = {}, cuenta = {}; let malos = 0;
  for (const n of TABLAS) { const l = j.tablas[n]; if (l == null) continue; if (!Array.isArray(l)) return { error: `La sección "${n}" del respaldo está dañada.` }; t[n] = l.filter(x => { const ok = obj(x) && tx(x.id) && x.id && VALIDA[n](x); if (!ok) malos++; return ok; }); cuenta[n] = t[n].length; }
  if (!t.rutinas?.length || !t.kv?.some(x => x.id === 'perfil')) return { error: 'El respaldo está incompleto: faltan el perfil o las rutinas.' };
  if (t.fotos) t.fotos = await Promise.all(t.fotos.map(async f => { const { datos, ...r } = f; return { ...r, blob: await (await fetch(datos)).blob() }; }));
  return { tablas: t, cuenta, malos, fecha: j.fecha };
}

/* ---------- rutinas generadas por IA ---------- */
const DIA_N = { lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6, domingo: 7 }, sinT = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export function validarRutinas(j) {
  const E = [], err = (r, m) => E.push(`${r}: ${m}`);
  if (!obj(j)) return { errores: ['El contenido debe ser un objeto JSON.'] };
  if (j.formato !== FORMATO_R) err('formato', `debe ser "${FORMATO_R}".`); if (j.version !== 1) err('version', 'debe ser 1.');
  if (!Array.isArray(j.rutinas) || !j.rutinas.length) err('rutinas', 'debe tener al menos una rutina.'); else if (j.rutinas.length > 20) err('rutinas', 'máximo 20 por archivo.');
  if (E.length) return { errores: E };
  const texto = (v, ru, max, req) => { if (v == null || v === '') { if (req) err(ru, 'es obligatorio.'); return ''; } if (!tx(v) || v.length > max) { err(ru, `debe ser texto de hasta ${max} caracteres.`); return ''; } return v.trim(); };
  const entero = (v, ru, a, b, def) => { if (v == null && def !== undefined) return def; if (typeof v !== 'number' || !Number.isInteger(v) || v < a || v > b) { err(ru, `debe ser un entero entre ${a} y ${b}.`); return def ?? a; } return v; };
  const nuevos = new Map();
  if (j.ejerciciosNuevos != null && !Array.isArray(j.ejerciciosNuevos)) err('ejerciciosNuevos', 'debe ser una lista.');
  else (j.ejerciciosNuevos || []).slice(0, 60).forEach((x, i) => {
    const p = `ejerciciosNuevos[${i}]`; if (!obj(x)) return err(p, 'debe ser un objeto.');
    if (!tx(x.id) || !/^[a-z0-9-]{2,60}$/.test(x.id)) return err(p + '.id', 'usa minúsculas, números y guiones.'); if (ejercicio(x.id)) return err(p + '.id', `"${x.id}" ya existe en la biblioteca.`); if (nuevos.has(x.id)) return err(p + '.id', 'está repetido.');
    const g = Array.isArray(x.grupos) ? x.grupos : []; if (!g.length || g.some(k => !GRUPOS[k])) err(p + '.grupos', `usa: ${Object.keys(GRUPOS).join(', ')}.`); if (!['reps', 'tiempo'].includes(x.modo)) err(p + '.modo', 'debe ser "reps" o "tiempo".');
    if (x.equipo != null && !EQUIPO[x.equipo]) err(p + '.equipo', `usa: ${Object.keys(EQUIPO).join(', ')}.`);
    const li = (v, r) => v == null ? [] : Array.isArray(v) && v.every(tx) ? v.slice(0, 8).map(s => s.slice(0, 300)) : (err(p + '.' + r, 'debe ser una lista de textos.'), []);
    nuevos.set(x.id, { id: x.id, nombre: texto(x.nombre, p + '.nombre', 80, 1), grupos: g.filter(k => GRUPOS[k]), anim: null, pri: [], sec: [], equipo: x.equipo || 'ninguno', nivel: entero(x.nivel, p + '.nivel', 1, 3, 1), modo: x.modo, valor: x.modo === 'tiempo' ? 30 : 10, conPeso: x.conPeso === true, porLado: x.porLado === true, pasos: li(x.pasos, 'pasos'), errores: li(x.errores, 'errores'), fases: [], facil: [], dificil: [], propio: true });
  });
  const items = (l, p, req) => { if (l == null && !req) return []; if (!Array.isArray(l) || (req && !l.length)) { err(p, req ? 'debe tener al menos un ejercicio.' : 'debe ser una lista.'); return []; } if (l.length > 40) err(p, 'máximo 40 ejercicios.');
    return l.slice(0, 40).map((x, i) => { const q = `${p}[${i}]`; if (!obj(x)) { err(q, 'debe ser un objeto.'); return null; } const e = tx(x.ejercicio) && (ejercicio(x.ejercicio) || nuevos.get(x.ejercicio)); if (!e) err(q + '.ejercicio', `"${x.ejercicio}" no existe. Usa un id de la biblioteca o decláralo en ejerciciosNuevos.`);
      let peso = 0; if (x.peso != null) { if (typeof x.peso !== 'number' || x.peso < 0 || x.peso > 300) err(q + '.peso', 'debe ser un número entre 0 y 300 (kg).'); else peso = x.peso; }
      return { ej: x.ejercicio, valor: entero(x.cantidad, q + '.cantidad', 1, 3600), series: entero(x.series, q + '.series', 1, 10, 1), peso, descanso: x.descanso == null ? null : entero(x.descanso, q + '.descanso', 0, 600) }; }).filter(Boolean); };
  const R = j.rutinas.map((x, i) => {
    const p = `rutinas[${i}]`; if (!obj(x)) { err(p, 'debe ser un objeto.'); return null; }
    if (x.reemplaza != null && !(tx(x.reemplaza) && rutina(x.reemplaza))) err(p + '.reemplaza', `no hay ninguna rutina con id "${x.reemplaza}".`);
    const dias = []; if (x.dias != null) { if (!Array.isArray(x.dias)) err(p + '.dias', 'debe ser una lista de días.'); else x.dias.forEach(d => { const n = DIA_N[sinT(d)]; n ? dias.push(n) : err(p + '.dias', `"${d}" no es un día de la semana.`); }); }
    const enf = x.enfoque ?? []; if (!Array.isArray(enf) || enf.some(k => !GRUPOS[k])) err(p + '.enfoque', `usa: ${Object.keys(GRUPOS).join(', ')}.`);
    const o = x.reemplaza ? rutina(x.reemplaza) : null, sec = k => x[k] == null && o ? structuredClone(o[k] || []) : items(x[k], `${p}.${k}`); // si se omite al actualizar, se conserva
    return { reemplaza: x.reemplaza || null, dias, r: { id: x.reemplaza || uid(), nombre: texto(x.nombre, p + '.nombre', 60, 1), descripcion: texto(x.descripcion, p + '.descripcion', 300), enfoque: Array.isArray(enf) ? enf.filter(k => GRUPOS[k]) : [], vueltas: entero(x.vueltas, p + '.vueltas', 1, 10, 1), descanso: entero(x.descanso, p + '.descanso', 0, 600, 30), descansoVuelta: entero(x.descansoVuelta, p + '.descansoVuelta', 0, 600, 75), calentamiento: sec('calentamiento'), ejercicios: items(x.ejercicios, p + '.ejercicios', 1), estiramiento: sec('estiramiento') } };
  });
  const us = new Map(); R.forEach((x, i) => x?.dias.forEach(d => { if (us.has(d)) err(`rutinas[${i}].dias`, `${DIAS[d]} ya está asignado a otra rutina del archivo.`); us.set(d, i); }));
  const rr = R.filter(x => x?.reemplaza).map(x => x.reemplaza); if (new Set(rr).size < rr.length) err('rutinas', 'dos rutinas reemplazan a la misma.');
  return E.length ? { errores: E } : { errores: [], rutinas: R, nuevos: [...nuevos.values()] };
}
export const rutinaAJSON = r => { const dias = Object.entries(semanaPlan()).filter(([, id]) => id === r.id).map(([d]) => DIAS[d]), f = l => (l || []).map(i => ({ ejercicio: i.ej, cantidad: i.valor, series: i.series || 1, peso: i.peso || 0, descanso: i.descanso ?? null })); return { reemplaza: r.id, nombre: r.nombre, descripcion: r.descripcion || '', enfoque: r.enfoque || [], dias, vueltas: r.vueltas, descanso: r.descanso, descansoVuelta: r.descansoVuelta, calentamiento: f(r.calentamiento), ejercicios: f(r.ejercicios), estiramiento: f(r.estiramiento) }; };

/* ---------- textos ---------- */
const TIPOS = { ciclismo: 'ciclismo', caminata: 'caminata', otra: 'otra actividad' };
export function resumenSemanal(f = hoy()) {
  const a = lunes(f), b = mas(a, 7), S = D.sesiones.filter(s => s.fecha >= a && s.fecha < b).sort((x, y) => x.inicio - y.inicio), A = D.actividades.filter(x => x.fecha >= a && x.fecha < b), W = D.bienestar.filter(x => x.id >= a && x.id < b), g = progresoSemana(f), r = resumen(a, b), L = [];
  L.push(`Semana del ${fCorta(a)} al ${fCorta(mas(b, -1))}.`);
  L.push(S.length ? `Completé ${g.hechas} de ${plural(g.meta, 'entrenamiento')}${r.parciales ? `, más ${plural(r.parciales, 'sesión parcial', 'sesiones parciales')}` : ''}. Tiempo total: ${minutos(r.ms)} minutos.` : 'No registré entrenamientos.');
  for (const s of S) {
    const m = new Map(); for (const x of s.series.filter(k => k.fase === 'principal')) { const k = m.get(x.ej) || { n: x.nombre, u: x.modo === 'tiempo' ? ' s' : '', v: [], p: 0 }; k.v.push(x.saltado ? 'saltado' : x.hecho); k.p = Math.max(k.p, x.peso || 0); m.set(x.ej, k); }
    const c = s.cierre || {}; L.push('', `${fLarga(s.fecha)}: ${s.nombre} (${s.estado}, ${minutos(s.activoMs)} min).`, ...[...m.values()].map(k => `- ${k.n}: ${k.v.join(' / ')}${k.u}${k.p ? ` con ${dec(k.p)} kg` : ''}`));
    const d = [c.esfuerzo && `esfuerzo ${c.esfuerzo}/10`, c.energia && `energía ${c.energia}/5`, c.dificultad && `dificultad ${c.dificultad}`, c.tecnica && `técnica ${c.tecnica}`].filter(Boolean); if (d.length) L.push(`Valoración: ${d.join(', ')}.`);
    if (c.dolor?.hay) L.push(`Molestias: ${[c.dolor.zona || 'sin detallar', ...(c.dolor.ejercicios || []).map(i => ejercicio(i)?.nombre || i)].join(', ')}.`); if (c.notas) L.push(`Nota: ${c.notas}`); const rec = recordsDe(s); if (rec.length) L.push(`Récords: ${rec.join('; ')}.`);
  }
  if (A.length) L.push('', 'Actividades complementarias:', ...A.map(x => `- ${fLarga(x.fecha)}: ${x.nombre || TIPOS[x.tipo] || x.tipo}, ${x.min} min${x.km ? `, ${dec(x.km)} km` : ''}${x.esfuerzo ? `, esfuerzo ${x.esfuerzo}/10` : ''}${x.notas ? `. ${x.notas}` : ''}`));
  if (W.length) { const pr = k => { const v = W.map(x => x[k]).filter(x => x != null); return v.length ? suma(v) / v.length : null; }, q = [pr('sueno') != null && `${dec(pr('sueno'))} h de sueño`, pr('energia') != null && `energía ${dec(pr('energia'))}/5`, pr('fatiga') != null && `fatiga ${dec(pr('fatiga'))}/5`].filter(Boolean); if (q.length) L.push('', `Bienestar, promedio de ${plural(W.length, 'registro')}: ${q.join(', ')}.`); }
  return L.join('\n');
}
export function instruccionesIA() {
  const p = perfil(), ej = { formato: FORMATO_R, version: 1, ejerciciosNuevos: [], rutinas: [rutinaAJSON(D.rutinas[0])] };
  return `Soy usuario de FORMA, una app personal de entrenamiento. Analiza mis datos y propón una actualización de mi rutina.

Sobre mí: ${p.nacimiento ? `nací en ${p.nacimiento}, ` : ''}mido ${p.estatura || '?'} cm, entreno en casa y uso una mochila con peso. Días previstos por semana: ${progresoSemana().meta}.

${resumenSemanal(mas(hoy(), -7))}

${resumenSemanal()}

Responde primero con un análisis breve. Después incluye un único bloque de código JSON con este formato exacto:

\`\`\`json
${JSON.stringify(ej, null, 1)}
\`\`\`

Reglas del formato:
- "cantidad" son repeticiones o segundos, según el modo del ejercicio. En los marcados "total" es la suma de ambos lados.
- "descanso" y "descansoVuelta" van en segundos; "peso", en kg. "descanso": null usa el de la rutina.
- "reemplaza" es el id de una rutina existente. Omítelo para crear una nueva. Rutinas actuales: ${D.rutinas.map(r => `${r.id} (${r.nombre})`).join(', ')}.
- "dias" es opcional: lunes a domingo. Si omites "calentamiento" o "estiramiento" al actualizar una rutina, se conservan los actuales; una lista vacía los elimina.
- Usa ids de esta lista. Si necesitas otro ejercicio, decláralo en "ejerciciosNuevos" con: id, nombre, grupos (${Object.keys(GRUPOS).join(', ')}), equipo (${Object.keys(EQUIPO).join(', ')}), nivel (1 a 3), modo ("reps" o "tiempo"), conPeso, porLado, pasos, errores.
- No recomiendes entrenar con dolor.

Ejercicios disponibles:
${catalogo().map(e => `${e.id} (${e.modo}${e.porLado ? ', total' : ''}${e.conPeso ? ', admite peso' : ''})`).join('\n')}`;
}

/* ---------- CSV ---------- */
const celda = v => { v = v == null ? '' : typeof v === 'number' ? String(v) : String(v); if (/^[=+\-@\t\r]/.test(v) && !/^-?\d+(\.\d+)?$/.test(v)) v = "'" + v; return /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
const csv = f => '\ufeff' + f.map(r => r.map(celda).join(',')).join('\r\n');
export const CSV = {
  sesiones: () => csv([['fecha', 'rutina', 'estado', 'minutos', 'vueltas', 'repeticiones', 'segundos_isometricos', 'esfuerzo', 'energia', 'dificultad', 'tecnica', 'molestias', 'notas'], ...D.sesiones.map(s => { const x = series(s), c = s.cierre || {}; return [s.fecha, s.nombre, s.estado, Math.round(s.activoMs / 6000) / 10, s.vueltas, suma(x.filter(k => k.modo === 'reps').map(k => k.hecho)), suma(x.filter(k => k.modo === 'tiempo').map(k => k.hecho)), c.esfuerzo, c.energia, c.dificultad, c.tecnica, c.dolor?.hay ? c.dolor.zona || 'sí' : '', c.notas]; })]),
  series: () => csv([['fecha', 'rutina', 'fase', 'ejercicio', 'vuelta', 'serie', 'modo', 'objetivo', 'hecho', 'peso_kg', 'saltado'], ...D.sesiones.flatMap(s => s.series.map(x => [s.fecha, s.nombre, x.fase, x.nombre, x.vuelta, x.serie, x.modo, x.objetivo, x.hecho, x.peso, x.saltado ? 'sí' : 'no']))]),
  actividades: () => csv([['fecha', 'tipo', 'nombre', 'minutos', 'km', 'esfuerzo', 'notas'], ...D.actividades.map(x => [x.fecha, x.tipo, x.nombre, x.min, x.km, x.esfuerzo, x.notas])]),
  cuerpo: () => csv([['fecha', 'peso_kg', 'estatura_cm', 'pecho_cm', 'cintura_cm', 'brazo_cm', 'muslo_cm'], ...D.cuerpo.map(x => [x.fecha, x.peso, x.estatura, x.pecho, x.cintura, x.brazo, x.muslo])]),
  bienestar: () => csv([['fecha', 'horas_sueno', 'calidad_descanso', 'energia', 'animo', 'fatiga', 'molestia', 'zona', 'notas'], ...D.bienestar.map(x => [x.id, x.sueno, x.descanso, x.energia, x.animo, x.fatiga, x.molestia ? 'sí' : 'no', x.zona, x.notas])]),
};

/* ---------- calendario externo (.ics) ---------- */
const pI = n => String(n).padStart(2, '0'), RD = { 1: 'MO', 2: 'TU', 3: 'WE', 4: 'TH', 5: 'FR', 6: 'SA', 7: 'SU' };
const prox = d => { let f = hoy(); const D7 = k => new Date(k + 'T12:00').getDay() || 7; while (!d.includes(D7(f))) f = mas(f, 1); return f.replace(/-/g, ''); };
export function eventos(aj) {
  const dias = Object.keys(semanaPlan()).map(Number).sort(), H = h => h.replace(':', '') + '00', fin = (h, m) => { const [a, b] = h.split(':').map(Number), t = Math.min(1439, a * 60 + b + m); return pI(Math.floor(t / 60)) + pI(t % 60) + '00'; };
  const l = []; if (dias.length) l.push(['entreno', 'FORMA: entrenamiento', dias, aj.entreno.hora, 30]); l.push(['medicion', 'FORMA: mediciones corporales', [+aj.medicion.dia], aj.medicion.hora, 10], ['semanal', 'FORMA: revisión semanal', [+aj.semanal.dia], aj.semanal.hora, 10]);
  return l.map(([id, t, d, h, m]) => ({ id, t, ini: `${prox(d)}T${H(h)}`, fin: `${prox(d)}T${fin(h, m)}`, regla: `RRULE:FREQ=WEEKLY;BYDAY=${d.map(x => RD[x]).join(',')}` }));
}
export const ics = ev => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FORMA//ES', ...ev.flatMap(e => ['BEGIN:VEVENT', `UID:forma-${e.id}@forma.local`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${e.ini}`, `DTEND:${e.fin}`, e.regla, `SUMMARY:${e.t}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${e.t}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT']), 'END:VCALENDAR'].join('\r\n');
export const enlaceGoogle = e => 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: e.t, dates: `${e.ini}/${e.fin}`, recur: e.regla });
