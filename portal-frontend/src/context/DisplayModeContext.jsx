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
    if (getStandaloneAppMode() || getApiFullscreen() || isMobileOrTouchDevice()) return false;
    return (
      Math.abs(window.innerHeight - window.screen.height) <= 4 &&
      Math.abs(window.innerWidth - window.screen.width) <= 4
    );
  } catch {
    return false;
  }
}

function isMobileOrTouchDevice() {
  try {
    return Boolean(
      window.innerWidth < 1024 ||
      window.matchMedia?.('(pointer: coarse)')?.matches ||
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '')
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

  // PWA beforeinstallprompt y guía visual de instalación
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [isPwaInstalled, setIsPwaInstalled] = useState(() => getStandaloneAppMode());
  const [showInstallGuide, setShowInstallGuide] = useState(false);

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
    if (isMobileOrTouchDevice()) return;
    if (getStandaloneAppMode() || getApiFullscreen() || getF11Fullscreen()) return;
    enterFullscreen();
  }, [autoFullscreen, enterFullscreen]);

  // Al entrar directo por URL (/app/workspace?...) o tras F5, activar Pantalla Completa en el primer clic
  // siempre que autoFullscreen esté activo y el usuario no haya salido manualmente en esta sesión.
  const isFullscreen = isApiFullscreen || isF11Fullscreen;
  const isImmersive = isFullscreen || isStandaloneApp;

  useEffect(() => {
    if (!autoFullscreen || isImmersive || isMobileOrTouchDevice()) return;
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
    if (deferredInstallPrompt) {
      try {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        setDeferredInstallPrompt(null);
        if (choice?.outcome === 'accepted') {
          setIsPwaInstalled(true);
          setShowInstallGuide(false);
          return true;
        }
        return false;
      } catch {}
    }
    // Si Edge/Chrome aún no emitió beforeinstallprompt (p. ej. en Pantalla Completa),
    // mostrar la guía interactiva con acceso directo para mostrar la barra de Edge/Chrome e instalar.
    setShowInstallGuide(true);
    return false;
  }, [deferredInstallPrompt]);

  // Mostrar el botón "Instalar App" siempre que no esté abierto ya como App instalada (standalone)
  const canInstallPwa = !isStandaloneApp;
  const hasNativeInstallPrompt = Boolean(deferredInstallPrompt);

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
        hasNativeInstallPrompt,
        isPwaInstalled,
        installPwa,
        showInstallGuide,
        setShowInstallGuide,
      }}
    >
      {children}

      {/* Modal interactivo para instalar NyTEX ERP como App en Celular o Escritorio */}
      {showInstallGuide && !isStandaloneApp && (
        <div
          data-no-auto-fs="true"
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-4 font-sans print:hidden"
          onClick={() => setShowInstallGuide(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90dvh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden text-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabecera del Modal */}
            <div className="bg-gradient-to-r from-[#07192d] via-[#0c2d52] to-[#07192d] px-4 sm:px-5 py-3.5 text-white flex items-center justify-between gap-2 border-b border-slate-700 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/nytex-icon-192.png"
                  alt="NyTEX ERP"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl shadow-md border border-cyan-400/40 bg-white p-0.5 shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-black tracking-tight text-white truncate">
                    Instalar NyTEX ERP como App
                  </h3>
                  <p className="text-[11px] text-cyan-200/90 leading-snug">
                    En tu celular o PC sin pestañas ni barra URL
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-no-auto-fs="true"
                onClick={() => setShowInstallGuide(false)}
                className="text-slate-300 hover:text-white hover:bg-white/10 rounded-lg px-2 py-1 text-sm font-bold transition-colors shrink-0"
                title="Cerrar"
              >
                ✕
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-3.5 text-xs overflow-y-auto">
              {/* Si el navegador habilitó el diálogo nativo en 1 clic */}
              {hasNativeInstallPrompt ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center space-y-3">
                  <p className="text-emerald-900 font-bold text-sm">
                    ¡Tu navegador está listo para instalar NyTEX ERP en 1 clic!
                  </p>
                  <button
                    type="button"
                    data-no-auto-fs="true"
                    onClick={installPwa}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-black text-xs shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <span>📲</span>
                    <span>Instalar NyTEX ERP Ahora</span>
                  </button>
                </div>
              ) : (
                <>
                  {/* Paso 1: Si está en Pantalla Completa, primero salir para ver el menú del navegador */}
                  {(isApiFullscreen || isF11Fullscreen) && (
                    <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 space-y-2">
                      <div className="flex items-center gap-2 text-amber-900 font-black">
                        <span className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center text-[11px] shrink-0">1</span>
                        <span>Sal un momento de Pantalla Completa para ver el menú del navegador</span>
                      </div>
                      <p className="text-[11px] text-amber-800 leading-relaxed">
                        Mientras estás en Pantalla Completa, el navegador oculta su menú de instalación.
                      </p>
                      {isApiFullscreen ? (
                        <button
                          type="button"
                          data-no-auto-fs="true"
                          onClick={exitFullscreen}
                          className="w-full py-2 px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-sm transition-colors flex items-center justify-center gap-1.5"
                        >
                          <span>⤢</span>
                          <span>Mostrar barra del navegador ahora</span>
                        </button>
                      ) : (
                        <div className="text-[11px] font-bold text-amber-900 bg-amber-100 rounded-lg px-3 py-1.5">
                          Presiona la tecla <kbd className="px-1.5 py-0.5 bg-white border border-amber-300 rounded font-mono">F11</kbd> para mostrar temporalmente la barra del navegador.
                        </div>
                      )}
                    </div>
                  )}

                  {/* Instrucciones para Celular (Android / iPhone) */}
                  <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center gap-2 font-black text-emerald-950">
                      <span className="text-base">📱</span>
                      <span>En Celular (Android Chrome / iPhone Safari)</span>
                    </div>
                    <ul className="list-disc list-inside space-y-1.5 text-[11px] text-slate-700 leading-relaxed">
                      <li>
                        <strong>Android (Chrome):</strong> Toca el menú{' '}
                        <span className="px-1.5 py-0.5 bg-white border border-slate-300 rounded font-mono font-bold text-slate-900">⋮</span>{' '}
                        arriba a la derecha y elige <strong>Instalar aplicación</strong> o <strong>Agregar a la pantalla principal</strong>.
                      </li>
                      <li>
                        <strong>iPhone / iPad (Safari):</strong> Toca el botón <strong>Compartir</strong> (cuadro con flecha ↑) y selecciona <strong>Agregar a inicio</strong>.
                      </li>
                    </ul>
                  </div>

                  {/* Instrucciones para Microsoft Edge */}
                  <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center gap-2 font-black text-blue-950">
                      <span className="text-base">🌐</span>
                      <span>En Microsoft Edge (Windows)</span>
                    </div>
                    <ol className="list-decimal list-inside space-y-1.5 text-[11px] text-slate-700 leading-relaxed">
                      <li>
                        En el extremo derecho de la barra de dirección, haz clic en el ícono{' '}
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-white border border-blue-200 rounded font-bold text-blue-900">
                          ⊞+ App disponible
                        </span>{' '}
                        <strong>o</strong> abre el menú{' '}
                        <span className="px-1.5 py-0.5 bg-white border border-slate-300 rounded font-mono font-bold text-slate-900">···</span>{' '}
                        (arriba a la derecha).
                      </li>
                      <li>
                        Selecciona <strong>Aplicaciones</strong> → <strong>Instalar NyTEX ERP</strong>{' '}
                        <span className="text-slate-500">(o «Instalar este sitio como una aplicación»)</span>.
                      </li>
                      <li>
                        Pulsa <strong>Instalar</strong> y marca <em>Anclar a la barra de tareas</em> o <em>Crear acceso directo en el escritorio</em>.
                      </li>
                    </ol>
                  </div>

                  {/* Instrucciones para Google Chrome */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center gap-2 font-black text-slate-900">
                      <span className="text-base">🧭</span>
                      <span>En Google Chrome (PC)</span>
                    </div>
                    <ol className="list-decimal list-inside space-y-1.5 text-[11px] text-slate-700 leading-relaxed">
                      <li>
                        Haz clic en el ícono de <strong>Instalar</strong> (monitor con flecha ↓) en el borde derecho de la barra de dirección, <strong>o</strong> abre el menú{' '}
                        <span className="px-1.5 py-0.5 bg-white border border-slate-300 rounded font-mono font-bold text-slate-900">⋮</span>.
                      </li>
                      <li>
                        Elige <strong>Transmitir, guardar y compartir</strong> → <strong>Instalar NyTEX ERP</strong>.
                      </li>
                    </ol>
                  </div>
                </>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Manifiesto PWA y Service Worker activos
                </span>
                <button
                  type="button"
                  data-no-auto-fs="true"
                  onClick={() => setShowInstallGuide(false)}
                  className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors"
                >
                  Entendido
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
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
