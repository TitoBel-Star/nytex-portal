import React, { useEffect, useRef, useState } from 'react';

const CHANNEL_NAME = 'nytex_global_sync';
const STORAGE_VERSION_KEY = 'nytex_latest_deployed_version';
const STORAGE_RELOAD_GUARD = 'nytex_last_auto_reload_ver';
const STORAGE_DATA_SYNC_KEY = 'nytex_last_data_sync_event';

function isUserActivelyEditing() {
  try {
    const active = document.activeElement;
    if (active && ['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName)) {
      return true;
    }
    // Si hay un modal abierto sobre pantalla completa, esperar a que el usuario cierre o pulse actualizar
    const openModal = document.querySelector('.fixed.inset-0');
    if (openModal) return true;
  } catch {}
  return false;
}

export default function GlobalAutoUpdater() {
  const initialVersionRef = useRef(null);
  const lastCheckAtRef = useRef(0);
  const channelRef = useRef(null);
  const reloadTimerRef = useRef(null);

  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [waitingForEdit, setWaitingForEdit] = useState(false);
  const [newVersionId, setNewVersionId] = useState('');

  const performCleanReload = (targetVersion) => {
    try {
      if (targetVersion) {
        sessionStorage.setItem(STORAGE_RELOAD_GUARD, targetVersion);
      }
      // Limpiar posibles caches de Service Worker / Cache API si existieran
      if ('caches' in window) {
        caches.keys().then((keys) => keys.forEach((k) => caches.delete(k))).catch(() => {});
      }
    } catch {}
    window.location.reload();
  };

  const triggerUpdateFlow = (detectedVersion) => {
    if (!detectedVersion) return;
    try {
      if (sessionStorage.getItem(STORAGE_RELOAD_GUARD) === detectedVersion) {
        return; // Ya recargamos a esta versión
      }
    } catch {}

    setNewVersionId(detectedVersion);
    setUpdateAvailable(true);

    // Notificar a todas las demás pestañas abiertas en el mismo navegador
    try {
      if (channelRef.current) {
        channelRef.current.postMessage({ type: 'NEW_VERSION', version: detectedVersion });
      }
      localStorage.setItem(STORAGE_VERSION_KEY, `${detectedVersion}|${Date.now()}`);
    } catch {}

    if (isUserActivelyEditing()) {
      setWaitingForEdit(true);
      setCountdown(null);
      return;
    }

    setWaitingForEdit(false);
    if (reloadTimerRef.current) return;

    let sec = 3;
    setCountdown(sec);
    reloadTimerRef.current = setInterval(() => {
      sec -= 1;
      if (sec <= 0) {
        clearInterval(reloadTimerRef.current);
        reloadTimerRef.current = null;
        performCleanReload(detectedVersion);
      } else {
        setCountdown(sec);
      }
    }, 1000);
  };

  // Si estaba esperando porque el usuario estaba editando, revisar cada 3s si ya terminó para actualizar solo
  useEffect(() => {
    if (!waitingForEdit || !newVersionId) return;
    const waitInterval = setInterval(() => {
      if (!isUserActivelyEditing()) {
        clearInterval(waitInterval);
        triggerUpdateFlow(newVersionId);
      }
    }, 3000);
    return () => clearInterval(waitInterval);
  }, [waitingForEdit, newVersionId]);

  useEffect(() => {
    let mounted = true;

    const checkServerVersion = async (force = false) => {
      const now = Date.now();
      if (!force && now - lastCheckAtRef.current < 10000) return;
      lastCheckAtRef.current = now;

      try {
        const res = await fetch(`/api/app-version?_t=${now}`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        const serverVersion = data?.version;
        if (!serverVersion || !mounted) return;

        if (!initialVersionRef.current) {
          initialVersionRef.current = serverVersion;
          return;
        }
        if (serverVersion !== initialVersionRef.current) {
          triggerUpdateFlow(serverVersion);
        }
      } catch {
        // Silencioso si el servidor está reiniciando durante el deploy en Render
      }
    };

    // 1. Capturar versión inicial al abrir la pestaña
    checkServerVersion(true);

    // 2. Verificar silenciosamente cada 45 segundos
    const pollInterval = setInterval(() => checkServerVersion(false), 45000);

    // 3. Verificar al regresar a la pestaña o recuperar el foco
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkServerVersion(false);
      }
    };
    const onFocus = () => checkServerVersion(false);
    const onPreloadError = () => performCleanReload(`preload-${Date.now()}`);

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', onFocus);
    window.addEventListener('vite:preloadError', onPreloadError);

    // 4. BroadcastChannel + localStorage para sincronizar TODAS las pestañas abiertas al instante
    let bc = null;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = bc;
      bc.onmessage = (event) => {
        const msg = event?.data;
        if (!msg) return;
        if (msg.type === 'NEW_VERSION' && msg.version && msg.version !== initialVersionRef.current) {
          triggerUpdateFlow(msg.version);
        } else if (msg.type === 'DATA_SYNC') {
          window.dispatchEvent(new CustomEvent('nytex:data-sync', { detail: msg }));
        }
      };
    }

    const onStorage = (e) => {
      if (e.key === STORAGE_VERSION_KEY && e.newValue) {
        const ver = e.newValue.split('|')[0];
        if (ver && initialVersionRef.current && ver !== initialVersionRef.current) {
          triggerUpdateFlow(ver);
        }
      } else if (e.key === STORAGE_DATA_SYNC_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          window.dispatchEvent(new CustomEvent('nytex:data-sync', { detail: parsed }));
        } catch {}
      }
    };
    window.addEventListener('storage', onStorage);

    // 5. Interceptor ligero de mutaciones /api/* para avisar a otras pestañas abiertas que recarguen datos en vivo
    const origFetch = window.fetch;
    if (!origFetch.__nytexWrapped) {
      const wrappedFetch = async (...args) => {
        const response = await origFetch(...args);
        try {
          const reqUrl = typeof args[0] === 'string' ? args[0] : (args[0]?.url || '');
          const reqMethod = String(args[1]?.method || args[0]?.method || 'GET').toUpperCase();
          if (
            response.ok &&
            reqUrl.includes('/api/') &&
            !reqUrl.includes('/api/app-version') &&
            ['POST', 'PUT', 'PATCH', 'DELETE'].includes(reqMethod)
          ) {
            const payload = { type: 'DATA_SYNC', path: reqUrl, method: reqMethod, ts: Date.now() };
            if (channelRef.current) channelRef.current.postMessage(payload);
            localStorage.setItem(STORAGE_DATA_SYNC_KEY, JSON.stringify(payload));
          }
        } catch {}
        return response;
      };
      wrappedFetch.__nytexWrapped = true;
      window.fetch = wrappedFetch;
    }

    return () => {
      mounted = false;
      clearInterval(pollInterval);
      if (reloadTimerRef.current) clearInterval(reloadTimerRef.current);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('vite:preloadError', onPreloadError);
      window.removeEventListener('storage', onStorage);
      if (bc) bc.close();
    };
  }, []);

  if (!updateAvailable) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[9999] max-w-sm bg-slate-900 text-white rounded-2xl shadow-2xl border border-cyan-500/40 p-4 flex items-center gap-3 animate-fade-in">
      <div className="w-9 h-9 rounded-xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-lg flex-shrink-0">
        🔄
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs font-black text-cyan-300 uppercase tracking-wider">
          Actualización Global NyTEX
        </div>
        <div className="text-xs text-slate-200 mt-0.5 leading-snug">
          {waitingForEdit
            ? 'Nueva versión lista. Se aplicará automáticamente al cerrar tu formulario.'
            : `Nueva versión detectada. Actualizando automáticamente en ${countdown ?? 1}s...`}
        </div>
      </div>
      <button
        onClick={() => performCleanReload(newVersionId)}
        className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex-shrink-0 transition"
      >
        Actualizar ya
      </button>
    </div>
  );
}
