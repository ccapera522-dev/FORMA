# FORMA

Aplicación personal de entrenamiento. PWA instalable, funciona sin conexión y guarda todo en tu teléfono. Sin cuentas, servidores ni dependencias.

**Esta carpeta ya es la versión lista para publicar.** Está escrita en HTML, CSS y JavaScript nativo, así que no hay nada que instalar ni compilar.

## 1. Publicar gratis

Una PWA necesita una dirección `https`. Abrir `index.html` con doble clic no funciona.

### Netlify (lo más rápido)

1. Entra en <https://app.netlify.com/drop> y crea una cuenta gratuita.
2. Arrastra la carpeta `FORMA` descomprimida.
3. Abre en tu teléfono la dirección que te da.

### GitHub Pages

1. Crea un repositorio público en GitHub.
2. Sube **el contenido** de la carpeta `FORMA`, con `index.html` en la raíz.
3. En **Settings > Pages**, elige **Deploy from a branch**, rama `main`, carpeta `/ (root)`.
4. En un par de minutos estará en `https://TU-USUARIO.github.io/TU-REPOSITORIO/`.

El código es público, pero tus registros no: nunca salen del teléfono.

**Elige una dirección y mantenla.** El navegador guarda los datos por dirección; si la cambias, haz un respaldo antes y restáuralo en la nueva.

### Probar en el computador

```
cd FORMA
python3 -m http.server 8000
```

Abre <http://localhost:8000>.

## 2. Instalar en Android

1. Abre la dirección en Chrome.
2. En FORMA, toca **Perfil > Instalar en este teléfono**. Si no aparece, usa el menú de Chrome y **Agregar a la pantalla principal > Instalar**.
3. Abre FORMA desde el icono. Tras la primera carga funciona sin conexión.

## 3. Actualizar sin perder registros

1. En FORMA, descarga un respaldo: **Perfil > Respaldo y exportación**.
2. Cambia los archivos y ejecuta `node tools/version.mjs 1.0.1` (necesita Node.js). Actualiza la versión y la lista de archivos sin conexión.
3. Publica en **la misma dirección**.
4. FORMA mostrará "Hay una versión nueva". Nunca interrumpe un entrenamiento.

Actualizar cambia los archivos de la app, no la base de datos. No desinstales la app ni borres los datos del sitio: eso sí elimina tus registros.

Si cambias un archivo sin ejecutar el paso 2, los teléfonos seguirán usando la copia anterior.

## 4. Limitaciones reales

- **Almacenamiento.** Los datos se pierden si borras los datos de Chrome o del sitio, desinstalas la app y borras sus datos, o cambias de teléfono. FORMA pide al navegador que los proteja, pero puede negarse. Haz un respaldo mensual.
- **Sin sincronización.** Cada navegador tiene sus propios datos. Pásalos con respaldo y restauración.
- **Notificaciones con la app cerrada.** Exigen un servidor que las envíe. La alternativa incluida son eventos recurrentes para Google Calendar o un archivo `.ics`, en **Perfil > Recordatorios**.
- **Avisos en segundo plano.** Si cambias de app durante un descanso, Android puede retrasar el sonido o el aviso. El tiempo se calcula con la hora real, así que el contador es correcto al volver.
- **Asistentes de IA.** El intercambio es manual: copiar, pegar e importar.
- **Demostraciones.** Son animaciones propias generadas en el teléfono, no videos. Muestran el patrón de movimiento; no corrigen tu técnica. Los ejercicios que crees no tienen animación, y la app lo indica.
- **Respaldo sin cifrar.** Quien tenga el archivo puede leerlo, incluidas las fotos si las añades.
- FORMA no sustituye a un profesional de la salud ni a un entrenador.

## 5. Estructura

| Ruta | Contenido |
|---|---|
| `index.html`, `manifest.webmanifest`, `sw.js` | Base de la PWA |
| `css/app.css` | Estilos y colores (variables en `:root`) |
| `js/datos.js` | IndexedDB, datos iniciales y transacciones |
| `js/logica.js` | Plan, estadísticas, recuperación y reglas de progresión |
| `js/intercambio.js` | Respaldo, CSV, importación de IA y calendario |
| `js/ejercicios.js` | Biblioteca de 52 ejercicios y rutinas iniciales |
| `js/animaciones.js`, `js/figura.js` | Poses y motor de las demostraciones |
| `js/vistas/` | Pantallas |
| `fonts/`, `icons/` | Tipografías (licencia OFL) y marca |
| `docs/ESQUEMA.md`, `esquemas/` | Formato de datos y de rutinas para IA |
| `docs/PRUEBAS.md` | Qué se comprobó y qué falta comprobar en tu teléfono |

Para añadir un ejercicio desde el código, crea su entrada en `js/ejercicios.js` y, si quieres animación, sus poses en `js/animaciones.js`.
