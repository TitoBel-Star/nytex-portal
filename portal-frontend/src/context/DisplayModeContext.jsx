import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';

const DisplayModeContext = createContext(null);

const STORAGE_AUTO_FS = 'nytex_auto_fullscreen';
const STORAGE_SHOW_HEADER = 'nytex_show_workspace_header';
const SESSION_FS_EXITED = 'nytex_fs_user_exited';

function getApiFullscreen() {
  try {
    return Boolean(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.msFullscreenElement
    );
  } catch {
    return false;
  }
}

function getStandaloneAppMode() {
  try {
    return Boolean(
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.matchMedia?.('(display-mode: fullscreen)')?.matches ||
      window.matchMedia?.('(display-mode: window-controls-overlay)')?.matches ||
      window.navigator?.standalone === true
    );
  } catch {
    return false;
  }
}

function getF11Fullscreen() {
  try {
    if (getStandaloneAppMode() || getApiFullscreen()) return false;
    return (
      Math.abs(window.innerHeight - window.screen.height) <= 4 &&
      Math.abs(window.innerWidth - window.screen.width) <= 4
    );
  } catch {
    return false;
  }
}

export function DisplayModeProvider({ children }) {
  const [isApiFullscreen, setIsApiFullscreen] = useState(() => getApiFullscreen());
  const [isStandaloneApp, setIsStandaloneApp] = useState(() => getStandaloneAppMode());
  const [isF11Fullscreen, setIsF11Fullscreen] = useState(() => getF11Fullscreen());

  // Pantalla completa automática al ingresar (activada por defecto)
  const [autoFullscreen, setAutoFullscreenState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_AUTO_FS);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  // Barra superior blanca interna del Workspace oculta por defecto para maximizar espacio
  const [showWorkspaceHeader, setShowWorkspaceHeaderState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SHOW_HEADER);
      return saved === 'true';
    } catch {
      return false;
    }
  });

  // PWA beforeinstallprompt
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [isPwaInstalled, setIsPwaInstalled] = useState(() => getStandaloneAppMode());

  const wasApiFsRef = useRef(isApiFullscreen);

  const setAutoFullscreen = useCallback((val) => {
    const next = Boolean(val);
    setAutoFullscreenState(next);
    try {
      localStorage.setItem(STORAGE_AUTO_FS, String(next));
      if (next) {
        sessionStorage.removeItem(SESSION_FS_EXITED);
      }
    } catch {}
  }, []);

  const setShowWorkspaceHeader = useCallback((val) => {
    setShowWorkspaceHeaderState((prev) => {
      const next = typeof val === 'function' ? Boolean(val(prev)) : Boolean(val);
      try {
        localStorage.setItem(STORAGE_SHOW_HEADER, String(next));
      } catch {}
      return next;
    });
  }, []);

  const toggleWorkspaceHeader = useCallback(() => {
    setShowWorkspaceHeader((prev) => !prev);
  }, [setShowWorkspaceHeader]);

  // Sincronizar eventos de pantalla completa y modo standalone PWA
  useEffect(() => {
    const syncDisplayState = () => {
      const apiFs = getApiFullscreen();
      // Si el usuario salió con Esc o botón del navegador, recordarlo en esta sesión para no forzarlo de nuevo
      if (wasApiFsRef.current && !apiFs) {
        try {
          sessionStorage.setItem(SESSION_FS_EXITED, '1');
        } catch {}
      }
      wasApiFsRef.current = apiFs;
      setIsApiFullscreen(apiFs);
      const standalone = getStandaloneAppMode();
      setIsStandaloneApp(standalone);
      if (standalone) setIsPwaInstalled(true);
      setIsF11Fullscreen(getF11Fullscreen());
    };

    document.addEventListener('fullscreenchange', syncDisplayState);
    document.addEventListener('webkitfullscreenchange', syncDisplayState);
    document.addEventListener('msfullscreenchange', syncDisplayState);
    window.addEventListener('resize', syncDisplayState);

    const standaloneMql = window.matchMedia?.('(display-mode: standalone)');
    if (standaloneMql?.addEventListener) {
      standaloneMql.addEventListener('change', syncDisplayState);
    }

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };

    const handleAppInstalled = () => {
      setDeferredInstallPrompt(null);
      setIsPwaInstalled(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      document.removeEventListener('fullscreenchange', syncDisplayState);
      document.removeEventListener('webkitfullscreenchange', syncDisplayState);
      document.removeEventListener('msfullscreenchange', syncDisplayState);
      window.removeEventListener('resize', syncDisplayState);
      if (standaloneMql?.removeEventListener) {
        standaloneMql.removeEventListener('change', syncDisplayState);
      }
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  // Llamar SINCRÓNICAMENTE dentro de un gesto de usuario (clic/submit)
  const enterFullscreen = useCallback(() => {
    try {
      sessionStorage.removeItem(SESSION_FS_EXITED);
    } catch {}

    if (getApiFullscreen()) return;

    try {
      const el = document.documentElement;
      const req =
        el.requestFullscreen ||
        el.webkitRequestFullscreen ||
        el.msRequestFullscreen;
      if (typeof req === 'function') {
        const res = req.call(el);
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      }
    } catch {}
  }, []);

  const exitFullscreen = useCallback(() => {
    try {
      sessionStorage.setItem(SESSION_FS_EXITED, '1');
    } catch {}

    if (!getApiFullscreen()) return;

    try {
      const exitFn =
        document.exitFullscreen ||
        document.webkitExitFullscreen ||
        document.msExitFullscreen;
      if (typeof exitFn === 'function') {
        const res = exitFn.call(document);
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      }
    } catch {}
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (getApiFullscreen()) {
      exitFullscreen();
    } else {
      enterFullscreen();
    }
  }, [enterFullscreen, exitFullscreen]);

  // Invocar al hacer login o entrar al Workspace si autoFullscreen está activo y aún no está en modo App/Fullscreen
  const enterFullscreenIfAuto = useCallback(() => {
    if (!autoFullscreen) return;
    if (getStandaloneAppMode() || getApiFullscreen() || getF11Fullscreen()) return;
    enterFullscreen();
  }, [autoFullscreen, enterFullscreen]);

  // Al entrar directo por URL (/app/workspace?...) o tras F5, activar Pantalla Completa en el primer clic
  // siempre que autoFullscreen esté activo y el usuario no haya salido manualmente en esta sesión.
  const isFullscreen = isApiFullscreen || isF11Fullscreen;
  const isImmersive = isFullscreen || isStandaloneApp;

  useEffect(() => {
    if (!autoFullscreen || isImmersive) return;
    try {
      if (sessionStorage.getItem(SESSION_FS_EXITED) === '1') return;
    } catch {}

    const handleFirstInteraction = (e) => {
      // Solo activar dentro de rutas autenticadas (/app/* o /portal), nunca mientras escribe en /login
      const path = window.location.pathname || '';
      if (!path.startsWith('/app') && !path.startsWith('/portal')) return;

      // No interrumpir si hizo clic en un elemento explícitamente excluido o campo de texto
      const target = e.target;
      if (target && typeof target.closest === 'function') {
        if (target.closest('[data-no-auto-fs="true"]')) return;
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      }

      try {
        if (sessionStorage.getItem(SESSION_FS_EXITED) === '1') return;
      } catch {}

      enterFullscreen();
      window.removeEventListener('click', handleFirstInteraction, true);
    };

    window.addEventListener('click', handleFirstInteraction, true);
    return () => {
      window.removeEventListener('click', handleFirstInteraction, true);
    };
  }, [autoFullscreen, isImmersive, enterFullscreen]);

  const installPwa = useCallback(async () => {
    if (!deferredInstallPrompt) return false;
    try {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      setDeferredInstallPrompt(null);
      if (choice?.outcome === 'accepted') {
        setIsPwaInstalled(true);
        return true;
      }
    } catch {}
    return false;
  }, [deferredInstallPrompt]);

  const canInstallPwa = Boolean(deferredInstallPrompt) && !isStandaloneApp && !isPwaInstalled;

  return (
    <DisplayModeContext.Provider
      value={{
        isFullscreen,
        isApiFullscreen,
        isF11Fullscreen,
        isStandaloneApp,
        isImmersive,
        autoFullscreen,
        setAutoFullscreen,
        showWorkspaceHeader,
        setShowWorkspaceHeader,
        toggleWorkspaceHeader,
        enterFullscreen,
        exitFullscreen,
        toggleFullscreen,
        enterFullscreenIfAuto,
        canInstallPwa,
        isPwaInstalled,
        installPwa,
      }}
    >
      {children}
    </DisplayModeContext.Provider>
  );
}

export function useDisplayMode() {
  const ctx = useContext(DisplayModeContext);
  if (!ctx) {
    throw new Error('useDisplayMode debe usarse dentro de DisplayModeProvider');
  }
  return ctx;
}
