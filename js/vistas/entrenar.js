/* Rutinas, editor, biblioteca y fichas */
import { html, ic, uid, hoy, aviso, hoja, confirmar, paso, opciones, num, plural, DIAS, mayus, vacio, dec, esFecha, relativa, mas } from '../util.js';
import { D, rutina, ejercicio, ejOAusente, catalogo, guardar, eliminar, perfil, ponKV } from '../datos.js';
import { GRUPOS, EQUIPO, NIVEL, CALENTAMIENTO, ESTIRAMIENTO } from '../ejercicios.js';
import { duracionEstimada, semanaPlan, conVigencia, planDe, historial, records, proximo } from '../logica.js';
import { cabecera, mini, cant, escena, montarFiguras, musculos, nivel, lista, pasosL } from '../piezas.js';
import { comenzar } from './sesion.js';

const diasDe = id => Object.entries(semanaPlan()).filter(([, r]) => r === id).map(([d]) => +d);
const diasTxt = id => { const d = diasDe(id); return d.length ? mayus(d.map(x => DIAS[x]).join(', ').replace(/, ([^,]*)$/, ' y $1')) : 'Sin día fijo'; };

export const vEntrenar = {
  html() {
    const px = proximo();
    return html`<div class="pag">${cabecera('Entrenar')}
    <section>${D.rutinas.map(r => html`<a class="rut" href="#/rutina/${r.id}"><span class="rut-m">${r.ejercicios[0] ? mini(ejOAusente(r.ejercicios[0].ej)) : ''}</span><span class="fila-t"><strong>${r.nombre}</strong><small>${duracionEstimada(r)} min, ${plural(r.ejercicios.length, 'ejercicio')}</small><small class="${px?.rutina.id === r.id ? 'ac' : ''}">${px?.rutina.id === r.id ? `Próxima: ${relativa(px.fecha)}` : diasTxt(r.id)}</small></span>${ic('sig', 20)}</a>`)}</section>
    <div class="pila"><button type="button" class="b b-sec" data-a="nueva">${ic('mas', 20)} Crear rutina</button></div>
    <section><h2>Biblioteca</h2><p class="mut">${catalogo().length} ejercicios con ficha técnica.</p><div class="grupos">${Object.entries(GRUPOS).map(([k, n]) => html`<a href="#/biblioteca/${k}">${n}<span>${catalogo().filter(e => e.grupos.includes(k)).length}</span></a>`)}</div><a class="b b-sec" href="#/biblioteca">Ver toda la biblioteca</a></section></div>`;
  },
  montar: montarFiguras,
  acciones: {
    nueva() {
      const h = hoja({ titulo: 'Crear rutina', cuerpo: html`<button type="button" class="b b-pri" data-a="cero">Empezar desde cero</button><h3>Para un grupo muscular</h3><p class="mut">FORMA propone ejercicios de la biblioteca que puedes hacer con lo que tienes en casa. Después los ajustas.</p><div class="grupos">${Object.entries(GRUPOS).map(([k, n]) => html`<button type="button" data-a="grupo" data-g="${k}">${n}</button>`)}</div>`, acciones: {
        cero() { nuevaRutina({}); h.cerrar(); }, grupo(b) { const g = b.dataset.g, l = catalogo().filter(e => e.grupos.includes(g) && ['ninguno', 'mochila', 'silla', 'pared', 'botellas'].includes(e.equipo) && e.nivel < 3).sort((x, y) => (y.grupos[0] === g) - (x.grupos[0] === g)).slice(0, 6); nuevaRutina({ nombre: GRUPOS[g], enfoque: [g], vueltas: g === 'movilidad' ? 1 : 3, calentamiento: g === 'movilidad' ? [] : structuredClone(CALENTAMIENTO), ejercicios: l.map(nuevoItem) }); h.cerrar(); } } });
    },
  },
};
const nuevoItem = e => ({ ej: e.id, valor: e.valor, series: 1, peso: 0, descanso: null });
let borr = null;
function nuevaRutina(x) { borr = { id: uid(), nombre: '', descripcion: '', enfoque: [], vueltas: 2, descanso: 30, descansoVuelta: 75, calentamiento: structuredClone(CALENTAMIENTO), ejercicios: [], estiramiento: [], ...x, nueva: true }; location.hash = `#/rutina/${borr.id}/editar`; }

let vHoy = {};
export const vRutina = {
  html([id]) {
    const r = rutina(id); if (!r) return html`<div class="pag">${cabecera('Rutina no encontrada', '#/entrenar')}</div>`; const v = vHoy[id] || r.vueltas;
    const sec = (t, l) => l?.length ? html`<section><h2>${t}</h2>${l.map(i => { const e = ejOAusente(i.ej); return html`<a class="fila" href="#/ejercicio/${i.ej}">${mini(e)}<span class="fila-t"><strong>${e.nombre}</strong><small>${i.series > 1 ? i.series + ' series de ' : ''}${cant(i, e)}${i.peso ? ` con ${dec(i.peso)} kg` : ''}</small></span>${ic('sig', 20)}</a>`; })}</section>` : '';
    return html`<div class="pag pag-fija">${cabecera(r.nombre, '#/entrenar', html`<a class="b-ic" href="#/rutina/${id}/editar" aria-label="Editar rutina">${ic('editar')}</a><button type="button" class="b-ic" data-a="mas" aria-label="Más opciones"><svg class="ic" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10 3h4v4h-4zM10 10h4v4h-4zM10 17h4v4h-4z"/></svg></button>`)}
    ${r.descripcion ? html`<p class="entrada">${r.descripcion}</p>` : ''}
    <fieldset class="form"><legend>Vueltas de hoy</legend>${opciones('vueltas', { 1: 1, 2: 2, 3: 3, 4: 4, ...(v > 4 ? { [v]: v } : {}) }, v)}</fieldset>
    <p class="mut" data-est>${estTxt(r, v)}</p>
    <button type="button" class="fila fila-b" data-a="programar">${ic('calendario')}<span class="fila-t"><strong>Programación</strong><small>${diasTxt(id)}</small></span>${ic('sig', 20)}</button>
    ${sec('Calentamiento', r.calentamiento)}${sec('Ejercicios', r.ejercicios)}${sec('Estiramiento', r.estiramiento)}
    <div class="fija"><button type="button" class="b b-pri" data-a="ir">${ic('play')} Comenzar</button></div></div>`;
  },
  montar(el, [id]) { montarFiguras(el); el.querySelectorAll('[name=vueltas]').forEach(i => { i.onchange = () => { vHoy[id] = +i.value; el.querySelector('[data-est]').textContent = estTxt(rutina(id), +i.value); }; }); },
  desmontar() { vHoy = {}; },
  acciones: {
    ir(b, [id]) { comenzar(id, vHoy[id]); },
    programar(b, [id], re) {
      const s = semanaPlan(), h = hoja({ titulo: 'Programar rutina', cuerpo: html`<fieldset><legend>Cada semana</legend>${opciones('d', Object.fromEntries(Object.entries(DIAS).map(([n, t]) => [n, mayus(t.slice(0, 3))])), diasDe(id).map(String), true)}<p class="nota">Si un día ya tiene otra rutina, esta la sustituye. ${Object.entries(s).filter(([, r]) => r !== id && rutina(r)).map(([d, r]) => `${mayus(DIAS[d])}: ${rutina(r).nombre}.`).join(' ')}</p></fieldset><button type="button" class="b b-pri" data-a="sem">Guardar días</button><h3>O en una fecha concreta</h3><label class="campo"><span>Fecha</span><input type="date" name="f" min="${hoy()}" value="${hoy()}"></label><button type="button" class="b b-sec" data-a="fec">Programar esa fecha</button>`,
        acciones: { sem: async () => { const m = [...h.el.querySelectorAll('[name=d]:checked')].map(x => +x.value), n = Object.fromEntries(Object.entries(s).filter(([, r]) => r !== id)); m.forEach(d => { n[d] = id; }); await ponKV('perfil', { ...perfil(), planes: conVigencia(perfil().planes, { semana: n }) }); h.cerrar(); re(); aviso('Programación guardada'); },
          fec: async () => { const f = h.el.querySelector('[name=f]').value; if (!esFecha(f) || f < hoy()) return aviso('Elige una fecha de hoy en adelante'); const p = planDe(f); if (p.rutinas.includes(id)) return aviso('Esa fecha ya tiene esta rutina'); await guardar('dias', { id: f, rutinas: [...p.rutinas, id], descanso: false }); h.cerrar(); aviso('Rutina programada'); } } });
    },
    mas(b, [id]) {
      const r = rutina(id), h = hoja({ titulo: r.nombre, cuerpo: html`<div class="pila"><button type="button" class="b b-sec" data-a="dup">${ic('copiar', 20)} Duplicar</button><button type="button" class="b b-peligro" data-a="del">${ic('borrar', 20)} Eliminar</button></div>`, acciones: {
        dup: async () => { const n = { ...structuredClone(r), id: uid(), nombre: `${r.nombre} (copia)`.slice(0, 60), creada: Date.now() }; await guardar('rutinas', n); h.cerrar(); aviso('Rutina duplicada'); location.hash = '#/rutina/' + n.id; },
        del: async () => { if (D.rutinas.length === 1) return aviso('Necesitas al menos una rutina. Crea otra antes de eliminar esta.'); if (!await confirmar('Eliminar rutina', 'Dejará de aparecer en tu calendario. Los entrenamientos que ya hiciste con ella se conservan.', 'Eliminar', true)) return; await eliminar('rutinas', id); await ponKV('perfil', { ...perfil(), planes: conVigencia(perfil().planes, { semana: Object.fromEntries(Object.entries(semanaPlan()).filter(([, x]) => x !== id)) }) }); h.cerrar(); aviso('Rutina eliminada'); location.replace('#/entrenar'); } } });
    },
  },
};
const estTxt = (r, v) => `Unos ${duracionEstimada({ ...r, vueltas: v })} minutos. ${r.descanso} s entre ejercicios y ${r.descansoVuelta} s entre vueltas.`;

/* ---------- editor ---------- */
const SEC = { calentamiento: 'Calentamiento', ejercicios: 'Ejercicios', estiramiento: 'Estiramiento' };
let abierto = null;
export const vEditor = {
  html([id]) {
    if (borr?.id !== id) { const r = rutina(id); if (!r) return html`<div class="pag">${cabecera('Rutina no encontrada', '#/entrenar')}</div>`; borr = structuredClone(r); abierto = null; }
    const b = borr, fila = (s, i, k, n) => { const e = ejOAusente(i.ej), ab = abierto === s + k; return html`<div class="ed ${ab ? 'ed-a' : ''}"><div class="fila"><button type="button" class="ed-t" data-a="abre" data-k="${s + k}" aria-expanded="${String(ab)}">${mini(e)}<span class="fila-t"><strong>${e.nombre}</strong><small>${i.series > 1 ? i.series + ' series de ' : ''}${cant(i, e)}${i.peso ? ` con ${dec(i.peso)} kg` : ''}</small></span></button><button type="button" class="b-ic" data-a="mueve" data-s="${s}" data-k="${k}" data-d="-1" aria-label="Subir ${e.nombre}" ${k === 0 ? 'disabled' : ''}>${ic('sube')}</button><button type="button" class="b-ic" data-a="mueve" data-s="${s}" data-k="${k}" data-d="1" aria-label="Bajar ${e.nombre}" ${k === n - 1 ? 'disabled' : ''}>${ic('baja')}</button></div>
      ${ab ? html`<div class="ed-c"><div class="campo-p"><span>${e.modo === 'tiempo' ? 'Segundos' : 'Repeticiones'}${e.porLado ? ' (total)' : ''}</span>${paso(`${s}.${k}.valor`, i.valor, { min: 1, max: 3600, salto: e.modo === 'tiempo' ? 5 : 1, etiqueta: 'cantidad' })}</div>${s === 'ejercicios' ? html`<div class="campo-p"><span>Series por vuelta</span>${paso(`${s}.${k}.series`, i.series || 1, { min: 1, max: 10, etiqueta: 'series' })}</div>${e.conPeso ? html`<div class="campo-p"><span>Peso</span>${paso(`${s}.${k}.peso`, i.peso || 0, { max: 300, salto: .5, suf: 'kg', etiqueta: 'peso' })}</div>` : ''}<div class="campo-p"><span>Descanso después</span>${paso(`${s}.${k}.descanso`, i.descanso ?? b.descanso, { max: 600, salto: 5, suf: 's', etiqueta: 'descanso' })}</div>` : ''}<button type="button" class="b b-peligro" data-a="quita" data-s="${s}" data-k="${k}">Quitar de la rutina</button></div>` : ''}</div>`; };
    return html`<div class="pag pag-fija">${cabecera(b.nueva ? 'Nueva rutina' : 'Editar rutina', b.nueva ? '#/entrenar' : '#/rutina/' + id)}<form class="form">
    <label class="campo"><span>Nombre</span><input name="nombre" maxlength="60" value="${b.nombre}" required></label><label class="campo"><span>Descripción (opcional)</span><input name="descripcion" maxlength="300" value="${b.descripcion || ''}"></label>
    <fieldset><legend>Grupos musculares (opcional)</legend>${opciones('enfoque', GRUPOS, b.enfoque || [], true)}</fieldset>
    <div class="campo-p"><span>Vueltas</span>${paso('vueltas', b.vueltas, { min: 1, max: 10, etiqueta: 'vueltas' })}</div><div class="campo-p"><span>Descanso entre ejercicios</span>${paso('descanso', b.descanso, { max: 600, salto: 5, suf: 's', etiqueta: 'descanso entre ejercicios' })}</div><div class="campo-p"><span>Descanso entre vueltas</span>${paso('descansoVuelta', b.descansoVuelta, { max: 600, salto: 5, suf: 's', etiqueta: 'descanso entre vueltas' })}</div></form>
    ${Object.entries(SEC).map(([s, t]) => html`<section><h2>${t}</h2>${(b[s] || []).map((i, k, l) => fila(s, i, k, l.length))}<div class="pila-h"><button type="button" class="b b-sec" data-a="anade" data-s="${s}">${ic('mas', 20)} Añadir</button>${s !== 'ejercicios' && !b[s]?.length ? html`<button type="button" class="b b-sec" data-a="base" data-s="${s}">Usar ${s === 'calentamiento' ? 'calentamiento de 5 min' : 'estiramiento base'}</button>` : ''}</div></section>`)}
    <p class="nota">Los cambios se aplican a los próximos entrenamientos. Tu historial no se modifica.</p><button type="button" class="b b-txt" data-a="descarta">Descartar cambios</button>
    <div class="fija"><button type="button" class="b b-pri" data-a="guarda">Guardar rutina</button></div></div>`;
  },
  montar(el) {
    montarFiguras(el);
    const f = ev => { const t = ev.target, n = t.name; if (!n || !borr) return; const p = n.split('.'); if (p.length === 3) { const mn = +t.min || 0, mx = +t.max; borr[p[0]][p[1]][p[2]] = p[2] === 'peso' ? num(t.value, mn, mx, mn) : Math.round(num(t.value, mn, mx, mn)); } else if (n === 'enfoque') borr.enfoque = [...el.querySelectorAll('[name=enfoque]:checked')].map(x => x.value); else if (['vueltas', 'descanso', 'descansoVuelta'].includes(n)) borr[n] = Math.round(num(t.value, +t.min || 0, +t.max, +t.min || 0)); else borr[n] = t.value; };
    el.addEventListener('input', f); el.addEventListener('change', f); this.q = () => { el.removeEventListener('input', f); el.removeEventListener('change', f); };
  },
  desmontar() { this.q?.(); },
  acciones: {
    abre(b, p, re) { abierto = abierto === b.dataset.k ? null : b.dataset.k; re(); },
    mueve(b, p, re) { const l = borr[b.dataset.s], k = +b.dataset.k, j = k + +b.dataset.d; [l[k], l[j]] = [l[j], l[k]]; abierto = null; re(); },
    quita(b, p, re) { borr[b.dataset.s].splice(+b.dataset.k, 1); abierto = null; re(); },
    base(b, p, re) { borr[b.dataset.s] = structuredClone(b.dataset.s === 'calentamiento' ? CALENTAMIENTO : ESTIRAMIENTO); re(); },
    anade(b, p, re) { elegir(e => { (borr[b.dataset.s] ||= []).push(nuevoItem(e)); re(); aviso(`${e.nombre} añadido`); }, b.dataset.s === 'ejercicios' ? borr.enfoque?.[0] : 'movilidad'); },
    descarta(b, [id]) { const n = borr.nueva; borr = null; location.replace(n ? '#/entrenar' : '#/rutina/' + id); },
    async guarda(b, [id]) { borr.nombre = borr.nombre.trim(); if (!borr.nombre) { document.querySelector('[name=nombre]').focus(); return aviso('Escribe un nombre para la rutina'); } if (!borr.ejercicios.length) return aviso('Añade al menos un ejercicio'); const { nueva, ...r } = borr; await guardar('rutinas', { creada: Date.now(), ...r, editada: Date.now() }); borr = null; aviso('Rutina guardada'); location.replace('#/rutina/' + id); },
  },
};
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const filtra = (q, g, n, eq) => catalogo().filter(e => (!q || norm(e.nombre).includes(norm(q))) && (!g || e.grupos.includes(g)) && (!n || e.nivel === +n) && (!eq || e.equipo === eq)).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
const sel = (n, t, o, v) => html`<label class="sel"><span class="oculto">${t}</span><select name="${n}"><option value="">${t}</option>${Object.entries(o).map(([k, x]) => html`<option value="${k}" ${k === String(v || '') ? 'selected' : ''}>${x}</option>`)}</select></label>`;
const filtros = g => html`<div class="filtros"><label class="busca">${ic('buscar', 20)}<input type="search" name="q" placeholder="Buscar ejercicio" aria-label="Buscar ejercicio"></label>${sel('g', 'Músculo', GRUPOS, g)}${sel('n', 'Nivel', NIVEL)}${sel('eq', 'Equipo', EQUIPO)}</div><div data-lista></div>`;
function montaFiltros(el, fila) { const L = el.querySelector('[data-lista]'), v = n => el.querySelector(`.filtros [name=${n}]`).value, f = () => { const l = filtra(v('q'), v('g'), v('n'), v('eq')); L.innerHTML = l.length ? html`<p class="mut">${plural(l.length, 'ejercicio')}</p>${l.map(fila)}` : vacio('Sin resultados', 'Prueba con menos filtros o crea tu propio ejercicio.'); montarFiguras(L); }; let pre = v('g'); el.querySelector('.filtros').addEventListener('input', ev => { if (ev.target.name === 'q' && pre) el.querySelector('.filtros [name=g]').value = ''; pre = ''; f(); }); f(); }
function elegir(cb, g) { const h = hoja({ titulo: 'Añadir ejercicio', clase: 'hoja-alta', cuerpo: filtros(g), montar: el => montaFiltros(el, e => html`<button type="button" class="fila fila-b" data-a="pon" data-id="${e.id}">${mini(e)}<span class="fila-t"><strong>${e.nombre}</strong><small>${nivel(e)}, ${EQUIPO[e.equipo].toLowerCase()}</small></span>${ic('mas', 20)}</button>`), acciones: { pon: b => { cb(ejercicio(b.dataset.id)); h.cerrar(); } } }); }

/* ---------- biblioteca ---------- */
export const vBiblioteca = {
  html([g]) { return html`<div class="pag">${cabecera('Biblioteca', '#/entrenar', html`<button type="button" class="b-ic" data-a="nuevo" aria-label="Nuevo ejercicio">${ic('mas')}</button>`)}${filtros(g)}</div>`; },
  montar(el) { montaFiltros(el, e => html`<a class="fila" href="#/ejercicio/${e.id}">${mini(e)}<span class="fila-t"><strong>${e.nombre}</strong><small>${e.grupos.map(x => GRUPOS[x]).join(', ')}</small><small>${nivel(e)}, ${EQUIPO[e.equipo]?.toLowerCase()}</small></span>${ic('sig', 20)}</a>`); },
  acciones: { nuevo() { formEj(); } },
};
const lineas = s => s.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 8);
function formEj(e, re) {
  const h = hoja({ titulo: e ? 'Editar ejercicio' : 'Nuevo ejercicio', clase: 'hoja-alta', cuerpo: html`<form class="form"><label class="campo"><span>Nombre</span><input name="nombre" maxlength="80" value="${e?.nombre || ''}"></label><fieldset><legend>Grupos musculares</legend>${opciones('grupos', GRUPOS, e?.grupos || [], true)}</fieldset><fieldset><legend>Se mide en</legend>${opciones('modo', { reps: 'Repeticiones', tiempo: 'Segundos' }, e?.modo || 'reps')}</fieldset><div class="campo-p"><span>Cantidad inicial</span>${paso('valor', e?.valor || 10, { min: 1, max: 3600, etiqueta: 'cantidad inicial' })}</div><fieldset><legend>Dificultad</legend>${opciones('nivel', NIVEL, e?.nivel || 1)}</fieldset><label class="campo"><span>Equipo</span><select name="equipo">${Object.entries(EQUIPO).map(([k, t]) => html`<option value="${k}" ${k === e?.equipo ? 'selected' : ''}>${t}</option>`)}</select></label><label class="marca"><input type="checkbox" name="conPeso" ${e?.conPeso ? 'checked' : ''}><span>Registrar peso</span></label><label class="marca"><input type="checkbox" name="porLado" ${e?.porLado ? 'checked' : ''}><span>La cantidad suma ambos lados</span></label><label class="campo"><span>Instrucciones, una por línea</span><textarea name="pasos" rows="4">${(e?.pasos || []).join('\n')}</textarea></label><label class="campo"><span>Errores frecuentes, uno por línea</span><textarea name="errores" rows="3">${(e?.errores || []).join('\n')}</textarea></label><p class="nota">Los ejercicios propios no tienen demostración animada.</p><button type="button" class="b b-pri" data-a="ok">Guardar ejercicio</button></form>`,
    acciones: { ok: async () => { const q = n => h.el.querySelector(`[name=${n}]`), nombre = q('nombre').value.trim(), grupos = [...h.el.querySelectorAll('[name=grupos]:checked')].map(x => x.value); if (!nombre) { q('nombre').focus(); return aviso('Escribe un nombre'); } if (!grupos.length) return aviso('Elige al menos un grupo muscular');
      const n = { anim: null, pri: [], sec: [], fases: [], facil: [], dificil: [], ...e, id: e?.id || 'propio-' + uid(), nombre, grupos, equipo: q('equipo').value, nivel: +h.el.querySelector('[name=nivel]:checked').value, modo: h.el.querySelector('[name=modo]:checked').value, valor: Math.round(num(q('valor').value, 1, 3600, 10)), conPeso: q('conPeso').checked, porLado: q('porLado').checked, pasos: lineas(q('pasos').value), errores: lineas(q('errores').value), propio: true };
      await guardar('ejercicios', n); h.cerrar(); aviso('Ejercicio guardado'); re ? re() : location.hash = '#/ejercicio/' + n.id; } } });
}
export const vEjercicio = {
  html([id]) {
    const e = ejercicio(id); if (!e) return html`<div class="pag">${cabecera('Ejercicio no encontrado', '#/biblioteca')}<p>Es posible que lo hayas eliminado.</p></div>`; const m = musculos(e), rc = records(id);
    const v = (l, t) => l.length ? html`<section><h2>${t}</h2>${l.map(ejercicio).filter(Boolean).map(x => html`<a class="fila" href="#/ejercicio/${x.id}">${mini(x)}<span class="fila-t"><strong>${x.nombre}</strong><small>${nivel(x)}</small></span>${ic('sig', 20)}</a>`)}</section>` : '';
    return html`<div class="pag pag-fija">${cabecera(e.nombre, '#atras', e.propio ? html`<button type="button" class="b-ic" data-a="edita" aria-label="Editar ejercicio">${ic('editar')}</button><button type="button" class="b-ic" data-a="borra" aria-label="Eliminar ejercicio">${ic('borrar')}</button>` : '')}
    ${escena(e, true)}<dl class="ficha"><div><dt>Dificultad</dt><dd>${nivel(e)}</dd></div><div><dt>Equipo</dt><dd>${EQUIPO[e.equipo]}</dd></div><div><dt>Grupos</dt><dd>${e.grupos.map(x => GRUPOS[x]).join(', ')}</dd></div>${m.pri ? html`<div><dt><i class="mus-1"></i>Trabaja</dt><dd>${mayus(m.pri)}</dd></div>` : ''}${m.sec ? html`<div><dt><i class="mus-2"></i>Ayudan</dt><dd>${mayus(m.sec)}</dd></div>` : ''}</dl>
    ${e.pasos.length ? html`<section><h2>Cómo hacerlo</h2>${pasosL(e.pasos)}</section>` : ''}${e.errores.length ? html`<section><h2>Errores frecuentes</h2>${lista(e.errores)}</section>` : ''}
    ${rc ? html`<section><h2>Tu historial</h2><a class="fila" href="#/progreso/ejercicio/${id}"><span class="fila-t"><strong>Mejor serie: ${rc.mejor.mejor}${e.modo === 'tiempo' ? ' s' : ''}</strong><small>${plural(historial(id).length, 'sesión', 'sesiones')} con este ejercicio</small></span>${ic('sig', 20)}</a></section>` : ''}
    ${v(e.facil, 'Más sencillo')}${v(e.dificil, 'Más exigente')}<div class="fija"><button type="button" class="b b-pri" data-a="anade">${ic('mas', 20)} Añadir a una rutina</button></div></div>`;
  },
  montar: montarFiguras,
  acciones: {
    anade(b, [id]) { const e = ejercicio(id), h = hoja({ titulo: 'Añadir a una rutina', cuerpo: html`${D.rutinas.map(r => html`<button type="button" class="fila fila-b" data-a="pon" data-id="${r.id}"><span class="fila-t"><strong>${r.nombre}</strong><small>${plural(r.ejercicios.length, 'ejercicio')}${r.ejercicios.some(x => x.ej === id) ? '. Ya lo incluye' : ''}</small></span>${ic('mas', 20)}</button>`)}`, acciones: { pon: async x => { const r = structuredClone(rutina(x.dataset.id)); r.ejercicios.push(nuevoItem(e)); await guardar('rutinas', r); if (borr?.id === r.id) borr = null; h.cerrar(); aviso(`Añadido a ${r.nombre}`); } } }); },
    edita(b, [id], re) { formEj(ejercicio(id), re); },
    async borra(b, [id]) { const u = D.rutinas.filter(r => ['calentamiento', 'ejercicios', 'estiramiento'].some(s => (r[s] || []).some(x => x.ej === id))); if (u.length) return aviso(`Quítalo antes de: ${u.map(r => r.nombre).join(', ')}`); if (await confirmar('Eliminar ejercicio', 'Sale de la biblioteca. Los registros anteriores se conservan.', 'Eliminar', true)) { await eliminar('ejercicios', id); location.replace('#/biblioteca'); } },
  },
};
