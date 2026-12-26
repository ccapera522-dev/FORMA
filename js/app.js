import { html, ic, hojas, aviso } from './util.js';
import { abrir, perfil, ajustes, D } from './datos.js';
import { vInicio } from './vistas/inicio.js';
import { vEntrenar, vRutina, vEditor, vBiblioteca, vEjercicio } from './vistas/entrenar.js';
import { vJugador, vSesion } from './vistas/sesion.js';
import { vProgreso, vHistEj, vCuerpo } from './vistas/progreso.js';
import { vCalendario } from './vistas/calendario.js';
import { vPerfil, vBienestar, vReglas, vAsistentes, vRespaldo, vAvisos, vAjustes, bienvenida } from './vistas/perfil.js';
import { registrar } from './instalar.js';
import { revisarRecordatorios } from './avisos.js';

const RUTAS = [
  [/^inicio$/, vInicio, 'inicio'], [/^entrenar$/, vEntrenar, 'entrenar'], [/^rutina\/([^/]+)$/, vRutina, 'entrenar'], [/^rutina\/([^/]+)\/editar$/, vEditor, 'entrenar'], [/^biblioteca(?:\/([a-z]+))?$/, vBiblioteca, 'entrenar'], [/^ejercicio\/([^/]+)$/, vEjercicio, 'entrenar'],
  [/^sesion$/, vJugador], [/^sesion\/([^/]+)$/, vSesion, 'calendario'], [/^progreso$/, vProgreso, 'progreso'], [/^progreso\/ejercicio\/([^/]+)$/, vHistEj, 'progreso'], [/^cuerpo$/, vCuerpo, 'progreso'], [/^calendario(?:\/([\d-]+))?$/, vCalendario, 'calendario'],
  [/^perfil$/, vPerfil, 'perfil'], [/^bienestar$/, vBienestar, 'perfil'], [/^reglas$/, vReglas, 'perfil'], [/^asistentes$/, vAsistentes, 'perfil'], [/^respaldo$/, vRespaldo, 'perfil'], [/^avisos$/, vAvisos, 'perfil'], [/^ajustes$/, vAjustes, 'perfil']];
const NAV = { inicio: 'Inicio', entrenar: 'Entrenar', progreso: 'Progreso', calendario: 'Calendario', perfil: 'Perfil' };
const main = document.getElementById('main'), nav = document.getElementById('nav');
let vista = null, params = [], saltos = 0;

function pinta(nueva) {
  const y = scrollY, r = document.createElement('div'); r.className = 'raiz';
  try { r.innerHTML = vista.html(params); } catch (e) { console.error(e); r.innerHTML = html`<div class="pag"><header class="cab"><h1>No se pudo abrir esta pantalla</h1></header><p>Tus datos siguen guardados. Vuelve al inicio e inténtalo de nuevo.</p><a class="b b-pri" href="#/inicio">Ir al inicio</a></div>`; }
  main.replaceChildren(r); Promise.resolve(vista.montar?.(r, params, re)).catch(e => { console.error(e); aviso('Una parte de esta pantalla no cargó'); });
  scrollTo(0, nueva ? 0 : y); if (nueva && saltos > 1) r.querySelector('h1')?.focus({ preventScroll: true });
}
const re = () => { if (vista) pinta(false); };
function ruta() {
  const h = decodeURIComponent(location.hash.replace(/^#\/?/, '')) || 'inicio'; let m, R = RUTAS.find(([x]) => (m = h.match(x))); if (!R) { location.replace('#/inicio'); return; }
  for (const x of [...hojas]) x.el.close();
  vista?.desmontar?.(); vista = R[1]; params = m.slice(1); saltos++;
  document.body.classList.toggle('sin-nav', !!vista.sinNav && !!D.kv.activa);
  nav.innerHTML = html`${Object.entries(NAV).map(([k, t]) => html`<a href="#/${k}" ${R[2] === k ? html`aria-current="page"` : ''}>${ic(k)}<span>${t}</span></a>`)}`;
  pinta(true);
}
/* Un solo escuchador: data-a="acción" se resuelve en la hoja abierta o en la vista */
document.addEventListener('click', async ev => {
  const p = ev.target.closest('[data-paso]');
  if (p) { const i = p.parentElement.querySelector('input'), s = +i.step || 1, v = Math.min(+i.max, Math.max(+i.min || 0, (parseFloat(i.value) || 0) + s * +p.dataset.paso)); i.value = Math.round(v * 100) / 100; i.dispatchEvent(new Event('change', { bubbles: true })); return; }
  const a = ev.target.closest('a[href="#atras"]'); if (a) { ev.preventDefault(); if (saltos > 1) history.back(); else location.hash = '#/inicio'; return; }
  const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return; const h = hojas.find(x => x.el.contains(b)), f = (h ? h.acciones : vista?.acciones)?.[b.dataset.a]; if (!f) return;
  try { await f(b, params, re); } catch (e) { console.error(e); aviso(e?.name === 'QuotaExceededError' ? 'No queda espacio en el teléfono. Libera memoria e inténtalo de nuevo.' : 'No se pudo completar la acción. Inténtalo de nuevo.'); }
});
addEventListener('submit', ev => ev.preventDefault());
addEventListener('click', ev => { if (ev.target.closest('[data-recarga]')) location.reload(); });
addEventListener('hashchange', ruta);
addEventListener('forma-instalable', () => { if (vista === vPerfil) re(); });
(async () => {
  try { await abrir(); } catch (e) { console.error(e); main.innerHTML = html`<div class="pag"><header class="cab"><h1>No se pudieron abrir tus datos</h1></header><p>${e?.message?.startsWith('Hay otra') ? e.message : 'El navegador bloqueó el almacenamiento. Si estás en modo incógnito, abre FORMA en una ventana normal; si no, reinicia Chrome.'}</p><button class="b b-pri" data-recarga>Reintentar</button></div>`; return; }
  registrar(); ruta(); if (!perfil().listo) bienvenida(re);
  setInterval(revisarRecordatorios, 30000); setTimeout(revisarRecordatorios, 1500); document.addEventListener('visibilitychange', () => { if (!document.hidden) revisarRecordatorios(); });
  /* Al volver otro día, refresca el inicio */
  let d = new Date().toDateString(); document.addEventListener('visibilitychange', () => { const n = new Date().toDateString(); if (!document.hidden && n !== d && vista === vInicio) { d = n; re(); } });
})();
