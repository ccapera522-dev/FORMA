/* FORMA: caché completa de la aplicación (cache-first) con actualización controlada.
   VERSION y ARCHIVOS los genera: node tools/version.mjs */
const VERSION = '1.0.0-a368bcf0';
const ARCHIVOS = [
  './',
  'css/app.css',
  'fonts/barlow-condensed-600.woff2',
  'fonts/barlow-condensed-700.woff2',
  'fonts/barlow-condensed-800.woff2',
  'fonts/manrope-variable.woff2',
  'icons/apple-touch-icon.png',
  'icons/badge-96.png',
  'icons/favicon-32.png',
  'icons/favicon.svg',
  'icons/forma-logo.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-192.png',
  'icons/maskable-512.png',
  'js/animaciones.js',
  'js/app.js',
  'js/avisos.js',
  'js/datos.js',
  'js/ejercicios.js',
  'js/figura.js',
  'js/graficas.js',
  'js/instalar.js',
  'js/intercambio.js',
  'js/logica.js',
  'js/piezas.js',
  'js/util.js',
  'js/vistas/calendario.js',
  'js/vistas/entrenar.js',
  'js/vistas/inicio.js',
  'js/vistas/perfil.js',
  'js/vistas/progreso.js',
  'js/vistas/sesion.js',
  'manifest.webmanifest',
];
const CACHE = 'forma-' + VERSION;
self.addEventListener('install', e => {
  /* cache:'reload' evita guardar copias viejas del caché HTTP. Si falta un archivo, la instalación falla y sigue la versión anterior. */
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('forma-') && k !== CACHE) await caches.delete(k); await self.clients.claim(); })());
});
/* La versión nueva solo toma el control cuando la persona pulsa "Actualizar". */
self.addEventListener('message', e => { if (e.data === 'activar') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), r = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }); if (r) return r;
    try { return await fetch(e.request); } catch { return new Response('Sin conexión', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); }
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const ruta = e.notification.data?.ruta || '#/inicio';
  e.waitUntil((async () => { const v = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); if (v[0]) { await v[0].focus(); v[0].postMessage({ ruta }); } else await self.clients.openWindow('./' + ruta); })());
});
