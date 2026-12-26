/* Utilidades: plantillas con escape automático, fechas locales, avisos y hojas modales. */
class Crudo { constructor(s) { this.s = s; } toString() { return this.s; } }
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = s => String(s).replace(/[&<>"']/g, c => ESC[c]);
export const crudo = s => new Crudo(s);
const val = v => v == null || v === false || v === true ? '' : v instanceof Crudo ? v.s : Array.isArray(v) ? v.map(val).join('') : esc(v);
/* html`...` escapa todo valor interpolado, salvo otros fragmentos html`...` */
export const html = (t, ...v) => new Crudo(t.reduce((a, s, i) => a + s + (i < v.length ? val(v[i]) : ''), ''));

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
export const num = (v, min, max, def = min) => { const n = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def; };
export const suma = a => a.reduce((x, y) => x + y, 0);
export const media = a => a.length ? suma(a) / a.length : null;
export const plural = (n, s, p = s + 's') => `${n} ${n === 1 ? s : p}`;
export const dec = (n, d = 1) => n == null ? '' : new Intl.NumberFormat('es-CO', { maximumFractionDigits: d }).format(n);

/* ---- fechas: siempre 'AAAA-MM-DD' en hora local ---- */
const p2 = n => String(n).padStart(2, '0');
export const clave = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const hoy = () => clave();
export const fecha = k => { const [a, m, d] = k.split('-').map(Number); return new Date(a, m - 1, d, 12); };
export const mas = (k, n) => { const d = fecha(k); d.setDate(d.getDate() + n); return clave(d); };
export const dia = k => fecha(k).getDay() || 7; // 1 = lunes … 7 = domingo
export const lunes = k => mas(k, 1 - dia(k));
export const difDias = (a, b) => Math.round((fecha(b) - fecha(a)) / 864e5);
export const esFecha = k => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k) && clave(fecha(k)) === k;
export const DIAS = { 1: 'lunes', 2: 'martes', 3: 'miércoles', 4: 'jueves', 5: 'viernes', 6: 'sábado', 7: 'domingo' };
const fmt = o => { const f = new Intl.DateTimeFormat('es-CO', o); return k => f.format(typeof k === 'string' ? fecha(k) : k); };
export const fLarga = fmt({ weekday: 'long', day: 'numeric', month: 'long' });
export const fCorta = fmt({ day: 'numeric', month: 'short' });
export const fMes = fmt({ month: 'long', year: 'numeric' });
export const fAnio = fmt({ day: 'numeric', month: 'short', year: 'numeric' });
export const fMesCorto = fmt({ month: 'short' });
export const fHora = fmt({ hour: 'numeric', minute: '2-digit' });
export const relativa = k => { const d = difDias(hoy(), k); return d === 0 ? 'hoy' : d === 1 ? 'mañana' : d === -1 ? 'ayer' : d > 1 && d < 7 ? `el ${DIAS[dia(k)]}` : d < 0 && d > -7 ? `hace ${-d} días` : fLarga(k); };
export const mayus = s => s ? s[0].toUpperCase() + s.slice(1) : '';
export const reloj = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${p2(s % 60)}`; };
export const minutos = ms => Math.round(ms / 60000);

/* ---- iconos propios, trazo de 2 px ---- */
const I = {
  inicio: '<path d="M4 11 12 4l8 7v9H4z"/><path d="M10 20v-5h4v5"/>', entrenar: '<path d="M2 12h3M19 12h3M6 7v10M9 9v6M15 9v6M18 7v10M9 12h6"/>',
  progreso: '<path d="M4 20V13M10 20V9M16 20V4M21 20H3"/>', calendario: '<path d="M4 6h16v14H4zM4 11h16M8 3v5M16 3v5"/>', perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-6 8-6s7 1 8 6"/>',
  atras: '<path d="m14 5-7 7 7 7"/>', sig: '<path d="m10 5 7 7-7 7"/>', cerrar: '<path d="M5 5l14 14M19 5 5 19"/>', mas: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>',
  play: '<path d="M8 5v14l11-7z" fill="currentColor"/>', pausa: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', saltar: '<path d="M6 5v14l9-7zM18 5v14"/>', prev: '<path d="M18 5v14l-9-7zM6 5v14"/>',
  ok: '<path d="m5 13 4 4L19 7"/>', editar: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', copiar: '<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>', borrar: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  sube: '<path d="m6 14 6-6 6 6"/>', baja: '<path d="m6 10 6 6 6-6"/>', bici: '<circle cx="5.5" cy="16" r="3.8"/><circle cx="18.5" cy="16" r="3.8"/><path d="M5.5 16 9 9h6l3.5 7M9 9l3.5 7L15 9M14 6h2l-1 3M12.500 16h-7"/>', caminar: '<circle cx="13" cy="4" r="1.800"/><path d="m9 21 2-6 3 2 1 4M11 15l1-6-3 1-1 3M12 9l3 3h3"/>',
  otro: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.5"/>', compartir: '<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/>', bajar: '<path d="M12 4v11M8 11l4 4 4-4M5 20h14"/>', alerta: '<path d="M12 4 2 20h20zM12 10v5M12 17v.5"/>', buscar: '<circle cx="11" cy="11" r="6"/><path d="m16 16 5 5"/>', luna: '<path d="M19 14A8 8 0 1 1 10 5a6.500 6.500 0 0 0 9 9z"/>', camara: '<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
};
export const ic = (n, t = 24) => crudo(`<svg class="ic" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${I[n] || ''}</svg>`);

/* ---- avisos y hojas ---- */
let tTost;
export function aviso(texto, accion) {
  const el = document.getElementById('aviso'); clearTimeout(tTost);
  el.innerHTML = html`<span>${texto}</span>${accion ? html`<button type="button">${accion.texto}</button>` : ''}`;
  el.hidden = false; if (accion) el.querySelector('button').onclick = () => { el.hidden = true; accion.fn(); };
  if (el.showPopover) { try { el.hidePopover(); } catch {} try { el.showPopover(); } catch {} }
  if (!accion?.fijo) tTost = setTimeout(() => { el.hidden = true; }, accion ? 7000 : 3600);
}
export const hojas = [];
export function hoja({ titulo, cuerpo, acciones = {}, montar, alCerrar, clase = '' }) {
  const d = document.createElement('dialog'); d.className = 'hoja ' + clase; d.setAttribute('aria-label', titulo);
  d.innerHTML = html`<div class="hoja-c"><header><h2>${titulo}</h2><button type="button" class="b-ic" data-cerrar aria-label="Cerrar">${ic('cerrar')}</button></header><div class="hoja-b">${cuerpo}</div></div>`;
  document.body.append(d); const previo = document.activeElement;
  const h = { el: d, acciones, cerrar: v => { h.valor = v; d.close(); }, cuerpo: c => { d.querySelector('.hoja-b').innerHTML = c; montar?.(d, h); } };
  d.addEventListener('close', () => { hojas.splice(hojas.indexOf(h), 1); d.remove(); previo?.isConnected && previo.focus?.({ preventScroll: true }); alCerrar?.(h.valor); });
  d.addEventListener('click', ev => { if (ev.target === d || ev.target.closest('[data-cerrar]')) d.close(); });
  d.showModal(); hojas.push(h); montar?.(d, h); return h;
}
export const confirmar = (titulo, texto, boton, peligro) => new Promise(r => {
  const h = hoja({ titulo, cuerpo: html`<p>${texto}</p><div class="pila"><button type="button" class="b ${peligro ? 'b-peligro' : 'b-pri'}" data-a="si">${boton}</button><button type="button" class="b b-sec" data-cerrar>Cancelar</button></div>`, acciones: { si: () => h.cerrar(true) }, alCerrar: v => r(!!v) });
});

/* ---- componentes de formulario ---- */
export const paso = (nombre, valor, { min = 0, max = 999, salto = 1, etiqueta, suf = '', extra = '' } = {}) => html`<div class="paso"><button type="button" data-paso="-1" aria-label="Menos ${etiqueta || nombre}">${ic('menos', 20)}</button><label><input name="${nombre}" type="number" inputmode="decimal" value="${valor}" min="${min}" max="${max}" step="${salto}" aria-label="${etiqueta || nombre}" ${crudo(extra)}><span>${suf}</span></label><button type="button" data-paso="1" aria-label="Más ${etiqueta || nombre}">${ic('mas', 20)}</button></div>`;
export const opciones = (nombre, ops, actual, multi) => html`<div class="ops" role="group">${Object.entries(ops).map(([v, t]) => html`<label><input type="${multi ? 'checkbox' : 'radio'}" name="${nombre}" value="${v}" ${(multi ? actual?.includes(v) : String(actual) === v) ? 'checked' : ''}><span>${t}</span></label>`)}</div>`;
export const vacio = (t, d, accion) => html`<div class="vacio"><p class="vacio-t">${t}</p><p>${d}</p>${accion || ''}</div>`;
export function descargar(nombre, contenido, tipo) {
  const u = URL.createObjectURL(contenido instanceof Blob ? contenido : new Blob([contenido], { type: tipo })), a = document.createElement('a');
  a.href = u; a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000);
}
export async function copiar(t) {
  try { await navigator.clipboard.writeText(t); } catch {
    const a = document.createElement('textarea'); a.value = t; (hojas.at(-1)?.el || document.body).append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); if (!ok) { aviso('No se pudo copiar. Selecciona el texto y cópialo a mano.'); return false; }
  } aviso('Copiado'); return true;
}
