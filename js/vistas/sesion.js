/* Modo entrenamiento, cierre y detalle de sesión */
import { html, ic, uid, hoy, reloj, minutos, aviso, hoja, confirmar, paso, opciones, num, fLarga, mayus, dec, plural, clave } from '../util.js';
import { D, rutina, ejercicio, ejOAusente, ponKV, guardar, eliminar, cerrarSesion, ajustes, pedirPersistencia } from '../datos.js';
import { pasosDe, recordsDe, series } from '../logica.js';
import { senal, desbloquear, pantalla, notificar } from '../avisos.js';
import { escena, montarFiguras, musculos, nivel, lista, pasosL, cabecera } from '../piezas.js';

let S = null, raiz = null, reloj1 = null, ultimo = 0, guardado = 0, cuenta = -1, recien = false;
const FASE = { calentamiento: 'Calentamiento', estiramiento: 'Estiramiento' };
const persiste = () => { S.visto = Date.now(); return ponKV('activa', S).catch(() => aviso('No se pudo guardar el avance. Revisa el espacio libre del teléfono.')); };
const act = () => S.pasos[S.i];
const queda = () => S.t ? (S.t.fin ? Math.max(0, S.t.fin - Date.now()) : S.t.queda) : 0;
const crono = (tipo, seg) => { S.t = { tipo, total: seg * 1000, queda: seg * 1000, fin: S.pausa ? null : Date.now() + seg * 1000 }; cuenta = -1; };

export async function comenzar(id, vueltas) {
  desbloquear(); const r = rutina(id); if (!r) return;
  if (D.kv.activa) { const v = await confirmar('Ya tienes un entrenamiento en curso', `Si empiezas otro, se guardará "${D.kv.activa.rutina.nombre}" como sesión parcial con lo que hayas registrado.`, 'Guardar y empezar otro'); if (!v) return; S = D.kv.activa; const s = armar({}); if (s.series.some(x => !x.saltado)) await cerrarSesion(s); }
  const q = { ...structuredClone(r), vueltas: vueltas || r.vueltas };
  S = { id: uid(), rutina: { id: r.id, nombre: r.nombre, vueltas: q.vueltas }, pasos: pasosDe(q), i: 0, res: {}, inicio: Date.now(), fecha: hoy(), activoMs: 0, pausa: false, t: null, fase: 'entreno' };
  await persiste(); pedirPersistencia(); recien = true; location.hash = '#/sesion';
}
function registrar(x) { S.res[S.i] = { peso: act().peso || 0, saltado: false, ...x }; }
function avanzar() {
  S.i++; S.t = null;
  if (S.i >= S.pasos.length) { S.fase = 'cierre'; S.i = S.pasos.length - 1; senal('cierre'); pantalla(false); }
  else { const p = act(); if (p.tipo === 'descanso') crono('descanso', p.seg); else if (p.modo === 'tiempo' && p.fase !== 'principal' && S.pasos[S.i - 1]?.fase === p.fase) crono('prep', ajustes().prep); }
  persiste(); pinta();
}
function armar(cierre) {
  const ser = S.pasos.map((p, i) => p.tipo === 'trabajo' && S.res[i] ? { ej: p.ej, nombre: p.nombre, modo: p.modo, fase: p.fase, vuelta: p.vuelta, serie: p.serie, objetivo: p.objetivo, ...S.res[i] } : null).filter(Boolean);
  const pr = S.pasos.map((p, i) => [p, S.res[i]]).filter(([p]) => p.tipo === 'trabajo' && p.fase === 'principal'), ok = pr.every(([, r]) => r && !r.saltado && r.hecho > 0);
  return { id: S.id, rutinaId: S.rutina.id, nombre: S.rutina.nombre, fecha: S.fecha, inicio: S.inicio, fin: S.visto || Date.now(), activoMs: S.activoMs, estado: ok ? 'completa' : 'parcial', vueltasPlan: S.rutina.vueltas, vueltas: Math.max(0, ...ser.filter(x => x.fase === 'principal' && !x.saltado).map(x => x.vuelta)), seriesPlan: pr.length, series: ser, cierre };
}
function tic() {
  if (!S || S.fase !== 'entreno') return; const n = Date.now(), d = n - ultimo; ultimo = n;
  if (!S.pausa && d > 0) S.activoMs += Math.min(d, 600000);
  const total = raiz.querySelector('[data-total]'); if (total) total.textContent = reloj(S.activoMs / 1000);
  if (S.t) {
    const q = queda(), s = Math.ceil(q / 1000), el = raiz.querySelector('[data-t]'); if (el && el.textContent !== reloj(s)) el.textContent = reloj(s);
    const b = raiz.querySelector('[data-barra]'); if (b) b.style.transform = `scaleX(${S.t.total ? q / S.t.total : 0})`;
    if (!S.pausa && s <= 3 && s > 0 && s !== cuenta) { cuenta = s; senal('cuenta'); }
    if (!S.pausa && q <= 0) {
      if (S.t.tipo === 'descanso') { senal('fin'); if (document.hidden && ajustes().avisoDescanso) { const p = S.pasos[S.i + 1]; notificar('Descanso terminado', p ? `Sigue: ${p.nombre}` : 'Continúa cuando quieras', 'descanso', '#/sesion'); } return avanzar(); }
      if (S.t.tipo === 'prep') { senal('inicio'); crono('ejercicio', act().objetivo); persiste(); return pinta(); }
      senal('fin'); registrar({ hecho: act().objetivo }); return avanzar();
    }
  }
  if (n - guardado > 4000) { guardado = n; persiste(); }
}
function pausar(v) {
  if (v === S.pausa) return; if (v && S.t) { S.t.queda = queda(); S.t.fin = null; } if (!v && S.t) S.t.fin = Date.now() + S.t.queda;
  S.pausa = v; ultimo = Date.now(); pantalla(!v); persiste(); pinta();
}
const alOcultar = () => { if (!S) return; if (document.hidden) persiste(); else { ultimo = Math.max(ultimo, Date.now() - 600000); if (!S.pausa && S.fase === 'entreno') pantalla(true); tic(); } };
const alSalir = () => { if (S) persiste(); };

const progreso = () => { const t = S.pasos.filter(p => p.tipo === 'trabajo').length, h = S.pasos.slice(0, S.i).filter(p => p.tipo === 'trabajo').length; return { t, h }; };
function anterior() { for (let k = S.i - 1; k >= 0; k--) if (S.pasos[k].tipo === 'trabajo') return k; return -1; }
const objetivoTxt = p => p.modo === 'tiempo' ? `${p.objetivo} s` : `${p.objetivo} repeticiones`;

function pinta() {
  if (!raiz) return; if (S.fase === 'cierre') { raiz.innerHTML = vistaCierre(); return; }
  const p = act(), g = progreso(), desc = p.tipo === 'descanso', w = desc ? S.pasos[S.i + 1] : p, e = ejOAusente(w.ej, w.nombre), prevI = anterior(), pv = desc ? S.pasos[prevI] : null, rv = desc ? S.res[prevI] : null;
  const corre = S.t && S.t.tipo !== 'descanso', donde = w.fase === 'principal' ? `Vuelta ${w.vuelta} de ${S.rutina.vueltas}${w.series > 1 ? `, serie ${w.serie} de ${w.series}` : ''}` : FASE[w.fase];
  raiz.innerHTML = html`<div class="jug ${desc ? 'jug-desc' : ''}">
    <header class="jug-c"><button type="button" class="b-ic" data-a="terminar" aria-label="Finalizar entrenamiento">${ic('cerrar')}</button><p><strong>${donde}</strong><span data-total>${reloj(S.activoMs / 1000)}</span></p><button type="button" class="b-ic" data-a="tecnica" aria-label="Técnica y variantes">${ic('info')}</button></header>
    <progress max="${g.t}" value="${g.h}" aria-label="Progreso: ${g.h} de ${g.t}"></progress>
    ${escena(e)}
    <div class="jug-t">${desc ? html`<p class="jug-sig">Descansa. Sigue ${w.nombre}, ${objetivoTxt(w)}</p>` : html`<h1 tabindex="-1">${w.nombre}</h1><p class="mut">${nivel(e)}${musculos(e).pri ? `. ${mayus(musculos(e).pri)}` : ''}</p>`}</div>
    <div class="jug-n">${S.t ? html`<p class="gig" data-t role="timer">${reloj(Math.ceil(queda() / 1000))}</p><div class="barra"><i data-barra></i></div>${S.t.tipo === 'prep' ? html`<p class="mut">Prepárate</p>` : ''}` : p.modo === 'tiempo' ? html`<p class="gig">${reloj(p.objetivo)}</p>` : html`<p class="mut">Objetivo: ${p.objetivo}${p.porLado ? `, ${dec(p.objetivo / 2)} por lado` : ''}</p>${paso('hecho', S.res[S.i]?.hecho ?? p.objetivo, { max: 999, etiqueta: 'repeticiones hechas', extra: 'class=grande' })}`}
      ${!desc && p.conPeso ? html`<div class="jug-peso"><span>Peso</span>${paso('peso', S.res[S.i]?.peso ?? p.peso ?? 0, { max: 300, salto: .5, suf: 'kg', etiqueta: 'peso en kilos' })}</div>` : ''}
      ${desc && rv && !rv.saltado ? html`<div class="jug-peso"><span>Hiciste en ${pv.nombre}</span>${paso('ajuste', rv.hecho, { max: 3600, suf: pv.modo === 'tiempo' ? 's' : '', etiqueta: `lo hecho en ${pv.nombre}` })}</div>` : ''}</div>
    <footer class="jug-p"><button type="button" class="b-ic" data-a="atras" aria-label="Ejercicio anterior" ${prevI < 0 ? 'disabled' : ''}>${ic('prev')}</button>
      ${S.pausa ? html`<button type="button" class="b b-pri" data-a="reanudar">${ic('play')} Reanudar</button>` : desc ? html`<button type="button" class="b b-sec" data-a="mas15">+15 s</button><button type="button" class="b b-pri" data-a="seguir">Continuar</button>` : p.modo === 'tiempo' && !S.t ? html`<button type="button" class="b b-pri" data-a="arrancar">${ic('play')} Iniciar</button>` : html`<button type="button" class="b b-pri" data-a="completar">${ic('ok')} Completar</button>`}
      ${!S.pausa ? html`<button type="button" class="b-ic" data-a="pausar" aria-label="Pausar">${ic('pausa')}</button>` : ''}${desc ? '' : html`<button type="button" class="b-ic" data-a="saltar" aria-label="Saltar ejercicio">${ic('saltar')}</button>`}</footer></div>`;
  montarFiguras(raiz); if (S.pausa) raiz.querySelector('canvas[data-fig]')?.ctrl?.pausar(true); tic0();
}
const tic0 = () => { const b = raiz.querySelector('[data-barra]'); if (b && S.t) b.style.transform = `scaleX(${queda() / S.t.total})`; };
const lee = n => raiz.querySelector(`[name=${n}]`)?.value;

const acciones = {
  arrancar() { desbloquear(); const n = ajustes().prep; n > 0 ? crono('prep', n) : crono('ejercicio', act().objetivo); persiste(); pinta(); },
  completar() { desbloquear(); const p = act(); if (p.modo === 'tiempo') { const h = S.t?.tipo === 'ejercicio' ? Math.round((S.t.total - queda()) / 1000) : 0; if (!h) return acciones.saltar(); registrar({ hecho: h, peso: num(lee('peso'), 0, 300, 0) }); }
    else { const h = Math.round(num(lee('hecho'), 0, 999, 0)); if (!h) return acciones.saltar(); registrar({ hecho: h, peso: num(lee('peso'), 0, 300, 0) }); const w = S.res[S.i].peso; S.pasos.forEach((q, k) => { if (k > S.i && q.ej === p.ej && q.conPeso) q.peso = w; }); } avanzar(); },
  saltar() { S.res[S.i] = { hecho: 0, peso: 0, saltado: true }; do { S.i++; } while (S.i < S.pasos.length && act().tipo === 'descanso'); S.i--; avanzar(); },
  atras() { const k = anterior(); if (k < 0) return; S.i = k; S.t = null; persiste(); pinta(); },
  pausar() { pausar(true); }, reanudar() { desbloquear(); pausar(false); }, seguir() { avanzar(); },
  mas15() { S.t.fin ? S.t.fin += 15000 : S.t.queda += 15000; S.t.total = Math.max(S.t.total, queda()); cuenta = -1; persiste(); tic0(); },
  tecnica() {
    const p = act(), w = p.tipo === 'descanso' ? S.pasos[S.i + 1] : p, e = ejOAusente(w.ej, w.nombre), era = S.pausa; pausar(true); const m = musculos(e), v = (l, t) => l.length ? html`<h3>${t}</h3>${l.map(ejercicio).filter(Boolean).map(x => html`<div class="fila"><span class="fila-t"><strong>${x.nombre}</strong><small>${nivel(x)}</small></span><button type="button" class="b b-sec b-ch" data-a="usar" data-id="${x.id}">Usar hoy</button></div>`)}` : '';
    const h = hoja({ titulo: e.nombre, cuerpo: html`${m.pri ? html`<p><b>Trabaja:</b> ${m.pri}${m.sec ? `. Ayudan: ${m.sec}` : ''}.</p>` : ''}${e.pasos.length ? html`<h3>Cómo hacerlo</h3>${pasosL(e.pasos)}` : html`<p>Este ejercicio no tiene instrucciones.</p>`}${e.errores.length ? html`<h3>Errores frecuentes</h3>${lista(e.errores)}` : ''}${v(e.facil, 'Más sencillo')}${v(e.dificil, 'Más exigente')}`,
      acciones: { usar: b => { const x = ejercicio(b.dataset.id); S.pasos.forEach((q, k) => { if (k >= S.i && q.tipo === 'trabajo' && q.ej === w.ej && q.fase === w.fase) Object.assign(q, { ej: x.id, nombre: x.nombre, objetivo: x.modo === q.modo ? q.objetivo : x.valor, modo: x.modo, conPeso: x.conPeso, porLado: x.porLado, peso: 0 }); }); if (S.t && S.t.tipo !== 'descanso') S.t = null; persiste(); aviso('Cambio aplicado solo a esta sesión'); h.cerrar(); } }, alCerrar: () => { if (S) era ? pinta() : pausar(false); } });
  },
  terminar() {
    const era = S.pausa; pausar(true); const hay = Object.values(S.res).some(r => !r.saltado); let ok = false;
    const h = hoja({ titulo: 'Finalizar entrenamiento', cuerpo: html`<p>${hay ? 'Lo que has registrado se guardará, aunque la sesión quede parcial.' : 'Todavía no has registrado ningún ejercicio.'}</p><div class="pila">${hay ? html`<button type="button" class="b b-pri" data-a="fin">Finalizar y valorar</button>` : ''}<button type="button" class="b b-sec" data-cerrar>Seguir entrenando</button><button type="button" class="b b-sec" data-a="luego">Salir y continuar después</button><button type="button" class="b b-peligro" data-a="desc">Descartar sesión</button></div>`,
      acciones: { fin: () => { ok = true; S.fase = 'cierre'; S.t = null; persiste(); h.cerrar(); pinta(); }, luego: () => { ok = true; h.cerrar(); location.hash = '#/inicio'; }, desc: async () => { if (hay && !await confirmar('Descartar sesión', 'Se perderán las repeticiones registradas en este entrenamiento.', 'Descartar', true)) return; ok = true; S = null; await ponKV('activa', null); h.cerrar(); location.hash = '#/inicio'; } }, alCerrar: () => { if (!ok && S && !era) pausar(false); } });
  },
  async guardarCierre() { const s = armar(leerCierre(raiz)); try { await cerrarSesion(s); } catch { return aviso('No se pudo guardar la sesión. Libera espacio e inténtalo de nuevo; tus datos siguen aquí.'); } S = null; pantalla(false); aviso(s.estado === 'completa' ? 'Sesión completa guardada' : 'Sesión parcial guardada'); location.replace('#/sesion/' + s.id); },
  volver() { S.fase = 'entreno'; S.pausa = true; S.t = null; persiste(); pinta(); },
};
const uno = n => Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, i + 1]));
function camposCierre(c, ejs) {
  return html`<fieldset><legend>Esfuerzo percibido</legend>${opciones('esfuerzo', uno(10), c.esfuerzo)}<p class="nota extremos"><span>1, muy suave</span><span>10, máximo</span></p></fieldset>
  <fieldset><legend>Nivel de energía</legend>${opciones('energia', uno(5), c.energia)}<p class="nota extremos"><span>1, sin energía</span><span>5, con mucha</span></p></fieldset>
  <fieldset><legend>Dificultad general</legend>${opciones('dificultad', { fácil: 'Fácil', adecuada: 'Adecuada', difícil: 'Difícil' }, c.dificultad)}</fieldset>
  <fieldset><legend>Técnica</legend>${opciones('tecnica', { buena: 'Buena', regular: 'Regular', mala: 'La perdí' }, c.tecnica)}</fieldset>
  <fieldset><legend>Molestias físicas</legend>${opciones('dolor', { no: 'Ninguna', si: 'Sí, tuve' }, c.dolor ? (c.dolor.hay ? 'si' : 'no') : '')}<div class="si-dolor"><label class="campo"><span>Zona</span><input name="zona" maxlength="80" value="${c.dolor?.zona || ''}" placeholder="Por ejemplo, hombro derecho"></label><p class="nota">Marca los ejercicios en los que apareció. Si el dolor es intenso o persiste, detente y consulta a un profesional de la salud.</p>${opciones('dolorEj', Object.fromEntries(ejs), c.dolor?.ejercicios, true)}</div></fieldset>
  <label class="campo"><span>Comentarios</span><textarea name="notas" rows="3" maxlength="1000">${c.notas || ''}</textarea></label>`;
}
function leerCierre(r) { const v = n => r.querySelector(`[name=${n}]:checked`)?.value, d = v('dolor'); return { esfuerzo: +v('esfuerzo') || null, energia: +v('energia') || null, dificultad: v('dificultad') || null, tecnica: v('tecnica') || null, dolor: d ? { hay: d === 'si', zona: d === 'si' ? r.querySelector('[name=zona]').value.trim() : '', ejercicios: d === 'si' ? [...r.querySelectorAll('[name=dolorEj]:checked')].map(x => x.value) : [] } : null, notas: r.querySelector('[name=notas]').value.trim() }; }
const ejsDe = l => [...new Map(l.map(x => [x.ej, x.nombre]))];
function vistaCierre() { const s = armar({}); return html`<div class="pag"><header class="cab"><h1 tabindex="-1">${s.estado === 'completa' ? 'Entrenamiento completo' : 'Sesión parcial'}</h1></header><p class="entrada">${plural(minutos(s.activoMs), 'minuto')} y ${series(s).length} de ${s.seriesPlan} series. ¿Cómo te fue?</p><form class="form">${camposCierre({}, ejsDe(s.series.filter(x => x.fase === 'principal')))}<div class="pila"><button type="button" class="b b-pri" data-a="guardarCierre">Guardar sesión</button><button type="button" class="b b-sec" data-a="volver">Volver al entrenamiento</button></div></form></div>`; }

export const vJugador = {
  sinNav: true,
  html() { S = D.kv.activa ? structuredClone(D.kv.activa) : null; return S ? html`<div data-jug></div>` : html`<div class="pag">${cabecera('Sin entrenamiento en curso', '#/entrenar')}<p>Elige una rutina para empezar.</p></div>`; },
  montar(el) {
    if (!S) return; raiz = el.querySelector('[data-jug]'); ultimo = Date.now();
    /* Si no acaba de empezar, la app se cerró o recargó: se retoma en pausa y sin contar el tiempo cerrado. */
    if (S.fase === 'entreno' && !recien) { if (S.t?.fin) { S.t.queda = Math.max(1000, S.t.fin - S.visto); S.t.fin = null; } S.pausa = true; }
    recien = false; pinta(); if (!S.pausa) pantalla(true); reloj1 = setInterval(tic, 200); document.addEventListener('visibilitychange', alOcultar); addEventListener('pagehide', alSalir);
    raiz.addEventListener('change', ev => { if (ev.target.name === 'ajuste') { const k = anterior(); if (k >= 0) { S.res[k].hecho = Math.round(num(ev.target.value, 0, 3600, 0)); persiste(); } } });
  },
  desmontar() { clearInterval(reloj1); document.removeEventListener('visibilitychange', alOcultar); removeEventListener('pagehide', alSalir); pantalla(false); if (S && S.fase === 'entreno') { if (S.t) { S.t.queda = queda(); S.t.fin = null; } S.pausa = true; persiste(); } S = null; raiz = null; },
  acciones,
};

/* ---------- detalle de una sesión guardada ---------- */
export const vSesion = {
  html([id]) {
    const s = D.sesiones.find(x => x.id === id); if (!s) return html`<div class="pag">${cabecera('Sesión no encontrada', '#/calendario')}</div>`;
    const c = s.cierre || {}, rec = recordsDe(s), m = new Map(); for (const x of s.series.filter(x => x.fase === 'principal')) (m.get(x.ej) || m.set(x.ej, []).get(x.ej)).push(x);
    const f = (t, v) => v ? html`<div><dt>${t}</dt><dd>${v}</dd></div>` : '';
    return html`<div class="pag">${cabecera(s.nombre, '#/calendario/' + s.fecha)}<p class="entrada">${mayus(fLarga(s.fecha))}</p>
    <dl class="cifras"><div><dd>${minutos(s.activoMs)}</dd><dt>minutos</dt></div><div><dd>${s.vueltas}</dd><dt>${s.vueltas === 1 ? 'vuelta' : 'vueltas'}</dt></div><div><dd>${series(s).length}<small>/${s.seriesPlan}</small></dd><dt>series</dt></div></dl>
    <p class="estado ${s.estado}">${s.estado === 'completa' ? 'Sesión completa' : 'Sesión parcial'}</p>
    ${rec.length ? html`<section><h2>Récords personales</h2>${lista(rec)}</section>` : ''}
    <section><h2>Ejercicios</h2>${[...m].map(([ej, l]) => html`<a class="fila" href="#/progreso/ejercicio/${ej}"><span class="fila-t"><strong>${l[0].nombre}</strong><small>${l.map(x => x.saltado ? 'saltado' : x.hecho + (x.modo === 'tiempo' ? ' s' : '')).join(', ')}${Math.max(...l.map(x => x.peso || 0)) ? ` con ${dec(Math.max(...l.map(x => x.peso || 0)))} kg` : ''}</small></span>${ic('sig', 20)}</a>`)}</section>
    <section><h2>Valoración</h2><dl class="ficha">${f('Esfuerzo', c.esfuerzo && c.esfuerzo + ' de 10')}${f('Energía', c.energia && c.energia + ' de 5')}${f('Dificultad', c.dificultad && mayus(c.dificultad))}${f('Técnica', c.tecnica && mayus(c.tecnica))}${f('Molestias', c.dolor && (c.dolor.hay ? c.dolor.zona || 'Sí' : 'Ninguna'))}${f('Comentarios', c.notas)}</dl>${Object.values(c).some(Boolean) ? '' : html`<p class="mut">Sin valorar.</p>`}</section>
    <div class="pila"><button type="button" class="b b-sec" data-a="valorar">Editar valoración</button><button type="button" class="b b-peligro" data-a="borrar">Eliminar sesión</button></div></div>`;
  },
  acciones: {
    valorar(b, p, re) { const s = D.sesiones.find(x => x.id === p[0]), h = hoja({ titulo: 'Valoración', cuerpo: html`<form class="form">${camposCierre(s.cierre || {}, ejsDe(s.series.filter(x => x.fase === 'principal')))}<button type="button" class="b b-pri" data-a="ok">Guardar valoración</button></form>`, acciones: { ok: async () => { await guardar('sesiones', { ...s, cierre: leerCierre(h.el) }); h.cerrar(); re(); aviso('Valoración guardada'); } } }); },
    async borrar(b, p) { if (await confirmar('Eliminar sesión', 'Saldrá de tu historial y de las estadísticas. No se puede deshacer.', 'Eliminar', true)) { await eliminar('sesiones', p[0]); aviso('Sesión eliminada'); location.replace('#/calendario'); } },
  },
};
