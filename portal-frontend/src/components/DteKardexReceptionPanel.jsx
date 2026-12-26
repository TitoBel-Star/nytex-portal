import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';

const round4 = (n) => Math.round(((parseFloat(n) || 0) + Number.EPSILON) * 10000) / 10000;
const round2 = (n) => Math.round(((parseFloat(n) || 0) + Number.EPSILON) * 100) / 100;

const fmtMoney = (v, decimals = 2) =>
  Number(v || 0).toLocaleString('es-MX', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });

const normalizeSearchText = (val) =>
  String(val || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

function SkuSearchCombobox({
  items = [],
  selectedId = null,
  onSelect,
  onCreateNew = null,
  isInvalid = false
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [highlightIdx, setHighlightIdx] = useState(0);
  const [dropdownStyle, setDropdownStyle] = useState(null);

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  const selectedItem = useMemo(
    () => (selectedId ? items.find(i => Number(i.id) === Number(selectedId)) || null : null),
    [items, selectedId]
  );

  const { visibleMatches, totalMatches } = useMemo(() => {
    const q = normalizeSearchText(searchText);
    if (!q) {
      return { visibleMatches: items.slice(0, 80), totalMatches: items.length };
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    const scored = [];
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const skuNorm = normalizeSearchText(it.sku);
      const nameNorm = normalizeSearchText(it.name);
      const catNorm = normalizeSearchText(it.category);
      const locNorm = normalizeSearchText(it.location);
      const combined = `${skuNorm} ${nameNorm} ${catNorm} ${locNorm}`;
      if (!tokens.every(tok => combined.includes(tok))) continue;

      let rank = 4;
      if (skuNorm === q) rank = 0;
      else if (skuNorm.startsWith(q)) rank = 1;
      else if (skuNorm.includes(q)) rank = 2;
      else if (nameNorm.startsWith(q)) rank = 3;
      scored.push({ it, rank });
    }
    scored.sort((a, b) => a.rank - b.rank || String(a.it.sku || '').localeCompare(String(b.it.sku || '')));
    return {
      visibleMatches: scored.slice(0, 80).map(s => s.it),
      totalMatches: scored.length
    };
  }, [items, searchText]);

  const updatePosition = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const viewportH = window.innerHeight || 768;
    const viewportW = window.innerWidth || 1024;
    const spaceBelow = viewportH - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUp = spaceBelow < 220 && spaceAbove > spaceBelow;
    const maxHeight = Math.min(300, Math.max(150, (openUp ? spaceAbove : spaceBelow) - 8));
    const width = Math.min(Math.max(rect.width, 320), viewportW - 24);
    const left = Math.min(rect.left, viewportW - width - 12);

    setDropdownStyle({
      position: 'fixed',
      left: Math.max(12, left),
      width,
      ...(openUp
        ? { bottom: viewportH - rect.top + 4 }
        : { top: rect.bottom + 4 }),
      maxHeight,
      zIndex: 90
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();
    const onScrollOrResize = () => updatePosition();
    const onOutsideClick = (e) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target)
      ) {
        setIsOpen(false);
        setSearchText('');
      }
    };
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, true);
    document.addEventListener('mousedown', onOutsideClick);
    return () => {
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize, true);
      document.removeEventListener('mousedown', onOutsideClick);
    };
  }, [isOpen, updatePosition]);

  useEffect(() => {
    setHighlightIdx(0);
  }, [searchText, isOpen]);

  useEffect(() => {
    if (!isOpen || !dropdownRef.current) return;
    const activeEl = dropdownRef.current.querySelector(`[data-sku-opt-idx="${highlightIdx}"]`);
    if (activeEl) activeEl.scrollIntoView({ block: 'nearest' });
  }, [highlightIdx, isOpen]);

  const handlePick = (item) => {
    onSelect?.(item);
    setIsOpen(false);
    setSearchText('');
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onSelect?.(null);
    setSearchText('');
    setIsOpen(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleKeyDown = (e) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      e.preventDefault();
      setIsOpen(true);
      return;
    }
    if (!isOpen) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx(prev => (visibleMatches.length > 0 ? (prev + 1) % visibleMatches.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx(prev => (visibleMatches.length > 0 ? (prev - 1 + visibleMatches.length) % visibleMatches.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (visibleMatches[highlightIdx]) {
        handlePick(visibleMatches[highlightIdx]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      setSearchText('');
    }
  };

  const displayValue = isOpen
    ? searchText
    : (selectedItem ? `${selectedItem.sku} — ${selectedItem.name}` : '');

  const inputPlaceholder = isOpen
    ? (selectedItem
      ? `Actual: ${selectedItem.sku} — escriba código o nombre para buscar...`
      : 'Escriba una letra, número de SKU o nombre del producto...')
    : '🔍 Buscar por código SKU, número o nombre del producto...';

  return (
    <div ref={containerRef} className="relative">
      <div className="relative flex items-center">
        <span className="pointer-events-none absolute left-2.5 text-indigo-500 text-xs">🔍</span>
        <input
          ref={inputRef}
          type="text"
          autoComplete="off"
          value={displayValue}
          placeholder={inputPlaceholder}
          onFocus={() => {
            setIsOpen(true);
            setSearchText('');
          }}
          onChange={e => {
            setSearchText(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className={`w-full pl-8 pr-14 py-2 border-2 rounded-lg bg-white text-xs font-semibold outline-none transition ${
            isInvalid && !selectedItem
              ? 'border-rose-500 ring-2 ring-rose-200 focus:border-rose-600'
              : isOpen
                ? 'border-indigo-500 ring-2 ring-indigo-100'
                : selectedItem
                  ? 'border-emerald-300 text-slate-900'
                  : 'border-indigo-200 focus:border-indigo-500'
          }`}
        />
        <div className="absolute right-1.5 flex items-center gap-0.5">
          {(selectedItem || searchText) && (
            <button
              type="button"
              title="Limpiar selección"
              onMouseDown={e => e.preventDefault()}
              onClick={handleClear}
              className="w-6 h-6 rounded hover:bg-rose-100 text-gray-400 hover:text-rose-600 flex items-center justify-center text-xs font-bold transition"
            >
              ✕
            </button>
          )}
          <button
            type="button"
            tabIndex={-1}
            title={isOpen ? 'Cerrar lista' : 'Ver catálogo de SKUs'}
            onMouseDown={e => e.preventDefault()}
            onClick={() => {
              if (isOpen) {
                setIsOpen(false);
                setSearchText('');
              } else {
                setIsOpen(true);
                setSearchText('');
                inputRef.current?.focus();
              }
            }}
            className="w-6 h-6 rounded hover:bg-indigo-50 text-gray-500 flex items-center justify-center text-[11px] font-bold transition"
          >
            {isOpen ? '▴' : '▾'}
          </button>
        </div>
      </div>

      {selectedItem && !isOpen && (
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-2 py-0.5 font-semibold">
          <span className="font-mono font-black text-emerald-900">✓ {selectedItem.sku}</span>
          <span>•</span>
          <span>Stock: <strong>{selectedItem.stock} {selectedItem.unit}</strong></span>
          <span>•</span>
          <span>CPP: <strong className="font-mono">${fmtMoney(selectedItem.unitCost, 2)}</strong></span>
        </div>
      )}

      {isOpen && dropdownStyle && createPortal(
        <div
          ref={dropdownRef}
          style={dropdownStyle}
          className="bg-white rounded-xl shadow-2xl border-2 border-indigo-300 overflow-hidden flex flex-col"
        >
          <div className="px-3 py-1.5 bg-indigo-50 border-b border-indigo-100 flex items-center justify-between text-[10px] font-bold text-indigo-800 shrink-0">
            <span>
              {searchText.trim()
                ? `${totalMatches} coincidencia(s) para "${searchText.trim()}"`
                : `Catálogo disponible (${items.length} SKUs) — escriba para filtrar`}
            </span>
            <span className="text-indigo-500 font-mono">↑↓ Enter</span>
          </div>

          <div className="overflow-y-auto flex-1 divide-y divide-gray-100">
            {visibleMatches.length === 0 ? (
              <div className="p-4 text-center space-y-2">
                <div className="text-xs font-bold text-gray-600">
                  No se encontró ningún producto con &ldquo;{searchText.trim()}&rdquo;
                </div>
                {onCreateNew && (
                  <button
                    type="button"
                    onMouseDown={e => {
                      e.preventDefault();
                      setIsOpen(false);
                      onCreateNew(searchText.trim());
                      setSearchText('');
                    }}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black rounded-lg shadow-xs transition"
                  >
                    ➕ Crear SKU Nuevo en Catálogo
                  </button>
                )}
              </div>
            ) : (
              visibleMatches.map((it, idx) => {
                const isSelected = selectedItem && Number(selectedItem.id) === Number(it.id);
                const isHighlighted = idx === highlightIdx;
                return (
                  <button
                    key={it.id}
                    type="button"
                    data-sku-opt-idx={idx}
                    onMouseEnter={() => setHighlightIdx(idx)}
                    onMouseDown={e => {
                      e.preventDefault();
                      handlePick(it);
                    }}
                    className={`w-full text-left px-3 py-2 transition flex items-start justify-between gap-2 ${
                      isHighlighted
                        ? 'bg-indigo-600 text-white'
                        : isSelected
                          ? 'bg-emerald-50 text-emerald-950'
                          : 'bg-white text-gray-800 hover:bg-indigo-50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`font-mono font-black text-[11px] px-1.5 py-0.5 rounded ${
                          isHighlighted
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 text-slate-900 border border-slate-200'
                        }`}>
                          {it.sku}
                        </span>
                        {isSelected && (
                          <span className={`text-[10px] font-black ${isHighlighted ? 'text-emerald-200' : 'text-emerald-700'}`}>
                            ✓ Actual
                          </span>
                        )}
                      </div>
                      <div className={`text-xs font-semibold truncate mt-0.5 ${isHighlighted ? 'text-white' : 'text-gray-900'}`}>
                        {it.name}
                      </div>
                    </div>
                    <div className={`text-right font-mono text-[10px] shrink-0 ${isHighlighted ? 'text-indigo-100' : 'text-gray-500'}`}>
                      <div className={`font-bold ${isHighlighted ? 'text-white' : 'text-gray-800'}`}>
                        Stock: {it.stock} {it.unit}
                      </div>
                      <div>CPP: ${fmtMoney(it.unitCost, 2)}</div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {totalMatches > visibleMatches.length && (
            <div className="px-3 py-1 bg-amber-50 border-t border-amber-200 text-[10px] font-semibold text-amber-900 text-center shrink-0">
              Mostrando {visibleMatches.length} de {totalMatches} SKUs — siga escribiendo para afinar la búsqueda
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}

const isCommercialDiscountLine = (ln) => {
  const text = `${ln?.vendorDescription || ''} ${ln?.vendorSku || ''}`;
  return /\b(dcto\.?|desc\.?|descuento|bonificaci[oó]n|rebaja|pronto\s*pago|por\s*volumen|ajuste\s*de\s*precio|nota\s*de\s*cr[eé]dito|flete|servicio)\b/i.test(text);
};

const isPoRec = (rec) =>
  Boolean(rec && (rec.sourceType === 'PO' || Number(rec.inboundDteId) < 0 || rec.poCode || rec.dteType === 'OC-PO'));

const broadcastSync = () => {
  try {
    window.dispatchEvent(new Event('nytex:data-sync'));
    const ch = new BroadcastChannel('nytex_dte_sync');
    ch.postMessage({ type: 'RECEPTION_UPDATED', time: Date.now() });
    ch.close();
  } catch (_) {}
};

export default function DteKardexReceptionPanel({
  focusReceptionCode = null,
  onClearFocus = null,
  onConfirmed = null,
  onNotify = null,
  onOpenKardex = null,
  onNavigateToCxp = null,
  onNavigateToCompras = null
}) {
  const [data, setData] = useState({
    receptions: [],
    mappings: [],
    inventoryItems: [],
    availableCreditNotes: [],
    metrics: {
      totalReceptions: 0,
      pendingCount: 0,
      partialShortageCount: 0,
      appliedCount: 0,
      omittedCount: 0,
      mappingsCount: 0,
      totalUnitsApplied: 0,
      totalShortageAmount: 0
    }
  });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('receptions'); // 'receptions' | 'mappings'
  const [statusFilter, setStatusFilter] = useState('Pendiente Bodega'); // 'Pendiente Bodega' | 'Parcial (Con Faltante)' | 'Aplicado a Kardex' | 'Omitido' | 'Todas'
  const [sourceFilter, setSourceFilter] = useState('Todos'); // 'Todos' | 'PO' | 'DTE'
  const [highlightedReceptionCode, setHighlightedReceptionCode] = useState(null);
  const [lastConfirmedBanner, setLastConfirmedBanner] = useState(null);
  const [busyId, setBusyId] = useState(null);

  // Modal de Confirmación de Bodega
  const [activeReception, setActiveReception] = useState(null);
  const [docAction, setDocAction] = useState('ENTRADA_COMPRA');
  const [confirmedBy, setConfirmedBy] = useState('Jefe de Bodega');
  const [warehouse, setWarehouse] = useState('Almacén General Central');
  const [notes, setNotes] = useState('');
  const [draftLines, setDraftLines] = useState([]);
  const [physicalCountVerified, setPhysicalCountVerified] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmModalError, setConfirmModalError] = useState('');
  const [invalidLineIndices, setInvalidLineIndices] = useState([]);

  // Modal de Resolución de Faltantes (Entrega Pendiente vs. Nota de Crédito DTE-05)
  const [shortageModalRec, setShortageModalRec] = useState(null);
  const [shortageMode, setShortageMode] = useState('ENTREGA_PENDIENTE'); // 'ENTREGA_PENDIENTE' | 'NOTA_CREDITO_DTE05'
  const [shortageReceiveMap, setShortageReceiveMap] = useState({});
  const [selectedCreditNoteId, setSelectedCreditNoteId] = useState('');
  const [manualCreditNoteRef, setManualCreditNoteRef] = useState('');
  const [manualCreditNoteGross, setManualCreditNoteGross] = useState('');
  const [shortageNotes, setShortageNotes] = useState('');
  const [resolvingShortage, setResolvingShortage] = useState(false);
  const [shortageModalError, setShortageModalError] = useState('');

  const loadData = useCallback(async () => {
    try {
      const res = await fetch('/api/inventario/dte-receptions');
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error('Error cargando recepciones DTE:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const handler = () => loadData();
    window.addEventListener('nytex:data-sync', handler);
    let ch;
    try {
      ch = new BroadcastChannel('nytex_dte_sync');
      ch.onmessage = () => loadData();
    } catch (_) {}
    return () => {
      window.removeEventListener('nytex:data-sync', handler);
      if (ch) ch.close();
    };
  }, [loadData]);

  const buildFallbackSkuCode = (ln, idx) => {
    const cleanVendor = String(ln?.vendorSku || '').toUpperCase().replace(/[^A-Z0-9-]+/g, '').slice(0, 14);
    if (cleanVendor && cleanVendor.length >= 3) return `SKU-${cleanVendor}`;
    const words = String(ln?.vendorDescription || 'ITEM').toUpperCase().replace(/[^A-Z0-9 ]+/g, ' ').trim().split(/\s+/).filter(Boolean);
    const prefix = (words[0] || 'ART').slice(0, 5);
    return `SKU-${prefix}-${String(idx + 1).padStart(3, '0')}`;
  };

  const openConfirmModal = useCallback((rec) => {
    setActiveReception(rec);
    setConfirmModalError('');
    setInvalidLineIndices([]);
    setPhysicalCountVerified(false);
    const rawItems = Array.isArray(rec.items) ? rec.items : [];
    const allCommercialDiscounts = rec.dteType === 'DTE-05' && rawItems.length > 0 && rawItems.every(isCommercialDiscountLine);
    setDocAction(
      allCommercialDiscounts && rec.status === 'Pendiente Bodega'
        ? 'AJUSTE_COSTO'
        : (rec.documentAction ||
          (rec.dteType === 'DTE-05' ? 'SALIDA_DEVOLUCION' : rec.dteType === 'DTE-06' ? 'AJUSTE_COSTO' : 'ENTRADA_COMPRA'))
    );
    setWarehouse(rec.warehouse || 'Almacén General Central');
    setNotes(rec.notes || '');
    const initialLines = rawItems.map((ln, idx) => ({
      ...ln,
      receivedBilledQty: ln.receivedBilledQty ?? ln.billedQty ?? 1,
      conversionFactor: ln.conversionFactor ?? ln.suggestedFactor ?? 1,
      saveMapping: ln.saveMapping !== false,
      createNewSku: Boolean(ln.createNewSku),
      newSkuCode: ln.newSkuCode || buildFallbackSkuCode(ln, idx),
      newSkuName: ln.newSkuName || String(ln.vendorDescription || '').slice(0, 90),
      newSkuCategory: ln.newSkuCategory || 'Inventario para Vender',
      newSkuUnit: ln.newSkuUnit || 'unidades',
      skipLine: Boolean(ln.skipLine)
    }));
    setDraftLines(initialLines);
  }, []);

  const openShortageModal = useCallback((rec, mode = 'ENTREGA_PENDIENTE') => {
    setShortageModalRec(rec);
    setShortageModalError('');
    setShortageMode(mode);
    const map = {};
    (Array.isArray(rec.shortageLines) ? rec.shortageLines : []).forEach(sl => {
      if ((parseFloat(sl.missingBilledQty) || 0) > 0) {
        map[sl.lineNo] = sl.missingBilledQty;
      }
    });
    setShortageReceiveMap(map);
    const matchingCns = (data.availableCreditNotes || []).filter(
      cn => String(cn.vendorNit || '').trim() === String(rec.vendorNit || '').trim() && cn.kardexStatus !== 'Omitido'
    );
    setSelectedCreditNoteId(matchingCns[0] ? String(matchingCns[0].id) : '');
    setManualCreditNoteRef('');
    setManualCreditNoteGross('');
    setShortageNotes('');
  }, [data.availableCreditNotes]);

  // Si viene un focusReceptionCode desde Compras [4] o Buzón DTE, destacar la tarjeta en Bodega [3]
  // sin auto-abrir el modal para que el operador vea primero la orden en cola y haga clic consciente en validar
  useEffect(() => {
    if (!focusReceptionCode || !data.receptions.length) return;
    const match = data.receptions.find(r => r.receptionCode === focusReceptionCode);
    if (match) {
      setViewMode('receptions');
      setSourceFilter(isPoRec(match) ? 'PO' : 'Todos');
      setStatusFilter(
        match.status === 'Pendiente Bodega'
          ? 'Pendiente Bodega'
          : match.status === 'Parcial (Con Faltante)'
            ? 'Parcial (Con Faltante)'
            : match.status === 'Aplicado a Kardex'
              ? 'Aplicado a Kardex'
              : 'Todas'
      );
      setHighlightedReceptionCode(match.receptionCode);
      setTimeout(() => {
        const el = document.getElementById(`reception-card-${match.receptionCode}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 120);
      onClearFocus?.();
    }
  }, [focusReceptionCode, data.receptions, onClearFocus]);

  const handleResolveShortageSubmit = async (e) => {
    e.preventDefault();
    if (!shortageModalRec) return;
    setShortageModalError('');
    if (!String(confirmedBy || '').trim()) {
      setShortageModalError('Ingrese el nombre del Responsable antes de continuar.');
      return;
    }
    if (shortageMode === 'NOTA_CREDITO_DTE05' && !selectedCreditNoteId && !String(manualCreditNoteRef || '').trim()) {
      setShortageModalError('Seleccione una Nota de Crédito (DTE-05) o digite manualmente el Folio de la Nota de Crédito.');
      return;
    }
    setResolvingShortage(true);
    try {
      const receivedShortageItems = Object.entries(shortageReceiveMap).map(([lineNo, qty]) => ({
        lineNo: Number(lineNo),
        receiveNowQty: parseFloat(qty) || 0
      }));
      const res = await fetch(`/api/inventario/dte-receptions/${shortageModalRec.id}/resolve-shortage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resolutionType: shortageMode,
          confirmedBy,
          notes: shortageNotes,
          receivedShortageItems,
          creditNoteInboundId: selectedCreditNoteId ? Number(selectedCreditNoteId) : null,
          creditNoteRef: manualCreditNoteRef,
          creditNoteGrossAmount: manualCreditNoteGross ? parseFloat(manualCreditNoteGross) : null
        })
      });
      const result = await res.json();
      if (res.ok && result.success) {
        const resolvedRec = shortageModalRec;
        setShortageModalError('');
        setLastConfirmedBanner({
          isPo: isPoRec(resolvedRec),
          receptionCode: resolvedRec.receptionCode,
          poCode: resolvedRec.poCode || resolvedRec.numeroControl,
          vendorName: resolvedRec.vendorName,
          billCode: result.reception?.billCode || resolvedRec.billCode || null,
          billStatus: null,
          billBalance: null,
          paymentTerms: null,
          journalEntryCode: result.journalEntryCode || null,
          totalKardexUnits: result.reception?.totalKardexUnits || 0,
          hasShortage: result.reception?.status === 'Parcial (Con Faltante)',
          shortageAmount: result.reception?.shortageAmount || 0,
          message: result.message
        });
        setHighlightedReceptionCode(resolvedRec.receptionCode);
        setStatusFilter(result.reception?.status === 'Parcial (Con Faltante)' ? 'Parcial (Con Faltante)' : 'Aplicado a Kardex');
        onNotify?.({ type: 'success', msg: result.message });
        setShortageModalRec(null);
        await loadData();
        onConfirmed?.(result);
        broadcastSync();
      } else {
        const errMsg = result.error || 'No se pudo resolver el faltante.';
        setShortageModalError(errMsg);
        onNotify?.({ type: 'error', msg: errMsg });
      }
    } catch (err) {
      setShortageModalError(err.message || 'Error de conexión al resolver el faltante.');
      onNotify?.({ type: 'error', msg: err.message });
    } finally {
      setResolvingShortage(false);
    }
  };

  const updateDraftLine = (index, patch) => {
    setDraftLines(prev => prev.map((ln, idx) => (idx === index ? { ...ln, ...patch } : ln)));
    setConfirmModalError('');
    setInvalidLineIndices(prev => prev.filter(i => i !== index));
  };

  // Cálculo en vivo de vista previa de Kardex y Costo Promedio Ponderado (CPP) por línea
  const computeLinePreview = (ln) => {
    const billedQty = Math.max(0.0001, parseFloat(ln.billedQty) || 1);
    const rawRec = ln.receivedBilledQty !== undefined && ln.receivedBilledQty !== '' ? parseFloat(ln.receivedBilledQty) : billedQty;
    const receivedQty = Number.isNaN(rawRec) ? billedQty : Math.max(0, rawRec);
    const factor = Math.max(0.0001, parseFloat(ln.conversionFactor) || 1);
    const billedNetTotal = round2(parseFloat(ln.billedNetLineTotal) || (billedQty * (parseFloat(ln.billedUnitPrice) || 0)));
    const ratio = billedQty > 0 ? receivedQty / billedQty : 1;
    const lineCost = docAction === 'AJUSTE_COSTO' ? billedNetTotal : round2(billedNetTotal * ratio);
    const kardexQty = docAction === 'AJUSTE_COSTO' ? 0 : round4(receivedQty * factor);
    const incomingUnitCost = kardexQty > 0 ? round4(lineCost / kardexQty) : 0;
    const hasShortage = docAction === 'ENTRADA_COMPRA' && (billedQty - receivedQty) > 0.0001;
    const missingBilledQty = hasShortage ? round4(billedQty - receivedQty) : 0;
    const missingCost = hasShortage ? round2(Math.max(0, billedNetTotal - lineCost)) : 0;

    const inv = !ln.createNewSku && ln.inventoryItemId
      ? data.inventoryItems.find(i => Number(i.id) === Number(ln.inventoryItemId))
      : null;

    const prevStock = inv ? round4(inv.stock || 0) : 0;
    const prevCost = inv ? round4(inv.unitCost || 0) : 0;
    const unitLabel = ln.createNewSku ? (ln.newSkuUnit || 'unidades') : (inv?.unit || ln.internalUnit || 'unidades');

    let newStock = prevStock;
    let newAvgCost = prevCost;
    let insufficientStock = false;

    if (docAction === 'ENTRADA_COMPRA') {
      newStock = round4(prevStock + kardexQty);
      if (prevStock <= 0) {
        newAvgCost = incomingUnitCost;
      } else {
        newAvgCost = newStock > 0 ? round4(((prevStock * prevCost) + (kardexQty * incomingUnitCost)) / newStock) : prevCost;
      }
    } else if (docAction === 'SALIDA_DEVOLUCION') {
      if (prevStock < kardexQty) insufficientStock = true;
      newStock = round4(Math.max(0, prevStock - kardexQty));
      if (newStock > 0) {
        newAvgCost = round4(Math.max(0, (prevStock * prevCost) - lineCost) / newStock);
      } else {
        newAvgCost = prevCost;
      }
    } else {
      newStock = prevStock;
      const isDebit = activeReception?.dteType === 'DTE-06';
      const delta = isDebit ? lineCost : -lineCost;
      newAvgCost = prevStock > 0 ? round4(Math.max(0, (prevStock * prevCost) + delta) / prevStock) : prevCost;
    }

    return {
      lineCost,
      kardexQty,
      incomingUnitCost,
      prevStock,
      prevCost,
      newStock,
      newAvgCost,
      unitLabel,
      insufficientStock,
      hasShortage,
      missingBilledQty,
      missingCost,
      inv
    };
  };

  const handleConfirmSubmit = async (e) => {
    e.preventDefault();
    if (!activeReception) return;
    setConfirmModalError('');
    setInvalidLineIndices([]);

    if (!String(confirmedBy || '').trim()) {
      setConfirmModalError('Ingrese el nombre del Responsable de Bodega antes de confirmar.');
      return;
    }

    if (!physicalCountVerified) {
      setConfirmModalError('Antes de afectar Kardex, CxP y Contabilidad, confirme en la casilla inferior que revisó y contó físicamente los productos y cantidades en Bodega [3].');
      return;
    }

    const activeEntries = draftLines
      .map((ln, idx) => ({ ln, idx }))
      .filter(({ ln }) => !ln.skipLine);

    if (activeEntries.length === 0) {
      setConfirmModalError('Todas las líneas están marcadas como omitidas. Si este documento no es inventariable, use "Omitir Recepción Completa" o desmarque alguna línea.');
      return;
    }

    const badIndices = [];
    const errorDetails = [];

    activeEntries.forEach(({ ln, idx }) => {
      const lineLabel = `Línea #${ln.lineNo || idx + 1} (${ln.vendorDescription || ln.vendorSku || 'Artículo'})`;
      if (!ln.createNewSku && !ln.inventoryItemId) {
        badIndices.push(idx);
        errorDetails.push(`${lineLabel}: seleccione un SKU existente en "SKU INTERNO NYTEX *" o haga clic en "➕ Crear SKU Nuevo en Catálogo".`);
      } else if (ln.createNewSku && (!String(ln.newSkuCode || '').trim() || !String(ln.newSkuName || '').trim())) {
        badIndices.push(idx);
        errorDetails.push(`${lineLabel}: complete el Código SKU Nuevo y el Nombre Interno del Producto.`);
      } else if (docAction === 'SALIDA_DEVOLUCION') {
        const preview = computeLinePreview(ln);
        if (preview.kardexQty <= 0) {
          badIndices.push(idx);
          errorDetails.push(`${lineLabel}: en una Nota de Crédito (DTE-05) en modo "Devolución Física", la cantidad a devolver debe ser mayor a 0. Si se trata de un descuento financiero sin movimiento de stock, elija arriba "💲 Solo Descuento / Ajuste de Precio" o use "Omitir" si no es inventariable.`);
        } else if (preview.insufficientStock) {
          badIndices.push(idx);
          errorDetails.push(`${lineLabel}: stock insuficiente (${preview.prevStock} ${preview.unitLabel}) para devolver ${preview.kardexQty}. Si es un descuento en precio, seleccione "💲 Solo Descuento / Ajuste de Precio".`);
        }
      }
    });

    if (badIndices.length > 0) {
      setInvalidLineIndices(badIndices);
      setConfirmModalError(
        errorDetails.length === 1
          ? errorDetails[0]
          : `Faltan ${errorDetails.length} línea(s) por completar antes de confirmar: ${errorDetails[0]}`
      );
      setTimeout(() => {
        const el = document.getElementById(`dte-line-card-${badIndices[0]}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 40);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/inventario/dte-receptions/${activeReception.id}/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentAction: docAction,
          confirmedBy,
          warehouse,
          notes,
          items: draftLines
        })
      });
      let result = {};
      try {
        result = await res.json();
      } catch (_) {
        result = {};
      }
      if (res.ok && result.success) {
        const confirmedRec = activeReception;
        setConfirmModalError('');
        setInvalidLineIndices([]);
        setPhysicalCountVerified(false);
        setLastConfirmedBanner({
          isPo: isPoRec(confirmedRec),
          receptionCode: confirmedRec.receptionCode,
          poCode: result.poCode || confirmedRec.poCode || confirmedRec.numeroControl,
          vendorName: confirmedRec.vendorName,
          billCode: result.billCode || confirmedRec.billCode || null,
          billStatus: result.billStatus || null,
          billBalance: result.billBalance ?? null,
          paymentTerms: result.paymentTerms || null,
          creditDays: result.creditDays ?? null,
          journalEntryCode: result.journalEntryCode || result.shortageJournalCode || null,
          totalKardexUnits: result.totalKardexUnits ?? result.reception?.totalKardexUnits ?? 0,
          totalAppliedCost: result.totalAppliedCost ?? result.reception?.totalAppliedCost ?? 0,
          hasShortage: Boolean(result.hasShortage),
          shortageAmount: result.shortageAmount || 0,
          message: result.message
        });
        setHighlightedReceptionCode(confirmedRec.receptionCode);
        setStatusFilter(result.hasShortage ? 'Parcial (Con Faltante)' : 'Aplicado a Kardex');
        onNotify?.({ type: result.hasShortage ? 'warning' : 'success', msg: result.message });
        setActiveReception(null);
        await loadData();
        onConfirmed?.(result);
        broadcastSync();
      } else {
        const errMsg = result.error || `No se pudo confirmar la recepción de bodega (HTTP ${res.status}).`;
        setConfirmModalError(errMsg);
        onNotify?.({ type: 'error', msg: errMsg });
      }
    } catch (err) {
      const errMsg = err.message || 'Error de conexión al confirmar la recepción.';
      setConfirmModalError(errMsg);
      onNotify?.({ type: 'error', msg: errMsg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleOmitReception = async (rec) => {
    const reason = window.prompt(
      `¿Por qué desea omitir la recepción ${rec.receptionCode} (${rec.numeroControl}) del Kardex?`,
      'No inventariable / Ya ingresado previamente por Orden de Compra'
    );
    if (reason === null) return;
    setBusyId(`omit_${rec.id}`);
    try {
      const res = await fetch(`/api/inventario/dte-receptions/${rec.id}/omit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason, user: confirmedBy })
      });
      const result = await res.json();
      if (res.ok) {
        onNotify?.({ type: 'warning', msg: result.message });
        await loadData();
        onConfirmed?.(result);
        broadcastSync();
      } else {
        onNotify?.({ type: 'error', msg: result.error || 'Error al omitir recepción.' });
      }
    } catch (err) {
      onNotify?.({ type: 'error', msg: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteMapping = async (mapping) => {
    if (!window.confirm(`¿Eliminar la homologación aprendida ${mapping.vendorSku} → ${mapping.internalSku} (×${mapping.conversionFactor})?`)) return;
    setBusyId(`del_map_${mapping.id}`);
    try {
      const res = await fetch(`/api/inventario/sku-mappings/${mapping.id}`, { method: 'DELETE' });
      if (res.ok) {
        onNotify?.({ type: 'success', msg: `Homologación ${mapping.vendorSku} eliminada.` });
        await loadData();
      }
    } catch (err) {
      onNotify?.({ type: 'error', msg: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const filteredReceptions = data.receptions
    .filter(r => (statusFilter === 'Todas' ? true : r.status === statusFilter))
    .filter(r => {
      if (sourceFilter === 'PO') return isPoRec(r);
      if (sourceFilter === 'DTE') return !isPoRec(r);
      return true;
    })
    .sort((a, b) => {
      // Destacar siempre la recepción enfocada primero, luego OC-PO antes que DTEs pendientes
      if (highlightedReceptionCode) {
        if (a.receptionCode === highlightedReceptionCode) return -1;
        if (b.receptionCode === highlightedReceptionCode) return 1;
      }
      if (statusFilter === 'Pendiente Bodega') {
        const aPo = isPoRec(a) ? 0 : 1;
        const bPo = isPoRec(b) ? 0 : 1;
        if (aPo !== bPo) return aPo - bPo;
      }
      return (b.id || 0) - (a.id || 0);
    });

  const getActionBadge = (action) => {
    switch (action) {
      case 'ENTRADA_COMPRA':
        return { text: '📥 Entrada Compra (+Stock)', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
      case 'SALIDA_DEVOLUCION':
        return { text: '↩️ Devolución Física NC (-Stock)', cls: 'bg-rose-100 text-rose-800 border-rose-200' };
      case 'AJUSTE_COSTO':
        return { text: '💲 Ajuste de Costo (Sin mover Stock)', cls: 'bg-indigo-100 text-indigo-800 border-indigo-200' };
      default:
        return { text: action, cls: 'bg-gray-100 text-gray-700 border-gray-200' };
    }
  };

  const getStatusBadge = (st) => {
    if (st === 'Aplicado a Kardex') return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    if (st === 'Parcial (Con Faltante)') return 'bg-rose-100 text-rose-900 border-rose-300 font-black animate-pulse';
    if (st === 'Pendiente Bodega') return 'bg-amber-100 text-amber-900 border-amber-300 animate-pulse';
    return 'bg-slate-100 text-slate-600 border-slate-300';
  };

  return (
    <div className="space-y-5">
      {/* Encabezado y KPIs del Motor Bodega -> Kardex */}
      <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 text-white rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <span className="inline-block px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 mb-1.5">
              📦 Control Físico de Bodega + Costo Promedio Ponderado (Art. 142-A C.T.)
            </span>
            <h4 className="text-lg font-black">
              Recepción Física de Bodega (OC de Compras & Facturas DTE) → Homologación → Kardex Automático
            </h4>
            <p className="text-xs text-teal-100/90 mt-1 max-w-3xl">
              Aquí llegan tanto las <strong>Órdenes de Compra (OC-PO)</strong> enviadas desde <strong>Compras [4]</strong> como los <strong>DTE de mercadería</strong> del Buzón Fiscal. Bodega verifica y digita las cantidades reales contadas antes de afectar el <strong>Kardex (CPP)</strong>, generar <strong>CxP</strong> o detectar faltantes.
            </p>
          </div>
          <button
            type="button"
            onClick={loadData}
            className="self-start lg:self-center px-3 py-2 bg-white/15 hover:bg-white/25 border border-white/20 rounded-lg text-xs font-bold transition"
          >
            🔄 Actualizar Bandeja
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="bg-slate-950/40 border border-white/10 rounded-xl p-3">
            <div className="text-[10px] uppercase font-bold text-amber-300">Pendientes de Bodega</div>
            <div className="text-2xl font-black font-mono text-amber-300">{data.metrics.pendingCount}</div>
            <div className="text-[10px] text-teal-100/80">
              {data.metrics.pendingPoCount > 0 || data.metrics.pendingDteCount > 0
                ? `${data.metrics.pendingPoCount || 0} OC-PO • ${data.metrics.pendingDteCount || 0} DTE`
                : 'Esperando conteo físico'}
            </div>
          </div>
          <div
            onClick={() => { setViewMode('receptions'); setStatusFilter('Parcial (Con Faltante)'); }}
            className="bg-rose-950/50 border border-rose-400/30 rounded-xl p-3 cursor-pointer hover:bg-rose-900/50 transition"
          >
            <div className="text-[10px] uppercase font-bold text-rose-300">⚠️ Con Faltante / Reclamo</div>
            <div className="text-2xl font-black font-mono text-rose-300">
              {data.metrics.partialShortageCount || 0}
            </div>
            <div className="text-[10px] text-rose-200 font-mono">
              ${fmtMoney(data.metrics.totalShortageAmount || 0)} faltante neto
            </div>
          </div>
          <div className="bg-slate-950/40 border border-white/10 rounded-xl p-3">
            <div className="text-[10px] uppercase font-bold text-emerald-300">Aplicados a Kardex</div>
            <div className="text-2xl font-black font-mono text-emerald-300">{data.metrics.appliedCount}</div>
            <div className="text-[10px] text-teal-100/80">Con CPP actualizado</div>
          </div>
          <div className="bg-slate-950/40 border border-white/10 rounded-xl p-3">
            <div className="text-[10px] uppercase font-bold text-indigo-300">Homologaciones Aprendidas</div>
            <div className="text-2xl font-black font-mono text-indigo-200">{data.metrics.mappingsCount}</div>
            <div className="text-[10px] text-teal-100/80">Proveedor → SKU + Factor</div>
          </div>
          <div className="bg-slate-950/40 border border-white/10 rounded-xl p-3">
            <div className="text-[10px] uppercase font-bold text-cyan-300">Unidades Movidas (Kardex)</div>
            <div className="text-2xl font-black font-mono text-cyan-200">{fmtMoney(data.metrics.totalUnitsApplied, 2)}</div>
            <div className="text-[10px] text-teal-100/80">Convertidas por empaque</div>
          </div>
        </div>
      </div>

      {/* Comprobante Inmediato Post-Confirmación (evita que el usuario se pierda viendo otros DTEs pendientes) */}
      {lastConfirmedBanner && (
        <div className={`rounded-2xl border-2 p-4 shadow-md space-y-3 ${
          lastConfirmedBanner.hasShortage
            ? 'bg-amber-50 border-amber-400 text-amber-950'
            : 'bg-emerald-50 border-emerald-400 text-emerald-950'
        }`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                  lastConfirmedBanner.hasShortage ? 'bg-amber-500 text-slate-950' : 'bg-emerald-600 text-white'
                }`}>
                  {lastConfirmedBanner.hasShortage ? '⚠️ RECEPCIÓN PARCIAL CONFIRMADA EN BODEGA [3]' : '✅ VALIDACIÓN FÍSICA COMPLETADA EN BODEGA [3]'}
                </span>
                <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-slate-900 text-white">
                  {lastConfirmedBanner.poCode}
                </span>
                <span className="font-mono text-xs text-slate-600">
                  ({lastConfirmedBanner.receptionCode})
                </span>
              </div>
              <p className="text-xs font-bold leading-relaxed">
                {lastConfirmedBanner.vendorName} — Se aplicaron <strong>+{fmtMoney(lastConfirmedBanner.totalKardexUnits, 2)} uds</strong> al <strong>Kardex [3]</strong>.
                {lastConfirmedBanner.billCode && (
                  <> Se generó el pasivo <strong className="font-mono">{lastConfirmedBanner.billCode}</strong> en <strong>CxP [9]</strong>
                    {lastConfirmedBanner.billBalance != null && (
                      <> con saldo pendiente <strong className="font-mono">${fmtMoney(lastConfirmedBanner.billBalance)}</strong> ({lastConfirmedBanner.billStatus || 'Pendiente de Pago'} — listo para programar pago en Tesorería [10])</>
                    )}.</>
                )}
                {lastConfirmedBanner.journalEntryCode && (
                  <> Póliza Contable <strong className="font-mono">{lastConfirmedBanner.journalEntryCode}</strong> asentada en <strong>Contabilidad [12]</strong>.</>
                )}
              </p>
              <p className="text-[11px] opacity-80">
                Mostramos abajo el registro ya aplicado ({lastConfirmedBanner.hasShortage ? 'Parcial (Con Faltante)' : 'Aplicado a Kardex'}) para su verificación. Este flujo para {lastConfirmedBanner.poCode} ha finalizado en Bodega.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLastConfirmedBanner(null)}
              className="text-xs font-black px-2 py-1 rounded hover:bg-black/5"
              title="Cerrar resumen"
            >
              ✕
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {onNavigateToCxp && lastConfirmedBanner.billCode && (
              <button
                type="button"
                onClick={onNavigateToCxp}
                className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-black rounded-lg shadow-sm transition"
              >
                💳 Ir a CxP [9] (Ver / Programar Pago {lastConfirmedBanner.billCode}) ➔
              </button>
            )}
            {onNavigateToCompras && lastConfirmedBanner.isPo && (
              <button
                type="button"
                onClick={onNavigateToCompras}
                className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-black rounded-lg shadow-sm transition"
              >
                🛒 Volver a Compras [4]
              </button>
            )}
            {data.metrics.pendingCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setLastConfirmedBanner(null);
                  setHighlightedReceptionCode(null);
                  setSourceFilter('Todos');
                  setStatusFilter('Pendiente Bodega');
                }}
                className="px-3.5 py-2 bg-white border border-gray-300 hover:bg-gray-100 text-gray-800 text-xs font-bold rounded-lg transition"
              >
                📥 Ver Otras Pendientes de Bodega ({data.metrics.pendingCount})
              </button>
            )}
          </div>
        </div>
      )}

      {/* Controles de vista y filtros */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setViewMode('receptions')}
            className={`px-3.5 py-2 text-xs font-bold rounded-lg transition ${
              viewMode === 'receptions' ? 'bg-teal-700 text-white shadow-sm' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            📥 Bandeja de Recepciones Bodega ({data.receptions.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('mappings')}
            className={`px-3.5 py-2 text-xs font-bold rounded-lg transition ${
              viewMode === 'mappings' ? 'bg-indigo-700 text-white shadow-sm' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            🔗 Homologaciones Aprendidas ({data.mappings.length})
          </button>
        </div>

        {viewMode === 'receptions' && (
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-500 px-1.5">Origen:</span>
              {[
                { key: 'Todos', label: 'Todos' },
                { key: 'PO', label: '🛒 Órdenes OC-PO' },
                { key: 'DTE', label: '📧 Facturas DTE' }
              ].map(src => (
                <button
                  key={src.key}
                  type="button"
                  onClick={() => setSourceFilter(src.key)}
                  className={`px-2 py-1 rounded text-[11px] font-bold transition ${
                    sourceFilter === src.key
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-white'
                  }`}
                >
                  {src.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-gray-500 font-bold">Estado:</span>
              {['Pendiente Bodega', 'Parcial (Con Faltante)', 'Aplicado a Kardex', 'Omitido', 'Todas'].map(st => {
                const isShortageTab = st === 'Parcial (Con Faltante)';
                const countBadge = isShortageTab && (data.metrics.partialShortageCount || 0) > 0
                  ? ` (${data.metrics.partialShortageCount})`
                  : '';
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1 rounded font-semibold ${
                      statusFilter === st
                        ? isShortageTab
                          ? 'bg-rose-600 text-white font-bold'
                          : 'bg-teal-100 text-teal-900 font-bold'
                        : isShortageTab && (data.metrics.partialShortageCount || 0) > 0
                          ? 'bg-rose-100 text-rose-900 font-bold hover:bg-rose-200'
                          : 'text-gray-500 hover:bg-gray-100'
                    }`}
                  >
                    {st}{countBadge}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-gray-400">Cargando recepciones de bodega y homologaciones...</div>
      ) : viewMode === 'receptions' ? (
        filteredReceptions.length === 0 ? (
          <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-10 text-center space-y-2">
            <div className="text-3xl">📦</div>
            <div className="text-sm font-bold text-gray-700">
              No hay recepciones en estado "{statusFilter}"{sourceFilter !== 'Todos' ? ` para origen ${sourceFilter === 'PO' ? 'Órdenes OC-PO' : 'Facturas DTE'}` : ''}.
            </div>
            <p className="text-xs text-gray-500 max-w-lg mx-auto">
              Cuando se envíe una <strong>Orden de Compra (OC-PO)</strong> desde <strong>Compras [4]</strong> o llegue un <strong>JSON DTE</strong> de mercadería al Buzón Fiscal, aparecerá aquí automáticamente listo para conteo físico de bodega y actualización de Kardex.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredReceptions.map(rec => {
              const lines = Array.isArray(rec.items) ? rec.items : [];
              const mappedCount = lines.filter(l => l.mapped && !l.skipLine).length;
              const activeCount = lines.filter(l => !l.skipLine).length;
              const actionBadge = getActionBadge(rec.documentAction);
              const movs = Array.isArray(rec.movementsCreated) ? rec.movementsCreated : [];
              const recIsPo = isPoRec(rec);
              const isHighlighted = highlightedReceptionCode && rec.receptionCode === highlightedReceptionCode;

              return (
                <div
                  key={rec.id}
                  id={`reception-card-${rec.receptionCode}`}
                  className={`bg-white border-2 rounded-2xl p-4 shadow-sm hover:border-teal-300 transition space-y-3 ${
                    isHighlighted
                      ? rec.status === 'Pendiente Bodega'
                        ? 'border-amber-500 ring-4 ring-amber-200/80 bg-amber-50/20'
                        : 'border-emerald-500 ring-4 ring-emerald-200/80'
                      : recIsPo
                        ? 'border-amber-200'
                        : 'border-gray-200'
                  }`}
                >
                  {isHighlighted && rec.status === 'Pendiente Bodega' && (
                    <div className="bg-amber-100 border border-amber-300 rounded-xl px-3.5 py-2 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2">
                      <span>
                        👉 <strong>PASO 1 DE 2 — ORDEN RECIBIDA EN BODEGA [3]:</strong> Esta orden llegó desde <strong>Compras [4]</strong> esperando su revisión física. Haga clic en <strong>"📦 Validar Conteo Físico OC"</strong> para verificar las cantidades recibidas en andén.
                      </span>
                      <button
                        type="button"
                        onClick={() => setHighlightedReceptionCode(null)}
                        className="text-[11px] font-bold text-amber-800 hover:underline"
                      >
                        Ocultar guía
                      </button>
                    </div>
                  )}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-slate-900 text-white">
                          {rec.receptionCode}
                        </span>
                        {recIsPo ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300">
                            🛒 Orden de Compra ({rec.poCode || rec.numeroControl})
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                            {rec.dteType}
                          </span>
                        )}
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${actionBadge.cls}`}>
                          {actionBadge.text}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(rec.status)}`}>
                          {rec.status === 'Aplicado a Kardex' ? '✓ Aplicado a Kardex' : rec.status}
                        </span>
                        {rec.billCode && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-100 text-purple-900 border border-purple-200">
                            CxP: {rec.billCode}
                          </span>
                        )}
                        {rec.journalEntryCode && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-100 text-blue-900 border border-blue-200">
                            📑 {rec.journalEntryCode}
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-black text-gray-900">
                        {rec.vendorName}{' '}
                        <span className="text-xs font-mono font-normal text-gray-500">({rec.vendorNit})</span>
                      </div>
                      <div className="text-[11px] text-gray-500 flex flex-wrap gap-x-3 gap-y-0.5">
                        <span className="font-mono">{recIsPo ? 'Folio OC:' : 'Folio:'} <strong className="text-gray-700">{rec.numeroControl}</strong></span>
                        <span>{recIsPo ? 'Entrega Programada:' : 'Fecha DTE:'} <strong>{rec.issueDate}</strong></span>
                        <span>Cuenta: <strong className="font-mono text-indigo-700">{rec.targetAccountCode}</strong></span>
                        <span>Monto Neto: <strong className="font-mono text-gray-900">${fmtMoney(rec.totalBilledAmount)}</strong></span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {rec.status === 'Pendiente Bodega' ? (
                        <>
                          <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                            mappedCount === activeCount && activeCount > 0
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}>
                            {mappedCount === activeCount && activeCount > 0
                              ? `✅ ${mappedCount}/${activeCount} SKUs listos`
                              : `🔗 ${mappedCount}/${activeCount} homologados`}
                          </span>
                          <button
                            type="button"
                            onClick={() => openConfirmModal(rec)}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-lg shadow-sm transition"
                          >
                            {recIsPo ? '📦 Validar Conteo Físico OC' : '📦 Confirmar Bodega & Kardex'}
                          </button>
                          <button
                            type="button"
                            disabled={busyId === `omit_${rec.id}`}
                            onClick={() => handleOmitReception(rec)}
                            className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-lg transition"
                          >
                            {recIsPo ? 'Rechazar' : 'Omitir'}
                          </button>
                        </>
                      ) : rec.status === 'Parcial (Con Faltante)' ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openShortageModal(rec, 'ENTREGA_PENDIENTE')}
                            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-lg shadow-sm transition"
                          >
                            📥 Recibir Faltante Pendiente
                          </button>
                          <button
                            type="button"
                            onClick={() => openShortageModal(rec, 'NOTA_CREDITO_DTE05')}
                            className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black rounded-lg shadow-sm transition"
                          >
                            {recIsPo ? '🚫 Cerrar Saldo Faltante OC' : '↩️ Cerrar con Nota de Crédito DTE-05'}
                          </button>
                        </div>
                      ) : (
                        <div className="text-right text-[11px] text-gray-500">
                          <div>Por: <strong className="text-gray-800">{rec.confirmedBy || 'Bodega'}</strong></div>
                          {rec.confirmedAt && (
                            <div>{new Date(rec.confirmedAt).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}</div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Alerta y detalle de Faltante Físico (3-Way Match activo) */}
                  {rec.status === 'Parcial (Con Faltante)' && Array.isArray(rec.shortageLines) && rec.shortageLines.length > 0 && (
                    <div className="bg-rose-50 border-2 border-rose-200 rounded-xl p-3.5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs font-black text-rose-900">
                          {recIsPo
                            ? `⚠️ RECEPCIÓN PARCIAL DE OC (${rec.poCode}): faltante pendiente de entrega $${fmtMoney(rec.shortageAmount || 0)} neto (no facturado ni contabilizado aún)`
                            : `⚠️ FALTANTE FÍSICO EN RECLAMO (3-Way Match): $${fmtMoney(rec.shortageAmount || 0)} neto en cuenta 1104-09`}
                        </div>
                        <div className="flex flex-wrap gap-1.5 text-[10px] font-mono">
                          {rec.shortageJournalCode && (
                            <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-900 font-bold">
                              📑 Póliza 1104-09: {rec.shortageJournalCode}
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded bg-rose-200 text-rose-950 font-bold">
                            {recIsPo ? '⏳ Backorder Pendiente' : '🔒 CxP En Disputa / Retenida'}
                          </span>
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-[11px]">
                          <thead className="text-rose-800 border-b border-rose-200">
                            <tr>
                              <th className="py-1 pr-2">SKU</th>
                              <th className="py-1 pr-2">Producto</th>
                              <th className="py-1 pr-2 text-right">{recIsPo ? 'Solicitado OC' : 'Facturado'}</th>
                              <th className="py-1 pr-2 text-right">Recibido</th>
                              <th className="py-1 pr-2 text-right">Faltante</th>
                              <th className="py-1 text-right">{recIsPo ? 'Pendiente Neto' : 'Monto Reclamo (1104-09)'}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-rose-100 font-mono">
                            {rec.shortageLines.filter(sl => (parseFloat(sl.missingBilledQty) || 0) > 0).map((sl, si) => (
                              <tr key={si}>
                                <td className="py-1 pr-2 font-bold text-rose-900">{sl.internalSku}</td>
                                <td className="py-1 pr-2 font-sans text-gray-800">{sl.vendorDescription}</td>
                                <td className="py-1 pr-2 text-right">{sl.billedQty} {sl.billedUnitLabel}</td>
                                <td className="py-1 pr-2 text-right text-emerald-700 font-bold">{sl.receivedQty}</td>
                                <td className="py-1 pr-2 text-right text-rose-700 font-black">
                                  -{sl.missingBilledQty} ({sl.missingKardexQty} {sl.internalUnit})
                                </td>
                                <td className="py-1 text-right font-black text-rose-900">${fmtMoney(sl.missingCost)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Sello de auditoría si un faltante previo ya fue resuelto */}
                  {rec.status === 'Aplicado a Kardex' && rec.shortageResolutionType && (
                    <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-3 py-2 text-[11px] text-indigo-900 flex flex-wrap items-center justify-between gap-2">
                      <span>
                        🛡️ <strong>Faltante resuelto ({
                          rec.shortageResolutionType === 'CIERRE_PARCIAL_OC'
                            ? `Cierre parcial OC: ${rec.shortageCreditNoteRef || 'Saldo cancelado'}`
                            : rec.shortageResolutionType === 'NOTA_CREDITO_DTE05'
                              ? `Nota de Crédito ${rec.shortageCreditNoteRef}`
                              : 'Entrega Física Pendiente'
                        }):</strong>{' '}
                        {recIsPo
                          ? 'Orden de Compra cerrada con Kardex, CxP y Contabilidad cuadrados al 100%.'
                          : 'Cuenta 1104-09 saldada a $0.00 y CxP liberada.'}
                      </span>
                      {rec.shortageResolutionJournalCode && (
                        <span className="font-mono font-bold bg-indigo-100 px-2 py-0.5 rounded">
                          📑 Póliza Cierre: {rec.shortageResolutionJournalCode}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Vista previa rápida de líneas o movimientos aplicados */}
                  {(rec.status === 'Aplicado a Kardex' || rec.status === 'Parcial (Con Faltante)') && movs.length > 0 ? (
                    <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-3 overflow-x-auto">
                      <div className="text-[10px] font-black uppercase text-emerald-800 mb-1.5">
                        ✓ Movimientos Aplicados al Kardex (Costo Promedio Ponderado)
                      </div>
                      <table className="w-full text-left text-[11px]">
                        <thead className="text-gray-500 border-b border-emerald-200">
                          <tr>
                            <th className="py-1 pr-2">SKU Interno</th>
                            <th className="py-1 pr-2">Artículo</th>
                            <th className="py-1 pr-2 text-right">Fact. × Factor</th>
                            <th className="py-1 pr-2 text-right">Mov. Kardex</th>
                            <th className="py-1 pr-2 text-right">Stock Ant → Nuevo</th>
                            <th className="py-1 pr-2 text-right">CPP Ant → Nuevo</th>
                            {onOpenKardex && <th className="py-1 text-right">Kardex</th>}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-emerald-100 font-mono">
                          {movs.map((m, i) => (
                            <tr key={i}>
                              <td className="py-1.5 pr-2 font-bold text-[#006EAD]">{m.sku}</td>
                              <td className="py-1.5 pr-2 font-sans text-gray-800">{m.name}</td>
                              <td className="py-1.5 pr-2 text-right text-gray-600">
                                {m.billedQty} × {m.conversionFactor}
                              </td>
                              <td className={`py-1.5 pr-2 text-right font-bold ${
                                m.type === 'SALIDA_NC_DTE' ? 'text-rose-700' : m.type === 'AJUSTE_COSTO_DTE' ? 'text-indigo-700' : 'text-emerald-700'
                              }`}>
                                {m.type === 'SALIDA_NC_DTE' ? `-${m.kardexQty}` : m.type === 'AJUSTE_COSTO_DTE' ? '±0 (Costo)' : `+${m.kardexQty}`} {m.unit}
                              </td>
                              <td className="py-1.5 pr-2 text-right text-gray-800">
                                {m.prevStock} → <strong>{m.newStock}</strong>
                              </td>
                              <td className="py-1.5 pr-2 text-right text-indigo-800">
                                ${fmtMoney(m.prevUnitCost, 4)} → <strong>${fmtMoney(m.newAvgUnitCost, 4)}</strong>
                              </td>
                              {onOpenKardex && (
                                <td className="py-1.5 text-right font-sans">
                                  <button
                                    type="button"
                                    onClick={() => onOpenKardex(m.itemId)}
                                    className="px-2 py-0.5 bg-indigo-100 hover:bg-indigo-200 text-indigo-800 rounded font-bold text-[10px]"
                                  >
                                    📜 Ver Kardex
                                  </button>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-[11px] space-y-1">
                      {lines.map((ln, idx) => (
                        <div key={idx} className="flex flex-wrap items-center justify-between gap-2 py-1 border-b last:border-b-0 border-slate-200/70">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white border border-slate-300 text-slate-700">
                              {ln.vendorSku || 'SIN-COD'}
                            </span>
                            <span className="font-semibold text-gray-800">{ln.vendorDescription}</span>
                            <span className="text-gray-500 font-mono">
                              ({ln.billedQty} {ln.billedUnitLabel} @ ${fmtMoney(ln.billedUnitPrice, 2)})
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            {ln.mapped ? (
                              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">
                                → {ln.internalSku} (×{ln.conversionFactor} = {ln.kardexQty} {ln.internalUnit})
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold text-[10px]">
                                🆕 Sin homologar {ln.suggestedFactor > 1 ? `• Sugiere ×${ln.suggestedFactor}` : ''}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* SUB-VISTA: TABLA DE HOMOLOGACIONES APRENDIDAS */
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b bg-indigo-50/50 flex flex-wrap justify-between items-center gap-2">
            <div>
              <h5 className="text-xs font-black text-indigo-950 uppercase">
                🔗 Equivalencias Aprendidas (Código Proveedor DTE → SKU Interno + Factor de Empaque)
              </h5>
              <p className="text-[11px] text-indigo-800">
                Cada vez que Bodega confirma una factura DTE, el sistema memoriza esta tabla para que las siguientes compras del mismo proveedor vengan pre-convertidas automáticamente.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-100 text-gray-600 uppercase font-bold text-[10px] border-b">
                <tr>
                  <th className="p-3">Proveedor & NIT</th>
                  <th className="p-3">Código DTE Proveedor</th>
                  <th className="p-3">Descripción en DTE</th>
                  <th className="p-3">→ SKU Interno NyTEX</th>
                  <th className="p-3 text-center">Factor Conversión</th>
                  <th className="p-3 text-right">Último Costo Unit.</th>
                  <th className="p-3 text-center">Usos</th>
                  <th className="p-3 text-center">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.mappings.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="p-10 text-center text-gray-400">
                      Aún no hay homologaciones aprendidas. Confirme su primera recepción de bodega para que el sistema comience a memorizar los códigos de sus proveedores.
                    </td>
                  </tr>
                ) : (
                  data.mappings.map(m => (
                    <tr key={m.id} className="hover:bg-indigo-50/20">
                      <td className="p-3">
                        <div className="font-bold text-gray-900">{m.vendorName}</div>
                        <div className="font-mono text-[10px] text-gray-500">{m.vendorNit}</div>
                      </td>
                      <td className="p-3 font-mono font-bold text-slate-800">{m.vendorSku}</td>
                      <td className="p-3 text-gray-700 max-w-[220px] truncate" title={m.vendorDescription}>
                        {m.vendorDescription}
                      </td>
                      <td className="p-3">
                        <div className="font-mono font-bold text-emerald-700">{m.internalSku}</div>
                        <div className="text-[11px] text-gray-600">{m.internalName}</div>
                      </td>
                      <td className="p-3 text-center">
                        <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-900 font-mono font-bold text-[11px]">
                          1 {m.vendorUnitLabel || 'u'} = {m.conversionFactor} {m.internalUnit}
                        </span>
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-gray-900">
                        ${fmtMoney(m.lastUnitCost, 4)}
                      </td>
                      <td className="p-3 text-center font-mono font-bold text-gray-700">{m.timesUsed}</td>
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          disabled={busyId === `del_map_${m.id}`}
                          onClick={() => handleDeleteMapping(m)}
                          className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold rounded"
                        >
                          🗑️ Quitar
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL DE CONFIRMACIÓN DE BODEGA, HOMOLOGACIÓN Y VISTA PREVIA DE CPP   */}
      {/* ===================================================================== */}
      {activeReception && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <form
            noValidate
            onSubmit={handleConfirmSubmit}
            className="bg-white rounded-2xl max-w-6xl w-full shadow-2xl border border-teal-200 overflow-hidden flex flex-col max-h-[92vh]"
          >
            {/* Header del Modal */}
            <div className="bg-gradient-to-r from-teal-900 to-slate-900 text-white px-6 py-4 flex justify-between items-start gap-4 shrink-0">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-mono font-black text-[11px]">
                    {activeReception.receptionCode}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-white/15 text-white font-bold text-[11px]">
                    {activeReception.dteType} • {activeReception.numeroControl}
                  </span>
                </div>
                <h3 className="text-lg font-black mt-1">
                  📦 Confirmación Física de Bodega & Homologación de Kardex
                </h3>
                <p className="text-xs text-teal-100 mt-0.5">
                  Proveedor: <strong>{activeReception.vendorName}</strong> (NIT: {activeReception.vendorNit}) • Fecha DTE: {activeReception.issueDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveReception(null)}
                className="text-white/70 hover:text-white text-2xl font-bold leading-none"
              >
                ×
              </button>
            </div>

            {/* Cuerpo scrollable */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
              {/* Selector especial si es Nota de Crédito (DTE-05) o Nota de Débito (DTE-06) */}
              {(activeReception.dteType === 'DTE-05' || activeReception.dteType === 'DTE-06') && (
                <div className="bg-rose-50 border-2 border-rose-200 rounded-xl p-4 space-y-2">
                  <div className="font-black text-rose-900 text-xs">
                    ⚠️ Documento de Ajuste ({activeReception.dteType}): ¿Cómo debe afectar el Kardex?
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {activeReception.dteType === 'DTE-05' ? (
                      <button
                        type="button"
                        onClick={() => { setDocAction('SALIDA_DEVOLUCION'); setConfirmModalError(''); setInvalidLineIndices([]); }}
                        className={`p-3 rounded-xl border-2 text-left transition ${
                          docAction === 'SALIDA_DEVOLUCION'
                            ? 'bg-rose-600 text-white border-rose-700 shadow-sm'
                            : 'bg-white text-gray-800 border-gray-200 hover:bg-rose-50'
                        }`}
                      >
                        <div className="font-black">↩️ Devolución Física de Mercadería</div>
                        <div className={`text-[11px] mt-0.5 ${docAction === 'SALIDA_DEVOLUCION' ? 'text-rose-100' : 'text-gray-500'}`}>
                          Rebaja unidades físicas del Kardex y recalcula el Costo Promedio Ponderado.
                        </div>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => { setDocAction('ENTRADA_COMPRA'); setConfirmModalError(''); setInvalidLineIndices([]); }}
                        className={`p-3 rounded-xl border-2 text-left transition ${
                          docAction === 'ENTRADA_COMPRA'
                            ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                            : 'bg-white text-gray-800 border-gray-200 hover:bg-emerald-50'
                        }`}
                      >
                        <div className="font-black">📥 Ingreso Adicional de Unidades</div>
                        <div className={`text-[11px] mt-0.5 ${docAction === 'ENTRADA_COMPRA' ? 'text-emerald-100' : 'text-gray-500'}`}>
                          Suma unidades adicionales al Kardex y actualiza el CPP.
                        </div>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => { setDocAction('AJUSTE_COSTO'); setConfirmModalError(''); setInvalidLineIndices([]); }}
                      className={`p-3 rounded-xl border-2 text-left transition ${
                        docAction === 'AJUSTE_COSTO'
                          ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                          : 'bg-white text-gray-800 border-gray-200 hover:bg-indigo-50'
                      }`}
                    >
                      <div className="font-black">💲 Solo Descuento / Ajuste de Precio (Sin mover unidades)</div>
                      <div className={`text-[11px] mt-0.5 ${docAction === 'AJUSTE_COSTO' ? 'text-indigo-100' : 'text-gray-500'}`}>
                        Mantiene intacto el stock físico y únicamente ajusta el Costo Promedio Ponderado en Kardex.
                      </div>
                    </button>
                  </div>
                  {activeReception.dteType === 'DTE-05' && (
                    <div className="text-[11px] text-rose-900/90 bg-white/80 border border-rose-200 rounded-lg px-3 py-2 leading-relaxed">
                      <strong>Nota operativa:</strong> Esta es una <strong>Nota de Crédito (DTE-05)</strong>, no una recepción de compra. La captura de conteo físico en andén (incluyendo digitar <strong>0</strong> o cantidad menor para activar faltantes <strong>3-Way Match</strong>) se realiza únicamente en facturas de compra (<strong>DTE-03/01</strong>) u <strong>Órdenes de Compra (OC-PO)</strong> con etiqueta <em>Entrada Compra (+Stock)</em>.
                    </div>
                  )}
                  {activeReception.dteType === 'DTE-05' && draftLines.some(isCommercialDiscountLine) && (
                    <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-[11px] text-amber-950 space-y-0.5 leading-relaxed">
                        <div className="font-black text-amber-900">
                          💡 Descuento comercial / concepto no físico detectado
                        </div>
                        <div>
                          Si este descuento (ej. <em>DCTO. por volumen / pronto pago / bonificación</em>) <strong>no corresponde a un SKU específico</strong>, no cree un producto nuevo: pulse <strong>Omitir Recepción Completa</strong> (Contabilidad [12] y CxP [9] ya aplicaron la rebaja). Si aplica a un producto existente en stock, mantenga <strong>💲 Solo Descuento / Ajuste de Precio</strong> y vincule ese SKU.
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const recToOmit = activeReception;
                          setActiveReception(null);
                          setConfirmModalError('');
                          await handleOmitReception(recToOmit);
                        }}
                        className="shrink-0 px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-black rounded-lg shadow-xs transition"
                      >
                        🚫 Omitir Recepción Completa (No Inventariable)
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Guía clara PASO 2 DE 2 para Órdenes de Compra */}
              {isPoRec(activeReception) && (
                <div className="bg-sky-50 border-2 border-sky-300 rounded-xl p-3.5 text-xs text-sky-950 space-y-1">
                  <div className="font-black text-sky-900">
                    📋 PASO 2 DE 2 — REVISIÓN Y CONTEO FÍSICO EN BODEGA [3] ({activeReception.poCode || activeReception.numeroControl})
                  </div>
                  <p className="text-[11px] text-sky-900/90 leading-relaxed">
                    Verifique en andén los artículos entregados por <strong>{activeReception.vendorName}</strong>. Si la entrega llegó incompleta, cambie el campo <strong>"Cant. Física Recibida"</strong> a la cantidad real contada. Al confirmar, el stock ingresará al <strong>Kardex [3]</strong> y se provisionará el saldo <strong>pendiente de pago</strong> en <strong>CxP [9]</strong> y <strong>Contabilidad [12]</strong> (el pago efectivo solo se realiza luego desde CxP [9] / Tesorería [10]).
                  </p>
                </div>
              )}

              {/* Datos de control de recepción física */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-600 mb-1">Responsable de Bodega</label>
                  <input
                    type="text"
                    required
                    value={confirmedBy}
                    onChange={e => { setConfirmedBy(e.target.value); setConfirmModalError(''); }}
                    className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-600 mb-1">Almacén / Bodega Destino</label>
                  <input
                    type="text"
                    value={warehouse}
                    onChange={e => setWarehouse(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-600 mb-1">Observaciones de Conteo Físico</label>
                  <input
                    type="text"
                    placeholder="Ej. Cajas completas y selladas sin daños"
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Líneas del DTE para homologación y conversión */}
              <div className="space-y-3">
                {draftLines.map((ln, idx) => {
                  const preview = computeLinePreview(ln);
                  const isInvalid = invalidLineIndices.includes(idx);
                  return (
                    <div
                      key={idx}
                      id={`dte-line-card-${idx}`}
                      className={`border-2 rounded-2xl p-4 transition ${
                        ln.skipLine
                          ? 'bg-gray-50 border-gray-200 opacity-60'
                          : isInvalid
                            ? 'bg-rose-50/70 border-rose-500 ring-2 ring-rose-200'
                            : preview.insufficientStock
                              ? 'bg-rose-50/40 border-rose-300'
                              : ln.mapped || ln.createNewSku || ln.inventoryItemId
                                ? 'bg-white border-emerald-200'
                                : 'bg-amber-50/30 border-amber-300'
                      }`}
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                        {/* Columna 1: Datos del JSON del Proveedor */}
                        <div className="lg:col-span-4 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-white font-mono text-[10px] font-bold">
                              #{ln.lineNo || idx + 1}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-[10px] font-bold text-slate-800">
                              Cód. Prov: {ln.vendorSku || 'SIN CÓDIGO'}
                            </span>
                            {ln.mappingSource === 'learned' && !ln.createNewSku && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                                ✓ Aprendido
                              </span>
                            )}
                          </div>
                          <div className="font-black text-gray-900 text-sm leading-snug">
                            {ln.vendorDescription}
                          </div>
                          <div className="grid grid-cols-2 gap-1.5 bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono text-[11px]">
                            <div>
                              <span className="text-[10px] text-gray-500 block font-sans">
                                {isPoRec(activeReception)
                                  ? 'Solicitado en OC'
                                  : activeReception.dteType === 'DTE-05'
                                    ? 'Nota Crédito DTE-05'
                                    : activeReception.dteType === 'DTE-06'
                                      ? 'Nota Débito DTE-06'
                                      : 'Facturado DTE'}
                              </span>
                              <strong>{ln.billedQty} {ln.billedUnitLabel}</strong>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] text-gray-500 block font-sans">Costo Neto Línea</span>
                              <strong className="text-indigo-800">${fmtMoney(ln.billedNetLineTotal, 2)}</strong>
                            </div>
                          </div>
                          <label className="inline-flex items-center gap-1.5 text-[11px] text-gray-600 cursor-pointer pt-1">
                            <input
                              type="checkbox"
                              checked={Boolean(ln.skipLine)}
                              onChange={e => updateDraftLine(idx, { skipLine: e.target.checked })}
                            />
                            <span>Omitir esta línea (no inventariable / flete / servicio)</span>
                          </label>
                        </div>

                        {/* Columna 2: Homologación de SKU y Factor de Conversión */}
                        <div className="lg:col-span-5 space-y-2.5">
                          {!ln.skipLine && (
                            <>
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => updateDraftLine(idx, { createNewSku: false })}
                                  className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold border transition ${
                                    !ln.createNewSku
                                      ? 'bg-indigo-600 text-white border-indigo-700'
                                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                                  }`}
                                >
                                  🔗 Vincular a SKU Existente
                                </button>
                                <button
                                  type="button"
                                  onClick={() => updateDraftLine(idx, {
                                    createNewSku: true,
                                    newSkuCode: ln.newSkuCode || buildFallbackSkuCode(ln, idx),
                                    newSkuName: ln.newSkuName || String(ln.vendorDescription || '').slice(0, 90)
                                  })}
                                  className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold border transition ${
                                    ln.createNewSku
                                      ? 'bg-emerald-600 text-white border-emerald-700'
                                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                                  }`}
                                >
                                  ➕ Crear SKU Nuevo en Catálogo
                                </button>
                              </div>

                              {!ln.createNewSku ? (
                                <div>
                                  <label className="block text-[10px] font-bold uppercase text-gray-600 mb-1">
                                    SKU Interno NyTEX <span className="text-red-500">*</span>
                                  </label>
                                  <SkuSearchCombobox
                                    items={data.inventoryItems}
                                    selectedId={ln.inventoryItemId || null}
                                    isInvalid={isInvalid && !ln.inventoryItemId}
                                    onSelect={(selItem) => {
                                      updateDraftLine(idx, {
                                        inventoryItemId: selItem ? selItem.id : null,
                                        internalSku: selItem?.sku || '',
                                        internalName: selItem?.name || '',
                                        internalUnit: selItem?.unit || 'unidades',
                                        mapped: Boolean(selItem)
                                      });
                                    }}
                                    onCreateNew={(typedQuery) => {
                                      const cleaned = String(typedQuery || '').trim();
                                      const looksLikeSku = /^[A-Za-z0-9-_]{3,20}$/.test(cleaned) && !cleaned.includes(' ');
                                      updateDraftLine(idx, {
                                        createNewSku: true,
                                        newSkuCode: looksLikeSku
                                          ? cleaned.toUpperCase()
                                          : (ln.newSkuCode || buildFallbackSkuCode(ln, idx)),
                                        newSkuName: ln.newSkuName || String(ln.vendorDescription || cleaned || '').slice(0, 90)
                                      });
                                    }}
                                  />
                                  {isInvalid && !ln.inventoryItemId && (
                                    <p className="mt-1 text-[11px] font-bold text-rose-700">
                                      ⚠️ Requerido: escriba y elija un SKU del catálogo arriba, pulse &ldquo;➕ Crear SKU Nuevo en Catálogo&rdquo; o marque &ldquo;Omitir esta línea&rdquo;.
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <div className="grid grid-cols-2 gap-2 bg-emerald-50/60 border border-emerald-200 rounded-xl p-2.5">
                                  <div>
                                    <label className="block text-[10px] font-bold text-emerald-900">Código SKU Nuevo *</label>
                                    <input
                                      type="text"
                                      required
                                      value={ln.newSkuCode || ''}
                                      onChange={e => updateDraftLine(idx, { newSkuCode: e.target.value.toUpperCase() })}
                                      className="w-full px-2 py-1.5 bg-white border border-emerald-300 rounded font-mono text-xs font-bold"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[10px] font-bold text-emerald-900">Unidad de Venta / Kardex</label>
                                    <input
                                      type="text"
                                      value={ln.newSkuUnit || 'unidades'}
                                      onChange={e => updateDraftLine(idx, { newSkuUnit: e.target.value })}
                                      placeholder="ej. bolsas, unidades, kg"
                                      className="w-full px-2 py-1.5 bg-white border border-emerald-300 rounded text-xs"
                                    />
                                  </div>
                                  <div className="col-span-2">
                                    <label className="block text-[10px] font-bold text-emerald-900">Nombre Interno del Producto *</label>
                                    <input
                                      type="text"
                                      required
                                      value={ln.newSkuName || ''}
                                      onChange={e => updateDraftLine(idx, { newSkuName: e.target.value })}
                                      className="w-full px-2 py-1.5 bg-white border border-emerald-300 rounded text-xs font-semibold"
                                    />
                                  </div>
                                  <div className="col-span-2">
                                    <label className="block text-[10px] font-bold text-emerald-900">Categoría de Inventario</label>
                                    <select
                                      value={ln.newSkuCategory || 'Inventario para Vender'}
                                      onChange={e => updateDraftLine(idx, { newSkuCategory: e.target.value })}
                                      className="w-full px-2 py-1.5 bg-white border border-emerald-300 rounded text-xs"
                                    >
                                      <option value="Inventario para Vender">Inventario para Vender (Mercadería)</option>
                                      <option value="Materia Prima">Materia Prima</option>
                                      <option value="Insumo Químico">Insumo Químico</option>
                                      <option value="Producto Terminado">Producto Terminado</option>
                                    </select>
                                  </div>
                                </div>
                              )}

                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className={`block text-[10px] font-bold uppercase mb-0.5 ${
                                    docAction === 'SALIDA_DEVOLUCION'
                                      ? 'text-rose-700'
                                      : docAction === 'AJUSTE_COSTO'
                                        ? 'text-indigo-700'
                                        : 'text-gray-600'
                                  }`}>
                                    {docAction === 'SALIDA_DEVOLUCION'
                                      ? `Cant. Física a Devolver (${ln.billedUnitLabel})`
                                      : docAction === 'AJUSTE_COSTO'
                                        ? 'Cant. Referencia (Sin mov. físico)'
                                        : `Cant. Física Recibida (${ln.billedUnitLabel})`}
                                  </label>
                                  <input
                                    type="number"
                                    step="0.01"
                                    min={docAction === 'SALIDA_DEVOLUCION' ? '0.01' : '0'}
                                    disabled={docAction === 'AJUSTE_COSTO'}
                                    value={ln.receivedBilledQty}
                                    onChange={e => updateDraftLine(idx, { receivedBilledQty: e.target.value })}
                                    className={`w-full px-2.5 py-1.5 border rounded-lg font-mono text-right font-bold bg-white disabled:bg-gray-100 ${
                                      docAction === 'SALIDA_DEVOLUCION' ? 'border-rose-300 text-rose-900' : 'border-gray-300'
                                    }`}
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold uppercase text-indigo-800 mb-0.5">
                                    Factor Conversión (1 = N {preview.unitLabel})
                                  </label>
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    disabled={docAction === 'AJUSTE_COSTO'}
                                    value={ln.conversionFactor}
                                    onChange={e => updateDraftLine(idx, { conversionFactor: e.target.value })}
                                    className="w-full px-2.5 py-1.5 border-2 border-indigo-300 rounded-lg font-mono text-right font-black text-indigo-900 bg-white disabled:bg-gray-100"
                                  />
                                </div>
                              </div>

                              {ln.suggestedFactorHint && (
                                <div className="text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-1 rounded-lg">
                                  💡 {ln.suggestedFactorHint} (ajustable libremente por bodega)
                                </div>
                              )}

                              <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-800 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={ln.saveMapping !== false}
                                  onChange={e => updateDraftLine(idx, { saveMapping: e.target.checked })}
                                />
                                <span>💾 Recordar homologación y factor (×{ln.conversionFactor}) para futuras compras</span>
                              </label>
                            </>
                          )}
                        </div>

                        {/* Columna 3: Simulación en Vivo del Kardex & CPP */}
                        <div className="lg:col-span-3">
                          {ln.skipLine ? (
                            <div className="bg-gray-100 rounded-xl p-3 text-center text-gray-500 font-semibold">
                              Línea omitida del Kardex
                            </div>
                          ) : (
                            <div className="bg-slate-900 text-white rounded-xl p-3 space-y-1.5 font-mono text-[11px]">
                              <div className="text-[10px] font-sans uppercase font-bold text-teal-300 border-b border-white/10 pb-1">
                                📊 Impacto en Kardex (CPP)
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-300 font-sans">Movimiento:</span>
                                <strong className={
                                  docAction === 'SALIDA_DEVOLUCION' ? 'text-rose-300' : docAction === 'AJUSTE_COSTO' ? 'text-indigo-300' : 'text-emerald-300'
                                }>
                                  {docAction === 'SALIDA_DEVOLUCION'
                                    ? `-${preview.kardexQty}`
                                    : docAction === 'AJUSTE_COSTO'
                                      ? '±0 (Solo Costo)'
                                      : `+${preview.kardexQty}`} {preview.unitLabel}
                                </strong>
                              </div>
                              {docAction !== 'AJUSTE_COSTO' && (
                                <div className="flex justify-between">
                                  <span className="text-slate-300 font-sans">Costo Ingreso:</span>
                                  <strong>${fmtMoney(preview.incomingUnitCost, 4)}</strong>
                                </div>
                              )}
                              <div className="flex justify-between border-t border-white/10 pt-1">
                                <span className="text-slate-300 font-sans">Stock:</span>
                                <span>
                                  {preview.prevStock} → <strong className="text-white">{preview.newStock}</strong>
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-300 font-sans">CPP Nuevo:</span>
                                <span className="text-amber-300 font-black">
                                  ${fmtMoney(preview.prevCost, 4)} → ${fmtMoney(preview.newAvgCost, 4)}
                                </span>
                              </div>
                              {preview.hasShortage && (
                                <div className="mt-1 p-1.5 rounded bg-amber-500/20 border border-amber-400 text-amber-200 font-sans text-[10px]">
                                  ⚠️ <strong>Faltante: -{preview.missingBilledQty} {ln.billedUnitLabel}</strong>{' '}
                                  {isPoRec(activeReception)
                                    ? `($${fmtMoney(preview.missingCost)} neto pendiente de entrega; no se provisiona aún)`
                                    : `($${fmtMoney(preview.missingCost)} neto → cuenta 1104-09 + CxP En Disputa)`}
                                </div>
                              )}
                              {preview.insufficientStock && (
                                <div className="mt-1 p-1.5 rounded bg-rose-600/30 border border-rose-400 text-rose-100 font-sans text-[10px]">
                                  ⚠️ Stock insuficiente ({preview.prevStock}) para salida de {preview.kardexQty}.
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Aviso automático 3-Way Match si hay faltante físico detectado en alguna línea */}
              {(() => {
                if (docAction !== 'ENTRADA_COMPRA') return null;
                let totalShortage = 0;
                let shortageItemsCount = 0;
                draftLines.filter(l => !l.skipLine).forEach(ln => {
                  const p = computeLinePreview(ln);
                  if (p.hasShortage) {
                    totalShortage = round2(totalShortage + p.missingCost);
                    shortageItemsCount += 1;
                  }
                });
                if (shortageItemsCount === 0) return null;
                const activeIsPo = isPoRec(activeReception);
                return (
                  <div className="bg-rose-50 border-2 border-rose-300 rounded-xl p-4 text-xs text-rose-950 space-y-1">
                    <div className="font-black text-rose-900">
                      🛡️ Control Automático de Faltantes (3-Way Match) Activado — {shortageItemsCount} línea(s) incompleta(s) | Faltante Neto: ${fmtMoney(totalShortage)}
                    </div>
                    {activeIsPo ? (
                      <p className="text-[11px] text-rose-900/90 leading-relaxed">
                        Al confirmar esta Orden de Compra: <strong>(1)</strong> al <strong>Kardex [3]</strong> solo entrarán las unidades realmente contadas; <strong>(2)</strong> la cuenta por pagar en <strong>CxP [9]</strong> y la <strong>Póliza Contable [12]</strong> se generarán <strong>ÚNICAMENTE por las unidades físicamente recibidas</strong>; y <strong>(3)</strong> la OC quedará en estado <strong>Parcial (Con Faltante)</strong> por <strong>${fmtMoney(totalShortage)} neto</strong> hasta que llegue la entrega complementaria o se cierre el saldo.
                      </p>
                    ) : (
                      <p className="text-[11px] text-rose-900/90 leading-relaxed">
                        Al confirmar: <strong>(1)</strong> al Kardex solo entrarán las unidades realmente recibidas; <strong>(2)</strong> se generará automáticamente una póliza <strong>DEBE 1104-09 Reclamos a Proveedores / HABER Inventario</strong> por <strong>${fmtMoney(totalShortage)}</strong> para cuadrar contabilidad con Kardex sin alterar el DTE-03 ni el F-07; y <strong>(3)</strong> la factura en <strong>CxP [9]</strong> quedará marcada <strong>En Disputa / Faltante</strong> reteniendo el saldo faltante hasta entrega pendiente o Nota de Crédito DTE-05.
                      </p>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Alerta visible de validación o error dentro del modal */}
            {confirmModalError && (
              <div className="px-6 py-3 bg-rose-50 border-t-2 border-rose-400 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex items-start gap-2.5 text-xs text-rose-900">
                  <span className="text-base leading-none mt-0.5">⛔</span>
                  <div>
                    <div className="font-black text-rose-950">No se pudo confirmar la recepción</div>
                    <div className="font-semibold text-rose-800 mt-0.5">{confirmModalError}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {draftLines.filter(l => !l.skipLine).length === 0 && (
                    <button
                      type="button"
                      onClick={async () => {
                        const recToOmit = activeReception;
                        setActiveReception(null);
                        setConfirmModalError('');
                        await handleOmitReception(recToOmit);
                      }}
                      className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-black rounded-lg shadow-xs transition"
                    >
                      Omitir Recepción Completa
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setConfirmModalError('')}
                    className="px-2 py-1 text-rose-700 hover:text-rose-950 text-xs font-bold"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}

            {/* Footer del Modal con Verificación Obligatoria de Conteo Físico */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 space-y-3 shrink-0">
              <label className={`flex items-start gap-2.5 p-3 rounded-xl border-2 cursor-pointer transition text-xs ${
                physicalCountVerified
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  : 'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100/70'
              }`}>
                <input
                  type="checkbox"
                  checked={physicalCountVerified}
                  onChange={e => {
                    setPhysicalCountVerified(e.target.checked);
                    if (e.target.checked) setConfirmModalError('');
                  }}
                  className="mt-0.5 w-4 h-4 accent-emerald-600 cursor-pointer shrink-0"
                />
                <span className="leading-snug">
                  <strong>Confirmo que revisé y conté físicamente los productos y cantidades en Bodega [3]</strong>
                  {' '}({isPoRec(activeReception)
                    ? 'si algún artículo llegó incompleto, ajusté el campo "Cant. Física Recibida" arriba antes de generar CxP y Contabilidad'
                    : 'las cantidades y homologaciones SKU reflejan fielmente el ingreso/ajuste físico en almacén'}).
                </span>
              </label>

              <div className="flex flex-wrap justify-between items-center gap-3">
                {(() => {
                  const activeCount = draftLines.filter(l => !l.skipLine).length;
                  const unmappedActiveCount = draftLines.filter(l => !l.skipLine && !l.createNewSku && !l.inventoryItemId).length;
                  return (
                    <div className="text-xs text-gray-600">
                      Líneas activas: <strong>{activeCount}</strong> de {draftLines.length}
                      {unmappedActiveCount > 0 && (
                        <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[11px]">
                          ⚠️ {unmappedActiveCount} línea(s) pendiente(s) de seleccionar SKU
                        </span>
                      )}
                      {' '}•{' '}
                      {isPoRec(activeReception)
                        ? <>Al confirmar se actualizará el <strong>Kardex [3]</strong> y se provisionará el saldo pendiente en <strong>CxP [9]</strong> y <strong>Contabilidad [12]</strong> (sin marcarla pagada hasta dispersar pago en Tesorería).</>
                        : <>Al confirmar se crearán los movimientos oficiales en el <strong>Kardex [3]</strong> y se memorizarán los factores de empaque.</>}
                    </div>
                  );
                })()}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setActiveReception(null); setConfirmModalError(''); setInvalidLineIndices([]); setPhysicalCountVerified(false); }}
                    className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 text-xs font-bold rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || !physicalCountVerified}
                    title={!physicalCountVerified ? 'Marque la casilla de confirmación física arriba para habilitar este botón' : ''}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed text-white text-xs font-black rounded-lg shadow transition"
                  >
                    {submitting
                      ? '⏳ Aplicando al Kardex...'
                      : isPoRec(activeReception)
                        ? '✅ Confirmar Conteo Físico → Kardex, CxP y Contabilidad'
                        : '✅ Confirmar Recepción y Actualizar Kardex'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL DE RESOLUCIÓN DE FALTANTE (ENTREGA PENDIENTE O NOTA CRÉDITO)    */}
      {/* ===================================================================== */}
      {shortageModalRec && (() => {
        const shortageIsPo = isPoRec(shortageModalRec);
        return (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <form
            noValidate
            onSubmit={handleResolveShortageSubmit}
            className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-rose-200 overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="bg-gradient-to-r from-rose-900 via-slate-900 to-indigo-950 text-white px-6 py-4 flex justify-between items-start gap-4 shrink-0">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-mono font-black text-[11px]">
                    {shortageModalRec.receptionCode}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-rose-500/30 border border-rose-300/40 text-rose-100 font-bold text-[11px]">
                    {shortageIsPo
                      ? `Pendiente OC: $${fmtMoney(shortageModalRec.shortageAmount || 0)} neto`
                      : `Faltante en 1104-09: $${fmtMoney(shortageModalRec.shortageAmount || 0)} neto`}
                  </span>
                </div>
                <h3 className="text-lg font-black mt-1">
                  {shortageIsPo ? '🛡️ Resolver Faltante de Orden de Compra (Backorder)' : '🛡️ Resolver Faltante de Bodega (3-Way Match)'}
                </h3>
                <p className="text-xs text-rose-100/90 mt-0.5">
                  {shortageModalRec.vendorName} • Folio: {shortageModalRec.numeroControl}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShortageModalRec(null)}
                className="text-white/70 hover:text-white text-2xl font-bold leading-none"
              >
                ×
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs flex-1">
              {/* Selector de modo de resolución */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setShortageMode('ENTREGA_PENDIENTE')}
                  className={`p-3.5 rounded-xl border-2 text-left transition ${
                    shortageMode === 'ENTREGA_PENDIENTE'
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                      : 'bg-gray-50 text-gray-800 border-gray-200 hover:bg-emerald-50'
                  }`}
                >
                  <div className="font-black text-sm">📥 Recibir Faltante Pendiente</div>
                  <div className={`text-[11px] mt-0.5 ${shortageMode === 'ENTREGA_PENDIENTE' ? 'text-emerald-100' : 'text-gray-500'}`}>
                    {shortageIsPo
                      ? 'El proveedor entregó las unidades restantes de la OC. Ingresan al Kardex (CPP) y se complementan CxP y Contabilidad.'
                      : 'El proveedor entregó las cajas restantes. Ingresan al Kardex (CPP), se revierte 1104-09 → Inventario y se libera la CxP.'}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setShortageMode('NOTA_CREDITO_DTE05')}
                  className={`p-3.5 rounded-xl border-2 text-left transition ${
                    shortageMode === 'NOTA_CREDITO_DTE05'
                      ? 'bg-rose-600 text-white border-rose-700 shadow-sm'
                      : 'bg-gray-50 text-gray-800 border-gray-200 hover:bg-rose-50'
                  }`}
                >
                  <div className="font-black text-sm">
                    {shortageIsPo ? '🚫 Cerrar Saldo Faltante / Cancelar Backorder' : '↩️ Cerrar con Nota de Crédito DTE-05'}
                  </div>
                  <div className={`text-[11px] mt-0.5 ${shortageMode === 'NOTA_CREDITO_DTE05' ? 'text-rose-100' : 'text-gray-500'}`}>
                    {shortageIsPo
                      ? 'El saldo faltante ya no será enviado. Cierra la OC por lo recibido sin alterar Kardex ni CxP (ya están exactos).'
                      : 'El proveedor emitió NC por el faltante. Salda 1104-09 sin rebajar el Kardex y descuenta la NC del saldo en CxP.'}
                  </div>
                </button>
              </div>

              {shortageMode === 'ENTREGA_PENDIENTE' ? (
                <div className="space-y-3">
                  <div className="text-[11px] font-bold text-gray-700">
                    Confirme las cantidades del faltante que llegaron en esta entrega complementaria:
                  </div>
                  <div className="border border-gray-200 rounded-xl overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-100 text-gray-600 uppercase font-bold text-[10px] border-b">
                        <tr>
                          <th className="p-2.5">SKU & Producto</th>
                          <th className="p-2.5 text-right">Faltante Pend.</th>
                          <th className="p-2.5 text-right">Recibir Ahora</th>
                          <th className="p-2.5 text-right">Entran al Kardex</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {(shortageModalRec.shortageLines || [])
                          .filter(sl => (parseFloat(sl.missingBilledQty) || 0) > 0)
                          .map((sl, idx) => {
                            const val = shortageReceiveMap[sl.lineNo] ?? sl.missingBilledQty;
                            const kardexAdd = round4((parseFloat(val) || 0) * (parseFloat(sl.conversionFactor) || 1));
                            return (
                              <tr key={idx}>
                                <td className="p-2.5">
                                  <div className="font-mono font-bold text-emerald-700">{sl.internalSku}</div>
                                  <div className="text-[11px] text-gray-700">{sl.vendorDescription}</div>
                                </td>
                                <td className="p-2.5 text-right font-mono font-bold text-rose-700">
                                  {sl.missingBilledQty} {sl.billedUnitLabel}
                                </td>
                                <td className="p-2.5 text-right">
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    max={sl.missingBilledQty}
                                    value={val}
                                    onChange={e => setShortageReceiveMap(prev => ({ ...prev, [sl.lineNo]: e.target.value }))}
                                    className="w-24 px-2 py-1 border-2 border-emerald-300 rounded font-mono text-right font-bold"
                                  />
                                </td>
                                <td className="p-2.5 text-right font-mono font-black text-emerald-700">
                                  +{kardexAdd} {sl.internalUnit}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : shortageIsPo ? (
                <div className="space-y-3 bg-rose-50/50 border border-rose-200 rounded-xl p-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Referencia de Cierre / Cancelación del Faltante (Opcional)
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Acuerdo proveedor sin saldo pendiente / NC-001"
                      value={manualCreditNoteRef}
                      onChange={e => setManualCreditNoteRef(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg font-mono text-xs"
                    />
                  </div>
                  <div className="text-[11px] text-rose-900 bg-white border border-rose-200 rounded-lg p-2.5">
                    ✓ Como esta Orden de Compra fue provisionada en <strong>CxP [9]</strong> y <strong>Contabilidad [12]</strong> únicamente por las unidades recibidas físicamente, cerrar el saldo faltante deja el <strong>Kardex, CxP y Contabilidad cuadrados al 100%</strong> y marca la OC como cerrada.
                  </div>
                </div>
              ) : (
                <div className="space-y-3 bg-rose-50/50 border border-rose-200 rounded-xl p-4">
                  <div>
                    <label className="block text-[11px] font-bold text-rose-950 mb-1">
                      1. Seleccionar Nota de Crédito (DTE-05) ya recibida en Buzón DTE (recomendado):
                    </label>
                    <select
                      value={selectedCreditNoteId}
                      onChange={e => setSelectedCreditNoteId(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-rose-300 rounded-lg text-xs font-semibold"
                    >
                      <option value="">-- Ingresar folio de Nota de Crédito manualmente abajo --</option>
                      {(data.availableCreditNotes || []).map(cn => (
                        <option key={cn.id} value={cn.id}>
                          {cn.numeroControl} — {cn.vendorName} | Neto: ${fmtMoney(cn.subtotal)} / Total: ${fmtMoney(cn.totalAmount)} ({cn.issueDate})
                        </option>
                      ))}
                    </select>
                  </div>

                  {!selectedCreditNoteId && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-[11px] font-bold text-gray-700 mb-1">Folio Nota de Crédito (DTE-05) *</label>
                        <input
                          type="text"
                          required={!selectedCreditNoteId}
                          placeholder="Ej. DTE-05-M001P001-0000000008371"
                          value={manualCreditNoteRef}
                          onChange={e => setManualCreditNoteRef(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-gray-700 mb-1">Monto Total NC con IVA (Opcional)</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="Auto (usa monto retenido en CxP)"
                          value={manualCreditNoteGross}
                          onChange={e => setManualCreditNoteGross(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg font-mono text-xs text-right"
                        />
                      </div>
                    </div>
                  )}

                  <div className="text-[11px] text-rose-900 bg-white border border-rose-200 rounded-lg p-2.5">
                    ✓ El <strong>Kardex físico NO se rebajará</strong> (porque esas unidades nunca entraron). La cuenta <strong>1104-09</strong> quedará saldada en <strong>$0.00</strong> y la factura en <strong>CxP [9]</strong> se liberará con el saldo neto ya rebajado.
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-600 mb-1">Responsable</label>
                  <input
                    type="text"
                    required
                    value={confirmedBy}
                    onChange={e => setConfirmedBy(e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded-lg font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-600 mb-1">Nota / Referencia de Cierre</label>
                  <input
                    type="text"
                    placeholder="Ej. Entregado con Nota de Remisión #450 o NC acordada"
                    value={shortageNotes}
                    onChange={e => setShortageNotes(e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
            </div>

            {shortageModalError && (
              <div className="px-6 py-3 bg-rose-50 border-t-2 border-rose-400 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-start gap-2.5 text-xs text-rose-900">
                  <span className="text-base leading-none mt-0.5">⛔</span>
                  <div>
                    <div className="font-black text-rose-950">No se pudo resolver el faltante</div>
                    <div className="font-semibold text-rose-800 mt-0.5">{shortageModalError}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShortageModalError('')}
                  className="px-2 py-1 text-rose-700 hover:text-rose-950 text-xs font-bold"
                >
                  ✕
                </button>
              </div>
            )}

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => { setShortageModalRec(null); setShortageModalError(''); }}
                className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 text-xs font-bold rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={resolvingShortage}
                className={`px-5 py-2 text-white text-xs font-black rounded-lg shadow transition disabled:opacity-50 ${
                  shortageMode === 'ENTREGA_PENDIENTE'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {resolvingShortage
                  ? '⏳ Procesando cierre...'
                  : shortageMode === 'ENTREGA_PENDIENTE'
                    ? (shortageIsPo ? '✅ Ingresar Faltante al Kardex y Actualizar CxP' : '✅ Ingresar Faltante al Kardex y Saldar 1104-09')
                    : (shortageIsPo ? '✅ Cerrar Saldo Faltante y Finalizar OC' : '✅ Cerrar Faltante con NC y Liberar CxP')}
              </button>
            </div>
          </form>
        </div>
        );
      })()}
    </div>
  );
}
