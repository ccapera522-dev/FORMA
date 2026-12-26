/* Piezas compartidas entre vistas */
import { html, ic, crudo } from './util.js';
import { animar, pintar, mapaMusculos } from './figura.js';
import { ANIM } from './animaciones.js';
import { ejOAusente } from './datos.js';
import { NIVEL, MUSCULOS } from './ejercicios.js';
export const cabecera = (titulo, atras, extra) => html`<header class="cab">${atras ? html`<a class="b-ic" href="${atras}" aria-label="Volver">${ic('atras')}</a>` : ''}<h1 tabindex="-1">${titulo}</h1>${extra || ''}</header>`;
export const mini = e => e.anim && ANIM[e.anim] ? html`<canvas class="mini" data-mini="${e.id}" aria-hidden="true"></canvas>` : html`<span class="mini mini-no" aria-hidden="true">${ic('entrenar')}</span>`;
export const cant = (i, e = ejOAusente(i.ej)) => `${i.valor} ${e.modo === 'tiempo' ? 's' : i.valor === 1 ? 'repetición' : 'repeticiones'}`;
export const musculos = e => { const f = l => (l || []).map(m => MUSCULOS[m]).filter(Boolean).join(', '); return { pri: f(e.pri), sec: f(e.sec) }; };
/* Escena animada. Si no hay demostración, se dice explícitamente. */
export const escena = (e, control) => e.anim && ANIM[e.anim] ? html`<div class="escena"><canvas data-fig="${e.id}" role="img" aria-label="Demostración animada de ${e.nombre}"></canvas><p class="fase" aria-hidden="true"></p></div>${control ? html`<div class="ops ops-3" role="group" aria-label="Demostración"><label><input type="radio" name="demo" value="inicio"><span>Inicio</span></label><label><input type="radio" name="demo" value="bucle"><span>Movimiento</span></label><label><input type="radio" name="demo" value="final"><span>${ANIM[e.anim].fijo ? 'Sostén' : 'Final'}</span></label></div>` : ''}` : html`<div class="escena escena-no"><p>Demostración no disponible para este ejercicio.</p></div>`;
export function montarFiguras(r) {
  const io = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { io.unobserve(x.target); const e = ejOAusente(x.target.dataset.mini); pintar(x.target, e.anim, mapaMusculos(e), ANIM[e.anim].fin ?? .5); } }), { rootMargin: '200px' });
  r.querySelectorAll('canvas[data-mini]').forEach(c => io.observe(c));
  r.querySelectorAll('canvas[data-fig]').forEach(c => {
    const e = ejOAusente(c.dataset.fig), f = c.parentElement.querySelector('.fase'), a = animar(c, e, n => { if (f) f.textContent = e.fases[n] || ''; });
    c.ctrl = a; const g = c.parentElement.nextElementSibling; g?.querySelectorAll?.('input[name=demo]').forEach(i => { i.checked = i.value === a.actual; i.onchange = () => a.modo(i.value); });
  });
}
export const nivel = e => NIVEL[e.nivel];
export const lista = l => html`<ul class="puntos">${l.map(x => html`<li>${x}</li>`)}</ul>`;
export const pasosL = l => html`<ol class="pasos">${l.map(x => html`<li>${x}</li>`)}</ol>`;
