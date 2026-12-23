// NyTEX ERP — Minimal PWA Service Worker (zero-cache pass-through)
// Habilita la instalación como App de escritorio (sin barra de pestañas ni URL)
// sin interferir con GlobalAutoUpdater ni datos en tiempo real del ERP.

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});
