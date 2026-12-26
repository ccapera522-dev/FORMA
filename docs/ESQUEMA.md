# Esquema de datos de FORMA

## 1. Rutinas importables (`forma-rutinas`, versión 1)

Es el formato que puede generar ChatGPT, Claude o cualquier asistente. La definición formal está en `esquemas/forma-rutinas.schema.json` y hay un ejemplo en `esquemas/ejemplo-rutina.json`.

En la app: **Perfil > ChatGPT y Claude > Copiar instrucciones** genera un texto con este formato, tus rutinas actuales y los ids disponibles.

| Campo de la rutina | Tipo | Reglas |
|---|---|---|
| `reemplaza` | texto | Id de una rutina existente. Sin él se crea una nueva |
| `nombre` | texto | Obligatorio, hasta 60 caracteres |
| `descripcion` | texto | Hasta 300 caracteres |
| `enfoque` | lista | Grupos musculares |
| `dias` | lista | `lunes` a `domingo`. Aplicarlos al calendario es opcional |
| `vueltas` | entero | 1 a 10 |
| `descanso`, `descansoVuelta` | entero | Segundos, 0 a 600 |
| `calentamiento`, `estiramiento` | lista | Al actualizar, si se omite se conserva lo actual; `[]` lo elimina |
| `ejercicios` | lista | Obligatorio, 1 a 40 |

| Campo del ejercicio | Tipo | Reglas |
|---|---|---|
| `ejercicio` | texto | Id de la biblioteca o de `ejerciciosNuevos` |
| `cantidad` | entero | Repeticiones o segundos, 1 a 3600. En los de "total" suma ambos lados |
| `series` | entero | Series dentro de cada vuelta, 1 a 10 |
| `peso` | número | Kilogramos, 0 a 300 |
| `descanso` | entero o `null` | Segundos. `null` usa el de la rutina |

FORMA valida todo antes de mostrar la vista previa. Si hay un solo error, no importa nada e indica la ruta exacta del problema.

### Ejercicios disponibles

| id | Nombre | Modo | Grupos | Equipo | Nivel |
|---|---|---|---|---|---|
| `flexiones` | Flexiones | reps | pecho, triceps | ninguno | 2 |
| `flexiones-rodillas` | Flexiones con rodillas apoyadas | reps | pecho, triceps | ninguno | 1 |
| `flexiones-inclinadas` | Flexiones inclinadas | reps | pecho, triceps | silla | 1 |
| `flexiones-declinadas` | Flexiones declinadas | reps | pecho, hombros, triceps | silla | 3 |
| `flexiones-cerradas` | Flexiones cerradas | reps | triceps, pecho | ninguno | 3 |
| `press-suelo` | Press de suelo con mochila | reps, con peso | pecho, triceps | mochila | 1 |
| `remo-mochila` | Remo con mochila | reps, con peso | espalda, biceps | mochila | 1 |
| `superman` | Superman | reps | espalda, gluteos | ninguno | 1 |
| `dominadas` | Dominadas | reps, con peso | espalda, biceps | barra | 3 |
| `peso-muerto` | Peso muerto rumano con mochila | reps, con peso | gluteos, piernas, espalda | mochila | 2 |
| `buenos-dias` | Buenos días | reps, con peso | gluteos, espalda, piernas | mochila | 1 |
| `pica` | Flexiones en pica | reps | hombros, triceps | ninguno | 2 |
| `press-mochila` | Press de hombros con mochila | reps, con peso | hombros, triceps | mochila | 2 |
| `elevacion-lateral` | Elevaciones laterales | reps, con peso | hombros | botellas | 1 |
| `elevacion-frontal` | Elevación frontal | reps, con peso | hombros | mochila | 1 |
| `curl-mochila` | Curl con mochila | reps, con peso | biceps | mochila | 1 |
| `curl-mancuernas` | Curl con mancuernas | reps, con peso | biceps | mancuernas | 1 |
| `fondos-silla` | Fondos en silla | reps | triceps | silla | 2 |
| `extension-triceps` | Extensión de tríceps sobre la cabeza | reps, con peso | triceps | mochila | 1 |
| `abdominales` | Abdominales | reps | abdomen | ninguno | 1 |
| `plancha` | Plancha | tiempo | abdomen | ninguno | 1 |
| `plancha-rodillas` | Plancha con rodillas apoyadas | tiempo | abdomen | ninguno | 1 |
| `plancha-lateral` | Plancha lateral | tiempo, total | abdomen | ninguno | 2 |
| `escaladores` | Escaladores | reps, total | cardio, abdomen | ninguno | 2 |
| `bicho-muerto` | Dead bug | reps, total | abdomen | ninguno | 1 |
| `elevacion-piernas` | Elevación de piernas | reps | abdomen | ninguno | 2 |
| `bicicleta` | Bicicleta abdominal | reps, total | abdomen | ninguno | 2 |
| `hueco` | Hollow hold | tiempo | abdomen | ninguno | 3 |
| `sentadillas` | Sentadillas | reps | piernas, gluteos | ninguno | 1 |
| `sentadilla-silla` | Sentadilla a silla | reps | piernas, gluteos | silla | 1 |
| `sentadilla-mochila` | Sentadilla con mochila | reps, con peso | piernas, gluteos | mochila | 2 |
| `sentadilla-salto` | Sentadilla con salto | reps | piernas, cardio | ninguno | 3 |
| `zancadas` | Zancada atrás | reps, total | piernas, gluteos | ninguno | 2 |
| `bulgara` | Sentadilla búlgara | reps, total, con peso | piernas, gluteos | silla | 3 |
| `zancada-lateral` | Zancada lateral | reps, total | piernas, movilidad | ninguno | 2 |
| `elevacion-talones` | Elevación de talones | reps, con peso | piernas | ninguno | 1 |
| `sentadilla-pared` | Sentadilla isométrica en pared | tiempo | piernas | pared | 1 |
| `puente-gluteos` | Puente de glúteos | reps | gluteos | ninguno | 1 |
| `puente-una-pierna` | Puente a una pierna | reps, total | gluteos | ninguno | 2 |
| `patada-gluteo` | Patada de glúteo | reps, total | gluteos | ninguno | 1 |
| `jumping-jacks` | Jumping jacks | tiempo | cardio | ninguno | 1 |
| `rodillas-altas` | Rodillas altas | tiempo | cardio | ninguno | 2 |
| `marcha` | Marcha en el sitio | tiempo | cardio | ninguno | 1 |
| `burpees` | Burpees | reps | cardio, piernas | ninguno | 3 |
| `gato-vaca` | Gato y vaca | tiempo | movilidad | ninguno | 1 |
| `postura-nino` | Postura del niño | tiempo | movilidad | ninguno | 1 |
| `circulos-brazos` | Círculos de brazos | tiempo | movilidad, hombros | ninguno | 1 |
| `flexor-cadera` | Estiramiento de flexores de cadera | tiempo, total | movilidad, piernas | ninguno | 1 |
| `estiramiento-isquios` | Flexión de pie | tiempo | movilidad, piernas | ninguno | 1 |
| `perro-abajo` | Perro boca abajo | tiempo | movilidad | ninguno | 1 |
| `balanceo-pierna` | Balanceo de pierna | tiempo, total | movilidad, piernas | pared | 1 |
| `estiramiento-cuadriceps` | Estiramiento de cuádriceps | tiempo, total | movilidad, piernas | pared | 1 |

## 2. Respaldo (`forma-respaldo`, versión 1)

```json
{ "formato": "forma-respaldo", "version": 1, "fecha": "ISO 8601", "incluyeFotos": true, "tablas": { } }
```

`tablas` contiene las mismas tablas que IndexedDB (base `forma`, versión 1). Todos los registros tienen `id`. Las fechas son `AAAA-MM-DD` en hora local; los instantes, milisegundos.

| Tabla | Contenido |
|---|---|
| `kv` | `perfil` (nombre, nacimiento, estatura, objetivos, `metas` y `planes` con fecha de vigencia) y `ajustes` |
| `rutinas` | `nombre, descripcion, enfoque, vueltas, descanso, descansoVuelta, calentamiento, ejercicios, estiramiento`. Cada elemento: `ej, valor, series, peso, descanso` |
| `sesiones` | `rutinaId, nombre, fecha, inicio, fin, activoMs, estado` (`completa` o `parcial`)`, vueltas, vueltasPlan, seriesPlan, series, cierre` |
| `sesiones[].series` | `ej, nombre, modo, fase, vuelta, serie, objetivo, hecho, peso, saltado` |
| `sesiones[].cierre` | `esfuerzo` 1 a 10, `energia` 1 a 5, `dificultad, tecnica, dolor {hay, zona, ejercicios}, notas` |
| `actividades` | `tipo` (`ciclismo`, `caminata`, `otra`)`, nombre, fecha, min, km, esfuerzo, notas` |
| `dias` | Excepciones del calendario; `id` es la fecha: `rutinas, descanso` |
| `cuerpo` | `fecha, peso, estatura, pecho, cintura, brazo, muslo` (kg y cm) |
| `fotos` | `fecha, pose` y la imagen (`blob` en el teléfono, `datos` como data URL en el respaldo) |
| `bienestar` | `id` es la fecha: `sueno, descanso, energia, animo, fatiga, molestia, zona, notas` |
| `ejercicios` | Ejercicios propios |

Cada sesión guarda una copia del nombre, el objetivo y el resultado de cada serie. Por eso editar o borrar una rutina no altera el historial. El objetivo semanal y el plan guardan desde qué fecha rigen, así que cambiarlos tampoco altera semanas pasadas.

## 3. Cómo se calcula cada indicador

- **Sesión completa:** todas las series principales registradas con más de 0. Si falta o se salta alguna, es parcial.
- **Racha:** semanas seguidas (lunes a domingo) con el objetivo de sesiones completas cumplido. La semana en curso suma al cumplirse y no rompe la racha antes de terminar.
- **Minutos:** tiempo con la sesión activa, sin pausas ni el tiempo con la app cerrada. Incluye calentamiento y descansos.
- **Volumen:** repeticiones por peso, sumadas en la sesión.
- **Récord:** supera el mejor registro anterior. La primera vez no cuenta.

## 4. Evolución del esquema

Al cambiar tablas, sube `VERSION` en `js/datos.js` y añade un bloque `if (ev.oldVersion < N)` en `onupgradeneeded` que transforme los datos sin borrar tablas. Si cambia el respaldo, sube `VER` en `js/intercambio.js` y conserva la lectura de versiones anteriores.
