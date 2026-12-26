import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import BuzonDtePanel from '../Contabilidad/BuzonDtePanel';

const broadcastComprasSync = () => {
  try {
    window.dispatchEvent(new Event('nytex:data-sync'));
    const ch = new BroadcastChannel('nytex_dte_sync');
    ch.postMessage({ type: 'COMPRAS_UPDATED', time: Date.now() });
    ch.close();
  } catch (_) {}
};

const normalizeSearchText = (val) =>
  String(val || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const formatVendorLabel = (vendor) =>
  vendor ? `${vendor.name} (${vendor.code})` : '';

export default function Compras() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Ordenes'); // 'Ordenes' | 'BuzonDTE'
  const [orders, setOrders] = useState([]);
  const [partners, setPartners] = useState([]);
  const [invItems, setInvItems] = useState([]);
  const [buzonDteData, setBuzonDteData] = useState(null);
  const [accountingEntries, setAccountingEntries] = useState([]);
  const [accountCatalog, setAccountCatalog] = useState([]);
  const [selectedJournalEntry, setSelectedJournalEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notif, setNotif] = useState(null); // { type: 'success'|'warning'|'error', msg, receptionCode? }
  const [busyPoCode, setBusyPoCode] = useState(null);

  // Modal Crear PO
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedVendorCode, setSelectedVendorCode] = useState('');
  const [vendorSearchTerm, setVendorSearchTerm] = useState('');
  const [vendorDropdownOpen, setVendorDropdownOpen] = useState(false);
  const [vendorIsFiltering, setVendorIsFiltering] = useState(false);
  const [vendorHighlightIdx, setVendorHighlightIdx] = useState(0);
  const vendorComboRef = useRef(null);
  const vendorInputRef = useRef(null);
  const vendorListRef = useRef(null);
  const [deliveryDate, setDeliveryDate] = useState('2026-10-10');
  const [poItems, setPoItems] = useState([
    { sku: 'MP-HIL-01', name: 'Materia Prima Base MP-01 (Componente A)', quantity: 200, unitCost: 145 }
  ]);

  // Modal Detalle PO
  const [selectedOrder, setSelectedOrder] = useState(null);
  const notifTimerRef = useRef(null);

  const showNotif = useCallback((payload) => {
    if (!payload) return;
    const obj = typeof payload === 'string' ? { type: 'success', msg: payload } : payload;
    setNotif(obj);
    if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
    notifTimerRef.current = setTimeout(() => setNotif(null), 10000);
  }, []);

  useEffect(() => {
    return () => {
      if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
    };
  }, []);

  const fetchData = useCallback(async () => {
    try {
      const [resPO, resBP, resInv, resBuzon, resEntries, resAccounts] = await Promise.all([
        fetch('/api/compras/orders'),
        fetch('/api/business-partners'),
        fetch('/api/inventario/items'),
        fetch('/api/contabilidad/buzon-dte'),
        fetch('/api/contabilidad/entries'),
        fetch('/api/contabilidad/accounts')
      ]);
      if (resPO.ok) setOrders(await resPO.json());
      if (resBP.ok) {
        const bpData = await resBP.json();
        const vendors = bpData.filter(b => b.type === 'Proveedor');
        const list = vendors.length > 0 ? vendors : bpData;
        setPartners(list);
        setSelectedVendorCode(prev => prev || (list[0]?.code || ''));
      }
      if (resInv.ok) setInvItems(await resInv.json());
      if (resBuzon.ok) setBuzonDteData(await resBuzon.json());
      if (resEntries.ok) setAccountingEntries(await resEntries.json());
      if (resAccounts.ok) setAccountCatalog(await resAccounts.json());
    } catch (err) {
      console.error('Error fetching Compras data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const onSync = () => fetchData();
    window.addEventListener('nytex:data-sync', onSync);
    let dteCh;
    try {
      dteCh = new BroadcastChannel('nytex_dte_sync');
      dteCh.onmessage = () => fetchData();
    } catch (_) {}
    return () => {
      window.removeEventListener('nytex:data-sync', onSync);
      if (dteCh) dteCh.close();
    };
  }, [fetchData]);

  const handleAddItem = () => {
    setPoItems([...poItems, { sku: 'MP-POL-02', name: 'Materia Prima Sintética MP-02 (Componente B)', quantity: 100, unitCost: 88 }]);
  };

  const handleRemoveItem = (index) => {
    setPoItems(poItems.filter((_, idx) => idx !== index));
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...poItems];
    if (field === 'quantity') {
      let clean = String(value ?? '').replace(/[^0-9]/g, '');
      if (clean.length > 1 && clean.startsWith('0')) {
        clean = clean.replace(/^0+/, '');
      }
      updated[index][field] = clean;
    } else if (field === 'unitCost') {
      let clean = String(value ?? '').replace(/[^0-9.]/g, '');
      const parts = clean.split('.');
      if (parts.length > 2) clean = parts[0] + '.' + parts.slice(1).join('');
      if (clean.length > 1 && clean.startsWith('0') && !clean.startsWith('0.')) {
        clean = clean.replace(/^0+/, '');
      }
      updated[index][field] = clean;
    } else {
      updated[index][field] = value;
    }
    setPoItems(updated);
  };

  const selectedVendorObj = partners.find(p => p.code === selectedVendorCode) || null;
  const effectiveVendorTerms = selectedVendorObj?.paymentTerms || 'Crédito 30 días';

  // Filtrado en tiempo real letra a letra y número a número (Nombre, Código, NIT/NRC, Subcuenta)
  const filteredPartners = (() => {
    if (!vendorIsFiltering) return partners;
    const rawQuery = normalizeSearchText(vendorSearchTerm);
    if (!rawQuery) return partners;
    const tokens = rawQuery.split(/\s+/).filter(Boolean);
    const cleanRaw = rawQuery.replace(/[^0-9a-z]/gi, '');

    const matches = partners.filter((p) => {
      const taxDigits = String(p.taxId || '').replace(/[^0-9a-z]/gi, '').toLowerCase();
      const codeDigits = String(p.code || '').replace(/[^0-9a-z]/gi, '').toLowerCase();
      const haystack = [
        normalizeSearchText(p.name),
        normalizeSearchText(p.code),
        normalizeSearchText(p.taxId),
        taxDigits,
        codeDigits,
        normalizeSearchText(p.accountingCode)
      ].join(' ');
      return tokens.every((tk) => {
        const cleanTk = tk.replace(/[^0-9a-z]/gi, '');
        return haystack.includes(tk) || (cleanTk && haystack.includes(cleanTk));
      });
    });

    // Priorizar coincidencias que comienzan por las letras/números escritos
    const scorePartner = (p) => {
      const normName = normalizeSearchText(p.name);
      const normCode = normalizeSearchText(p.code);
      const taxDigits = String(p.taxId || '').replace(/[^0-9a-z]/gi, '').toLowerCase();
      if (normName.startsWith(rawQuery) || normCode.startsWith(rawQuery)) return 0;
      if (cleanRaw && taxDigits.startsWith(cleanRaw)) return 1;
      if (normName.split(/\s+/).some((w) => w.startsWith(rawQuery))) return 2;
      if (normCode.includes(rawQuery)) return 3;
      return 4;
    };

    return [...matches].sort((a, b) => scorePartner(a) - scorePartner(b));
  })();

  const openCreateModal = () => {
    const initialVendor = selectedVendorObj || partners[0] || null;
    if (initialVendor && !selectedVendorCode) {
      setSelectedVendorCode(initialVendor.code);
    }
    setVendorSearchTerm(formatVendorLabel(initialVendor));
    setVendorDropdownOpen(false);
    setVendorIsFiltering(false);
    setVendorHighlightIdx(0);
    setActiveTab('Ordenes');
    setCreateModalOpen(true);
  };

  const handleSelectVendor = (vendor) => {
    if (!vendor) return;
    setSelectedVendorCode(vendor.code);
    setVendorSearchTerm(formatVendorLabel(vendor));
    setVendorIsFiltering(false);
    setVendorDropdownOpen(false);
    setVendorHighlightIdx(0);
  };

  const handleVendorKeyDown = (e) => {
    if (!vendorDropdownOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      setVendorDropdownOpen(true);
      setVendorHighlightIdx(0);
      return;
    }
    if (!vendorDropdownOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setVendorHighlightIdx((prev) =>
        filteredPartners.length === 0 ? 0 : (prev + 1) % filteredPartners.length
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setVendorHighlightIdx((prev) =>
        filteredPartners.length === 0 ? 0 : (prev - 1 + filteredPartners.length) % filteredPartners.length
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredPartners[vendorHighlightIdx] || filteredPartners[0];
      if (target) handleSelectVendor(target);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setVendorDropdownOpen(false);
      setVendorIsFiltering(false);
      setVendorSearchTerm(formatVendorLabel(selectedVendorObj));
    }
  };

  // Cerrar desplegable al hacer clic fuera y restaurar texto del proveedor activo
  useEffect(() => {
    if (!vendorDropdownOpen) return;
    const onDocMouseDown = (e) => {
      if (vendorComboRef.current && !vendorComboRef.current.contains(e.target)) {
        setVendorDropdownOpen(false);
        setVendorIsFiltering(false);
        setVendorSearchTerm(formatVendorLabel(selectedVendorObj));
      }
    };
    document.addEventListener('mousedown', onDocMouseDown);
    return () => document.removeEventListener('mousedown', onDocMouseDown);
  }, [vendorDropdownOpen, selectedVendorObj]);

  // Mantener sincronizada la etiqueta cuando cargan los Business Partners por primera vez
  useEffect(() => {
    if (createModalOpen && !vendorDropdownOpen && !vendorIsFiltering && selectedVendorObj) {
      setVendorSearchTerm(formatVendorLabel(selectedVendorObj));
    }
  }, [createModalOpen, vendorDropdownOpen, vendorIsFiltering, selectedVendorObj]);

  // Desplazar automáticamente la opción resaltada con teclado dentro del scroll del listado
  useEffect(() => {
    if (!vendorDropdownOpen || !vendorListRef.current) return;
    const activeEl = vendorListRef.current.querySelector(`[data-vendor-idx="${vendorHighlightIdx}"]`);
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [vendorHighlightIdx, vendorDropdownOpen]);

  const subtotalCalc = poItems.reduce((sum, it) => {
    const q = it.quantity === '' ? 0 : (Number(it.quantity) || 0);
    const c = it.unitCost === '' ? 0 : (Number(it.unitCost) || 0);
    return sum + (q * c);
  }, 0);
  const taxCalc = Math.round(subtotalCalc * 0.13 * 100) / 100;
  const totalCalc = Math.round((subtotalCalc + taxCalc) * 100) / 100;

  const handleCreatePO = async (e) => {
    e.preventDefault();
    if (!selectedVendorObj) {
      showNotif({ type: 'warning', msg: 'Seleccione un proveedor válido de la lista antes de emitir la Orden de Compra.' });
      setVendorDropdownOpen(true);
      vendorInputRef.current?.focus();
      return;
    }
    const vendor = selectedVendorObj;
    const validatedItems = poItems.map(it => ({
      ...it,
      quantity: it.quantity === '' || Number(it.quantity) <= 0 ? 1 : Number(it.quantity),
      unitCost: it.unitCost === '' || Number(it.unitCost) < 0 ? 0 : Number(it.unitCost)
    }));
    try {
      const res = await fetch('/api/compras/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vendorCode: selectedVendorCode,
          vendorName: vendor.name,
          items: validatedItems,
          paymentTerms: vendor.paymentTerms || 'Crédito 30 días',
          deliveryDate
        })
      });
      const data = await res.json();
      if (res.ok) {
        showNotif({
          type: 'success',
          msg: `Orden de compra ${data.poCode} emitida exitosamente (Estado: Aprobada). Envíela a Bodega [3] cuando arribe la mercancía para conteo físico.`
        });
        setCreateModalOpen(false);
        fetchData();
      } else {
        showNotif({ type: 'error', msg: data.error || 'Error al emitir orden de compra' });
      }
    } catch (err) {
      console.error(err);
      showNotif({ type: 'error', msg: err.message });
    }
  };

  // PASO 1 P2P CON SEGREGACIÓN DE FUNCIONES: Enviar OC a Bandeja de Recepción Física de Bodega [3]
  const handleSendToWarehouse = async (poCode) => {
    setBusyPoCode(poCode);
    try {
      const res = await fetch(`/api/compras/orders/${poCode}/send-to-warehouse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestedBy: 'Compras [4]' })
      });
      const result = await res.json();
      if (res.ok) {
        showNotif({
          type: 'success',
          msg: result.message,
          receptionCode: result.reception?.receptionCode || null
        });
        broadcastComprasSync();
        fetchData();
      } else {
        showNotif({ type: 'error', msg: result.error || 'Error al enviar orden a Bodega' });
      }
    } catch (err) {
      console.error(err);
      showNotif({ type: 'error', msg: err.message });
    } finally {
      setBusyPoCode(null);
    }
  };

  const goToWarehouseValidation = (receptionCode = null) => {
    if (receptionCode) {
      try {
        sessionStorage.setItem('nytex_focus_reception', receptionCode);
      } catch (_) {}
      navigate(`/app/inventario?tab=recepciones&focus=${encodeURIComponent(receptionCode)}`);
    } else {
      navigate('/app/inventario?tab=recepciones');
    }
  };

  const openLinkedJournal = (entryCode) => {
    const found = accountingEntries.find(e => e.entryCode === entryCode);
    if (found) {
      setSelectedJournalEntry(found);
    } else {
      showNotif({ type: 'warning', msg: `Póliza ${entryCode} registrada en Contabilidad [12]. Presione actualizar si desea ver su detalle.` });
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Aprobada':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Pendiente Recepción Bodega':
        return 'bg-amber-100 text-amber-900 border-amber-400 font-bold animate-pulse';
      case 'Recibida Parcial (Con Faltante)':
        return 'bg-rose-100 text-rose-900 border-rose-300 font-bold';
      case 'Recibida en Almacén':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold';
      case 'Rechazada en Bodega':
        return 'bg-red-100 text-red-800 border-red-300 font-bold';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const waitingWarehouseCount = orders.filter(
    o => o.status === 'Pendiente Recepción Bodega' || o.status === 'Recibida Parcial (Con Faltante)'
  ).length;
  const inTransitOrPendingCount = orders.filter(o => o.status !== 'Recibida en Almacén').length;
  const receivedCompleteCount = orders.filter(o => o.status === 'Recibida en Almacén').length;

  return (
    <div className="h-full flex flex-col bg-[#f4f7f9] overflow-y-auto w-full">
      {/* Top Header */}
      <div className="flex flex-col border-b border-gray-200 px-6 py-4 bg-white sticky top-0 z-10 shrink-0 shadow-sm w-full space-y-3">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center text-lg text-gray-700">
            <span className="cursor-pointer hover:underline text-[#006EAD]" onClick={() => navigate('/portal')}>Portal</span>
            <span className="mx-2 text-gray-400">/</span>
            <span className="font-bold text-[#0A2540] flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs bg-amber-100 text-amber-800 font-bold rounded">Módulo [4]</span>
              NyTEX Compras & Abastecimiento
            </span>
          </div>
          <div className="flex items-center flex-wrap gap-2">
            <button
              onClick={() => goToWarehouseValidation()}
              className="bg-amber-50 border border-amber-300 hover:bg-amber-100 text-amber-900 px-3 py-1.5 rounded-md text-xs font-bold shadow-sm transition flex items-center gap-1.5"
            >
              <span>📦</span>
              <span>Recepciones Bodega [3]</span>
              {waitingWarehouseCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-600 text-white text-[10px] font-black">
                  {waitingWarehouseCount}
                </span>
              )}
            </button>
            <button
              onClick={() => navigate('/app/cxp')}
              className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-md text-xs font-semibold shadow-sm transition"
            >
              Ver CxP Proveedores [9]
            </button>
            <button
              onClick={() => navigate('/app/contabilidad')}
              className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-md text-xs font-semibold shadow-sm transition"
            >
              Ver Contabilidad [12]
            </button>
            <button
              onClick={openCreateModal}
              className="bg-[#006EAD] hover:bg-[#005587] text-white px-4 py-2 rounded-md text-sm font-bold shadow-sm transition flex items-center gap-1.5"
            >
              <span>+</span> NUEVA ORDEN DE COMPRA (PO)
            </button>
          </div>
        </div>

        {/* Pestañas del Módulo Compras: Órdenes PO & Buzón DTE Compartido con Contabilidad */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('Ordenes')}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
                activeTab === 'Ordenes'
                  ? 'bg-[#0A2540] text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span>🛒</span>
              <span>Órdenes de Compra (PO)</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                activeTab === 'Ordenes' ? 'bg-amber-400 text-slate-950' : 'bg-gray-200 text-gray-700'
              }`}>
                {orders.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('BuzonDTE')}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
                activeTab === 'BuzonDTE'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-emerald-50 text-emerald-900 border border-emerald-300 hover:bg-emerald-100'
              }`}
            >
              <span>📥</span>
              <span>Buzón DTE Correo (Proveedores)</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                activeTab === 'BuzonDTE' ? 'bg-white/20 text-white' : 'bg-emerald-200 text-emerald-950'
              }`}>
                {buzonDteData?.metrics?.totalRecibidas ?? 0}
              </span>
              {(buzonDteData?.metrics?.cuarentenaCount || 0) > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[10px] font-black">
                  {buzonDteData.metrics.cuarentenaCount} cuar.
                </span>
              )}
            </button>
          </div>
          <div className="text-[11px] text-gray-500 flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>Sincronizado en vivo con <strong>Bodega [3]</strong>, <strong>CxP [9]</strong> y <strong>Contabilidad [12]</strong> (Anti-duplicidad DTE activa)</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 text-gray-800 w-full space-y-6">
        {/* Notificación flotante fija en pantalla (idéntica a Contabilidad [12], siempre visible al hacer scroll) */}
        {notif && (
          <div
            className={`fixed bottom-6 right-6 z-50 max-w-lg p-4 rounded-2xl flex flex-col gap-2.5 text-sm font-semibold shadow-2xl transition-all border ${
              notif.type === 'error'
                ? 'bg-red-50 text-red-950 border-red-400'
                : notif.type === 'warning'
                  ? 'bg-amber-50 text-amber-950 border-amber-400'
                  : 'bg-emerald-50 text-emerald-950 border-emerald-400'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="text-xl shrink-0">
                  {notif.type === 'error' ? '⛔' : notif.type === 'warning' ? '⚠️' : '✅'}
                </span>
                <span className="leading-snug">{notif.msg}</span>
              </div>
              <button
                type="button"
                onClick={() => setNotif(null)}
                className="font-bold ml-2 text-gray-500 hover:text-gray-900 text-lg leading-none shrink-0"
              >
                ✕
              </button>
            </div>
            {notif.receptionCode && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    const code = notif.receptionCode;
                    setNotif(null);
                    goToWarehouseValidation(code);
                  }}
                  className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black rounded-lg shadow-xs transition"
                >
                  📦 Ir a Validar en Bodega [3] ➔
                </button>
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* PESTAÑA 1: ÓRDENES DE COMPRA (PO) CON VALIDACIÓN EN BODEGA [3] */}
        {/* ============================================================== */}
        {activeTab === 'Ordenes' && (
          <>
            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
                <div>
                  <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Órdenes Emitidas</span>
                  <span className="block text-3xl font-extrabold text-[#0A2540]">{orders.length}</span>
                  <span className="text-xs text-gray-400">Requisiciones aprobadas</span>
                </div>
                <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center text-xl font-bold">
                  📑
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
                <div>
                  <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">En Tránsito / Bodega</span>
                  <span className="block text-3xl font-extrabold text-blue-600">{inTransitOrPendingCount}</span>
                  <span className="text-xs text-blue-500 font-semibold">
                    {waitingWarehouseCount > 0
                      ? `${waitingWarehouseCount} esperando conteo físico`
                      : 'Pendientes de validación física'}
                  </span>
                </div>
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold">
                  🚚
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
                <div>
                  <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Validadas en Almacén</span>
                  <span className="block text-3xl font-extrabold text-emerald-600">{receivedCompleteCount}</span>
                  <span className="text-xs text-emerald-500 font-semibold">Conteo físico → Kardex & CxP</span>
                </div>
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center text-xl font-bold">
                  ✅
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
                <div>
                  <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Monto Total Compras</span>
                  <span className="block text-2xl font-extrabold text-[#0A2540]">
                    ${orders.reduce((sum, o) => sum + (o.total || 0), 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-xs text-gray-400">Total contratado con proveedores</span>
                </div>
                <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center text-xl font-bold">
                  💰
                </div>
              </div>
            </div>

            {/* Nota de Segregación de Funciones */}
            <div className="bg-blue-50/70 border border-blue-200 rounded-xl px-4 py-3 text-xs text-blue-950 flex flex-wrap items-center justify-between gap-2">
              <div>
                🛡️ <strong>Segregación de Funciones Activa (3-Way Match):</strong> Al presionar <strong>"📤 Enviar a Bodega"</strong>, la Orden de Compra pasa a la bandeja de <strong>Inventario [3] → Recepciones Bodega</strong> sin alterar aún el stock ni la contabilidad. Solo cuando el Jefe de Bodega cuenta y valida físicamente las cantidades reales se actualizan el <strong>Kardex (CPP)</strong>, <strong>CxP [9]</strong> y <strong>Contabilidad [12]</strong>.
              </div>
            </div>

            {/* Tabla de Órdenes de Compra */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
              <div className="flex border-b border-gray-100 px-6 py-4 bg-gray-50/50 justify-between items-center">
                <h3 className="font-bold text-gray-800 text-sm">Órdenes de Compra Emitidas (PO)</h3>
                <span className="text-xs text-gray-500">Mostrando {orders.length} registros</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold border-b border-gray-100">
                    <tr>
                      <th className="px-6 py-3.5">Folio PO</th>
                      <th className="px-6 py-3.5">Proveedor (Business Partner)</th>
                      <th className="px-6 py-3.5">Entrega Programada</th>
                      <th className="px-6 py-3.5 text-right">Importe Total</th>
                      <th className="px-6 py-3.5 text-center">Estado PO</th>
                      <th className="px-6 py-3.5 text-center">Factura CxP / Póliza</th>
                      <th className="px-6 py-3.5 text-right">Acción de Circuito</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {loading ? (
                      <tr>
                        <td colSpan="7" className="px-6 py-8 text-center text-gray-400">Cargando órdenes de compra...</td>
                      </tr>
                    ) : orders.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="px-6 py-8 text-center text-gray-400">No hay órdenes de compra registradas.</td>
                      </tr>
                    ) : (
                      orders.map(po => (
                        <tr key={po.id} className="hover:bg-amber-50/20 transition">
                          <td className="px-6 py-4">
                            <div className="font-mono font-bold text-amber-700">{po.poCode}</div>
                            {po.receptionCode && (
                              <div className="text-[10px] font-mono text-gray-400">{po.receptionCode}</div>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-semibold text-gray-900">{po.vendorName}</div>
                            <div className="text-xs text-gray-400 font-mono">
                              {po.vendorCode} • {po.paymentTerms || 'Crédito 30 días'}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-xs text-gray-600">
                            📅 {po.deliveryDate}
                          </td>
                          <td className="px-6 py-4 text-right font-mono font-bold text-gray-900">
                            <div>${Number(po.total || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</div>
                            {po.receivedSummary?.hasShortage && (
                              <div className="text-[10px] text-rose-600 font-bold">
                                Recibido: ${Number(po.receivedSummary.receivedTotal || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(po.status)}`}>
                              {po.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center space-y-1">
                            {po.isBilled && po.invoiceRef ? (
                              <div className="flex flex-col items-center gap-1">
                                <span className="inline-block px-2.5 py-0.5 rounded text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
                                  ✓ {po.invoiceRef}
                                </span>
                                {po.journalEntryCode && (
                                  <button
                                    type="button"
                                    onClick={() => openLinkedJournal(po.journalEntryCode)}
                                    className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200"
                                  >
                                    📑 {po.journalEntryCode}
                                  </button>
                                )}
                              </div>
                            ) : po.status === 'Pendiente Recepción Bodega' ? (
                              <span className="text-xs text-amber-700 font-bold">Esperando Bodega [3]</span>
                            ) : (
                              <span className="text-xs text-gray-400 font-semibold">Pendiente Recepción</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end flex-wrap gap-1.5">
                              <button
                                onClick={() => setSelectedOrder(po)}
                                className="px-2.5 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded"
                              >
                                Partidas
                              </button>
                              {po.status === 'Pendiente Recepción Bodega' ? (
                                <button
                                  type="button"
                                  onClick={() => goToWarehouseValidation(po.receptionCode)}
                                  className="px-3 py-1 text-xs bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded shadow-sm transition"
                                  title="Abrir la bandeja de Bodega [3] para realizar el conteo físico y confirmar cantidades"
                                >
                                  📦 Validar en Bodega [3] ➔
                                </button>
                              ) : po.status === 'Recibida Parcial (Con Faltante)' ? (
                                <button
                                  type="button"
                                  onClick={() => goToWarehouseValidation(po.receptionCode)}
                                  className="px-3 py-1 text-xs bg-rose-600 hover:bg-rose-700 text-white font-bold rounded shadow-sm transition"
                                  title="Recibir el faltante pendiente o cerrar el saldo de la OC en Bodega [3]"
                                >
                                  ⚠️ Resolver Faltante en Bodega
                                </button>
                              ) : po.status !== 'Recibida en Almacén' ? (
                                <button
                                  type="button"
                                  disabled={busyPoCode === po.poCode}
                                  onClick={() => handleSendToWarehouse(po.poCode)}
                                  className="px-3 py-1 text-xs bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold rounded shadow-sm transition"
                                  title="Envía esta Orden de Compra a Inventario [3] para conteo físico y validación antes de afectar Stock, CxP y Contabilidad"
                                >
                                  {busyPoCode === po.poCode ? '⏳ Enviando...' : '📤 Enviar a Bodega (Validación Física)'}
                                </button>
                              ) : (
                                <span className="px-2.5 py-1 text-xs bg-emerald-50 text-emerald-700 font-bold rounded border border-emerald-200">
                                  ✓ Validada en Bodega
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ============================================================== */}
        {/* PESTAÑA 2: BUZÓN DTE COMPARTIDO CON CONTABILIDAD [12]          */}
        {/* ============================================================== */}
        {activeTab === 'BuzonDTE' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <BuzonDtePanel
              buzonData={buzonDteData}
              entries={accountingEntries}
              accountCatalog={accountCatalog}
              onRefresh={fetchData}
              onSelectEntry={setSelectedJournalEntry}
              onNotify={showNotif}
              originModule="Compras [4]"
            />
          </div>
        )}

        {/* Modal Crear Orden de Compra */}
        {createModalOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540]">Crear Orden de Compra (PO)</h3>
                  <p className="text-xs text-gray-500">Abastecimiento de materias primas e insumos para Producción</p>
                </div>
                <button onClick={() => setCreateModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">✕</button>
              </div>

              <form onSubmit={handleCreatePO} className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-4">
                  <div ref={vendorComboRef} className="relative">
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Proveedor (Business Partner)
                    </label>
                    <div className="relative flex items-center border border-gray-300 rounded-lg bg-white focus-within:border-amber-600 focus-within:ring-2 focus-within:ring-amber-100 transition">
                      <span className="pl-2.5 pr-1 text-gray-400 text-xs select-none" aria-hidden="true">🔍</span>
                      <input
                        ref={vendorInputRef}
                        type="text"
                        autoComplete="off"
                        role="combobox"
                        aria-expanded={vendorDropdownOpen}
                        aria-autocomplete="list"
                        placeholder="Escribir nombre, código o NIT..."
                        value={vendorSearchTerm}
                        onFocus={(e) => {
                          setVendorDropdownOpen(true);
                          setVendorIsFiltering(false);
                          setVendorHighlightIdx(0);
                          e.target.select();
                        }}
                        onChange={(e) => {
                          setVendorSearchTerm(e.target.value);
                          setVendorIsFiltering(true);
                          setVendorDropdownOpen(true);
                          setVendorHighlightIdx(0);
                        }}
                        onKeyDown={handleVendorKeyDown}
                        className="w-full py-2 pr-1 text-sm text-gray-800 bg-transparent focus:outline-none truncate"
                      />
                      {vendorSearchTerm && (
                        <button
                          type="button"
                          title="Limpiar búsqueda"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setVendorSearchTerm('');
                            setVendorIsFiltering(true);
                            setVendorDropdownOpen(true);
                            setVendorHighlightIdx(0);
                            vendorInputRef.current?.focus();
                          }}
                          className="px-1.5 py-1 text-gray-400 hover:text-gray-700 text-xs font-bold"
                        >
                          ✕
                        </button>
                      )}
                      <button
                        type="button"
                        title={vendorDropdownOpen ? 'Ocultar lista' : 'Mostrar todos los proveedores'}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          if (vendorDropdownOpen) {
                            setVendorDropdownOpen(false);
                            setVendorIsFiltering(false);
                            setVendorSearchTerm(formatVendorLabel(selectedVendorObj));
                          } else {
                            setVendorDropdownOpen(true);
                            setVendorIsFiltering(false);
                            setVendorHighlightIdx(0);
                            vendorInputRef.current?.focus();
                          }
                        }}
                        className="px-2 py-2 text-gray-500 hover:text-gray-800 text-xs border-l border-gray-200"
                      >
                        {vendorDropdownOpen ? '▴' : '▾'}
                      </button>
                    </div>

                    {vendorDropdownOpen && (
                      <div className="absolute left-0 top-full mt-1 w-full sm:min-w-[390px] z-50 bg-white border border-amber-300 rounded-xl shadow-2xl overflow-hidden">
                        <div className="px-3 py-1.5 bg-amber-50/80 border-b border-amber-200 flex items-center justify-between text-[11px] text-amber-900 font-semibold">
                          <span>
                            {filteredPartners.length} de {partners.length} proveedor{partners.length === 1 ? '' : 'es'}
                          </span>
                          <span className="text-[10px] text-amber-700 font-normal">
                            Escriba nombre, código o NIT
                          </span>
                        </div>
                        <div ref={vendorListRef} role="listbox" className="max-h-60 overflow-y-auto divide-y divide-gray-100">
                          {filteredPartners.length === 0 ? (
                            <div className="px-3 py-4 text-center text-xs text-gray-500 space-y-2">
                              <div>
                                No se encontró ningún proveedor con <strong className="text-gray-800">"{vendorSearchTerm}"</strong>
                              </div>
                              <button
                                type="button"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  setVendorSearchTerm('');
                                  setVendorIsFiltering(true);
                                  setVendorHighlightIdx(0);
                                  vendorInputRef.current?.focus();
                                }}
                                className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-md font-bold text-[11px]"
                              >
                                Ver todos los proveedores
                              </button>
                            </div>
                          ) : (
                            filteredPartners.map((p, idx) => {
                              const isSelected = p.code === selectedVendorCode;
                              const isHighlighted = idx === vendorHighlightIdx;
                              return (
                                <button
                                  key={p.code}
                                  type="button"
                                  role="option"
                                  aria-selected={isSelected}
                                  data-vendor-idx={idx}
                                  onMouseEnter={() => setVendorHighlightIdx(idx)}
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    handleSelectVendor(p);
                                  }}
                                  className={`w-full text-left px-3 py-2 transition flex items-start justify-between gap-2 ${
                                    isHighlighted
                                      ? 'bg-amber-50 text-amber-950'
                                      : isSelected
                                        ? 'bg-emerald-50/50 text-gray-900'
                                        : 'bg-white text-gray-800 hover:bg-gray-50'
                                  }`}
                                >
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold leading-snug break-words">
                                      {p.name}
                                    </div>
                                    <div className="text-[11px] text-gray-500 font-mono flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                                      <span className="font-semibold text-amber-800">{p.code}</span>
                                      {p.taxId && <span>NIT: {p.taxId}</span>}
                                      {p.paymentTerms && (
                                        <span className="font-sans text-[10px] px-1.5 py-0.2 rounded bg-gray-100 text-gray-600">
                                          {p.paymentTerms}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  {isSelected && (
                                    <span className="text-emerald-600 font-black text-xs shrink-0 mt-0.5">✓</span>
                                  )}
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}

                    <p className="text-[11px] text-amber-800 mt-1 font-semibold">
                      Condición de pago (Business Partner): <span className="font-mono">{effectiveVendorTerms}</span>
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Fecha Prometida de Entrega</label>
                    <input
                      type="date"
                      required
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-800 text-sm focus:outline-none focus:border-amber-600"
                    />
                  </div>
                </div>

                {/* Partidas de Compra */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-gray-700 uppercase">Insumos y Materias Primas a Solicitar</label>
                    <button
                      type="button"
                      onClick={handleAddItem}
                      className="text-xs text-amber-700 hover:underline font-bold"
                    >
                      + Agregar Insumo
                    </button>
                  </div>

                  <div className="space-y-2 border border-gray-200 rounded-lg p-3 bg-gray-50 max-h-60 overflow-y-auto">
                    {poItems.map((it, idx) => (
                      <div key={idx} className="grid grid-cols-2 sm:grid-cols-12 gap-2 items-center text-xs pb-2 sm:pb-0 border-b sm:border-b-0 border-gray-200 last:border-b-0 last:pb-0">
                        <select
                          value={it.sku}
                          onChange={(e) => {
                            const found = invItems.find(inv => inv.sku === e.target.value);
                            const updated = [...poItems];
                            updated[idx].sku = e.target.value;
                            if (found) {
                              updated[idx].name = found.name;
                              updated[idx].unitCost = found.unitCost;
                            }
                            setPoItems(updated);
                          }}
                          className="col-span-2 sm:col-span-4 px-2 py-1.5 border border-gray-300 rounded bg-white font-mono"
                        >
                          {invItems.map(inv => (
                            <option key={inv.sku} value={inv.sku}>
                              {inv.sku} - {inv.name}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          placeholder="Descripción"
                          value={it.name}
                          onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
                          className="col-span-2 sm:col-span-3 px-2 py-1.5 border border-gray-300 rounded bg-white"
                        />
                        <input
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          placeholder="Cant"
                          value={it.quantity}
                          onFocus={(e) => e.target.select()}
                          onBlur={() => {
                            if (!it.quantity || Number(it.quantity) <= 0) {
                              handleItemChange(idx, 'quantity', '1');
                            }
                          }}
                          onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                          className="col-span-1 sm:col-span-2 px-2 py-1.5 border border-gray-300 rounded bg-white font-mono text-right"
                        />
                        <input
                          type="text"
                          inputMode="decimal"
                          placeholder="C. Unit"
                          value={it.unitCost}
                          onFocus={(e) => e.target.select()}
                          onBlur={() => {
                            if (it.unitCost === '' || Number(it.unitCost) < 0) {
                              handleItemChange(idx, 'unitCost', '0');
                            }
                          }}
                          onChange={(e) => handleItemChange(idx, 'unitCost', e.target.value)}
                          className="col-span-1 sm:col-span-2 px-2 py-1.5 border border-gray-300 rounded bg-white font-mono text-right"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="col-span-2 sm:col-span-1 text-red-500 hover:text-red-700 font-bold text-center py-1 sm:py-0"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Resumen Totales */}
                <div className="bg-amber-50/50 p-4 rounded-lg space-y-1 text-right text-xs">
                  <div>Subtotal: <span className="font-mono font-bold">${subtotalCalc.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span></div>
                  <div>IVA (13%): <span className="font-mono font-bold">${taxCalc.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span></div>
                  <div className="text-base font-extrabold text-[#0A2540] border-t border-amber-200 pt-1">
                    Total: <span className="font-mono">${totalCalc.toLocaleString('es-MX', { minimumFractionDigits: 2 })} USD</span>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => setCreateModalOpen(false)}
                    className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-sm bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg shadow-sm transition"
                  >
                    Emitir Orden de Compra
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Detalle Partidas PO */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540]">Orden de Compra {selectedOrder.poCode}</h3>
                  <p className="text-xs text-gray-500">
                    {selectedOrder.vendorName} ({selectedOrder.vendorCode}) • {selectedOrder.paymentTerms || 'Crédito 30 días'}
                  </p>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">✕</button>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto">
                {selectedOrder.items && selectedOrder.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border text-xs">
                    <div>
                      <div className="font-bold text-gray-800">{it.name || it.sku}</div>
                      <div className="text-gray-400 font-mono">SKU: {it.sku} × {it.quantity} un. @ ${Number(it.unitCost || 0).toFixed(2)}</div>
                    </div>
                    <div className="text-right font-mono font-bold text-gray-900">
                      ${((it.quantity || 1) * (it.unitCost || 0)).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center p-3 bg-amber-50 rounded-lg font-bold text-sm">
                <span>Total Contratado (con IVA 13%):</span>
                <span className="font-mono text-base text-amber-900">
                  ${Number(selectedOrder.total || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })} USD
                </span>
              </div>

              <div className="flex justify-end pt-3 border-t">
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Detalle Póliza Contable (compartido desde Buzón DTE o PO validada) */}
        {selectedJournalEntry && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[88vh] overflow-y-auto">
              <div className="flex justify-between items-start border-b pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-900 font-mono font-bold text-xs">
                      {selectedJournalEntry.entryCode}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-xs">
                      Póliza de {selectedJournalEntry.type}
                    </span>
                  </div>
                  <h3 className="text-base font-black text-[#0A2540] mt-1">{selectedJournalEntry.concept}</h3>
                  <p className="text-xs text-gray-500">
                    Fecha: {selectedJournalEntry.date} • Origen: {selectedJournalEntry.originModule} ({selectedJournalEntry.originReference})
                  </p>
                </div>
                <button onClick={() => setSelectedJournalEntry(null)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">✕</button>
              </div>

              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-100 text-gray-600 uppercase font-bold border-b">
                    <tr>
                      <th className="p-2.5">Cuenta</th>
                      <th className="p-2.5">Nombre de Cuenta</th>
                      <th className="p-2.5 text-right">Debe (Cargo)</th>
                      <th className="p-2.5 text-right">Haber (Abono)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-mono">
                    {(selectedJournalEntry.lines || []).map((ln, idx) => (
                      <tr key={idx}>
                        <td className="p-2.5 font-bold text-indigo-800">{ln.accountCode}</td>
                        <td className="p-2.5 font-sans text-gray-800">{ln.accountName}</td>
                        <td className="p-2.5 text-right text-emerald-800 font-bold">
                          {Number(ln.debit || 0) > 0 ? `$${Number(ln.debit).toLocaleString('es-MX', { minimumFractionDigits: 2 })}` : '—'}
                        </td>
                        <td className="p-2.5 text-right text-rose-800 font-bold">
                          {Number(ln.credit || 0) > 0 ? `$${Number(ln.credit).toLocaleString('es-MX', { minimumFractionDigits: 2 })}` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-50 font-mono font-black border-t">
                    <tr>
                      <td colSpan="2" className="p-2.5 text-right font-sans text-gray-700">SUMAS IGUALES (PARTIDA DOBLE):</td>
                      <td className="p-2.5 text-right text-emerald-900">
                        ${Number(selectedJournalEntry.totalDebit || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-2.5 text-right text-rose-900">
                        ${Number(selectedJournalEntry.totalCredit || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => navigate('/app/contabilidad')}
                  className="px-4 py-2 text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-bold rounded-lg"
                >
                  Abrir en Contabilidad [12] ➔
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedJournalEntry(null)}
                  className="px-4 py-2 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
