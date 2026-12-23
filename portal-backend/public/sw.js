// NyTEX ERP — Minimal PWA Service Worker (network-only, sin caché obsoleto)
// Habilita la instalación como App de escritorio en Edge/Chrome sin interferir
// con GlobalAutoUpdater ni datos en tiempo real del ERP.

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Solo interceptar navegaciones de documento con red directa (sin caché obsoleto)
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request));
  }
});
