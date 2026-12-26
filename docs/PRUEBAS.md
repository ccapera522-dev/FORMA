# Pruebas de la versión 1.0.0

Ejecutadas en Chromium con emulación de móvil (táctil, zona horaria America/Bogota, servidor local). Resultado: sin fallos y sin errores de consola.

- **Entrenamiento:** iniciar, pausar, reanudar, completar, saltar, retroceder, +15 s, finalizar, sesión parcial y tres completas. Temporizadores en tiempo real y con reloj acelerado.
- **Recuperación:** cerrar la página a mitad de un descanso y retomar en el mismo punto.
- **Datos:** persistencia al cerrar y abrir; respaldo, borrado total y restauración con fotos; CSV; rechazo de archivos ajenos.
- **Rutinas:** crear, editar, reordenar, duplicar, eliminar y programar. El historial no cambia al modificar la rutina.
- **IA:** el ejemplo de las instrucciones se importa; los errores se rechazan con detalle; nada se aplica antes de confirmar.
- **Progresión:** cada regla, con registros controlados.
- **PWA:** manifest sin errores, criterios de instalación de Chrome cumplidos, apertura y animaciones con el servidor apagado, actualización con permiso y sin perder registros.
- **Pantallas:** sin desbordes en 320, 360, 390, 412 y 768 px de ancho. Controles con nombre accesible y 44 px o más.
- **Rendimiento:** cada pantalla probada se dibuja en menos de 250 ms con 3 años de sesiones simuladas.

## No probado: hazlo en tu teléfono

- Instalación en un Android físico y aspecto del icono en tu lanzador.
- Vibración, volumen del sonido y pantalla siempre encendida.
- Notificaciones del sistema (el entorno de pruebas las bloquea).
- Menú de compartir de Android, cámara y Google Calendar.
- Publicación en GitHub Pages o Netlify.
- Lector de pantalla TalkBack.
