import { html, ic, hoy, mas, lunes, dia, fecha, fLarga, mayus, plural, minutos, relativa, DIAS, suma, dec, aviso, confirmar } from '../util.js';
import { D, perfil, rutina, ejOAusente, guardar, ajustes, ponAjuste, ejercicio } from '../datos.js';
import { planDe, pendientesDe, proximo, progresoSemana, racha, completas, sesionesDe, ultimaSesion, recuperacion, sugerencias, aplicar, duracionEstimada, REGLAS, series } from '../logica.js';
import { montarFiguras, escena } from '../piezas.js';
import { ANIM } from '../animaciones.js';
import { comenzar } from './sesion.js';
import { formActividad } from './calendario.js';
import { formBienestar } from './perfil.js';

const saludo = () => { const h = new Date().getHours(), n = perfil().nombre; return `${h < 5 || h >= 19 ? 'Buenas noches' : h < 12 ? 'Buenos días' : 'Buenas tardes'}${n ? ', ' + n : ''}`; };
export const marcaDia = f => { const s = sesionesDe(f), a = D.actividades.some(x => x.fecha === f), p = planDe(f); return s.some(x => x.estado === 'completa') ? 'hecho' : s.length ? 'medio' : a ? 'activ' : p.descanso ? 'desc' : pendientesDe(f).length ? (f < hoy() ? 'falta' : 'plan') : ''; };
export const MARCA = { hecho: 'entrenamiento completo', medio: 'sesión parcial', activ: 'actividad', desc: 'descanso', plan: 'programado', falta: 'no realizado', '': 'sin registros' };
let i = 0, t = null;
export const vInicio = {
  html() {
    const h = hoy(), act = D.kv.activa, pen = pendientesDe(h), hecho = sesionesDe(h), px = proximo(pen.length ? h : mas(h, 1)), r = act ? null : pen.length ? rutina(pen[0]) : px?.rutina || D.rutinas[0], g = progresoSemana(), u = ultimaSesion(), rec = recuperacion(), sg = sugerencias(), l = lunes(h), ms = suma(D.sesiones.map(s => s.activoMs)), sig = proximo(mas(h, 1)), ra = racha(), tot = completas().length;
    const ej = act ? act.pasos.slice(act.i).find(p => p.tipo === 'trabajo') : r?.ejercicios.find(x => ANIM[ejOAusente(x.ej).anim]);
    return html`<div class="ini"><header class="ini-c"><img src="icons/forma-logo.svg" alt="FORMA" width="104" height="30"><p>${mayus(fLarga(h))}</p></header>
    <section class="heroe"><h1 class="saludo" tabindex="-1">${saludo()}</h1>${ej ? escena(ejOAusente(ej.ej)) : ''}
      <div class="heroe-t"><p class="ac">${act ? 'En curso' : pen.length ? 'Hoy' : hecho.length ? 'Hoy ya entrenaste' : planDe(h).descanso ? 'Hoy descansas' : 'Hoy no hay sesión programada'}</p><h2>${act ? act.rutina.nombre : r.nombre}</h2><p>${act ? `Vas en ${ej?.nombre || 'el cierre'}. Puedes seguir donde lo dejaste.` : `${pen.length ? '' : px && r.id === px.rutina.id ? mayus(relativa(px.fecha)) + '. ' : ''}${duracionEstimada(r)} min, ${plural(r.ejercicios.length, 'ejercicio')}, ${plural(r.vueltas, 'vuelta')}`}</p>
      ${act ? html`<a class="b b-pri" href="#/sesion">${ic('play')} Continuar</a>` : html`<button type="button" class="b ${pen.length ? 'b-pri' : 'b-sec'}" data-a="ir" data-id="${r.id}">${ic('play')} ${pen.length ? 'Comenzar a entrenar' : 'Entrenar ahora'}</button><a class="b b-txt" href="#/rutina/${r.id}">Ver rutina</a>`}</div></section>
    <div class="pag"><section class="sem"><div class="sem-t"><h2>Esta semana</h2><p><b>${g.hechas}</b> de ${g.meta}</p></div><div class="segs" role="img" aria-label="${g.hechas} de ${g.meta} entrenamientos completados">${Array.from({ length: g.meta }, (_, k) => html`<i class="${k < g.hechas ? 'on' : ''}"></i>`)}</div>
      <div class="tira">${[0, 1, 2, 3, 4, 5, 6].map(k => { const f = mas(l, k), m = marcaDia(f); return html`<a href="#/calendario/${f}" class="${f === h ? 'es-hoy' : ''}" aria-label="${mayus(fLarga(f))}: ${MARCA[m]}"><span>${DIAS[k + 1][0].toUpperCase()}</span><b>${fecha(f).getDate()}</b><i class="m ${m}"></i></a>`; })}</div></section>
    <dl class="cifras"><div><dd>${ra}</dd><dt>${ra === 1 ? 'semana' : 'semanas'} de racha</dt></div><div><dd>${tot}</dd><dt>${tot === 1 ? 'sesión completa' : 'sesiones completas'}</dt></div><div><dd>${minutos(ms)}</dd><dt>minutos en total</dt></div></dl>
    ${sg.length ? html`<section><h2>Para tu próxima sesión</h2>${sg.slice(0, 3).map(tarjetaSug)}${sg.length > 3 ? html`<a class="b b-txt" href="#/reglas">Ver ${sg.length - 3} más</a>` : ''}</section>` : ''}
    <section><h2>Recuperación</h2><p class="rec rec-${rec.nivel}">${rec.nivel ? ic('alerta', 20) : ''}<strong>${rec.titulo}</strong></p>${rec.motivos.length ? html`<p>${rec.motivos.join(' ')}</p>` : ''}<p class="mut">${rec.texto}</p>${ajustes().modulos.bienestar ? html`<button type="button" class="b b-sec" data-a="bien">${ic('luna', 20)} ${rec.registro?.id === h ? 'Editar mi registro de hoy' : '¿Cómo amaneciste?'}</button>` : ''}</section>
    <section><h2>Otras actividades</h2><div class="acc"><button type="button" data-a="actividad" data-t="ciclismo">${ic('bici', 28)}Bicicleta</button><button type="button" data-a="actividad" data-t="caminata">${ic('caminar', 28)}Caminata</button><button type="button" data-a="actividad" data-t="otra">${ic('otro', 28)}Otra</button></div></section>
    <section>${u ? html`<h2>Último entrenamiento</h2><a class="fila" href="#/sesion/${u.id}"><span class="fila-t"><strong>${u.nombre}</strong><small>${mayus(relativa(u.fecha))}, ${minutos(u.activoMs)} min, ${series(u).length} de ${u.seriesPlan} series${u.cierre?.esfuerzo ? `, esfuerzo ${u.cierre.esfuerzo}` : ''}</small></span>${ic('sig', 20)}</a>` : html`<h2>Tu historial empieza hoy</h2><p class="mut">Cuando termines tu primera sesión verás aquí el resumen.</p>`}
    ${sig ? html`<h2>Próximo entrenamiento</h2><a class="fila" href="#/calendario/${sig.fecha}"><span class="fila-t"><strong>${sig.rutina.nombre}</strong><small>${mayus(relativa(sig.fecha))}</small></span>${ic('sig', 20)}</a>` : ''}</section></div></div>`;
  },
  montar(el) { montarFiguras(el); },
  acciones: {
    ir(b) { comenzar(b.dataset.id); }, actividad(b, p, re) { formActividad({ tipo: b.dataset.t }, re); }, bien(b, p, re) { formBienestar(hoy(), re); },
    aplicaSug: (b, p, re) => aplicaSug(b, re), ocultaSug: (b, p, re) => ocultaSug(b, re),
  },
};
export const tarjetaSug = s => html`<article class="sug sug-${s.tipo}"><h3>${s.tipo === 'dolor' ? ic('alerta', 20) : ''}${s.titulo}</h3><p>${s.motivo}</p><p class="nota">${s.rutina}. Regla: ${REGLAS[s.regla][0].toLowerCase()}.</p><div class="pila-h">${s.cambio ? html`<button type="button" class="b b-sec" data-a="aplicaSug" data-id="${s.id}">Revisar cambio</button>` : ''}<button type="button" class="b b-txt" data-a="ocultaSug" data-id="${s.id}">${s.cambio ? 'Ahora no' : 'Entendido'}</button></div></article>`;
const buscaS = b => sugerencias().find(x => x.id === b.dataset.id);
export async function ocultaSug(b, re) { const o = Object.entries(ajustes().ocultas).slice(-200); await ponAjuste({ ocultas: { ...Object.fromEntries(o), [b.dataset.id]: 1 } }); re(); }
export async function aplicaSug(b, re) {
  const s = buscaS(b); if (!s) return re(); const c = s.cambio, r = rutina(s.rutinaId), n = aplicar(r, c); if (!n) return aviso('La rutina cambió. Edítala directamente.');
  const u = c.campo === 'peso' ? ' kg' : c.campo === 'vueltas' ? ' vueltas' : c.campo === 'valor' ? (ejercicio(c.ej)?.modo === 'tiempo' ? ' s' : ' repeticiones') : '';
  if (await confirmar(s.titulo, `En "${r.nombre}", ${c.ej && !['ej', 'quitar'].includes(c.campo) ? ejercicio(c.ej).nombre + ' ' : ''}pasa de ${typeof c.de === 'number' ? dec(c.de) : c.de}${u} a ${typeof c.a === 'number' ? dec(c.a) : c.a}${u}. Tu historial no cambia.`, 'Aplicar a la rutina')) { await guardar('rutinas', { ...n, editada: Date.now() }); aviso('Rutina actualizada', { texto: 'Deshacer', fn: async () => { await guardar('rutinas', r); re(); } }); re(); }
}
