import { html, ic, hoy, mas, fecha, fCorta, fAnio, fLarga, mayus, uid, aviso, hoja, confirmar, opciones, num, esFecha, minutos, dec, plural, suma, media, vacio } from '../util.js';
import { D, perfil, ajustes, guardar, eliminar, ejOAusente, todasFotos } from '../datos.js';
import { PERIODOS, rango, resumen, completas, series, ejerciciosUsados, historial, records, metaDe } from '../logica.js';
import { barras, linea, activarGraficas } from '../graficas.js';
import { cabecera } from '../piezas.js';
let per = 'mes', atras = 0, met = {}, mCuerpo = 'peso';
const selector = () => html`<div class="ops ops-4" role="group" aria-label="Periodo">${Object.entries(PERIODOS).map(([k, t]) => html`<label><input type="radio" name="per" value="${k}" ${k === per ? 'checked' : ''}><span>${t}</span></label>`)}</div>`;
const navP = t => html`<div class="mes-c"><button type="button" class="b-ic" data-a="per" data-d="1" aria-label="Periodo anterior">${ic('atras')}</button><h2 aria-live="polite">${mayus(t)}</h2><button type="button" class="b-ic" data-a="per" data-d="-1" aria-label="Periodo siguiente" ${atras === 0 ? 'disabled' : ''}>${ic('sig')}</button></div>`;
const comunes = { per(b, p, re) { atras = Math.max(0, atras + +b.dataset.d); re(); } };
const oye = (el, re) => el.querySelectorAll('[name=per]').forEach(i => { i.onchange = () => { per = i.value; atras = 0; re(); }; });
const punto = (h, k) => ({ t: h.inicio ?? +fecha(h.fecha), v: h[k], et: fCorta(h.fecha), largo: fAnio(h.fecha) });
export const vProgreso = {
  html() {
    const R = rango(per, atras), P = rango(per, atras + 1), r = resumen(R.a, R.b), q = resumen(P.a, P.b), hay = r.completas + r.parciales + r.actividades > 0, S = D.sesiones.filter(s => s.fecha >= R.a && s.fecha < R.b).sort((a, b) => a.inicio - b.inicio), us = ejerciciosUsados(R.a, R.b);
    const comp = (t, v, w, f = dec) => { const d = Math.round((v - w) * 10) / 10; return html`<tr><th>${t}</th><td><b>${f(v)}</b></td><td>${f(w)}</td><td>${d === 0 ? 'igual' : `${d > 0 ? '+' : '−'}${f(Math.abs(d))}`}</td></tr>`; };
    const cubo = f => R.cubos.map(c => ({ et: c.et, largo: mayus(c.largo), v: f(c.a, c.b) })), A = (a, b) => D.actividades.filter(x => x.fecha >= a && x.fecha < b), esf = S.filter(s => s.cierre?.esfuerzo), iso = us.filter(u => ejOAusente(u.id).modo === 'tiempo' && ejOAusente(u.id).grupos[0] !== 'movilidad'), rep = us.filter(u => ejOAusente(u.id).modo === 'reps');
    return html`<div class="pag">${cabecera('Progreso')}${ajustes().modulos.cuerpo ? html`<a class="fila" href="#/cuerpo">${ic('perfil')}<span class="fila-t"><strong>Mi cuerpo</strong><small>Medidas y fotos, guardadas solo en este teléfono</small></span>${ic('sig', 20)}</a>` : ''}${selector()}${navP(R.titulo)}
    ${!hay ? vacio(D.sesiones.length || D.actividades.length ? 'Sin registros en este periodo' : 'Aquí verás tu evolución', D.sesiones.length || D.actividades.length ? 'Muévete a otro periodo para ver tus datos.' : 'Las gráficas aparecen con tu primer entrenamiento. Todo se calcula a partir de lo que registres.', D.sesiones.length ? '' : html`<a class="b b-pri" href="#/entrenar">Elegir rutina</a>`) : html`
    <dl class="cifras"><div><dd>${r.completas}</dd><dt>completos</dt></div><div><dd>${r.parciales}</dd><dt>parciales</dt></div><div><dd>${dec(r.frecuencia)}</dd><dt>por semana</dt></div></dl>
    ${r.semanas ? html`<p>Cumpliste tu objetivo en <b>${r.cumplidas} de ${plural(r.semanas, 'semana')}</b>.</p>` : ''}
    <section><h2>Entrenamientos completos</h2>${barras(cubo((a, b) => completas(a, b).length), { titulo: ['Periodo', 'Entrenamientos'], meta: per === 'mes' || per === 'trimestre' ? metaDe(R.b > hoy() ? hoy() : mas(R.b, -1)) : 0 })}${per === 'mes' || per === 'trimestre' ? html`<p class="nota">La línea punteada es tu objetivo semanal.</p>` : ''}</section>
    <section><h2>Minutos entrenados</h2>${barras(cubo((a, b) => minutos(suma(D.sesiones.filter(s => s.fecha >= a && s.fecha < b).map(s => s.activoMs)))), { titulo: ['Periodo', 'Minutos'], fmt: v => `${dec(v, 0)} min` })}</section>
    <section><h2>Comparado con el periodo anterior</h2><table class="comp"><thead><tr><th></th><th>Este</th><th>Anterior</th><th>Cambio</th></tr></thead><tbody>${comp('Completos', r.completas, q.completas)}${comp('Minutos', minutos(r.ms), minutos(q.ms))}${comp('Repeticiones', r.reps, q.reps)}${comp('Segundos isométricos', r.iso, q.iso)}${r.esfuerzo && q.esfuerzo ? comp('Esfuerzo medio', r.esfuerzo, q.esfuerzo) : ''}${comp('Minutos de cardio', r.minAct, q.minAct)}${comp('Kilómetros', r.km, q.km)}</tbody></table></section>
    ${esf.length ? html`<section><h2>Esfuerzo percibido</h2>${linea(esf.map(s => ({ t: s.inicio, v: s.cierre.esfuerzo, et: fCorta(s.fecha), largo: fAnio(s.fecha) })), { titulo: ['Sesión', 'Esfuerzo'], fmt: v => `${dec(v)} de 10` })}</section>` : ''}
    ${rep.length ? html`<section><h2>Fuerza por ejercicio</h2><p class="mut">Mejor serie al inicio y al final del periodo.</p>${rep.map(u => filaEj(u, ''))}</section>` : ''}
    ${iso.length ? html`<section><h2>Resistencia isométrica</h2>${iso.map(u => filaEj(u, ' s'))}</section>` : ''}
    ${r.actividades ? html`<section><h2>Resistencia: bicicleta, caminata y más</h2>${barras(cubo((a, b) => suma(A(a, b).map(x => x.min))), { titulo: ['Periodo', 'Minutos de actividad'], fmt: v => `${dec(v, 0)} min` })}${velocidad(R)}</section>` : ''}`}</div>`;
  },
  montar(el, p, re) { oye(el, re); activarGraficas(el); },
  desmontar() { atras = 0; },
  acciones: comunes,
};
const velocidad = R => { const v = D.actividades.filter(x => x.tipo === 'ciclismo' && x.km && x.fecha >= R.a && x.fecha < R.b).sort((a, b) => a.fecha < b.fecha ? -1 : 1); return v.length > 1 ? html`<h3>Velocidad media en bicicleta</h3>${linea(v.map(x => ({ t: +fecha(x.fecha), v: x.km / (x.min / 60), et: fCorta(x.fecha), largo: fAnio(x.fecha) })), { titulo: ['Fecha', 'km/h'], fmt: x => `${dec(x)} km/h` })}` : ''; };
const filaEj = (u, s) => { const a = u.h[0], b = u.h.at(-1); return html`<a class="fila" href="#/progreso/ejercicio/${u.id}"><span class="fila-t"><strong>${u.nombre}</strong><small>${dec(suma(u.h.map(x => x.total)))}${s || ' repeticiones'} en ${plural(u.h.length, 'sesión', 'sesiones')}</small></span><b class="cambio">${u.h.length > 1 ? `${a.mejor}${s} a ${b.mejor}${s}` : `${b.mejor}${s}`}${b.peso ? html`<small>${dec(b.peso)} kg</small>` : ''}</b>${ic('sig', 20)}</a>`; };
export const vHistEj = {
  html([id]) {
    const nom = D.sesiones.flatMap(s => s.series).find(x => x.ej === id)?.nombre, e = ejOAusente(id, nom), H = historial(id), R = rango(per, atras), h = historial(id, R.a, R.b), rc = records(id), s = e.modo === 'tiempo' ? ' s' : '';
    if (!H.length) return html`<div class="pag">${cabecera(e.nombre, '#atras')}${vacio('Sin registros todavía', 'Cuando completes este ejercicio en un entrenamiento verás aquí su evolución.')}</div>`;
    const M = { mejor: e.modo === 'tiempo' ? 'Mejor tiempo' : 'Mejor serie', total: 'Total', ...(rc.peso ? { peso: 'Peso', volumen: 'Volumen' } : {}) }, k = M[met[id]] ? met[id] : 'mejor', f = v => k === 'peso' || k === 'volumen' ? `${dec(v)} kg` : `${dec(v)}${s || ' repeticiones'}`;
    return html`<div class="pag">${cabecera(e.nombre, '#atras')}<section><h2>Récords personales</h2><dl class="cifras"><div><dd>${rc.mejor.mejor}<small>${s}</small></dd><dt>en una serie, ${fCorta(rc.mejor.fecha)}</dt></div><div><dd>${rc.total.total}<small>${s}</small></dd><dt>en una sesión, ${fCorta(rc.total.fecha)}</dt></div>${rc.peso ? html`<div><dd>${dec(rc.peso.peso)}<small> kg</small></dd><dt>peso, ${fCorta(rc.peso.fecha)}</dt></div>` : ''}</dl></section>
    ${selector()}${navP(R.titulo)}<div class="ops ops-4" role="group" aria-label="Medida">${Object.entries(M).map(([x, t]) => html`<label><input type="radio" name="met" value="${x}" ${x === k ? 'checked' : ''}><span>${t}</span></label>`)}</div>
    ${h.length ? html`${linea(h.map(x => punto(x, k)), { titulo: ['Fecha', M[k]], fmt: f })}${k === 'volumen' ? html`<p class="nota">Volumen: repeticiones por peso, sumadas en la sesión.</p>` : ''}` : vacio('Sin registros en este periodo', 'Muévete a otro periodo para ver la gráfica.')}
    <section><h2>Historial</h2>${[...H].reverse().slice(0, 60).map(x => html`<a class="fila" href="#/sesion/${x.sesion}"><span class="fila-t"><strong>${x.total}${s || ' repeticiones'}</strong><small>${mayus(fAnio(x.fecha))}, ${plural(x.series, 'serie')}, mejor ${x.mejor}${s}${x.peso ? `, ${dec(x.peso)} kg` : ''}</small></span>${ic('sig', 20)}</a>`)}</section>${e.ausente ? '' : html`<a class="b b-sec" href="#/ejercicio/${id}">Ver ficha del ejercicio</a>`}</div>`;
  },
  montar(el, p, re) { oye(el, re); activarGraficas(el); el.querySelectorAll('[name=met]').forEach(i => { i.onchange = () => { met[p[0]] = i.value; re(); }; }); },
  desmontar() { atras = 0; }, acciones: comunes,
};

/* ---------- Mi cuerpo ---------- */
const CAMPOS = { peso: ['Peso', 'kg', 20, 400], estatura: ['Estatura', 'cm', 80, 250], pecho: ['Pecho', 'cm', 30, 250], cintura: ['Cintura', 'cm', 30, 250], brazo: ['Brazos', 'cm', 10, 100], muslo: ['Muslos', 'cm', 20, 150] }, POSE = { frente: 'Frente', lado: 'Lado', espalda: 'Espalda' };
let urls = [];
const urlDe = b => { const u = URL.createObjectURL(b); urls.push(u); return u; };
export const vCuerpo = {
  html() {
    const L = [...D.cuerpo].sort((a, b) => a.fecha < b.fecha ? -1 : 1), con = Object.keys(CAMPOS).filter(k => L.some(x => x[k] != null)), k = con.includes(mCuerpo) ? mCuerpo : con[0], d = k ? L.filter(x => x[k] != null) : [];
    return html`<div class="pag">${cabecera('Mi cuerpo', '#atras')}<p class="entrada">Registra solo lo que te sirva. FORMA no fija objetivos de peso ni califica tus medidas.</p><button type="button" class="b b-pri" data-a="medir">${ic('mas', 20)} Añadir medición</button>
    ${k ? html`<section><h2>Evolución</h2><div class="ops" role="group" aria-label="Medida">${con.map(x => html`<label><input type="radio" name="mc" value="${x}" ${x === k ? 'checked' : ''}><span>${CAMPOS[x][0]}</span></label>`)}</div>${linea(d.map(x => ({ t: +fecha(x.fecha), v: x[k], et: fCorta(x.fecha), largo: fAnio(x.fecha) })), { titulo: ['Fecha', CAMPOS[k][0]], fmt: v => `${dec(v)} ${CAMPOS[k][1]}`, desdeCero: false })}${d.length > 1 ? html`<p>De ${dec(d[0][k])} a ${dec(d.at(-1)[k])} ${CAMPOS[k][1]} desde el ${fAnio(d[0].fecha)}.</p>` : ''}</section><section><h2>Mediciones</h2>${[...L].reverse().slice(0, 60).map(x => html`<button type="button" class="fila fila-b" data-a="medir" data-id="${x.id}"><span class="fila-t"><strong>${mayus(fAnio(x.fecha))}</strong><small>${Object.entries(CAMPOS).filter(([c]) => x[c] != null).map(([c, [t, u]]) => `${t} ${dec(x[c])} ${u}`).join(', ')}</small></span>${ic('editar', 20)}</button>`)}</section>` : vacio('Sin mediciones', 'La primera sirve como punto de partida para ver cambios con el tiempo.')}
    <section><h2>Fotos de progreso</h2><p class="mut">Se guardan solo en este navegador y no se envían a ningún servicio.</p><button type="button" class="b b-sec" data-a="foto">${ic('camara', 20)} Añadir foto</button><div data-fotos></div></section></div>`;
  },
  async montar(el, p, re) {
    activarGraficas(el); el.querySelectorAll('[name=mc]').forEach(i => { i.onchange = () => { mCuerpo = i.value; re(); }; });
    urls.forEach(URL.revokeObjectURL); urls = []; const F = (await todasFotos()).sort((a, b) => a.fecha < b.fecha ? -1 : 1), c = el.querySelector('[data-fotos]'); if (!F.length || !c.isConnected) return;
    F.forEach(f => { f.u = urlDe(f.blob); }); const op = (n, s) => html`<select name="${n}" aria-label="${n === 'fa' ? 'Foto anterior' : 'Foto posterior'}">${F.map((f, i) => html`<option value="${i}" ${i === s ? 'selected' : ''}>${fAnio(f.fecha)}, ${POSE[f.pose]?.toLowerCase() || ''}</option>`)}</select>`;
    const u = F.at(-1), a0 = Math.max(0, F.findIndex(f => f.pose === u.pose));
    c.innerHTML = html`${F.length > 1 ? html`<h3>Antes y después</h3><div class="ad-s">${op('fa', a0)}${op('fb', F.length - 1)}</div><div class="ad"><img data-b alt="Después"><img data-a2 alt="Antes"><i></i></div><input type="range" name="corte" min="0" max="100" value="50" aria-label="Deslizar entre antes y después">` : html`<p class="mut">Con una segunda foto podrás comparar el antes y el después.</p>`}<div class="fotos">${[...F].reverse().map(f => html`<button type="button" data-a="verFoto" data-id="${f.id}"><img src="${f.u}" alt="Foto del ${fAnio(f.fecha)}, ${POSE[f.pose]}" loading="lazy"><span>${fCorta(f.fecha)}</span></button>`)}</div>`;
    this.F = F; if (F.length > 1) { const q = s => c.querySelector(s), v = () => { q('[data-a2]').src = F[q('[name=fa]').value].u; q('[data-b]').src = F[q('[name=fb]').value].u; q('.ad').style.setProperty('--c', q('[name=corte]').value + '%'); }; c.addEventListener('input', v); v(); }
  },
  desmontar() { urls.forEach(URL.revokeObjectURL); urls = []; },
  acciones: {
    medir(b, p, re) {
      const x = D.cuerpo.find(y => y.id === b.dataset.id) || {}, h = hoja({ titulo: x.id ? 'Editar medición' : 'Nueva medición', clase: 'hoja-alta', cuerpo: html`<form class="form"><label class="campo"><span>Fecha</span><input type="date" name="fecha" max="${hoy()}" value="${x.fecha || hoy()}"></label><div class="dos">${Object.entries(CAMPOS).map(([k, [t, u, a, z]]) => html`<label class="campo"><span>${t} (${u})</span><input type="number" inputmode="decimal" step="0.1" min="${a}" max="${z}" name="${k}" value="${x[k] ?? ''}"></label>`)}</div><p class="nota">Mide siempre en el mismo lado y a la misma hora para comparar mejor.</p><div class="pila"><button type="button" class="b b-pri" data-a="ok">Guardar medición</button>${x.id ? html`<button type="button" class="b b-peligro" data-a="del">Eliminar</button>` : ''}</div></form>`,
        acciones: { ok: async () => { const f = h.el.querySelector('[name=fecha]').value, o = { id: x.id || uid(), fecha: f }; if (!esFecha(f) || f > hoy()) return aviso('La fecha no puede ser futura'); let n = 0; for (const [k, [t, u, a, z]] of Object.entries(CAMPOS)) { const i = h.el.querySelector(`[name=${k}]`), v = i.value === '' ? null : +i.value; if (i.validity.badInput || (v != null && !(v >= a && v <= z))) { i.focus(); return aviso(`${t}: escribe un valor entre ${a} y ${z} ${u}`); } o[k] = v; if (v != null) n++; } if (!n) return aviso('Escribe al menos una medida'); await guardar('cuerpo', o); h.cerrar(); re(); aviso('Medición guardada'); },
          del: async () => { if (await confirmar('Eliminar medición', 'No se puede deshacer.', 'Eliminar', true)) { await eliminar('cuerpo', x.id); h.cerrar(); re(); } } } });
    },
    foto(b, p, re) {
      const h = hoja({ titulo: 'Añadir foto', cuerpo: html`<form class="form"><label class="campo"><span>Foto</span><input type="file" name="foto" accept="image/*"></label><label class="campo"><span>Fecha</span><input type="date" name="fecha" max="${hoy()}" value="${hoy()}"></label><fieldset><legend>Posición</legend>${opciones('pose', POSE, 'frente')}</fieldset><button type="button" class="b b-pri" data-a="ok">Guardar foto</button></form>`, acciones: { ok: async x => {
        const f = h.el.querySelector('[name=foto]').files[0], d = h.el.querySelector('[name=fecha]').value; if (!f) return aviso('Elige una foto'); if (!esFecha(d) || d > hoy()) return aviso('La fecha no puede ser futura'); x.disabled = true;
        try { const m = await createImageBitmap(f, { imageOrientation: 'from-image' }), e = Math.min(1, 1600 / Math.max(m.width, m.height)), c = document.createElement('canvas'); c.width = Math.round(m.width * e); c.height = Math.round(m.height * e); c.getContext('2d').drawImage(m, 0, 0, c.width, c.height); const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .86)); if (!blob) throw 0; await guardar('fotos', { id: uid(), fecha: d, pose: h.el.querySelector('[name=pose]:checked').value, blob }); h.cerrar(); re(); aviso('Foto guardada en este teléfono'); }
        catch (er) { x.disabled = false; aviso(er?.name === 'QuotaExceededError' ? 'No queda espacio. Borra fotos antiguas o libera memoria.' : 'No se pudo leer esa imagen. Prueba con JPG o PNG.'); } } } });
    },
    verFoto(b, p, re) { const f = vCuerpo.F.find(x => x.id === b.dataset.id), h = hoja({ titulo: mayus(fAnio(f.fecha)), clase: 'hoja-alta', cuerpo: html`<img class="foto-g" src="${f.u}" alt="Foto de progreso"><button type="button" class="b b-peligro" data-a="del">Eliminar foto</button>`, acciones: { del: async () => { if (await confirmar('Eliminar foto', 'Se borrará de este teléfono. No se puede deshacer.', 'Eliminar', true)) { await eliminar('fotos', f.id); h.cerrar(); re(); } } } }); },
  },
};
