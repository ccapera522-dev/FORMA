/* Biblioteca incluida. Para ampliarla desde código, añade una entrada; desde la app, usa "Nuevo ejercicio". */
export const GRUPOS = { pecho: 'Pecho', espalda: 'Espalda', hombros: 'Hombros', biceps: 'Bíceps', triceps: 'Tríceps', abdomen: 'Abdomen', piernas: 'Piernas', gluteos: 'Glúteos', cardio: 'Cardio', movilidad: 'Movilidad' };
export const EQUIPO = { ninguno: 'Sin equipo', mochila: 'Mochila', silla: 'Silla', pared: 'Pared', botellas: 'Botellas', mancuernas: 'Mancuernas', barra: 'Barra', bandas: 'Bandas', otro: 'Otro' };
export const NIVEL = { 1: 'Principiante', 2: 'Intermedio', 3: 'Avanzado' };
export const MUSCULOS = { pecho: 'pectoral', triceps: 'tríceps', hombros: 'deltoides', biceps: 'bíceps', antebrazo: 'antebrazo', espalda: 'dorsal y romboides', lumbar: 'zona lumbar', abdomen: 'abdomen', oblicuos: 'oblicuos', gluteos: 'glúteos', cuadriceps: 'cuádriceps', isquios: 'isquiotibiales', gemelos: 'gemelos', cadera: 'flexores de cadera', aductores: 'aductores' };

const L = [];
/* modo: 'reps' | 'tiempo' (segundos). porLado: la cantidad es el total de ambos lados. */
const e = (id, nombre, grupos, anim, pri, sec, equipo, nivel, modo, valor, x, pasos, errores, fases, facil, dificil) =>
  L.push({ id, nombre, grupos: grupos.split(' '), anim, pri: pri.split(' ').filter(Boolean), sec: sec.split(' ').filter(Boolean), equipo, nivel, modo, valor, conPeso: !!x?.peso, porLado: !!x?.lado, pasos, errores, fases, facil: (facil || '').split(' ').filter(Boolean), dificil: (dificil || '').split(' ').filter(Boolean) });

e('flexiones', 'Flexiones', 'pecho triceps', 'flexion', 'pecho triceps', 'hombros abdomen', 'ninguno', 2, 'reps', 10, 0,
  ['Manos algo más abiertas que los hombros y cuerpo recto de talones a cabeza.', 'Aprieta abdomen y glúteos antes de bajar.', 'Baja hasta que el pecho quede cerca del suelo, con los codos a unos 45° del torso.', 'Empuja el suelo y exhala al subir.'],
  ['Dejar caer la cadera o elevarla demasiado.', 'Abrir los codos en línea con los hombros.', 'Adelantar la cabeza para acortar el recorrido.'], ['Brazos extendidos, cuerpo en línea', 'Pecho cerca del suelo, codos a 45°'], 'flexiones-rodillas flexiones-inclinadas', 'flexiones-declinadas flexiones-cerradas');
e('flexiones-rodillas', 'Flexiones con rodillas apoyadas', 'pecho triceps', 'flexionRodillas', 'pecho triceps', 'hombros abdomen', 'ninguno', 1, 'reps', 10, 0,
  ['Apoya las rodillas sobre algo blando y forma una línea de rodillas a cabeza.', 'Baja el pecho entre las manos, controlando el descenso.', 'Empuja sin doblar la cadera.'],
  ['Dejar la cadera atrás.', 'Bajar solo la cabeza.', 'Bloquear los codos de golpe.'], ['Línea de rodillas a hombros', 'Pecho abajo, cadera alineada'], 'flexiones-inclinadas', 'flexiones');
e('flexiones-inclinadas', 'Flexiones inclinadas', 'pecho triceps', 'flexionInclinada', 'pecho triceps', 'hombros abdomen', 'silla', 1, 'reps', 10, 0,
  ['Apoya la silla contra una pared para que no se deslice.', 'Manos en el borde y cuerpo recto.', 'Lleva el pecho hacia el borde y empuja.'],
  ['Usar una silla inestable o con ruedas.', 'Doblar la cadera.', 'Encoger los hombros hacia las orejas.'], ['Cuerpo recto, manos firmes', 'Pecho hacia el borde'], '', 'flexiones-rodillas flexiones');
e('flexiones-declinadas', 'Flexiones declinadas', 'pecho hombros triceps', 'flexionDeclinada', 'pecho hombros', 'triceps abdomen', 'silla', 3, 'reps', 8, 0,
  ['Coloca los pies sobre una silla estable y las manos en el suelo.', 'Tensa el abdomen para que la zona lumbar no se hunda.', 'Baja con control y empuja hasta extender los brazos.'],
  ['Arquear la zona lumbar.', 'Bajar demasiado rápido hacia la cara.', 'Apoyar los pies en una superficie que resbala.'], ['Pies elevados, tronco firme', 'Cabeza y pecho cerca del suelo'], 'flexiones', 'pica');
e('flexiones-cerradas', 'Flexiones cerradas', 'triceps pecho', 'flexionDiamante', 'triceps', 'pecho hombros abdomen', 'ninguno', 3, 'reps', 8, 0,
  ['Coloca las manos juntas bajo el pecho.', 'Baja con los codos pegados al torso.', 'Empuja apretando los tríceps al final.'],
  ['Separar los codos.', 'Forzar las muñecas si molestan: separa un poco las manos.', 'Perder la línea del cuerpo.'], ['Manos juntas bajo el pecho', 'Codos pegados al torso'], 'flexiones fondos-silla', '');
e('press-suelo', 'Press de suelo con mochila', 'pecho triceps', 'pressSuelo', 'pecho triceps', 'hombros', 'mochila', 1, 'reps', 12, { peso: 1 },
  ['Túmbate con las rodillas dobladas y sujeta la mochila sobre el pecho.', 'Empuja hacia el techo hasta extender los brazos.', 'Baja hasta que los brazos rocen el suelo.'],
  ['Rebotar los codos contra el suelo.', 'Sujetar la mochila por las correas sueltas.', 'Separar la zona lumbar del suelo.'], ['Brazos cerca del suelo', 'Brazos extendidos sobre el pecho'], '', 'flexiones');

e('remo-mochila', 'Remo con mochila', 'espalda biceps', 'remo', 'espalda biceps', 'lumbar hombros', 'mochila', 1, 'reps', 12, { peso: 1 },
  ['Pies al ancho de la cadera y rodillas algo dobladas.', 'Inclina el torso desde la cadera, con la espalda recta.', 'Lleva la mochila hacia el abdomen juntando los omóplatos.', 'Baja despacio hasta estirar los brazos.'],
  ['Redondear la espalda.', 'Tirar con impulso del torso.', 'Encoger los hombros.'], ['Brazos largos, espalda recta', 'Mochila al abdomen, codos atrás'], 'superman', 'dominadas');
e('superman', 'Superman', 'espalda gluteos', 'superman', 'lumbar gluteos', 'espalda isquios', 'ninguno', 1, 'reps', 12, 0,
  ['Túmbate boca abajo con los brazos al frente.', 'Eleva a la vez pecho, brazos y piernas unos centímetros.', 'Mantén un segundo y baja con control.'],
  ['Subir de golpe.', 'Llevar la cabeza hacia atrás.', 'Buscar altura en lugar de tensión.'], ['Todo el cuerpo apoyado', 'Pecho y piernas se elevan'], '', 'remo-mochila');
e('dominadas', 'Dominadas', 'espalda biceps', 'dominada', 'espalda biceps', 'abdomen antebrazo', 'barra', 3, 'reps', 5, { peso: 1 },
  ['Cuélgate de una barra fija y resistente.', 'Baja los hombros y tira llevando los codos hacia las costillas.', 'Sube hasta pasar la barbilla y desciende con control.'],
  ['Balancear las piernas.', 'Hacer medio recorrido.', 'Usar una barra de puerta sin comprobar su fijación.'], ['Colgado, hombros activos', 'Barbilla sobre la barra'], 'remo-mochila', '');
e('peso-muerto', 'Peso muerto rumano con mochila', 'gluteos piernas espalda', 'pesoMuerto', 'isquios gluteos', 'lumbar espalda', 'mochila', 2, 'reps', 12, { peso: 1 },
  ['De pie, sujeta la mochila frente a los muslos.', 'Lleva la cadera hacia atrás con las rodillas apenas dobladas.', 'Baja hasta notar tensión detrás del muslo y vuelve empujando la cadera.'],
  ['Convertirlo en una sentadilla.', 'Redondear la espalda.', 'Alejar la mochila de las piernas.'], ['De pie, abdomen firme', 'Cadera atrás, espalda recta'], 'buenos-dias', '');
e('buenos-dias', 'Buenos días', 'gluteos espalda piernas', 'buenosDias', 'isquios gluteos', 'lumbar', 'mochila', 1, 'reps', 12, { peso: 1 },
  ['Con la mochila a la espalda, separa los pies al ancho de la cadera.', 'Inclínate llevando la cadera atrás.', 'Sube apretando los glúteos.'],
  ['Doblar la espalda en lugar de la cadera.', 'Cargar demasiado peso al empezar.', 'Bloquear las rodillas.'], ['De pie, pecho abierto', 'Cadera atrás, espalda larga'], '', 'peso-muerto');

e('pica', 'Flexiones en pica', 'hombros triceps', 'pica', 'hombros triceps', 'espalda abdomen', 'ninguno', 2, 'reps', 8, 0,
  ['Forma una V invertida con la cadera alta.', 'Dobla los codos y lleva la cabeza hacia el suelo.', 'Empuja hasta estirar los brazos.'],
  ['Bajar la cadera hasta convertirlo en una flexión.', 'Apoyar el peso en la cabeza.', 'Abrir los codos en exceso.'], ['Cadera alta, brazos largos', 'Cabeza hacia el suelo'], 'press-mochila', '');
e('press-mochila', 'Press de hombros con mochila', 'hombros triceps', 'press', 'hombros triceps', 'abdomen', 'mochila', 2, 'reps', 10, { peso: 1 },
  ['Sujeta la mochila a la altura de los hombros.', 'Aprieta abdomen y glúteos.', 'Empuja hacia arriba hasta extender los brazos y baja despacio.'],
  ['Arquear la zona lumbar.', 'Empujar hacia delante.', 'Usar las piernas para impulsarte.'], ['Mochila a la altura de los hombros', 'Brazos extendidos arriba'], 'elevacion-frontal', 'pica');
e('elevacion-lateral', 'Elevaciones laterales', 'hombros', 'laterales', 'hombros', '', 'botellas', 1, 'reps', 12, { peso: 1 },
  ['Sujeta una botella en cada mano.', 'Eleva los brazos a los lados hasta la altura de los hombros.', 'Baja más lento de lo que subes.'],
  ['Balancear el torso.', 'Subir por encima de los hombros.', 'Encoger el cuello.'], ['Brazos a los lados', 'Brazos a la altura del hombro'], '', 'press-mochila');
e('elevacion-frontal', 'Elevación frontal', 'hombros', 'frontal', 'hombros', 'abdomen', 'mochila', 1, 'reps', 10, { peso: 1 },
  ['Sujeta la mochila con las dos manos frente a los muslos.', 'Elévala al frente hasta la altura de los hombros.', 'Baja con control.'],
  ['Inclinarte hacia atrás.', 'Usar impulso.', 'Empezar con demasiado peso.'], ['Mochila frente a los muslos', 'Brazos al frente'], '', 'press-mochila');

e('curl-mochila', 'Curl con mochila', 'biceps', 'curl', 'biceps', 'antebrazo', 'mochila', 1, 'reps', 12, { peso: 1 },
  ['Sujeta la mochila por el asa superior.', 'Dobla los codos sin separarlos del torso.', 'Baja hasta casi extender los brazos.'],
  ['Balancear la espalda.', 'Adelantar los codos.', 'Dejar caer el peso.'], ['Brazos largos', 'Mochila cerca del pecho'], '', 'curl-mancuernas');
e('curl-mancuernas', 'Curl con mancuernas', 'biceps', 'curlMancuernas', 'biceps', 'antebrazo', 'mancuernas', 1, 'reps', 10, { peso: 1 },
  ['Sujeta una mancuerna en cada mano, palmas al frente.', 'Sube sin mover los hombros.', 'Baja en dos o tres segundos.'],
  ['Usar impulso.', 'Doblar las muñecas.', 'Acortar el recorrido.'], ['Brazos largos', 'Mancuernas cerca del hombro'], 'curl-mochila', '');
e('fondos-silla', 'Fondos en silla', 'triceps', 'fondos', 'triceps', 'hombros pecho', 'silla', 2, 'reps', 10, 0,
  ['Apoya la silla contra la pared y las manos en el borde.', 'Baja doblando los codos hacia atrás, hasta unos 90°.', 'Empuja hasta extender los brazos.'],
  ['Bajar demasiado y forzar el hombro.', 'Alejar la espalda de la silla.', 'Usar una silla con ruedas.'], ['Brazos extendidos', 'Codos hacia atrás, unos 90°'], 'extension-triceps', 'flexiones-cerradas');
e('extension-triceps', 'Extensión de tríceps sobre la cabeza', 'triceps', 'extension', 'triceps', 'abdomen', 'mochila', 1, 'reps', 12, { peso: 1 },
  ['Sujeta la mochila por encima de la cabeza.', 'Dobla los codos y llévala detrás de la nuca.', 'Extiende los brazos sin mover los codos.'],
  ['Abrir los codos.', 'Arquear la espalda.', 'Bajar rápido hacia la cabeza.'], ['Mochila detrás de la cabeza', 'Brazos extendidos'], '', 'fondos-silla');

e('abdominales', 'Abdominales', 'abdomen', 'abdominal', 'abdomen', 'oblicuos', 'ninguno', 1, 'reps', 15, 0,
  ['Túmbate con las rodillas dobladas y los pies apoyados.', 'Coloca las manos junto a la cabeza, sin tirar de ella.', 'Exhala y eleva los omóplatos acercando las costillas a la cadera.', 'Baja despacio sin relajar el abdomen.'],
  ['Tirar del cuello.', 'Subir con impulso.', 'Contener la respiración.'], ['Espalda apoyada', 'Omóplatos arriba, cuello relajado'], 'bicho-muerto', 'bicicleta elevacion-piernas');
e('plancha', 'Plancha', 'abdomen', 'plancha', 'abdomen', 'hombros gluteos', 'ninguno', 1, 'tiempo', 30, 0,
  ['Apoya los antebrazos con los codos bajo los hombros.', 'Forma una línea recta de talones a cabeza.', 'Aprieta abdomen y glúteos y respira con normalidad.'],
  ['Hundir la zona lumbar.', 'Elevar la cadera.', 'Contener la respiración.'], ['Codos bajo los hombros', 'Respira sin perder la línea'], 'plancha-rodillas', 'plancha-lateral hueco');
e('plancha-rodillas', 'Plancha con rodillas apoyadas', 'abdomen', 'planchaRodillas', 'abdomen', 'hombros', 'ninguno', 1, 'tiempo', 20, 0,
  ['Antebrazos y rodillas en el suelo.', 'Forma una línea de rodillas a hombros.', 'Mantén el abdomen firme.'], ['Dejar la cadera atrás.', 'Hundir la espalda.', 'Tensar el cuello.'], ['Codos bajo los hombros', 'Abdomen firme, respira'], '', 'plancha');
e('plancha-lateral', 'Plancha lateral', 'abdomen', 'planchaLateral', 'oblicuos', 'abdomen gluteos hombros', 'ninguno', 2, 'tiempo', 30, { lado: 1 },
  ['Apoya un antebrazo con el codo bajo el hombro.', 'Eleva la cadera hasta alinear el cuerpo.', 'Cambia de lado a la mitad del tiempo.'],
  ['Dejar caer la cadera.', 'Girar el torso hacia el suelo.', 'Cargar el peso sobre el hombro sin empujar.'], ['Cadera alta', 'Cambia de lado a la mitad'], 'plancha', '');
e('escaladores', 'Escaladores', 'cardio abdomen', 'escaladores', 'abdomen cadera', 'hombros cuadriceps', 'ninguno', 2, 'reps', 40, { lado: 1 },
  ['Colócate en plancha alta, con las manos bajo los hombros.', 'Lleva una rodilla al pecho y cambia de pierna con ritmo.', 'Cuenta cada rodilla: 40 repeticiones son 20 por pierna.'],
  ['Elevar la cadera.', 'Rebotar sobre las manos.', 'Acelerar perdiendo el control.'], ['Rodilla al pecho', 'Cambia de pierna'], 'marcha', 'burpees');
e('bicho-muerto', 'Dead bug', 'abdomen', 'bicho', 'abdomen', 'cadera', 'ninguno', 1, 'reps', 16, { lado: 1 },
  ['Túmbate con brazos al techo y rodillas a 90°.', 'Extiende un brazo y la pierna contraria sin despegar la espalda.', 'Vuelve al centro y cambia de lado.'],
  ['Arquear la zona lumbar.', 'Ir demasiado rápido.', 'Contener la respiración.'], ['Espalda pegada al suelo', 'Brazo y pierna contraria'], '', 'abdominales hueco');
e('elevacion-piernas', 'Elevación de piernas', 'abdomen', 'elevacionPiernas', 'abdomen cadera', '', 'ninguno', 2, 'reps', 10, 0,
  ['Túmbate con las piernas estiradas y los brazos a los lados.', 'Eleva las piernas hasta la vertical.', 'Baja despacio, solo hasta donde la espalda siga apoyada.'],
  ['Arquear la espalda al bajar.', 'Dejar caer las piernas.', 'Usar impulso.'], ['Piernas cerca del suelo', 'Piernas en vertical'], 'bicho-muerto', 'hueco');
e('bicicleta', 'Bicicleta abdominal', 'abdomen', 'bicicleta', 'abdomen oblicuos', 'cadera', 'ninguno', 2, 'reps', 20, { lado: 1 },
  ['Eleva los omóplatos y las piernas.', 'Acerca una rodilla al pecho mientras estiras la otra pierna.', 'Gira el torso hacia la rodilla doblada.'],
  ['Tirar del cuello.', 'Mover solo los codos.', 'Ir demasiado rápido.'], ['Una rodilla al pecho', 'Cambia y gira el torso'], 'abdominales', '');
e('hueco', 'Hollow hold', 'abdomen', 'hueco', 'abdomen', 'cadera', 'ninguno', 3, 'tiempo', 20, 0,
  ['Túmbate y pega la zona lumbar al suelo.', 'Eleva hombros y piernas, con los brazos detrás de la cabeza.', 'Mantén la posición mientras respiras.'],
  ['Separar la zona lumbar del suelo.', 'Contener la respiración.', 'Bajar demasiado las piernas.'], ['Zona lumbar pegada', 'Respira y mantén'], 'bicho-muerto plancha', '');

e('sentadillas', 'Sentadillas', 'piernas gluteos', 'sentadilla', 'cuadriceps gluteos', 'isquios abdomen', 'ninguno', 1, 'reps', 20, 0,
  ['Pies al ancho de los hombros, puntas ligeramente hacia fuera.', 'Lleva la cadera atrás y abajo, como si te sentaras.', 'Mantén las rodillas en la dirección de los pies y el pecho arriba.', 'Empuja con todo el pie para subir.'],
  ['Levantar los talones.', 'Juntar las rodillas.', 'Redondear la espalda abajo.'], ['De pie, pies firmes', 'Cadera atrás, pecho arriba'], 'sentadilla-silla', 'sentadilla-mochila zancadas sentadilla-salto');
e('sentadilla-silla', 'Sentadilla a silla', 'piernas gluteos', 'sentadillaSilla', 'cuadriceps gluteos', 'isquios', 'silla', 1, 'reps', 12, 0,
  ['Colócate delante de una silla estable.', 'Baja hasta rozar el asiento, sin dejarte caer.', 'Sube empujando con los talones.'], ['Dejarte caer en la silla.', 'Impulsarte con el torso.', 'Juntar las rodillas.'], ['De pie frente a la silla', 'Roza el asiento'], '', 'sentadillas');
e('sentadilla-mochila', 'Sentadilla con mochila', 'piernas gluteos', 'sentadillaMochila', 'cuadriceps gluteos', 'isquios lumbar', 'mochila', 2, 'reps', 15, { peso: 1 },
  ['Ajusta la mochila cerca de la espalda.', 'Baja con el pecho arriba.', 'Empuja con todo el pie para subir.'], ['Llevar la mochila suelta.', 'Inclinarte demasiado.', 'Levantar los talones.'], ['Mochila ajustada', 'Cadera abajo, espalda firme'], 'sentadillas', 'bulgara');
e('sentadilla-salto', 'Sentadilla con salto', 'piernas cardio', 'sentadillaSalto', 'cuadriceps gluteos', 'gemelos', 'ninguno', 3, 'reps', 10, 0,
  ['Baja en sentadilla y usa los brazos para tomar impulso.', 'Salta extendiendo cadera, rodillas y tobillos.', 'Aterriza suave, doblando las rodillas.'], ['Aterrizar con las piernas rígidas.', 'Juntar las rodillas al caer.', 'Seguir cuando ya no controlas el aterrizaje.'], ['Prepara el impulso', 'Extiende y aterriza suave'], 'sentadillas', '');
e('zancadas', 'Zancada atrás', 'piernas gluteos', 'zancada', 'cuadriceps gluteos', 'isquios', 'ninguno', 2, 'reps', 16, { lado: 1 },
  ['De pie, da un paso largo hacia atrás.', 'Baja hasta que la rodilla trasera quede cerca del suelo.', 'Empuja con el pie delantero para volver. Cambia de pierna.'], ['Dar un paso demasiado corto.', 'Golpear la rodilla contra el suelo.', 'Inclinar el torso.'], ['De pie, pies juntos', 'Rodilla trasera cerca del suelo'], 'sentadillas', 'bulgara');
e('bulgara', 'Sentadilla búlgara', 'piernas gluteos', 'bulgara', 'cuadriceps gluteos', 'isquios', 'silla', 3, 'reps', 16, { peso: 1, lado: 1 },
  ['Apoya el empeine trasero sobre una silla estable.', 'Baja en vertical sobre la pierna delantera.', 'Sube empujando con el talón. Completa un lado y cambia.'], ['Poner el pie delantero demasiado cerca.', 'Empujar con la pierna trasera.', 'Dejar que la rodilla se hunda hacia dentro.'], ['Pie trasero apoyado', 'Baja en vertical'], 'zancadas', '');
e('zancada-lateral', 'Zancada lateral', 'piernas movilidad', 'zancadaLateral', 'cuadriceps aductores', 'gluteos', 'ninguno', 2, 'reps', 12, { lado: 1 },
  ['Separa los pies más allá de los hombros.', 'Lleva la cadera hacia un lado doblando esa rodilla.', 'Vuelve al centro y cambia de lado.'], ['Levantar el talón.', 'Girar la rodilla hacia dentro.', 'Forzar más rango del que controlas.'], ['Piernas separadas', 'Peso sobre una pierna'], 'sentadillas', '');
e('elevacion-talones', 'Elevación de talones', 'piernas', 'talones', 'gemelos', '', 'ninguno', 1, 'reps', 20, { peso: 1 },
  ['De pie, apoya una mano en la pared si lo necesitas.', 'Eleva los talones todo lo posible.', 'Pausa un segundo y baja despacio.'], ['Rebotar.', 'Acortar el recorrido.', 'Doblar las rodillas.'], ['Talones apoyados', 'Talones arriba, pausa'], '', '');
e('sentadilla-pared', 'Sentadilla isométrica en pared', 'piernas', 'pared', 'cuadriceps', 'gluteos', 'pared', 1, 'tiempo', 30, 0,
  ['Apoya toda la espalda en la pared.', 'Baja hasta que los muslos queden casi paralelos al suelo.', 'Mantén los pies firmes y respira.'], ['Apoyar las manos en los muslos.', 'Pasar las rodillas de la punta de los pies.', 'Contener la respiración.'], ['Espalda apoyada', 'Mantén y respira'], 'sentadilla-silla', 'zancadas');

e('puente-gluteos', 'Puente de glúteos', 'gluteos', 'puente', 'gluteos', 'isquios lumbar', 'ninguno', 1, 'reps', 15, 0,
  ['Túmbate con las rodillas dobladas y los pies cerca de la cadera.', 'Empuja con los talones y eleva la cadera.', 'Aprieta los glúteos un segundo arriba.', 'Baja despacio.'], ['Arquear la zona lumbar para subir más.', 'Empujar con las puntas de los pies.', 'Bajar de golpe.'], ['Cadera en el suelo', 'Hombros, cadera y rodillas en línea'], '', 'puente-una-pierna');
e('puente-una-pierna', 'Puente a una pierna', 'gluteos', 'puenteUna', 'gluteos', 'isquios abdomen', 'ninguno', 2, 'reps', 16, { lado: 1 },
  ['Colócate como en el puente y estira una pierna.', 'Eleva la cadera sin girarla.', 'Completa un lado y cambia.'], ['Girar la cadera.', 'Impulsarte con la pierna libre.', 'Arquear la espalda.'], ['Una pierna estirada', 'Cadera arriba y nivelada'], 'puente-gluteos', '');
e('patada-gluteo', 'Patada de glúteo', 'gluteos', 'patada', 'gluteos', 'isquios abdomen', 'ninguno', 1, 'reps', 20, { lado: 1 },
  ['Colócate a cuatro apoyos.', 'Lleva un talón hacia el techo con la rodilla doblada.', 'Baja con control. Completa un lado y cambia.'], ['Arquear la espalda.', 'Lanzar la pierna.', 'Descargar el peso a un lado.'], ['Cuatro apoyos', 'Talón hacia el techo'], '', 'puente-una-pierna');

e('jumping-jacks', 'Jumping jacks', 'cardio', 'jacks', 'gemelos hombros', 'cuadriceps', 'ninguno', 1, 'tiempo', 30, 0,
  ['De pie, brazos a los lados.', 'Salta separando los pies mientras elevas los brazos.', 'Vuelve y mantén un ritmo cómodo.'], ['Aterrizar con las rodillas rígidas.', 'Encoger los hombros.', 'Empezar demasiado rápido.'], ['Pies juntos', 'Pies separados, brazos arriba'], 'marcha', 'rodillas-altas');
e('rodillas-altas', 'Rodillas altas', 'cardio', 'altas', 'cadera cuadriceps', 'gemelos abdomen', 'ninguno', 2, 'tiempo', 30, 0,
  ['Corre en el sitio elevando las rodillas a la altura de la cadera.', 'Acompaña con los brazos.', 'Apoya la parte delantera del pie.'], ['Inclinarte hacia atrás.', 'Golpear el suelo.', 'Contener la respiración.'], ['Rodilla a la cadera', 'Cambia de pierna'], 'marcha', 'burpees');
e('marcha', 'Marcha en el sitio', 'cardio', 'marcha', 'cadera cuadriceps', '', 'ninguno', 1, 'tiempo', 60, 0,
  ['Camina en el sitio elevando las rodillas.', 'Mueve los brazos con naturalidad.', 'Aumenta el ritmo de forma gradual.'], ['Mirar al suelo.', 'Pisar fuerte.', 'Ir con el torso encorvado.'], ['Eleva la rodilla', 'Cambia de pierna'], '', 'jumping-jacks rodillas-altas');
e('burpees', 'Burpees', 'cardio piernas', 'burpee', 'cuadriceps pecho', 'hombros abdomen gluteos', 'ninguno', 3, 'reps', 8, 0,
  ['Baja en cuclillas y apoya las manos.', 'Lleva los pies atrás hasta la plancha.', 'Recoge las piernas y salta con los brazos arriba.'], ['Hundir la espalda en la plancha.', 'Aterrizar rígido.', 'Sacrificar la técnica por velocidad.'], ['De pie, prepárate', 'Plancha firme y vuelve'], 'escaladores', '');

e('gato-vaca', 'Gato y vaca', 'movilidad', 'gatoVaca', 'espalda lumbar', 'abdomen', 'ninguno', 1, 'tiempo', 45, 0,
  ['Colócate a cuatro apoyos.', 'Inhala y lleva el pecho al frente.', 'Exhala y redondea la espalda.'], ['Moverte rápido.', 'Doblar los codos.', 'Forzar el cuello.'], ['Inhala, abre el pecho', 'Exhala, redondea la espalda'], '', '');
e('postura-nino', 'Postura del niño', 'movilidad', 'nino', 'espalda', 'lumbar', 'ninguno', 1, 'tiempo', 45, 0,
  ['Desde cuatro apoyos, lleva la cadera hacia los talones.', 'Estira los brazos al frente.', 'Respira profundo y relaja los hombros.'], ['Forzar la bajada.', 'Tensar los hombros.', 'Contener la respiración.'], ['Cuatro apoyos', 'Cadera a los talones'], '', '');
e('circulos-brazos', 'Círculos de brazos', 'movilidad hombros', 'circulos', 'hombros', '', 'ninguno', 1, 'tiempo', 45, 0,
  ['De pie, estira los brazos.', 'Dibuja círculos amplios y controlados.', 'Cambia de sentido a la mitad.'], ['Arquear la espalda.', 'Ir demasiado rápido.', 'Encoger los hombros.'], ['Brazos abajo', 'Brazos arriba, sigue el círculo'], '', '');
e('flexor-cadera', 'Estiramiento de flexores de cadera', 'movilidad piernas', 'flexorCadera', 'cadera', 'cuadriceps', 'ninguno', 1, 'tiempo', 60, { lado: 1 },
  ['Apoya una rodilla y adelanta el otro pie.', 'Aprieta el glúteo y lleva la cadera hacia delante.', 'Cambia de lado a la mitad. Útil después de la bicicleta.'], ['Arquear la zona lumbar.', 'Rebotar.', 'Apoyar la rodilla en una superficie dura.'], ['Rodilla apoyada, torso alto', 'Cadera hacia delante'], '', '');
e('estiramiento-isquios', 'Flexión de pie', 'movilidad piernas', 'isquios', 'isquios', 'lumbar gemelos', 'ninguno', 1, 'tiempo', 45, 0,
  ['De pie, dobla un poco las rodillas.', 'Inclínate desde la cadera y deja caer los brazos.', 'Respira y relaja el cuello.'], ['Rebotar para llegar más abajo.', 'Bloquear las rodillas.', 'Subir de golpe.'], ['De pie, rodillas suaves', 'Torso relajado hacia abajo'], '', '');
e('perro-abajo', 'Perro boca abajo', 'movilidad', 'perro', 'isquios espalda', 'gemelos hombros', 'ninguno', 1, 'tiempo', 45, 0,
  ['Empieza en plancha alta.', 'Lleva la cadera arriba y atrás.', 'Estira la espalda y acerca los talones al suelo sin forzar.'], ['Redondear la espalda.', 'Hundir los hombros.', 'Forzar los talones.'], ['Plancha alta', 'Cadera arriba y atrás'], '', '');
e('balanceo-pierna', 'Balanceo de pierna', 'movilidad piernas', 'balanceo', 'cadera isquios', 'gluteos', 'pared', 1, 'tiempo', 60, { lado: 1 },
  ['Apoya una mano en la pared.', 'Balancea una pierna adelante y atrás con control.', 'Cambia de pierna a la mitad.'], ['Mover la espalda en lugar de la cadera.', 'Balancear con brusquedad.', 'Perder la postura.'], ['Pierna atrás', 'Pierna al frente'], '', '');
e('estiramiento-cuadriceps', 'Estiramiento de cuádriceps', 'movilidad piernas', 'cuadricepsPie', 'cuadriceps', 'cadera', 'pared', 1, 'tiempo', 60, { lado: 1 },
  ['Apoya una mano en la pared.', 'Lleva un talón hacia el glúteo y sujeta el tobillo.', 'Mantén las rodillas juntas y cambia de lado a la mitad.'], ['Separar las rodillas.', 'Arquear la espalda.', 'Tirar con fuerza del pie.'], ['Rodillas juntas', 'Respira y mantén'], '', '');

export const BIBLIOTECA = L;

const it = (ej, valor, x) => ({ ej, valor, series: 1, peso: 0, descanso: null, ...x });
export const CALENTAMIENTO = [it('marcha', 60), it('circulos-brazos', 60), it('gato-vaca', 60), it('balanceo-pierna', 60), it('jumping-jacks', 60)];
export const ESTIRAMIENTO = [it('postura-nino', 45), it('flexor-cadera', 60), it('estiramiento-isquios', 45)];
export const RUTINAS_INICIALES = [
  { id: 'base-full-body', nombre: 'Full body base', descripcion: 'Todo el cuerpo en casa, con una mochila como única carga.', enfoque: [], vueltas: 2, descanso: 30, descansoVuelta: 75, calentamiento: CALENTAMIENTO, estiramiento: [],
    ejercicios: [it('flexiones', 10), it('sentadillas', 20), it('remo-mochila', 12), it('abdominales', 15), it('puente-gluteos', 15), it('escaladores', 40), it('plancha', 30)] },
  { id: 'movilidad', nombre: 'Movilidad y recuperación', descripcion: 'Sesión suave para días de descanso o después de la bicicleta.', enfoque: ['movilidad'], vueltas: 1, descanso: 10, descansoVuelta: 30, calentamiento: [], estiramiento: [],
    ejercicios: [it('gato-vaca', 60), it('perro-abajo', 45), it('flexor-cadera', 60), it('balanceo-pierna', 60), it('estiramiento-cuadriceps', 60), it('postura-nino', 60)] },
];
