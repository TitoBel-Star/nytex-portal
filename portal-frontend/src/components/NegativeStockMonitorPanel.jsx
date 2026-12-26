import React, { useState, useEffect, useCallback } from 'react';

const fmtNum = (n, dec = 2) => {
  const v = Number(n) || 0;
  return v.toLocaleString('es-MX', { minimumFractionDigits: dec, maximumFractionDigits: dec });
};

export default function NegativeStockMonitorPanel({
  onOpenInboundForItem = null,
  onOpenBodegaReceptions = null,
  onNavigateToCompras = null,
  onOpenKardex = null,
  onPolicyChanged = null,
  onNotify = null
}) {
  const [report, setReport] = useState({
    allowNegativeStock: false,
    summary: {
      negativeSkusCount: 0,
      totalNegativeUnits: 0,
      pendingEventsCount: 0,
      regularizedCount: 0,
      totalCostVariance: 0
    },
    negativeItems: [],
    pendingEvents: [],
    regularizedHistory: []
  });
  const [loading, setLoading] = useState(true);
  const [subTab, setSubTab] = useState('pendientes'); // 'pendientes' | 'historial'
  const [toggling, setToggling] = useState(false);

  const loadReport = useCallback(async () => {
    try {
      const res = await fetch(`/api/inventario/negative-stock-report?_t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        setReport(json);
      }
    } catch (err) {
      console.error('Error cargando reporte de stock negativo:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReport();
    const onSync = () => loadReport();
    window.addEventListener('nytex:data-sync', onSync);
    let salesCh;
    let dteCh;
    try {
      salesCh = new BroadcastChannel('nytex_sales_sync');
      salesCh.onmessage = () => loadReport();
    } catch (_) {}
    try {
      dteCh = new BroadcastChannel('nytex_dte_sync');
      dteCh.onmessage = () => loadReport();
    } catch (_) {}
    return () => {
      window.removeEventListener('nytex:data-sync', onSync);
      if (salesCh) salesCh.close();
      if (dteCh) dteCh.close();
    };
  }, [loadReport]);

  const handleTogglePolicy = async () => {
    setToggling(true);
    try {
      const nextVal = !report.allowNegativeStock;
      const res = await fetch('/api/ventas/negative-stock-setting', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ allowNegativeStock: nextVal })
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setReport(prev => ({ ...prev, allowNegativeStock: Boolean(json.allowNegativeStock) }));
        onPolicyChanged?.(Boolean(json.allowNegativeStock));
        onNotify?.({ type: nextVal ? 'warning' : 'success', msg: json.message });
        try {
          window.dispatchEvent(new Event('nytex:data-sync'));
          const ch = new BroadcastChannel('nytex_sales_sync');
          ch.postMessage({ type: 'CONFIG_UPDATED', allowNegativeStock: Boolean(json.allowNegativeStock), time: Date.now() });
          ch.close();
        } catch (_) {}
      }
    } catch (err) {
      onNotify?.({ type: 'error', msg: err.message || 'No se pudo cambiar la política de stock negativo.' });
    } finally {
      setToggling(false);
    }
  };

  const { summary, negativeItems, regularizedHistory, allowNegativeStock } = report;

  return (
    <div className="space-y-4">
      {/* Banner Ejecutivo del Monitor de SKUs Facturados en Negativo */}
      <div className="bg-gradient-to-r from-rose-950 via-red-900 to-slate-900 text-white rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <span className="inline-block px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-full bg-rose-500/30 text-rose-200 border border-rose-400/40 mb-1.5">
              🚨 Control de Regularización de Inventario Negativo (Ventas sin Compra Previa)
            </span>
            <h4 className="text-lg font-black">
              Indicador de Productos Facturados en Negativo → Ajuste Automático al Ingresar Compra / DTE
            </h4>
            <p className="text-xs text-rose-100/90 mt-1 max-w-3xl">
              Aquí se listan en tiempo real todos los SKUs que fueron vendidos/facturados en <strong>[1] Ventas</strong> sin existencias previas porque la mercadería llegó físicamente antes que la factura de compra. Al ingresar la factura DTE, Orden de Compra (PO) o entrada directa en <strong>[3] Inventario / Bodega</strong>, el stock y el costo se regularizan automáticamente.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={toggling}
              onClick={handleTogglePolicy}
              className={`px-3.5 py-2 rounded-lg text-xs font-black border transition shadow-sm cursor-pointer ${
                allowNegativeStock
                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-300'
                  : 'bg-white/15 hover:bg-white/25 text-white border-white/25'
              }`}
              title="Activar o desactivar globalmente el permiso para facturar SKUs sin existencias en Ventas [1]"
            >
              {allowNegativeStock
                ? '⚠️ Facturar en Negativo: ACTIVADO'
                : '🔒 Facturar en Negativo: DESACTIVADO'}
            </button>
            <button
              type="button"
              onClick={loadReport}
              className="px-3 py-2 bg-white/15 hover:bg-white/25 border border-white/20 rounded-lg text-xs font-bold transition cursor-pointer"
            >
              🔄 Actualizar
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-slate-950/45 border border-rose-400/30 rounded-xl p-3">
            <div className="text-[10px] uppercase font-bold text-rose-300">SKUs en Negativo Ahora</div>
            <div className="text-2xl font-black font-mono text-rose-200">{summary.negativeSkusCount}</div>
            <div className="text-[10px] text-rose-100/80">Requieren ingreso de compra</div>
          </div>
          <div className="bg-slate-950/45 border border-amber-400/30 rounded-xl p-3">
            <div className="text-[10px] uppercase font-bold text-amber-300">Unidades por Regularizar</div>
            <div className="text-2xl font-black font-mono text-amber-300">
              {summary.totalNegativeUnits > 0 ? `-${summary.totalNegativeUnits}` : '0'}
            </div>
            <div className="text-[10px] text-amber-100/80">Déficit físico acumulado</div>
          </div>
          <div className="bg-slate-950/45 border border-white/15 rounded-xl p-3">
            <div className="text-[10px] uppercase font-bold text-sky-300">Ventas Pendientes de Ajuste</div>
            <div className="text-2xl font-black font-mono text-sky-200">{summary.pendingEventsCount}</div>
            <div className="text-[10px] text-sky-100/80">Órdenes / facturas en seguimiento</div>
          </div>
          <div className="bg-slate-950/45 border border-emerald-400/30 rounded-xl p-3">
            <div className="text-[10px] uppercase font-bold text-emerald-300">Ajustes Regularizados</div>
            <div className="text-2xl font-black font-mono text-emerald-300">{summary.regularizedCount}</div>
            <div className="text-[10px] text-emerald-100/80 font-mono">
              Var. costo: ${fmtNum(summary.totalCostVariance)}
            </div>
          </div>
        </div>
      </div>

      {/* Sub-pestañas */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-2.5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab('pendientes')}
            className={`px-3.5 py-2 text-xs font-black rounded-lg transition cursor-pointer ${
              subTab === 'pendientes'
                ? 'bg-rose-700 text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            🔴 SKUs en Negativo Pendientes de Ajuste ({negativeItems.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('historial')}
            className={`px-3.5 py-2 text-xs font-black rounded-lg transition cursor-pointer ${
              subTab === 'historial'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            ✅ Historial de Regularizaciones ({regularizedHistory.length})
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {onOpenBodegaReceptions && (
            <button
              type="button"
              onClick={onOpenBodegaReceptions}
              className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-300 rounded-lg text-xs font-bold transition cursor-pointer"
            >
              📦 Ir a Recepciones Bodega (OC & DTE)
            </button>
          )}
          {onNavigateToCompras && (
            <button
              type="button"
              onClick={onNavigateToCompras}
              className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-bold transition cursor-pointer"
            >
              🛒 Ir a Compras / Buzón DTE [4]
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="py-10 text-center text-xs text-gray-400">Cargando indicador de productos facturados en negativo...</div>
      ) : subTab === 'pendientes' ? (
        negativeItems.length === 0 ? (
          <div className="bg-emerald-50 border-2 border-dashed border-emerald-300 rounded-2xl p-8 text-center space-y-1.5">
            <div className="text-3xl">✅</div>
            <div className="text-sm font-black text-emerald-900">
              No hay productos con stock negativo pendientes de regularizar
            </div>
            <p className="text-xs text-emerald-800 max-w-lg mx-auto">
              Todo su inventario se encuentra al día. Cuando facture un SKU sin existencias en <strong>[1] Ventas</strong>, aparecerá aquí automáticamente hasta que ingrese su factura de compra o recepción en Bodega.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {negativeItems.map(item => {
              const primaryNegBranch = item.negativeBranches?.[0]?.branch || 'Sucursal Central (San Salvador)';
              return (
                <div
                  key={item.id}
                  className="bg-white border-2 border-rose-300 rounded-2xl p-4 shadow-sm space-y-3"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-black text-xs px-2.5 py-0.5 rounded bg-rose-700 text-white">
                          {item.sku}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-rose-100 text-rose-900 border border-rose-300 animate-pulse">
                          🔴 Stock Negativo: {item.stock} {item.unit}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                          Por regularizar: {item.deficitUnits} {item.unit}
                        </span>
                        <span className="text-[11px] font-mono text-gray-500">
                          Costo actual ref: <strong>${fmtNum(item.unitCost)}</strong>
                        </span>
                      </div>
                      <div className="text-sm font-black text-gray-900">{item.name}</div>
                      {item.negativeBranches && item.negativeBranches.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {item.negativeBranches.map(nb => (
                            <span
                              key={nb.branch}
                              className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200"
                            >
                              🏢 {nb.branch}: <span className="font-mono font-black">{nb.stock} {item.unit}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {onOpenBodegaReceptions && (
                        <button
                          type="button"
                          onClick={onOpenBodegaReceptions}
                          className="px-3 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-black rounded-lg shadow-xs transition cursor-pointer"
                          title="Confirmar una factura DTE o Orden de Compra en Bodega para regularizar automáticamente este SKU"
                        >
                          📥 Ajustar con Factura / OC
                        </button>
                      )}
                      {onOpenInboundForItem && (
                        <button
                          type="button"
                          onClick={() => onOpenInboundForItem(item, primaryNegBranch, item.deficitUnits)}
                          className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-lg shadow-xs transition cursor-pointer"
                          title="Registrar ingreso directo en almacén por las unidades negativas"
                        >
                          ➕ Ingreso Directo (+{item.deficitUnits})
                        </button>
                      )}
                      {onOpenKardex && (
                        <button
                          type="button"
                          onClick={() => onOpenKardex(item.id)}
                          className="px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-lg transition cursor-pointer"
                        >
                          📜 Kardex
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Detalle de Órdenes / Facturas que originaron el stock negativo */}
                  {Array.isArray(item.pendingSales) && item.pendingSales.length > 0 && (
                    <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-3">
                      <div className="text-[11px] font-black text-rose-900 mb-1.5">
                        📋 Ventas / Facturas emitidas en negativo pendientes de compra ({item.pendingSales.length}):
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-[11px]">
                          <thead className="text-rose-800 border-b border-rose-200">
                            <tr>
                              <th className="py-1 pr-2">Orden / Factura</th>
                              <th className="py-1 pr-2">Cliente</th>
                              <th className="py-1 pr-2">Sucursal</th>
                              <th className="py-1 pr-2 text-right">Cant. Negativa</th>
                              <th className="py-1 pr-2 text-right">Pend. Ajuste</th>
                              <th className="py-1 pr-2 text-right">Costo Est. Venta</th>
                              <th className="py-1 text-right">Fecha</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-rose-100">
                            {item.pendingSales.map(ev => (
                              <tr key={ev.id}>
                                <td className="py-1.5 pr-2 font-mono font-bold text-rose-950">
                                  {ev.saleOrderCode}
                                  {ev.invoiceCode && (
                                    <span className="ml-1.5 px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 text-[10px]">
                                      {ev.invoiceCode}
                                    </span>
                                  )}
                                </td>
                                <td className="py-1.5 pr-2 text-gray-800 font-semibold">{ev.clientName}</td>
                                <td className="py-1.5 pr-2 text-gray-600">{ev.branch}</td>
                                <td className="py-1.5 pr-2 text-right font-mono font-bold text-rose-700">
                                  -{ev.negativeQty} {ev.unit}
                                </td>
                                <td className="py-1.5 pr-2 text-right font-mono font-black text-rose-900">
                                  {ev.pendingQty} {ev.unit}
                                </td>
                                <td className="py-1.5 pr-2 text-right font-mono text-gray-700">
                                  ${fmtNum(ev.estimatedUnitCost)}
                                </td>
                                <td className="py-1.5 text-right text-gray-500">
                                  {ev.soldAt ? new Date(ev.soldAt).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' }) : '-'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : regularizedHistory.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-8 text-center text-xs text-gray-500">
          Aún no hay regularizaciones históricas registradas. Cuando ingrese una factura de compra o entrada que cubra un SKU en negativo, quedará documentada aquí con su variación de costo.
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-emerald-50 text-emerald-900 uppercase text-[10px] font-black border-b border-emerald-200">
                <tr>
                  <th className="px-4 py-3">SKU / Producto</th>
                  <th className="px-4 py-3">Venta / Factura</th>
                  <th className="px-4 py-3">Doc. Compra que Ajustó</th>
                  <th className="px-4 py-3 text-right">Regularizado</th>
                  <th className="px-4 py-3 text-right">Costo Est. → Real</th>
                  <th className="px-4 py-3 text-right">Variación Costo</th>
                  <th className="px-4 py-3 text-right">Fecha Ajuste</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {regularizedHistory.map(ev => (
                  <tr key={ev.id} className="hover:bg-emerald-50/30">
                    <td className="px-4 py-3">
                      <div className="font-mono font-black text-slate-900">{ev.sku}</div>
                      <div className="text-[11px] text-gray-600 truncate max-w-[220px]">{ev.itemName}</div>
                    </td>
                    <td className="px-4 py-3 font-mono">
                      <div className="font-bold text-blue-900">{ev.saleOrderCode}</div>
                      {ev.invoiceCode && <div className="text-[10px] text-emerald-700 font-bold">{ev.invoiceCode}</div>}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] font-bold text-indigo-800">
                      {ev.regularizedByDoc || 'Ingreso Bodega'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-black text-emerald-700">
                      +{ev.regularizedQty} {ev.unit}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[11px] text-gray-700">
                      ${fmtNum(ev.estimatedUnitCost)} → <strong>${fmtNum(ev.actualPurchaseUnitCost ?? ev.estimatedUnitCost)}</strong>
                    </td>
                    <td className={`px-4 py-3 text-right font-mono font-bold ${
                      Number(ev.costVariance) > 0 ? 'text-amber-700' : Number(ev.costVariance) < 0 ? 'text-emerald-700' : 'text-gray-500'
                    }`}>
                      {Number(ev.costVariance) > 0 ? '+' : ''}${fmtNum(ev.costVariance)}
                    </td>
                    <td className="px-4 py-3 text-right text-[11px] text-gray-500">
                      {ev.regularizedAt ? new Date(ev.regularizedAt).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' }) : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
