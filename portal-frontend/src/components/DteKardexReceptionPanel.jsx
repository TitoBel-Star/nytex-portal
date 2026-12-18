import React, { useState, useEffect, useCallback } from 'react';

const round4 = (n) => Math.round(((parseFloat(n) || 0) + Number.EPSILON) * 10000) / 10000;
const round2 = (n) => Math.round(((parseFloat(n) || 0) + Number.EPSILON) * 100) / 100;

const fmtMoney = (v, decimals = 2) =>
  Number(v || 0).toLocaleString('es-MX', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });

export default function DteKardexReceptionPanel({
  focusReceptionCode = null,
  onClearFocus = null,
  onConfirmed = null,
  onNotify = null,
  onOpenKardex = null
}) {
  const [data, setData] = useState({
    receptions: [],
    mappings: [],
    inventoryItems: [],
    metrics: {
      totalReceptions: 0,
      pendingCount: 0,
      appliedCount: 0,
      omittedCount: 0,
      mappingsCount: 0,
      totalUnitsApplied: 0
    }
  });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('receptions'); // 'receptions' | 'mappings'
  const [statusFilter, setStatusFilter] = useState('Pendiente Bodega'); // 'Pendiente Bodega' | 'Aplicado a Kardex' | 'Omitido' | 'Todas'
  const [busyId, setBusyId] = useState(null);

  // Modal de Confirmación de Bodega
  const [activeReception, setActiveReception] = useState(null);
  const [docAction, setDocAction] = useState('ENTRADA_COMPRA');
  const [confirmedBy, setConfirmedBy] = useState('Jefe de Bodega');
  const [warehouse, setWarehouse] = useState('Almacén General Central');
  const [notes, setNotes] = useState('');
  const [draftLines, setDraftLines] = useState([]);
  const [submitting, setSubmitting] = useState(false);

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
    return () => window.removeEventListener('nytex:data-sync', handler);
  }, [loadData]);

  const openConfirmModal = useCallback((rec) => {
    setActiveReception(rec);
    setDocAction(
      rec.documentAction ||
      (rec.dteType === 'DTE-05' ? 'SALIDA_DEVOLUCION' : rec.dteType === 'DTE-06' ? 'AJUSTE_COSTO' : 'ENTRADA_COMPRA')
    );
    setWarehouse(rec.warehouse || 'Almacén General Central');
    setNotes(rec.notes || '');
    const initialLines = (Array.isArray(rec.items) ? rec.items : []).map((ln) => ({
      ...ln,
      receivedBilledQty: ln.receivedBilledQty ?? ln.billedQty ?? 1,
      conversionFactor: ln.conversionFactor ?? ln.suggestedFactor ?? 1,
      saveMapping: ln.saveMapping !== false,
      createNewSku: Boolean(ln.createNewSku),
      skipLine: Boolean(ln.skipLine)
    }));
    setDraftLines(initialLines);
  }, []);

  // Si viene un focusReceptionCode desde Buzón DTE, abrir automáticamente el modal correspondiente
  useEffect(() => {
    if (!focusReceptionCode || !data.receptions.length) return;
    const match = data.receptions.find(r => r.receptionCode === focusReceptionCode);
    if (match) {
      setViewMode('receptions');
      setStatusFilter(match.status === 'Pendiente Bodega' ? 'Pendiente Bodega' : 'Todas');
      if (match.status === 'Pendiente Bodega') {
        openConfirmModal(match);
      }
      onClearFocus?.();
    }
  }, [focusReceptionCode, data.receptions, openConfirmModal, onClearFocus]);

  const updateDraftLine = (index, patch) => {
    setDraftLines(prev => prev.map((ln, idx) => (idx === index ? { ...ln, ...patch } : ln)));
  };

  // Cálculo en vivo de vista previa de Kardex y Costo Promedio Ponderado (CPP) por línea
  const computeLinePreview = (ln) => {
    const billedQty = Math.max(0.0001, parseFloat(ln.billedQty) || 1);
    const receivedQty = Math.max(0, parseFloat(ln.receivedBilledQty) || 0);
    const factor = Math.max(0.0001, parseFloat(ln.conversionFactor) || 1);
    const billedNetTotal = round2(parseFloat(ln.billedNetLineTotal) || (billedQty * (parseFloat(ln.billedUnitPrice) || 0)));
    const ratio = billedQty > 0 ? receivedQty / billedQty : 1;
    const lineCost = docAction === 'AJUSTE_COSTO' ? billedNetTotal : round2(billedNetTotal * ratio);
    const kardexQty = docAction === 'AJUSTE_COSTO' ? 0 : round4(receivedQty * factor);
    const incomingUnitCost = kardexQty > 0 ? round4(lineCost / kardexQty) : 0;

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
      inv
    };
  };

  const handleConfirmSubmit = async (e) => {
    e.preventDefault();
    if (!activeReception) return;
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
      const result = await res.json();
      if (res.ok && result.success) {
        onNotify?.({ type: 'success', msg: result.message });
        setActiveReception(null);
        await loadData();
        onConfirmed?.(result);
        window.dispatchEvent(new Event('nytex:data-sync'));
      } else {
        const errMsg = result.error || 'No se pudo confirmar la recepción de bodega.';
        onNotify?.({ type: 'error', msg: errMsg });
        if (!onNotify) alert(errMsg);
      }
    } catch (err) {
      onNotify?.({ type: 'error', msg: err.message });
      if (!onNotify) alert(err.message);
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
        window.dispatchEvent(new Event('nytex:data-sync'));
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

  const filteredReceptions = data.receptions.filter(r =>
    statusFilter === 'Todas' ? true : r.status === statusFilter
  );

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
              Recepción DTE → Homologación de SKUs → Confirmación de Bodega → Kardex Automático
            </h4>
            <p className="text-xs text-teal-100/90 mt-1 max-w-3xl">
              Los DTE de mercadería recibidos en el Buzón Fiscal llegan aquí con sus líneas pre-homologadas. La primera vez vinculas el código del proveedor con tu <strong>SKU interno y factor de empaque</strong> (ej. <code className="bg-white/10 px-1 rounded">F-4 = ×4</code>); desde la segunda compra el sistema lo reconoce automáticamente y actualiza existencias + <strong>Costo Promedio Ponderado</strong> al confirmar bodega.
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

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-slate-950/40 border border-white/10 rounded-xl p-3">
            <div className="text-[10px] uppercase font-bold text-amber-300">Pendientes de Bodega</div>
            <div className="text-2xl font-black font-mono text-amber-300">{data.metrics.pendingCount}</div>
            <div className="text-[10px] text-teal-100/80">Esperando conteo físico</div>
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
            📥 Bandeja de Recepciones DTE ({data.receptions.length})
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
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-gray-500 font-bold">Estado:</span>
            {['Pendiente Bodega', 'Aplicado a Kardex', 'Omitido', 'Todas'].map(st => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded font-semibold ${
                  statusFilter === st ? 'bg-teal-100 text-teal-900 font-bold' : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                {st}
              </button>
            ))}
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
              No hay recepciones en estado "{statusFilter}".
            </div>
            <p className="text-xs text-gray-500 max-w-lg mx-auto">
              Cuando llegue un JSON DTE de compra de mercadería (o Nota de Crédito de proveedor) al Buzón Fiscal, aparecerá aquí automáticamente listo para homologación de SKU, conversión de empaque y confirmación física de bodega.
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

              return (
                <div key={rec.id} className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm hover:border-teal-300 transition space-y-3">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-slate-900 text-white">
                          {rec.receptionCode}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                          {rec.dteType}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${actionBadge.cls}`}>
                          {actionBadge.text}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(rec.status)}`}>
                          {rec.status === 'Aplicado a Kardex' ? '✓ Aplicado a Kardex' : rec.status}
                        </span>
                      </div>
                      <div className="text-sm font-black text-gray-900">
                        {rec.vendorName}{' '}
                        <span className="text-xs font-mono font-normal text-gray-500">({rec.vendorNit})</span>
                      </div>
                      <div className="text-[11px] text-gray-500 flex flex-wrap gap-x-3 gap-y-0.5">
                        <span className="font-mono">Folio: <strong className="text-gray-700">{rec.numeroControl}</strong></span>
                        <span>Fecha DTE: <strong>{rec.issueDate}</strong></span>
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
                              ? `✅ ${mappedCount}/${activeCount} SKUs homologados`
                              : `🔗 ${mappedCount}/${activeCount} homologados`}
                          </span>
                          <button
                            type="button"
                            onClick={() => openConfirmModal(rec)}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-lg shadow-sm transition"
                          >
                            📦 Confirmar Bodega & Kardex
                          </button>
                          <button
                            type="button"
                            disabled={busyId === `omit_${rec.id}`}
                            onClick={() => handleOmitReception(rec)}
                            className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-lg transition"
                          >
                            Omitir
                          </button>
                        </>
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

                  {/* Vista previa rápida de líneas o movimientos aplicados */}
                  {rec.status === 'Aplicado a Kardex' && movs.length > 0 ? (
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
                        onClick={() => setDocAction('SALIDA_DEVOLUCION')}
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
                        onClick={() => setDocAction('ENTRADA_COMPRA')}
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
                      onClick={() => setDocAction('AJUSTE_COSTO')}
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
                    onChange={e => setConfirmedBy(e.target.value)}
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
                  return (
                    <div
                      key={idx}
                      className={`border-2 rounded-2xl p-4 transition ${
                        ln.skipLine
                          ? 'bg-gray-50 border-gray-200 opacity-60'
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
                              <span className="text-[10px] text-gray-500 block font-sans">Facturado DTE</span>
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
                                  onClick={() => updateDraftLine(idx, { createNewSku: true })}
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
                                  <select
                                    value={ln.inventoryItemId || ''}
                                    onChange={e => {
                                      const selId = e.target.value ? Number(e.target.value) : null;
                                      const selItem = data.inventoryItems.find(i => i.id === selId);
                                      updateDraftLine(idx, {
                                        inventoryItemId: selId,
                                        internalSku: selItem?.sku || '',
                                        internalName: selItem?.name || '',
                                        internalUnit: selItem?.unit || 'unidades',
                                        mapped: Boolean(selItem)
                                      });
                                    }}
                                    className="w-full px-2.5 py-2 border-2 border-indigo-200 rounded-lg bg-white text-xs font-semibold focus:border-indigo-500 outline-none"
                                  >
                                    <option value="">-- Seleccione SKU del Inventario --</option>
                                    {data.inventoryItems.map(it => (
                                      <option key={it.id} value={it.id}>
                                        {it.sku} — {it.name} (Stock: {it.stock} {it.unit} | CPP: ${fmtMoney(it.unitCost, 2)})
                                      </option>
                                    ))}
                                  </select>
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
                                  <label className="block text-[10px] font-bold uppercase text-gray-600 mb-0.5">
                                    Cant. Física Recibida ({ln.billedUnitLabel})
                                  </label>
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    disabled={docAction === 'AJUSTE_COSTO'}
                                    value={ln.receivedBilledQty}
                                    onChange={e => updateDraftLine(idx, { receivedBilledQty: e.target.value })}
                                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg font-mono text-right font-bold bg-white disabled:bg-gray-100"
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
            </div>

            {/* Footer del Modal */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex flex-wrap justify-between items-center gap-3 shrink-0">
              <div className="text-xs text-gray-600">
                Líneas activas: <strong>{draftLines.filter(l => !l.skipLine).length}</strong> de {draftLines.length} •{' '}
                Al confirmar se crearán los movimientos oficiales en el <strong>Kardex [4]</strong> y se memorizarán los factores de empaque.
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveReception(null)}
                  className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 text-xs font-bold rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-black rounded-lg shadow transition"
                >
                  {submitting ? '⏳ Aplicando al Kardex...' : '✅ Confirmar Recepción y Actualizar Kardex'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
