import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';

export const normalizeSearchText = (val) =>
  String(val || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const highlightMatch = (text, query) => {
  const source = String(text || '');
  const terms = normalizeSearchText(query).split(/\s+/).filter(Boolean);
  if (!source || terms.length === 0) return source;

  const chars = Array.from(source);
  const normChars = chars.map((ch) =>
    ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  );
  const normString = normChars.join('');
  const posToCharIdx = [];
  normChars.forEach((nc, charIdx) => {
    for (let k = 0; k < nc.length; k++) posToCharIdx.push(charIdx);
  });

  const matchedFlags = new Array(chars.length).fill(false);
  terms.forEach((term) => {
    let start = 0;
    while (start < normString.length) {
      const idx = normString.indexOf(term, start);
      if (idx === -1) break;
      for (let p = idx; p < idx + term.length; p++) {
        if (posToCharIdx[p] !== undefined) matchedFlags[posToCharIdx[p]] = true;
      }
      start = idx + term.length;
    }
  });

  const segments = [];
  let i = 0;
  while (i < chars.length) {
    const isMatch = matchedFlags[i];
    let chunk = chars[i];
    let j = i + 1;
    while (j < chars.length && matchedFlags[j] === isMatch) {
      chunk += chars[j];
      j++;
    }
    segments.push({ text: chunk, match: isMatch });
    i = j;
  }

  return segments.map((seg, idx) =>
    seg.match ? (
      <mark key={idx} className="bg-yellow-200 text-slate-950 font-extrabold rounded px-0.5">
        {seg.text}
      </mark>
    ) : (
      <React.Fragment key={idx}>{seg.text}</React.Fragment>
    )
  );
};

const ACCENT_STYLES = {
  amber: {
    triggerOpen: 'border-amber-600 ring-2 ring-amber-500/20 bg-amber-50/30 text-gray-900',
    triggerHover: 'hover:border-amber-400',
    borderMenu: 'border-amber-500',
    searchWrapBg: 'bg-amber-50/80 border-amber-200',
    searchInputBorder: 'border-amber-400 focus:border-amber-600',
    searchIcon: 'text-amber-600',
    highlightRow: 'bg-amber-50 text-amber-950',
    codeText: 'text-amber-800',
    resetBtn: 'bg-amber-100 hover:bg-amber-200 text-amber-900 border-amber-200'
  },
  blue: {
    triggerOpen: 'border-blue-600 ring-2 ring-blue-500/20 bg-blue-50/30 text-gray-900',
    triggerHover: 'hover:border-blue-400',
    borderMenu: 'border-blue-500',
    searchWrapBg: 'bg-blue-50/80 border-blue-200',
    searchInputBorder: 'border-blue-400 focus:border-blue-600',
    searchIcon: 'text-blue-600',
    highlightRow: 'bg-blue-50 text-blue-950',
    codeText: 'text-blue-800',
    resetBtn: 'bg-blue-100 hover:bg-blue-200 text-blue-900 border-blue-200'
  },
  red: {
    triggerOpen: 'border-red-600 ring-2 ring-red-500/20 bg-red-50/30 text-gray-900',
    triggerHover: 'hover:border-red-400',
    borderMenu: 'border-red-500',
    searchWrapBg: 'bg-red-50/80 border-red-200',
    searchInputBorder: 'border-red-400 focus:border-red-600',
    searchIcon: 'text-red-600',
    highlightRow: 'bg-red-50 text-red-950',
    codeText: 'text-red-800',
    resetBtn: 'bg-red-100 hover:bg-red-200 text-red-900 border-red-200'
  },
  rose: {
    triggerOpen: 'border-rose-600 ring-2 ring-rose-500/20 bg-rose-50/30 text-gray-900',
    triggerHover: 'hover:border-rose-400',
    borderMenu: 'border-rose-500',
    searchWrapBg: 'bg-rose-50/80 border-rose-200',
    searchInputBorder: 'border-rose-400 focus:border-rose-600',
    searchIcon: 'text-rose-600',
    highlightRow: 'bg-rose-50 text-rose-950',
    codeText: 'text-rose-800',
    resetBtn: 'bg-rose-100 hover:bg-rose-200 text-rose-900 border-rose-200'
  },
  emerald: {
    triggerOpen: 'border-emerald-600 ring-2 ring-emerald-500/20 bg-emerald-50/30 text-gray-900',
    triggerHover: 'hover:border-emerald-400',
    borderMenu: 'border-emerald-500',
    searchWrapBg: 'bg-emerald-50/80 border-emerald-200',
    searchInputBorder: 'border-emerald-400 focus:border-emerald-600',
    searchIcon: 'text-emerald-600',
    highlightRow: 'bg-emerald-50 text-emerald-950',
    codeText: 'text-emerald-800',
    resetBtn: 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border-emerald-200'
  }
};

/**
 * Selector con buscador predictivo dedicado (letra a letra y número a número).
 * Patrón idéntico al buscador de [1] Ventas, con portal anti-recorte para modales con scroll:
 * - Botón selector limpio mostrando el registro actual.
 * - Al hacer clic (o escribir cualquier tecla), abre un desplegable con caja de búsqueda
 *   dedicada y vacía auto-enfocada lista para escribir letra a letra o número a número.
 */
export default function SearchableSelect({
  options = [],
  value = '',
  onChange,
  placeholder = 'Escriba letras o números para buscar...',
  hint = 'Escriba letras o números',
  itemSingular = 'registro',
  itemPlural = 'registros',
  accent = 'amber',
  compact = false,
  minDropdownWidth = 360,
  inputClassName = '',
  disabled = false
}) {
  const styles = ACCENT_STYLES[accent] || ACCENT_STYLES.amber;

  const selectedOpt = useMemo(
    () => options.find((o) => String(o.value) === String(value)) || null,
    [options, value]
  );
  const selectedDisplayLabel = selectedOpt
    ? selectedOpt.displayLabel
    : value !== '' && value !== null && value !== undefined
      ? String(value)
      : '';

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightIdx, setHighlightIdx] = useState(0);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 360, openUp: false, maxHeight: 240 });

  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const searchInputRef = useRef(null);
  const menuRef = useRef(null);
  const listRef = useRef(null);

  const filteredOptions = useMemo(() => {
    const raw = normalizeSearchText(searchQuery);
    if (!raw) return options;
    const tokens = raw.split(/\s+/).filter(Boolean);
    const cleanRaw = raw.replace(/[^0-9a-z]/gi, '');

    const matches = options.filter((opt) => {
      const parts = [
        opt.title,
        opt.code,
        opt.displayLabel,
        ...(opt.searchFields || [])
      ];
      const normParts = parts.map((p) => normalizeSearchText(p));
      const strippedParts = parts.map((p) => String(p || '').replace(/[^0-9a-z]/gi, '').toLowerCase());
      const haystack = [...normParts, ...strippedParts].join(' ');

      return tokens.every((tk) => {
        const cleanTk = tk.replace(/[^0-9a-z]/gi, '');
        return haystack.includes(tk) || (cleanTk && haystack.includes(cleanTk));
      });
    });

    const scoreOpt = (opt) => {
      const nTitle = normalizeSearchText(opt.title);
      const nCode = normalizeSearchText(opt.code);
      const strippedCode = String(opt.code || '').replace(/[^0-9a-z]/gi, '').toLowerCase();
      if (nCode.startsWith(raw) || nTitle.startsWith(raw)) return 0;
      if (cleanRaw && strippedCode.startsWith(cleanRaw)) return 1;
      if (nTitle.split(/[\s,./-]+/).some((w) => w.startsWith(raw))) return 2;
      if (nCode.includes(raw) || (cleanRaw && strippedCode.includes(cleanRaw))) return 3;
      return 4;
    };

    return [...matches].sort((a, b) => scoreOpt(a) - scoreOpt(b));
  }, [options, searchQuery]);

  const updateMenuPosition = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const desiredWidth = Math.min(Math.max(rect.width, minDropdownWidth), vw - 24);
    let left = rect.left;
    if (left + desiredWidth > vw - 12) {
      left = Math.max(12, vw - desiredWidth - 12);
    }
    const spaceBelow = vh - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUp = spaceBelow < 260 && spaceAbove > spaceBelow;
    const available = openUp ? spaceAbove : spaceBelow;
    setMenuPos({
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      left,
      width: desiredWidth,
      openUp,
      maxHeight: Math.min(250, Math.max(130, available - 92))
    });
  }, [minDropdownWidth]);

  // Calcular posición y enfocar automáticamente la caja de búsqueda al abrir
  useEffect(() => {
    if (!isOpen) return;
    updateMenuPosition();
    const rafId = requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
    const onScrollOrResize = () => updateMenuPosition();
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, true);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize, true);
    };
  }, [isOpen, updateMenuPosition]);

  // Cerrar al hacer clic fuera (revisando botón selector y menú en portal)
  useEffect(() => {
    if (!isOpen) return;
    const onDocMouseDown = (e) => {
      const inContainer = containerRef.current && containerRef.current.contains(e.target);
      const inMenu = menuRef.current && menuRef.current.contains(e.target);
      if (!inContainer && !inMenu) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', onDocMouseDown);
    return () => document.removeEventListener('mousedown', onDocMouseDown);
  }, [isOpen]);

  // Mantener visible el ítem resaltado con teclado
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector(`[data-ss-idx="${highlightIdx}"]`);
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightIdx, isOpen]);

  const closeMenu = () => {
    setIsOpen(false);
    setSearchQuery('');
    setHighlightIdx(0);
  };

  const handleSelect = (opt) => {
    if (!opt) return;
    searchInputRef.current?.blur();
    closeMenu();
    if (onChange) onChange(opt.value, opt);
  };

  const handleTriggerClick = () => {
    if (disabled) return;
    if (isOpen) {
      closeMenu();
    } else {
      setSearchQuery('');
      setHighlightIdx(0);
      setIsOpen(true);
    }
  };

  // Si el usuario enfoca el botón selector y teclea directamente una letra o número, abre con ese carácter
  const handleTriggerKeyDown = (e) => {
    if (disabled) return;
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setSearchQuery('');
      setHighlightIdx(0);
      setIsOpen(true);
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      setSearchQuery(e.key);
      setHighlightIdx(0);
      setIsOpen(true);
    }
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx((prev) =>
        filteredOptions.length === 0 ? 0 : (prev + 1) % filteredOptions.length
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((prev) =>
        filteredOptions.length === 0 ? 0 : (prev - 1 + filteredOptions.length) % filteredOptions.length
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredOptions[Math.min(highlightIdx, Math.max(0, filteredOptions.length - 1))];
      if (target) handleSelect(target);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu();
      triggerRef.current?.focus();
    } else if (e.key === 'Tab') {
      closeMenu();
    }
  };

  const menuPortal = isOpen
    ? createPortal(
        <div
          ref={menuRef}
          style={{
            position: 'fixed',
            top: menuPos.top,
            left: menuPos.left,
            width: menuPos.width,
            transform: menuPos.openUp ? 'translateY(-100%)' : 'none',
            zIndex: 9999
          }}
          className={`bg-white border-2 ${styles.borderMenu} rounded-xl shadow-2xl overflow-hidden`}
        >
          {/* Caja de búsqueda dedicada (vacía y auto-enfocada al abrir) */}
          <div className={`p-2.5 border-b ${styles.searchWrapBg}`}>
            <div className="relative">
              <span
                className={`absolute left-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none ${styles.searchIcon}`}
                aria-hidden="true"
              >
                🔎
              </span>
              <input
                ref={searchInputRef}
                type="text"
                autoComplete="off"
                autoFocus
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setHighlightIdx(0);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder={placeholder}
                className={`w-full pl-8 pr-8 py-2 bg-white border-2 ${styles.searchInputBorder} rounded-lg text-xs font-semibold text-gray-900 placeholder-gray-400 focus:outline-none shadow-2xs`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSearchQuery('');
                    setHighlightIdx(0);
                    searchInputRef.current?.focus();
                  }}
                  title="Limpiar texto"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 text-xs font-bold cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Barra de conteo en vivo */}
          <div
            onMouseDown={(e) => {
              e.preventDefault();
              searchInputRef.current?.focus();
            }}
            className="px-3 py-1.5 bg-slate-50 border-b border-gray-200 flex items-center justify-between gap-2 text-[11px] select-none"
          >
            <span className="font-bold text-slate-600 truncate">
              {searchQuery.trim()
                ? `Coincidencias para "${searchQuery.trim()}" (${filteredOptions.length})`
                : `${options.length} ${options.length === 1 ? itemSingular : itemPlural} disponibles`}
            </span>
            <span className="text-[10px] text-slate-500 shrink-0">{hint}</span>
          </div>

          {/* Lista de coincidencias */}
          <div
            ref={listRef}
            role="listbox"
            style={{ maxHeight: menuPos.maxHeight || 240 }}
            className="overflow-y-auto divide-y divide-gray-100"
          >
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-gray-500 space-y-2">
                <div>
                  Sin coincidencias para <strong className="text-gray-800">"{searchQuery}"</strong>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSearchQuery('');
                    setHighlightIdx(0);
                    searchInputRef.current?.focus();
                  }}
                  className={`px-2.5 py-1 rounded-md border font-bold text-[11px] cursor-pointer ${styles.resetBtn}`}
                >
                  Limpiar búsqueda ({options.length})
                </button>
              </div>
            ) : (
              filteredOptions.map((opt, idx) => {
                const isSelected = String(opt.value) === String(value);
                const isHighlighted = idx === highlightIdx;
                return (
                  <button
                    key={`${opt.value}-${idx}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-ss-idx={idx}
                    onMouseEnter={() => setHighlightIdx(idx)}
                    onClick={() => handleSelect(opt)}
                    className={`w-full text-left px-3 py-2 transition flex items-start justify-between gap-2 cursor-pointer ${
                      isHighlighted
                        ? styles.highlightRow
                        : isSelected
                          ? 'bg-emerald-50/50 text-gray-900'
                          : 'bg-white text-gray-800 hover:bg-gray-50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold leading-snug break-words">
                        {highlightMatch(opt.title, searchQuery)}
                      </div>
                      {(opt.code || (opt.meta && opt.meta.length > 0) || opt.badge) && (
                        <div className="text-[11px] text-gray-500 font-mono flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                          {opt.code && (
                            <span className={`font-semibold ${styles.codeText}`}>
                              {highlightMatch(opt.code, searchQuery)}
                            </span>
                          )}
                          {(opt.meta || []).map((m, mIdx) => (
                            <span key={mIdx}>{highlightMatch(m, searchQuery)}</span>
                          ))}
                          {opt.badge && (
                            <span className="font-sans text-[10px] px-1.5 py-0.2 rounded bg-gray-100 text-gray-600">
                              {opt.badge}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    {isSelected && (
                      <span className="text-emerald-600 font-black text-xs shrink-0 mt-0.5">✓</span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <div ref={containerRef} className={`relative ${inputClassName}`}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
        title={selectedDisplayLabel || placeholder}
        className={`w-full border rounded-lg text-left transition flex items-center justify-between gap-1.5 cursor-pointer ${
          compact ? 'px-2 py-1.5 text-xs font-mono' : 'px-3 py-2 text-sm'
        } ${
          isOpen
            ? styles.triggerOpen
            : `border-gray-300 bg-white text-gray-800 ${styles.triggerHover}`
        } ${disabled ? 'opacity-60 pointer-events-none bg-gray-100' : ''}`}
      >
        <span className="flex items-center gap-1.5 min-w-0 flex-1">
          <span className="text-gray-400 text-xs shrink-0" aria-hidden="true">🔎</span>
          <span className={`truncate ${selectedDisplayLabel ? 'font-semibold text-gray-900' : 'text-gray-400'}`}>
            {selectedDisplayLabel || placeholder}
          </span>
        </span>
        <span className="text-gray-500 text-xs shrink-0 pl-1">
          {isOpen ? '▴' : '▾'}
        </span>
      </button>
      {menuPortal}
    </div>
  );
}
