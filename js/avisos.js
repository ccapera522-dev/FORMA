/* Sonido, vibración, pantalla activa y notificaciones locales. */
import { D, ajustes, ponKV } from './datos.js';
import { hoy, dia, clave, aviso } from './util.js';
import { pendientesDe } from './logica.js';
let ctx;
export const desbloquear = () => { try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch {} };
export function senal(tipo) {
  const a = ajustes();
  if (a.sonido && ctx) { const n = { cuenta: [[660, 0, .08]], inicio: [[880, 0, .22]], fin: [[660, 0, .1], [990, .13, .25]], cierre: [[660, 0, .12], [880, .15, .12], [1175, .3, .35]] }[tipo];
    for (const [f, t, d] of n) { const o = ctx.createOscillator(), g = ctx.createGain(), i = ctx.currentTime + t; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, i); g.gain.exponentialRampToValueAtTime(.35, i + .015); g.gain.exponentialRampToValueAtTime(.0001, i + d); o.connect(g).connect(ctx.destination); o.start(i); o.stop(i + d + .02); } }
  if (a.vibracion && navigator.vibrate && tipo !== 'cuenta') { try { navigator.vibrate(tipo === 'cierre' ? [120, 60, 120, 60, 240] : tipo === 'fin' ? [150, 70, 150] : 120); } catch {} }
}
let bloqueo;
export async function pantalla(on) { try { if (on && !bloqueo && navigator.wakeLock && !document.hidden) { bloqueo = await navigator.wakeLock.request('screen'); bloqueo.addEventListener('release', () => { bloqueo = null; }); } else if (!on && bloqueo) { await bloqueo.release(); bloqueo = null; } } catch {} }

export const permiso = () => 'Notification' in window ? Notification.permission : 'no';
export async function pedirPermiso() { if (permiso() === 'no') return false; if (permiso() === 'default') await Notification.requestPermission(); return permiso() === 'granted'; }
export async function notificar(titulo, cuerpo, tag, ruta = '#/inicio') {
  if (permiso() !== 'granted') return false;
  try { const r = await navigator.serviceWorker?.getRegistration(); if (!r) return false; await r.showNotification(titulo, { body: cuerpo, tag, icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', lang: 'es', data: { ruta } }); return true; } catch { return false; }
}
/* Solo se ejecuta con la app abierta (visible o en segundo plano mientras el sistema no la suspenda). */
export async function revisarRecordatorios() {
  if (!D.kv.perfil?.listo) return; const a = ajustes().avisos, h = hoy(), n = new Date(), hm = String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0'), ya = { ...(D.kv.avisados || {}) };
  const casos = [
    ['entreno', a.entreno.on && a.entreno.hora <= hm && pendientesDe(h).length > 0 && !D.kv.activa, 'Tienes un entrenamiento pendiente hoy', '#/entrenar'],
    ['medicion', a.medicion.on && +a.medicion.dia === dia(h) && a.medicion.hora <= hm && !D.cuerpo.some(x => x.fecha === h), 'Hoy toca registrar tus mediciones', '#/cuerpo'],
    ['semanal', a.semanal.on && +a.semanal.dia === dia(h) && a.semanal.hora <= hm, 'Revisa tu semana y planea la próxima', '#/asistentes']];
  for (const [id, toca, txt, ruta] of casos) if (toca && ya[id] !== h) { ya[id] = h; await ponKV('avisados', ya); if (document.hidden) await notificar('FORMA', txt, id, ruta); else aviso(txt, { texto: 'Ver', fn: () => { location.hash = ruta; } }); }
}
