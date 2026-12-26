/* Instalación y actualizaciones controladas */
import { aviso } from './util.js';
import { D } from './datos.js';
export const VERSION = '1.0.0';
let ev = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; dispatchEvent(new Event('forma-instalable')); });
addEventListener('appinstalled', () => { ev = null; });
export const puedeInstalar = () => !!ev;
export async function instalar() { if (!ev) return; const e = ev; ev = null; await e.prompt(); const r = await e.userChoice; if (r.outcome === 'accepted') aviso('FORMA se está instalando'); }
export async function registrar() {
  if (!('serviceWorker' in navigator)) return;
  try {
    let controlada = !!navigator.serviceWorker.controller; const r = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    /* La versión nueva espera a que la persona la acepte, y nunca se ofrece en medio de un entrenamiento. */
    const ofrece = w => { if (location.hash === '#/sesion' && D.kv.activa) return addEventListener('hashchange', () => ofrece(w), { once: true }); aviso('Hay una versión nueva de FORMA', { texto: 'Actualizar', fijo: true, fn: () => w.postMessage('activar') }); };
    if (r.waiting && controlada) ofrece(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ofrece(w); }); });
    let ya = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!controlada) { controlada = true; return; } if (!ya) { ya = true; location.reload(); } }); // la primera toma de control no recarga
    navigator.serviceWorker.addEventListener('message', e => { if (e.data?.ruta) location.hash = e.data.ruta; });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && navigator.onLine) r.update().catch(() => {}); });
  } catch (e) { console.warn('Service Worker no disponible:', e.message); }
}
