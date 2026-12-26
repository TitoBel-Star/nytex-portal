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
    focusRing: 'focus-within:border-amber-600 focus-within:ring-2 focus-within:ring-amber-100',
    borderMenu: 'border-amber-300',
    headerBg: 'bg-amber-50/90 border-amber-200 text-amber-900',
    headerHint: 'text-amber-700',
    highlightRow: 'bg-amber-50 text-amber-950',
    codeText: 'text-amber-800',
    resetBtn: 'bg-amber-100 hover:bg-amber-200 text-amber-900'
  },
  blue: {
    focusRing: 'focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100',
    borderMenu: 'border-blue-300',
    headerBg: 'bg-blue-50/90 border-blue-200 text-blue-900',
    headerHint: 'text-blue-700',
    highlightRow: 'bg-blue-50 text-blue-950',
    codeText: 'text-blue-800',
    resetBtn: 'bg-blue-100 hover:bg-blue-200 text-blue-900'
  },
  red: {
    focusRing: 'focus-within:border-red-600 focus-within:ring-2 focus-within:ring-red-100',
    borderMenu: 'border-red-300',
    headerBg: 'bg-red-50/90 border-red-200 text-red-900',
    headerHint: 'text-red-700',
    highlightRow: 'bg-red-50 text-red-950',
    codeText: 'text-red-800',
    resetBtn: 'bg-red-100 hover:bg-red-200 text-red-900'
  },
  rose: {
    focusRing: 'focus-within:border-rose-600 focus-within:ring-2 focus-within:ring-rose-100',
    borderMenu: 'border-rose-300',
    headerBg: 'bg-rose-50/90 border-rose-200 text-rose-900',
    headerHint: 'text-rose-700',
    highlightRow: 'bg-rose-50 text-rose-950',
    codeText: 'text-rose-800',
    resetBtn: 'bg-rose-100 hover:bg-rose-200 text-rose-900'
  },
  emerald: {
    focusRing: 'focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-100',
    borderMenu: 'border-emerald-300',
    headerBg: 'bg-emerald-50/90 border-emerald-200 text-emerald-900',
    headerHint: 'text-emerald-700',
    highlightRow: 'bg-emerald-50 text-emerald-950',
    codeText: 'text-emerald-800',
    resetBtn: 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900'
  }
};

/**
 * Selector con búsqueda predictiva letra a letra y número a número.
 * Usa portal con posicionamiento fijo para evitar recortes dentro de modales o contenedores con scroll.
 *
 * Cada opción en `options`:
 *  {
 *    value: string | number,
 *    displayLabel: string,     // Texto mostrado en el input cuando está seleccionado
 *    title: string,            // Línea principal en el desplegable
 *    code?: string,            // Código / SKU destacado en monospace
 *    meta?: string[],          // Etiquetas secundarias (ej. NIT, Existencia, Costo)
 *    badge?: string,           // Badge opcional (ej. Condición de pago o Categoría)
 *    searchFields?: string[]   // Campos adicionales a indexar (sin ruido)
 *  }
 */
export default function SearchableSelect({
  options = [],
  value = '',
  onChange,
  placeholder = 'Escribir letras o números para buscar...',
  hint = 'Escriba letras o números',
  itemSingular = 'registro',
  itemPlural = 'registros',
  accent = 'amber',
  compact = false,
  minDropdownWidth = 340,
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

  const [query, setQuery] = useState(selectedDisplayLabel);
  const [isOpen, setIsOpen] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(0);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 320, openUp: false });

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const menuRef = useRef(null);
  const listRef = useRef(null);

  // Sincronizar texto mostrado cuando cambia el valor seleccionado externamente
  useEffect(() => {
    if (!isOpen && !isFiltering) {
      setQuery(selectedDisplayLabel);
    }
  }, [selectedDisplayLabel, isOpen, isFiltering]);

  const filteredOptions = useMemo(() => {
    if (!isFiltering) return options;
    const raw = normalizeSearchText(query);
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
  }, [options, isFiltering, query]);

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
    const openUp = spaceBelow < 220 && spaceAbove > spaceBelow;
    setMenuPos({
      top: openUp ? rect.top - 4 : rect.bottom + 4,
      left,
      width: desiredWidth,
      openUp,
      maxHeight: Math.min(260, Math.max(140, (openUp ? spaceAbove : spaceBelow) - 34))
    });
  }, [minDropdownWidth]);

  useEffect(() => {
    if (!isOpen) return;
    updateMenuPosition();
    const onScrollOrResize = () => updateMenuPosition();
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, true);
    return () => {
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize, true);
    };
  }, [isOpen, updateMenuPosition]);

  // Cerrar al hacer clic fuera (revisando contenedor y portal)
  useEffect(() => {
    if (!isOpen) return;
    const onDocMouseDown = (e) => {
      const inContainer = containerRef.current && containerRef.current.contains(e.target);
      const inMenu = menuRef.current && menuRef.current.contains(e.target);
      if (!inContainer && !inMenu) {
        setIsOpen(false);
        setIsFiltering(false);
        setQuery(selectedDisplayLabel);
      }
    };
    document.addEventListener('mousedown', onDocMouseDown);
    return () => document.removeEventListener('mousedown', onDocMouseDown);
  }, [isOpen, selectedOpt]);

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector(`[data-ss-idx="${highlightIdx}"]`);
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightIdx, isOpen]);

  const handleSelect = (opt) => {
    if (!opt) return;
    setQuery(opt.displayLabel);
    setIsFiltering(false);
    setIsOpen(false);
    setHighlightIdx(0);
    if (onChange) onChange(opt.value, opt);
  };

  const handleKeyDown = (e) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      setIsOpen(true);
      setHighlightIdx(0);
      return;
    }
    if (!isOpen) return;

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
      const target = filteredOptions[highlightIdx] || filteredOptions[0];
      if (target) handleSelect(target);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      setIsFiltering(false);
      setQuery(selectedDisplayLabel);
    }
  };

  const activeHighlightQuery = isFiltering ? query : '';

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
          className={`bg-white border ${styles.borderMenu} rounded-xl shadow-2xl overflow-hidden`}
        >
          <div className={`px-3 py-1.5 border-b flex items-center justify-between text-[11px] font-semibold ${styles.headerBg}`}>
            <span>
              {filteredOptions.length} de {options.length} {options.length === 1 ? itemSingular : itemPlural}
            </span>
            <span className={`text-[10px] font-normal ${styles.headerHint}`}>{hint}</span>
          </div>
          <div
            ref={listRef}
            role="listbox"
            style={{ maxHeight: menuPos.maxHeight || 240 }}
            className="overflow-y-auto divide-y divide-gray-100"
          >
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-gray-500 space-y-2">
                <div>
                  Sin coincidencias para <strong className="text-gray-800">"{query}"</strong>
                </div>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setQuery('');
                    setIsFiltering(true);
                    setHighlightIdx(0);
                    inputRef.current?.focus();
                  }}
                  className={`px-2.5 py-1 rounded-md font-bold text-[11px] ${styles.resetBtn}`}
                >
                  Ver todos ({options.length})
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
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelect(opt);
                    }}
                    className={`w-full text-left px-3 py-2 transition flex items-start justify-between gap-2 ${
                      isHighlighted
                        ? styles.highlightRow
                        : isSelected
                          ? 'bg-emerald-50/50 text-gray-900'
                          : 'bg-white text-gray-800 hover:bg-gray-50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold leading-snug break-words">
                        {highlightMatch(opt.title, activeHighlightQuery)}
                      </div>
                      {(opt.code || (opt.meta && opt.meta.length > 0) || opt.badge) && (
                        <div className="text-[11px] text-gray-500 font-mono flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                          {opt.code && (
                            <span className={`font-semibold ${styles.codeText}`}>
                              {highlightMatch(opt.code, activeHighlightQuery)}
                            </span>
                          )}
                          {(opt.meta || []).map((m, mIdx) => (
                            <span key={mIdx}>{highlightMatch(m, activeHighlightQuery)}</span>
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
      <div
        className={`relative flex items-center border border-gray-300 rounded-lg bg-white transition ${styles.focusRing} ${
          disabled ? 'opacity-60 pointer-events-none bg-gray-100' : ''
        }`}
      >
        <span
          className={`${compact ? 'pl-1.5 pr-0.5 text-[10px]' : 'pl-2.5 pr-1 text-xs'} text-gray-400 select-none`}
          aria-hidden="true"
        >
          🔍
        </span>
        <input
          ref={inputRef}
          type="text"
          disabled={disabled}
          autoComplete="off"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          placeholder={placeholder}
          value={query}
          onFocus={(e) => {
            setIsOpen(true);
            setIsFiltering(false);
            setHighlightIdx(0);
            e.target.select();
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsFiltering(true);
            setIsOpen(true);
            setHighlightIdx(0);
          }}
          onKeyDown={handleKeyDown}
          className={`w-full bg-transparent text-gray-800 focus:outline-none truncate ${
            compact ? 'py-1.5 pr-0.5 text-xs font-mono' : 'py-2 pr-1 text-sm'
          }`}
        />
        {query && !disabled && (
          <button
            type="button"
            title="Limpiar búsqueda"
            onMouseDown={(e) => {
              e.preventDefault();
              setQuery('');
              setIsFiltering(true);
              setIsOpen(true);
              setHighlightIdx(0);
              inputRef.current?.focus();
            }}
            className={`${compact ? 'px-1 py-0.5 text-[10px]' : 'px-1.5 py-1 text-xs'} text-gray-400 hover:text-gray-700 font-bold`}
          >
            ✕
          </button>
        )}
        <button
          type="button"
          disabled={disabled}
          title={isOpen ? 'Ocultar lista' : `Mostrar todos (${options.length})`}
          onMouseDown={(e) => {
            e.preventDefault();
            if (isOpen) {
              setIsOpen(false);
              setIsFiltering(false);
              setQuery(selectedDisplayLabel);
            } else {
              setIsOpen(true);
              setIsFiltering(false);
              setHighlightIdx(0);
              inputRef.current?.focus();
            }
          }}
          className={`${compact ? 'px-1.5 py-1.5 text-[10px]' : 'px-2 py-2 text-xs'} text-gray-500 hover:text-gray-800 border-l border-gray-200`}
        >
          {isOpen ? '▴' : '▾'}
        </button>
      </div>
      {menuPortal}
    </div>
  );
}
