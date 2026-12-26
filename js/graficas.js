/* Gráficas SVG propias: una sola escala, tooltip táctil y tabla equivalente. */
import { html, crudo, dec, esc } from './util.js';
const W = 340;
const techo = m => { if (m <= 0) return 1; const p = 10 ** Math.floor(Math.log10(m)), k = m / p; return (k <= 1 ? 1 : k <= 2 ? 2 : k <= 4 ? 4 : k <= 5 ? 5 : k <= 8 ? 8 : 10) * p; };
const marco = (svg, titulo, datos, fmt) => html`<figure class="graf"><div class="g-tip" aria-live="polite"></div>${crudo(svg)}<details><summary>Ver tabla</summary><table><thead><tr><th>${titulo[0]}</th><th>${titulo[1]}</th></tr></thead><tbody>${datos.map(d => html`<tr><td>${d.largo || d.et}</td><td>${fmt(d.v)}</td></tr>`)}</tbody></table></details></figure>`;
const rejilla = (max, y, fmt) => [0, .5, 1].map(k => `<line x1="34" x2="${W}" y1="${y(max * k)}" y2="${y(max * k)}" class="g-r"/><text x="28" y="${y(max * k) + 4}" text-anchor="end">${esc(fmt(max * k))}</text>`).join('');
const eje = v => dec(v, 1);
export function barras(datos, { titulo = ['Periodo', 'Valor'], fmt = v => dec(v), alto = 170, meta } = {}) {
  const max = techo(Math.max(meta || 0, ...datos.map(d => d.v))), b = alto - 24, y = v => b - (v / max) * (b - 10), pasoX = (W - 40) / datos.length, an = Math.min(24, pasoX - 3);
  const s = datos.map((d, i) => { const x = 40 + pasoX * i + (pasoX - an) / 2, h = b - y(d.v), r = Math.min(3, h); return `<g class="gz" data-i="${i}" data-t="${esc(d.largo || d.et)}: ${esc(fmt(d.v))}"><rect x="${40 + pasoX * i}" y="0" width="${pasoX}" height="${alto}" fill="transparent"/>${d.v > 0 ? `<path class="g-b" d="M${x} ${b}V${y(d.v) + r}q0 ${-r} ${r} ${-r}h${an - 2 * r}q${r} 0 ${r} ${r}V${b}z"/>` : ''}<text x="${x + an / 2}" y="${alto - 6}" text-anchor="middle">${esc(d.et)}</text></g>`; }).join('');
  return marco(`<svg viewBox="0 0 ${W} ${alto}" role="img" aria-label="${esc(titulo[1])} por ${esc(titulo[0].toLowerCase())}">${rejilla(max, y, eje)}${meta ? `<line x1="40" x2="${W}" y1="${y(meta)}" y2="${y(meta)}" class="g-meta"/>` : ''}${s}</svg>`, titulo, datos, fmt);
}
/* datos: [{t: número creciente, v, et, largo}] */
export function linea(datos, { titulo = ['Fecha', 'Valor'], fmt = v => dec(v), alto = 170, desdeCero = true } = {}) {
  const vs = datos.map(d => d.v), hi = Math.max(...vs), lo = Math.min(...vs); let min = 0, max = techo(hi);
  if (!desdeCero) { const m = Math.max(1, (hi - lo) * .25); min = Math.floor(lo - m); max = Math.ceil(hi + m); }
  const b = alto - 24, y = v => b - ((v - min) / (max - min)) * (b - 12), t0 = datos[0].t, t1 = datos.at(-1).t, x = d => datos.length === 1 ? (W + 40) / 2 : 48 + ((d.t - t0) / (t1 - t0 || 1)) * (W - 60);
  const P = datos.map(d => [x(d), y(d.v)]), zona = i => { const a = i ? (P[i - 1][0] + P[i][0]) / 2 : 34, c = i < P.length - 1 ? (P[i][0] + P[i + 1][0]) / 2 : W; return `x="${a}" width="${Math.max(1, c - a)}"`; };
  const ejes = [0, .5, 1].map(k => { const v = min + (max - min) * k; return `<line x1="34" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="g-r"/><text x="28" y="${y(v) + 4}" text-anchor="end">${esc(eje(v))}</text>`; }).join('');
  return marco(`<svg viewBox="0 0 ${W} ${alto}" role="img" aria-label="${esc(titulo[1])} por ${esc(titulo[0].toLowerCase())}">${ejes}<polyline class="g-l" points="${P.map(p => p.join()).join(' ')}"/>${datos.map((d, i) => `<g class="gz" data-i="${i}" data-t="${esc(d.largo || d.et)}: ${esc(fmt(d.v))}"><rect ${zona(i)} y="0" height="${alto}" fill="transparent"/><circle class="g-p" cx="${P[i][0]}" cy="${P[i][1]}" r="${datos.length > 30 ? 2.5 : 4}"/></g>`).join('')}<text x="40" y="${alto - 6}">${esc(datos[0].et)}</text>${datos.length > 1 ? `<text x="${W}" y="${alto - 6}" text-anchor="end">${esc(datos.at(-1).et)}</text>` : ''}</svg>`, titulo, datos, fmt);
}
export function activarGraficas(r) {
  r.querySelectorAll('.graf').forEach(f => { const tip = f.querySelector('.g-tip'), svg = f.querySelector('svg');
    const ve = e => { const g = e.target.closest?.('.gz'); if (!g) return; f.querySelector('.gz.on')?.classList.remove('on'); g.classList.add('on'); tip.textContent = g.dataset.t; };
    svg.addEventListener('pointermove', ve); svg.addEventListener('pointerdown', ve);
    svg.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { f.querySelector('.gz.on')?.classList.remove('on'); tip.textContent = ''; } }); });
}
