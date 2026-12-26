/* Persistencia en IndexedDB con espejo en memoria (excepto fotos, que se leen bajo demanda). */
import { BIBLIOTECA, RUTINAS_INICIALES } from './ejercicios.js';
import { hoy, clave } from './util.js';

const NOMBRE = 'forma', VERSION = 1;
export const TABLAS = ['kv', 'rutinas', 'sesiones', 'actividades', 'dias', 'cuerpo', 'fotos', 'bienestar', 'ejercicios'];
export const D = { kv: {}, rutinas: [], sesiones: [], actividades: [], dias: [], cuerpo: [], bienestar: [], ejercicios: [] };
let bd;
const pet = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const fin = t => new Promise((ok, no) => { t.oncomplete = () => ok(); t.onerror = t.onabort = () => no(t.error || new Error('Transacción cancelada')); });

export async function abrir() {
  bd = await new Promise((ok, no) => {
    const r = indexedDB.open(NOMBRE, VERSION);
    /* Migraciones: cada versión futura añade su bloque "if (ev.oldVersion < N)" sin borrar tablas. */
    r.onupgradeneeded = ev => { if (ev.oldVersion < 1) for (const t of TABLAS) r.result.createObjectStore(t, { keyPath: 'id' }); };
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('Hay otra pestaña de FORMA abierta con una versión anterior. Ciérrala y vuelve a abrir la aplicación.'));
  });
  bd.onversionchange = () => bd.close();
  await cargar();
  if (!D.kv.perfil) await sembrar();
}
async function cargar() {
  const t = bd.transaction(TABLAS.filter(x => x !== 'fotos'));
  await Promise.all(Object.keys(D).map(async k => { const f = await pet(t.objectStore(k).getAll()); if (k === 'kv') { for (const c in D.kv) delete D.kv[c]; f.forEach(x => { D.kv[x.id] = x.v; }); } else D[k] = f; }));
}
export const AJUSTES = { sonido: true, vibracion: true, avisoDescanso: false, prep: 5, modulos: { cuerpo: true, bienestar: true }, avisos: { entreno: { on: false, hora: '18:00' }, medicion: { on: false, dia: 1, hora: '08:00' }, semanal: { on: false, dia: 7, hora: '19:00' } }, ocultas: {}, ultimoRespaldo: null };
async function sembrar() {
  const t = bd.transaction(['kv', 'rutinas'], 'readwrite');
  t.objectStore('kv').put({ id: 'perfil', v: { nombre: '', nacimiento: null, estatura: null, objetivos: ['musculo', 'fuerza', 'estetica', 'resistencia', 'habitos'], creado: hoy(), listo: false, metas: [{ desde: hoy(), valor: 3 }], planes: [{ desde: hoy(), semana: { 1: 'base-full-body', 3: 'base-full-body', 5: 'base-full-body' } }] } });
  t.objectStore('kv').put({ id: 'ajustes', v: structuredClone(AJUSTES) });
  for (const r of RUTINAS_INICIALES) t.objectStore('rutinas').put({ ...structuredClone(r), creada: Date.now() });
  await fin(t); await cargar();
}
export async function guardar(tabla, obj) {
  const t = bd.transaction(tabla, 'readwrite'); t.objectStore(tabla).put(obj); await fin(t);
  if (D[tabla]) { const c = structuredClone(obj), i = D[tabla].findIndex(x => x.id === obj.id); i < 0 ? D[tabla].push(c) : D[tabla][i] = c; }
  return obj;
}
export async function eliminar(tabla, id) {
  const t = bd.transaction(tabla, 'readwrite'); t.objectStore(tabla).delete(id); await fin(t);
  if (D[tabla]) D[tabla] = D[tabla].filter(x => x.id !== id);
}
export async function ponKV(id, v) {
  const t = bd.transaction('kv', 'readwrite'); v === null ? t.objectStore('kv').delete(id) : t.objectStore('kv').put({ id, v }); await fin(t);
  if (v === null) delete D.kv[id]; else D.kv[id] = structuredClone(v);
}
/* Guarda la sesión y limpia la activa en una sola transacción: o ambas cosas o ninguna. */
export async function cerrarSesion(s) {
  const t = bd.transaction(['sesiones', 'kv'], 'readwrite'); t.objectStore('sesiones').put(s); t.objectStore('kv').delete('activa'); await fin(t);
  D.sesiones = D.sesiones.filter(x => x.id !== s.id).concat(structuredClone(s)); delete D.kv.activa;
}
export const todasFotos = () => pet(bd.transaction('fotos').objectStore('fotos').getAll());
/* Restauración atómica: si algo falla, los datos anteriores quedan intactos. */
export async function restaurar(tablas, reemplazar) {
  const t = bd.transaction(TABLAS, 'readwrite'), listo = fin(t);
  for (const n of TABLAS) { if (!tablas[n]) continue; const s = t.objectStore(n); if (reemplazar) s.clear(); for (const f of tablas[n]) s.put(f); }
  await listo; await cargar();
}
export async function borrarTodo() { const t = bd.transaction(TABLAS, 'readwrite'); TABLAS.forEach(n => t.objectStore(n).clear()); await fin(t); await cargar(); await sembrar(); }

export const perfil = () => D.kv.perfil;
export const ajustes = () => ({ ...AJUSTES, ...D.kv.ajustes, modulos: { ...AJUSTES.modulos, ...D.kv.ajustes?.modulos }, avisos: { ...AJUSTES.avisos, ...D.kv.ajustes?.avisos } });
export const ponAjuste = p => ponKV('ajustes', { ...ajustes(), ...p });
export const rutina = id => D.rutinas.find(r => r.id === id);
export const catalogo = () => [...BIBLIOTECA, ...D.ejercicios];
export const ejercicio = id => BIBLIOTECA.find(e => e.id === id) || D.ejercicios.find(e => e.id === id);
/* Referencia segura para registros cuyo ejercicio ya no existe */
export const ejOAusente = (id, nombre) => ejercicio(id) || { id, nombre: nombre || 'Ejercicio eliminado', grupos: [], pri: [], sec: [], equipo: 'otro', nivel: 1, modo: 'reps', valor: 10, pasos: [], errores: [], fases: [], facil: [], dificil: [], ausente: true };
export async function pedirPersistencia() { try { if (navigator.storage?.persist && !(await navigator.storage.persisted())) return await navigator.storage.persist(); return true; } catch { return false; } }
