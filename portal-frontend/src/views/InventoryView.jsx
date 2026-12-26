import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import DteKardexReceptionPanel from '../components/DteKardexReceptionPanel';
import NegativeStockMonitorPanel from '../components/NegativeStockMonitorPanel';
import { AssembleKitModal, DismantleKitModal, KitHistoryModal } from '../components/InventoryKitsModals';
import SearchableSelect from '../components/SearchableSelect';

const DEFAULT_BRANCHES = [
  'Sucursal Central (San Salvador)',
  'Sucursal Norte (Santa Ana)',
  'Sucursal Oriente (San Miguel)',
  'Sucursal Occidente (Sonsonate)'
];

const getShortBranchLabel = (branchName) => {
  if (!branchName) return 'Central';
  if (branchName.includes('Central')) return 'Central';
  if (branchName.includes('Norte')) return 'Norte';
  if (branchName.includes('Oriente')) return 'Oriente';
  if (branchName.includes('Occidente')) return 'Occidente';
  return branchName.split(' (')[0];
};

const getItemBranchQty = (item, branch) => {
  if (!item) return 0;
  if (item.branchStock && typeof item.branchStock === 'object' && Object.keys(item.branchStock).length > 0) {
    return Number(item.branchStock[branch]) || 0;
  }
  return branch === DEFAULT_BRANCHES[0] ? (Number(item.stock) || 0) : 0;
};

export default function InventoryView() {
  const navigate = useNavigate();
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [branches, setBranches] = useState(DEFAULT_BRANCHES);
  const [branchFilter, setBranchFilter] = useState('Todas');
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('Todas');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [actionMessage, setRawActionMessage] = useState('');
  const [actionMessageType, setActionMessageType] = useState('success'); // 'success' | 'warning' | 'error'
  const setActionMessage = (msg) => {
    setActionMessageType('success');
    setRawActionMessage(msg);
  };
  const showActionMessage = (msg, type = 'success', durationMs = 7000) => {
    setActionMessageType(type);
    setRawActionMessage(msg);
    if (durationMs > 0) {
      setTimeout(() => setRawActionMessage(prev => (prev === msg ? '' : prev)), durationMs);
    }
  };
  const [showDteReceptions, setShowDteReceptions] = useState(false);
  const [showNegativeMonitor, setShowNegativeMonitor] = useState(false);
  const [focusReceptionCode, setFocusReceptionCode] = useState(null);
  const [dtePendingCount, setDtePendingCount] = useState(0);
  const [pendingPoCount, setPendingPoCount] = useState(0);
  const [pendingDteOnlyCount, setPendingDteOnlyCount] = useState(0);
  const [negativeSkusCount, setNegativeSkusCount] = useState(0);
  const [negativePendingUnits, setNegativePendingUnits] = useState(0);

  // Modal Nuevo Item
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newSku, setNewSku] = useState('');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Materia Prima');
  const [newStock, setNewStock] = useState(100);
  const [newMinStock, setNewMinStock] = useState(50);
  const [newMaxStock, setNewMaxStock] = useState('');
  const [newUnit, setNewUnit] = useState('kg');
  const [newUnitCost, setNewUnitCost] = useState(120);
  const [newSalePrice, setNewSalePrice] = useState('');
  const [newBranch, setNewBranch] = useState(DEFAULT_BRANCHES[0]);
  const [newWarehouse, setNewWarehouse] = useState('Almacén de Materias Primas');
  const [newLocation, setNewLocation] = useState('Rack A-05');

  // Modal Ingreso / Entrada de Stock a SKU Existente
  const [inboundModalOpen, setInboundModalOpen] = useState(false);
  const [inboundItemId, setInboundItemId] = useState('');
  const [inboundBranch, setInboundBranch] = useState(DEFAULT_BRANCHES[0]);
  const [inboundQuantity, setInboundQuantity] = useState('');
  const [inboundReason, setInboundReason] = useState('Entrada Directa / Recepción de Almacén');

  // Modal Salida / Ajuste de Merma
  const [outboundModalOpen, setOutboundModalOpen] = useState(false);
  const [outboundItemId, setOutboundItemId] = useState('');
  const [outboundBranch, setOutboundBranch] = useState(DEFAULT_BRANCHES[0]);
  const [outboundQuantity, setOutboundQuantity] = useState('');
  const [outboundReason, setOutboundReason] = useState('Merma por Defecto de Calidad / Desecho');
  const [outboundReference, setOutboundReference] = useState('');

  // Modal Kardex Detallado
  const [kardexModalOpen, setKardexModalOpen] = useState(false);
  const [kardexData, setKardexData] = useState(null);
  const [loadingKardex, setLoadingKardex] = useState(false);

  // Modales de Kits / Canastas Promocionales
  const [kitAssembleModalOpen, setKitAssembleModalOpen] = useState(false);
  const [kitToAddMore, setKitToAddMore] = useState(null);
  const [kitReuseFromLog, setKitReuseFromLog] = useState(null);
  const [kitDismantleTarget, setKitDismantleTarget] = useState(null);
  const [kitHistoryModalOpen, setKitHistoryModalOpen] = useState(false);
  const [kitHistoryLogs, setKitHistoryLogs] = useState([]);
  const [loadingKitHistory, setLoadingKitHistory] = useState(false);

  // Paginación Dinámica
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modal Carga Masiva (Batch) de SKUs
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchText, setBatchText] = useState('');
  const [parsedBatchItems, setParsedBatchItems] = useState([]);
  const [batchFileName, setBatchFileName] = useState('');
  const [batchError, setBatchError] = useState('');
  const [isProcessingBatch, setIsProcessingBatch] = useState(false);

  // Parser para CSV, TSV (Excel copy-paste) o punto y coma
  const parseBatchString = (text) => {
    setBatchError('');
    if (!text || !text.trim()) {
      setParsedBatchItems([]);
      return;
    }

    const lines = text.trim().split(/\r?\n/).filter(l => l.trim().length > 0);
    if (lines.length === 0) return;

    // Detectar separador automáticamente
    const firstLine = lines[0];
    let separator = ',';
    if (firstLine.includes('\t')) separator = '\t';
    else if (firstLine.includes(';') && !firstLine.includes(',')) separator = ';';

    const cleanCell = (c) => (c || '').replace(/^["']|["']$/g, '').trim();

    // Comprobar si la primera línea es encabezado
    let startIndex = 0;
    const headerTest = firstLine.toLowerCase();
    if (headerTest.includes('sku') || headerTest.includes('código') || headerTest.includes('codigo') || headerTest.includes('nombre')) {
      startIndex = 1;
    }

    const parsed = [];
    for (let i = startIndex; i < lines.length; i++) {
      const parts = lines[i].split(separator).map(cleanCell);
      if (parts.length >= 2 && parts[0]) {
        parsed.push({
          sku: parts[0]?.toUpperCase(),
          name: parts[1] || 'Material sin nombre',
          category: parts[2] || 'Materia Prima',
          stock: parseFloat(parts[3]) || 0,
          minStock: parseFloat(parts[4]) || 10,
          unit: parts[5] || 'kg',
          unitCost: parseFloat(parts[6]) || 0,
          warehouse: parts[7] || 'Almacén de Materias Primas',
          location: parts[8] || 'Rack General'
        });
      }
    }

    if (parsed.length === 0) {
      setBatchError('No se detectaron filas válidas. Debe contener al menos SKU y Nombre por fila.');
    }
    setParsedBatchItems(parsed);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setBatchFileName(file.name);
    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target.result;
      setBatchText(content);
      parseBatchString(content);
    };
    reader.readAsText(file);
  };

  const handleDownloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      "SKU,Nombre,Categoría,Stock,StockMínimo,Unidad,CostoUSD,Almacén,Ubicación\n" +
      "MP-MAT-05,Materia Prima Industrial Base 24/1,Materia Prima,300,50,kg,4.25,Almacén de Materias Primas,Rack MP-03\n" +
      "MP-POL-06,Polímero Industrial Reforzado Grado A,Materia Prima,150,30,kg,7.80,Almacén de Materias Primas,Rack MP-04\n" +
      "QUIM-BLAN-01,Compuesto Químico Especializado,Insumo Químico,80,20,litros,12.50,Almacén de Químicos,Estante Q-01\n" +
      "PT-MOD-201,Lote de Producto Terminado Estándar,Producto Terminado,25,10,rollos,45.00,Almacén de Producto Terminado,Rack PT-08\n";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "plantilla_skus_nytex.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleBatchSubmit = async (e) => {
    e.preventDefault();
    if (parsedBatchItems.length === 0) {
      alert('No hay registros válidos para procesar.');
      return;
    }
    setIsProcessingBatch(true);
    try {
      const res = await fetch('/api/inventario/items/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: parsedBatchItems })
      });
      const data = await res.json();
      if (res.ok) {
        setActionMessage(data.message);
        setTimeout(() => setActionMessage(''), 7000);
        setBatchModalOpen(false);
        setBatchText('');
        setParsedBatchItems([]);
        setBatchFileName('');
        fetchItems();
      } else {
        alert(data.error || 'Error al procesar carga masiva');
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión al procesar lote');
    } finally {
      setIsProcessingBatch(false);
    }
  };

  const fetchItems = async () => {
    try {
      const [res, resBr] = await Promise.all([
        fetch(`/api/inventario/items?_t=${Date.now()}`, { cache: 'no-store' }),
        fetch('/api/inventario/branches', { cache: 'no-store' }).catch(() => null)
      ]);
      if (res.ok) {
        const data = await res.json();
        setItems(data);
      }
      if (resBr && resBr.ok) {
        const brData = await resBr.json();
        if (Array.isArray(brData.branches) && brData.branches.length > 0) {
          setBranches(brData.branches);
        }
      }
    } catch (err) {
      console.error('Error fetching inventory items:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInboundSubmit = async (e) => {
    e.preventDefault();
    if (!inboundItemId) return;
    try {
      const res = await fetch(`/api/inventario/items/${inboundItemId}/inbound`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quantity: parseFloat(inboundQuantity),
          reason: inboundReason,
          branch: inboundBranch
        })
      });
      const data = await res.json();
      if (res.ok) {
        showActionMessage(data.message, 'success', 9000);
        setInboundModalOpen(false);
        setInboundQuantity('');
        fetchItems();
        fetchNegativeSummary();
        try {
          window.dispatchEvent(new Event('nytex:data-sync'));
          const ch = new BroadcastChannel('nytex_sales_sync');
          ch.postMessage({ type: 'INBOUND_UPDATED', time: Date.now() });
          ch.close();
        } catch (_) {}
      } else {
        alert(data.error || 'Error al registrar entrada de stock');
      }
    } catch (err) {
      console.error('Error en entrada de stock:', err);
    }
  };

  const handleOutboundSubmit = async (e) => {
    e.preventDefault();
    if (!outboundItemId) return;
    try {
      const res = await fetch(`/api/inventario/items/${outboundItemId}/outbound`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quantity: parseFloat(outboundQuantity),
          reason: outboundReason,
          reference: outboundReference,
          branch: outboundBranch
        })
      });
      const data = await res.json();
      if (res.ok) {
        setActionMessage(data.message);
        setTimeout(() => setActionMessage(''), 6000);
        setOutboundModalOpen(false);
        setOutboundQuantity('');
        setOutboundReference('');
        fetchItems();
      } else {
        alert(data.error || 'Error al registrar salida/merma');
      }
    } catch (err) {
      console.error('Error en salida:', err);
    }
  };

  const openKardex = async (itemId) => {
    setLoadingKardex(true);
    setKardexModalOpen(true);
    try {
      const res = await fetch(`/api/inventario/items/${itemId}/kardex`);
      const data = await res.json();
      if (res.ok) {
        setKardexData(data);
      } else {
        alert(data.error || 'Error al consultar Kardex');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingKardex(false);
    }
  };

  const handleExportCSV = () => {
    if (items.length === 0) {
      alert('No hay items para exportar.');
      return;
    }
    const headers = ["SKU", "Nombre", "Categoría", "Existencia Actual", "Stock Mínimo", "Stock Máximo", "Unidad", "Costo Unitario ($)", "Precio de Venta ($)", "Valor Total ($)", "Almacén", "Ubicación / Rack", "Estado"];
    const rows = filteredItems.map(it => [
      `"${it.sku}"`,
      `"${(it.name || '').replace(/"/g, '""')}"`,
      `"${it.category}"`,
      it.stock,
      it.minStock,
      it.maxStock != null ? it.maxStock : '',
      `"${it.unit}"`,
      it.unitCost,
      it.salePrice != null ? it.salePrice : '',
      ((it.stock || 0) * (it.unitCost || 0)).toFixed(2),
      `"${it.warehouse}"`,
      `"${it.location}"`,
      `"${it.status}"`
    ]);
    const csvContent = "\uFEFF" + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `kardex_inventario_nytex_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const fetchDtePendingCount = async () => {
    try {
      const res = await fetch('/api/inventario/dte-receptions');
      if (res.ok) {
        const data = await res.json();
        setDtePendingCount((data?.metrics?.pendingCount || 0) + (data?.metrics?.partialShortageCount || 0));
        setPendingPoCount(data?.metrics?.pendingPoCount || 0);
        setPendingDteOnlyCount(data?.metrics?.pendingDteCount || 0);
      }
    } catch (_) {}
  };

  const fetchNegativeSummary = async () => {
    try {
      const res = await fetch(`/api/inventario/negative-stock-report?_t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setNegativeSkusCount(Number(data?.summary?.negativeSkusCount) || 0);
        setNegativePendingUnits(Number(data?.summary?.totalNegativeUnits) || 0);
      }
    } catch (_) {}
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search || '');
    const tabParam = params.get('tab');
    const focusParam = params.get('focus') || sessionStorage.getItem('nytex_focus_reception');
    const openNegFlag = sessionStorage.getItem('nytex_open_negative_monitor');
    if (tabParam === 'negativos' || openNegFlag) {
      setShowNegativeMonitor(true);
      setShowDteReceptions(false);
      if (openNegFlag) sessionStorage.removeItem('nytex_open_negative_monitor');
    } else if (tabParam === 'recepciones' || focusParam) {
      setShowDteReceptions(true);
      setShowNegativeMonitor(false);
      if (focusParam) {
        setFocusReceptionCode(focusParam);
        sessionStorage.removeItem('nytex_focus_reception');
      }
    }
  }, [location.search]);

  const fetchKitHistory = async () => {
    setLoadingKitHistory(true);
    try {
      const res = await fetch(`/api/inventario/kits/history?_t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setKitHistoryLogs(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Error cargando historial de kits:', err);
    } finally {
      setLoadingKitHistory(false);
    }
  };

  useEffect(() => {
    fetchItems();
    fetchDtePendingCount();
    fetchNegativeSummary();
    fetchKitHistory();
    const onSync = () => {
      fetchItems();
      fetchDtePendingCount();
      fetchNegativeSummary();
    };
    window.addEventListener('nytex:data-sync', onSync);
    let salesChannel;
    let dteChannel;
    try {
      salesChannel = new BroadcastChannel('nytex_sales_sync');
      salesChannel.onmessage = () => {
        fetchItems();
        fetchNegativeSummary();
      };
    } catch (_) {}
    try {
      dteChannel = new BroadcastChannel('nytex_dte_sync');
      dteChannel.onmessage = () => {
        fetchItems();
        fetchDtePendingCount();
        fetchNegativeSummary();
      };
    } catch (_) {}
    return () => {
      window.removeEventListener('nytex:data-sync', onSync);
      if (salesChannel) salesChannel.close();
      if (dteChannel) dteChannel.close();
    };
  }, []);

  const handleCreateItem = async (e) => {
    e.preventDefault();
    try {
      const parsedMax = String(newMaxStock).trim() !== '' ? parseFloat(newMaxStock) : null;
      const parsedSalePrice = String(newSalePrice).trim() !== '' ? parseFloat(newSalePrice) : null;
      const res = await fetch('/api/inventario/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sku: newSku,
          name: newName,
          category: newCategory,
          stock: parseFloat(newStock),
          minStock: parseFloat(newMinStock),
          maxStock: Number.isFinite(parsedMax) ? parsedMax : null,
          unit: newUnit,
          unitCost: parseFloat(newUnitCost),
          salePrice: Number.isFinite(parsedSalePrice) ? parsedSalePrice : null,
          branch: newBranch,
          warehouse: newWarehouse,
          location: newLocation,
          status: parseFloat(newStock) > parseFloat(newMinStock) ? 'Óptimo' : 'Bajo Stock'
        })
      });
      const data = await res.json();
      if (res.ok) {
        setActionMessage(`Producto ${data.sku} registrado exitosamente en el catálogo.`);
        setTimeout(() => setActionMessage(''), 5000);
        setCreateModalOpen(false);
        setNewSku('');
        setNewName('');
        setNewMaxStock('');
        setNewSalePrice('');
        fetchItems();
      } else {
        alert(data.error || 'Error al crear item');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredItems = items.filter(it => {
    // Categoría
    if (activeCategory !== 'Todas') {
      if (activeCategory === 'Kit / Canasta') {
        if (!it.isKit && it.category !== 'Kit / Canasta') return false;
      } else if (activeCategory === 'Inventario para Vender') {
        const isSellable = it.category === 'Inventario para Vender' || it.category === 'Producto Terminado' || it.category === 'Kit / Canasta' || it.isKit;
        if (!isSellable) return false;
      } else if (it.category !== activeCategory) {
        return false;
      }
    }
    // Estado
    if (statusFilter !== 'Todos') {
      if (statusFilter === 'Inventario para Vender') {
        const isSellable = it.category === 'Inventario para Vender' || it.category === 'Producto Terminado' || it.category === 'Kit / Canasta' || it.isKit || it.status === 'Inventario para Vender';
        if (!isSellable || (it.stock || 0) <= 0) return false;
      } else if (it.status !== statusFilter) {
        return false;
      }
    }
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchSku = (it.sku || '').toLowerCase().includes(q);
      const matchName = (it.name || '').toLowerCase().includes(q);
      const matchWh = (it.warehouse || '').toLowerCase().includes(q);
      const matchLoc = (it.location || '').toLowerCase().includes(q);
      const matchPromo = (it.promotionName || '').toLowerCase().includes(q);
      if (!matchSku && !matchName && !matchWh && !matchLoc && !matchPromo) return false;
    }
    return true;
  });

  const totalPages = Math.ceil(filteredItems.length / pageSize) || 1;
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedItems = filteredItems.slice((safeCurrentPage - 1) * pageSize, safeCurrentPage * pageSize);

  const totalValue = items.reduce((sum, it) => sum + (Math.max(0, it.stock || 0) * (it.unitCost || 0)), 0);
  const negativeItemsLocalCount = items.filter(it => it.status === 'Stock Negativo' || (Number(it.stock) || 0) < 0).length;
  const effectiveNegativeCount = Math.max(negativeSkusCount, negativeItemsLocalCount);
  const lowStockCount = items.filter(it => it.stock <= it.minStock).length;
  const rawCount = items.filter(it => it.category === 'Materia Prima' || it.category === 'Insumo Químico').length;
  const finishedCount = items.filter(it => it.category === 'Producto Terminado' || it.category === 'Inventario para Vender' || it.category === 'Kit / Canasta' || it.isKit).reduce((sum, it) => sum + (it.stock || 0), 0);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Stock Negativo':
        return 'bg-rose-600 text-white border-rose-700 font-black animate-pulse';
      case 'Inventario para Vender':
      case 'Disponible para Venta':
        return 'bg-blue-100 text-blue-800 border-blue-300 font-bold';
      case 'Óptimo':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Bajo Stock':
        return 'bg-amber-100 text-amber-800 border-amber-300 font-bold animate-pulse';
      case 'Agotado':
        return 'bg-red-100 text-red-800 border-red-300 font-bold';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#f4f7f9] overflow-y-auto w-full">
      {/* Top Header */}
      <div className="flex flex-col border-b border-gray-200 px-6 py-4 bg-white sticky top-0 z-10 shrink-0 shadow-sm w-full">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center text-lg text-gray-700">
            <span className="cursor-pointer hover:underline text-[#006EAD]" onClick={() => navigate('/portal')}>Portal</span>
            <span className="mx-2 text-gray-400">/</span>
            <span className="font-bold text-[#0A2540] flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs bg-emerald-100 text-emerald-800 font-bold rounded">Módulo [3]</span>
              NyTEX Inventario & Control de Stock
            </span>
          </div>
          <div className="flex items-center flex-wrap gap-2">
            <button 
              onClick={() => navigate('/app/circuito-produccion')}
              className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-3 py-1.5 rounded-md text-xs font-bold shadow-sm transition"
            >
              ⚡ Monitor Abastecimiento & Planta
            </button>
            <button 
              onClick={() => navigate('/app/compras')}
              className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-md text-xs font-semibold shadow-sm transition"
            >
              Ir a Compras [4]
            </button>
            <button 
              onClick={() => navigate('/app/produccion')}
              className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-md text-xs font-semibold shadow-sm transition"
            >
              Ir a Producción [5]
            </button>
            <button 
              onClick={handleExportCSV}
              className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-md text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
              title="Descargar catálogo e inventario valorizado en formato CSV para Excel"
            >
              <span>📊</span> EXPORTAR CSV
            </button>
            <button
              onClick={() => {
                setShowNegativeMonitor(prev => {
                  const next = !prev;
                  if (next) setShowDteReceptions(false);
                  return next;
                });
              }}
              className={`px-3.5 py-2 rounded-md text-xs font-black shadow-sm transition flex items-center gap-1.5 border cursor-pointer ${
                showNegativeMonitor
                  ? 'bg-rose-700 text-white border-rose-800'
                  : effectiveNegativeCount > 0
                    ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-700 animate-pulse'
                    : 'bg-rose-50 hover:bg-rose-100 text-rose-900 border-rose-300'
              }`}
              title="Indicador de SKUs facturados en negativo (sin existencias) pendientes de regularización al ingresar compra"
            >
              <span>🔴</span>
              <span>{showNegativeMonitor ? 'OCULTAR NEGATIVOS' : 'FACTURADOS EN NEGATIVO'}</span>
              {effectiveNegativeCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-white text-rose-800">
                  {effectiveNegativeCount}
                </span>
              )}
            </button>
            <button
              onClick={() => {
                setShowDteReceptions(prev => {
                  const next = !prev;
                  if (next) setShowNegativeMonitor(false);
                  return next;
                });
              }}
              className={`px-3.5 py-2 rounded-md text-xs font-black shadow-sm transition flex items-center gap-1.5 border ${
                showDteReceptions
                  ? 'bg-teal-700 text-white border-teal-800'
                  : dtePendingCount > 0
                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-500 animate-pulse'
                    : 'bg-teal-50 hover:bg-teal-100 text-teal-900 border-teal-300'
              }`}
              title="Revisar Órdenes de Compra (PO) y facturas DTE pendientes de conteo físico en Bodega y actualización de Kardex"
            >
              <span>📦</span>
              <span>{showDteReceptions ? 'VER CATÁLOGO KARDEX' : 'RECEPCIONES BODEGA (OC & DTE)'}</span>
              {dtePendingCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-slate-950 text-amber-300">
                  {dtePendingCount}
                </span>
              )}
            </button>
            <button 
              onClick={() => {
                setBatchModalOpen(true);
                setBatchError('');
                setBatchFileName('');
                setBatchText('');
                setParsedBatchItems([]);
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-md text-sm font-bold shadow-sm transition flex items-center gap-1.5"
            >
              <span>📂</span> CARGA BATCH (CSV)
            </button>
            <button 
              onClick={() => {
                if (items.length > 0) {
                  setInboundItemId(items[0].id);
                }
                setInboundQuantity('');
                setInboundModalOpen(true);
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-md text-sm font-bold shadow-sm transition flex items-center gap-1.5"
            >
              <span>📥</span> ENTRADA / INGRESO DE STOCK
            </button>
            <button 
              onClick={() => {
                fetchKitHistory();
                setKitHistoryModalOpen(true);
              }}
              className="bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-300 px-3 py-1.5 rounded-md text-xs font-bold shadow-sm transition flex items-center gap-1.5 cursor-pointer"
              title="Ver historial, recetas y trazabilidad de canastas / kits de promociones pasadas y activas"
            >
              <span>📜</span> HISTORIAL KITS
              {kitHistoryLogs.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-purple-700 text-white text-[10px] font-black">
                  {kitHistoryLogs.length}
                </span>
              )}
            </button>
            <button 
              onClick={() => {
                setKitToAddMore(null);
                setKitReuseFromLog(null);
                setKitAssembleModalOpen(true);
              }}
              className="bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-2 rounded-md text-sm font-bold shadow-sm transition flex items-center gap-1.5 cursor-pointer"
              title="Unificar varios SKUs existentes en una Canasta / Kit retirando existencias individuales"
            >
              <span>🧺</span> ARMAR KIT / CANASTA
            </button>
            <button 
              onClick={() => setCreateModalOpen(true)}
              className="bg-[#006EAD] hover:bg-[#005587] text-white px-4 py-2 rounded-md text-sm font-bold shadow-sm transition flex items-center gap-1.5"
            >
              <span>+</span> NUEVO SKU / PRODUCTO
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 text-gray-800 w-full space-y-6">
        {/* Toast Flotante Fijo (siempre visible sin importar el scroll) */}
        {actionMessage && (
          <div className={`fixed bottom-6 right-6 z-50 max-w-lg rounded-xl border-2 px-4 py-3.5 shadow-2xl flex items-start gap-3 ${
            actionMessageType === 'error'
              ? 'bg-rose-50 border-rose-400 text-rose-900'
              : actionMessageType === 'warning'
                ? 'bg-amber-50 border-amber-400 text-amber-950'
                : 'bg-emerald-50 border-emerald-400 text-emerald-950'
          }`}>
            <span className="text-xl leading-none mt-0.5">
              {actionMessageType === 'error' ? '⚠️' : actionMessageType === 'warning' ? '🔔' : '✅'}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black uppercase tracking-wide">
                {actionMessageType === 'error'
                  ? 'Atención / Validación'
                  : actionMessageType === 'warning'
                    ? 'Aviso de Bodega'
                    : 'Bodega & Kardex Actualizado'}
              </p>
              <p className="text-xs font-semibold leading-snug mt-0.5">{actionMessage}</p>
            </div>
            <button
              type="button"
              onClick={() => setActionMessage('')}
              className="text-xs font-black opacity-70 hover:opacity-100 shrink-0 px-1"
              title="Cerrar aviso"
            >✕</button>
          </div>
        )}

        {/* Alerta Destacada de Productos Facturados en Negativo (Pendientes de Ingreso de Compra) */}
        {!showNegativeMonitor && effectiveNegativeCount > 0 && (
          <div className="bg-rose-50 border-2 border-rose-500 rounded-xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🚨</span>
              <div>
                <p className="text-sm font-black text-rose-950">
                  Hay {effectiveNegativeCount} SKU(s) facturado(s) en NEGATIVO sin existencias ({negativePendingUnits > 0 ? `-${negativePendingUnits} uds` : 'pendiente de ajuste'})
                </p>
                <p className="text-xs text-rose-900">
                  Fueron vendidos antes del ingreso de la compra. Al ingresar la factura DTE, Orden de Compra (PO) o entrada directa en almacén, el sistema ajustará el stock y el costo automáticamente.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => { setShowNegativeMonitor(true); setShowDteReceptions(false); }}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black rounded-lg shadow transition cursor-pointer"
            >
              🔴 Ver Monitor de SKUs en Negativo ({effectiveNegativeCount}) ➔
            </button>
          </div>
        )}

        {/* Monitor Completo de Productos Facturados en Negativo & Regularización Automática */}
        {showNegativeMonitor && (
          <NegativeStockMonitorPanel
            onOpenInboundForItem={(item, branchName, deficitQty) => {
              setInboundItemId(item.id);
              setInboundBranch(branchName || DEFAULT_BRANCHES[0]);
              setInboundQuantity(String(deficitQty || 1));
              setInboundReason(`Regularización de venta en negativo (${item.sku})`);
              setInboundModalOpen(true);
            }}
            onOpenBodegaReceptions={() => {
              setShowNegativeMonitor(false);
              setShowDteReceptions(true);
            }}
            onNavigateToCompras={() => {
              if (location.pathname.includes('/workspace')) {
                const p = new URLSearchParams(location.search || '').get('phase') || localStorage.getItem('nytex_active_phase') || '4';
                navigate(`/app/workspace?phase=${p}&mod=compras`);
              } else {
                navigate('/app/compras');
              }
            }}
            onOpenKardex={(itemId) => openKardex(itemId)}
            onNotify={(n) => {
              if (n?.msg) showActionMessage(n.msg, n.type || 'success', 9000);
            }}
          />
        )}

        {/* Alerta Destacada de Recepciones Pendientes de Validación Física en Bodega (OC de Compras & DTE) */}
        {!showDteReceptions && dtePendingCount > 0 && (
          <div className="bg-amber-50 border-2 border-amber-400 rounded-xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🚚</span>
              <div>
                <p className="text-sm font-black text-amber-950">
                  Hay {dtePendingCount} recepción(es) esperando conteo y validación física en Bodega
                  {pendingPoCount > 0 ? ` (${pendingPoCount} Orden(es) de Compra OC-PO` : ''}
                  {pendingPoCount > 0 && pendingDteOnlyCount > 0 ? ` + ${pendingDteOnlyCount} DTE)` : pendingPoCount > 0 ? ')' : ''}
                </p>
                <p className="text-xs text-amber-900">
                  Las existencias, la cuenta por pagar (CxP) y la póliza contable de las Órdenes de Compra solo se aplicarán cuando Bodega valide las cantidades reales recibidas.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => { setShowDteReceptions(true); setShowNegativeMonitor(false); }}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black rounded-lg shadow transition"
            >
              📦 Abrir Bandeja de Recepción Física ➔
            </button>
          </div>
        )}

        {/* Panel Integrado de Recepciones de Bodega (OC de Compras & Facturas DTE) -> Kardex */}
        {showDteReceptions && (
          <DteKardexReceptionPanel
            focusReceptionCode={focusReceptionCode}
            onClearFocus={() => setFocusReceptionCode(null)}
            onConfirmed={(res) => {
              fetchItems();
              fetchDtePendingCount();
              fetchNegativeSummary();
              if (res?.message) {
                showActionMessage(res.message, res.hasShortage ? 'warning' : 'success', 10000);
              }
            }}
            onNotify={(n) => {
              if (n?.msg) {
                showActionMessage(n.msg, n.type || 'success', 10000);
              }
            }}
            onOpenKardex={(itemId) => openKardex(itemId)}
            onNavigateToCxp={() => {
              if (location.pathname.includes('/workspace')) {
                const p = new URLSearchParams(location.search || '').get('phase') || localStorage.getItem('nytex_active_phase') || '4';
                navigate(`/app/workspace?phase=${p}&mod=cxp`);
              } else {
                navigate('/app/cxp');
              }
            }}
            onNavigateToCompras={() => {
              if (location.pathname.includes('/workspace')) {
                const p = new URLSearchParams(location.search || '').get('phase') || localStorage.getItem('nytex_active_phase') || '4';
                navigate(`/app/workspace?phase=${p}&mod=compras`);
              } else {
                navigate('/app/compras');
              }
            }}
          />
        )}

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
            <div>
              <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Valor Total en Existencia</span>
              <span className="block text-2xl font-extrabold text-[#0A2540]">
                ${totalValue.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-xs text-emerald-600 font-semibold">Costo promedio de existencias</span>
            </div>
            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center text-xl font-bold">
              💵
            </div>
          </div>

          <div
            onClick={() => {
              setShowNegativeMonitor(prev => !prev);
              if (!showNegativeMonitor) setShowDteReceptions(false);
            }}
            className={`bg-white rounded-xl shadow-sm border p-5 flex items-center justify-between cursor-pointer transition hover:shadow-md ${
              effectiveNegativeCount > 0 ? 'border-rose-400 ring-2 ring-rose-200 bg-rose-50/30' : 'border-gray-100'
            }`}
            title="Haz clic para abrir el Indicador de SKUs Facturados en Negativo pendientes de ajuste por compra"
          >
            <div>
              <span className="text-rose-700 text-xs font-bold uppercase tracking-wider mb-1">Facturados en Negativo</span>
              <span className={`block text-3xl font-extrabold ${effectiveNegativeCount > 0 ? 'text-rose-600' : 'text-gray-400'}`}>
                {effectiveNegativeCount}
              </span>
              <span className="text-xs text-rose-600 font-semibold">
                {effectiveNegativeCount > 0 ? `-${negativePendingUnits} uds por regularizar` : 'Sin ventas en negativo'}
              </span>
            </div>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold ${
              effectiveNegativeCount > 0 ? 'bg-rose-100 text-rose-600 animate-pulse' : 'bg-gray-50 text-gray-400'
            }`}>
              🔴
            </div>
          </div>

          <div 
            onClick={() => setStatusFilter(statusFilter === 'Bajo Stock' ? 'Todos' : 'Bajo Stock')}
            className={`bg-white rounded-xl shadow-sm border p-5 flex items-center justify-between cursor-pointer transition hover:shadow-md ${
              statusFilter === 'Bajo Stock' ? 'border-amber-500 ring-2 ring-amber-300' : 'border-gray-100'
            }`}
            title="Haz clic para filtrar solo SKUs con Bajo Stock"
          >
            <div>
              <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Alertas de Bajo Stock</span>
              <span className={`block text-3xl font-extrabold ${lowStockCount > 0 ? 'text-amber-600' : 'text-gray-400'}`}>
                {lowStockCount}
              </span>
              <span className="text-xs text-amber-500 font-semibold">
                {statusFilter === 'Bajo Stock' ? '✓ Filtro activo (clic para quitar)' : 'Bajo punto de reorden'}
              </span>
            </div>
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center text-xl font-bold">
              ⚠️
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
            <div>
              <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Materias Primas & Químicos</span>
              <span className="block text-3xl font-extrabold text-blue-600">
                {rawCount} SKUs
              </span>
              <span className="text-xs text-gray-400">Insumos para Producción</span>
            </div>
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold">
              🧵
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
            <div>
              <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Inventario para Vender (PT)</span>
              <span className="block text-3xl font-extrabold text-purple-600">
                {finishedCount} rollos/un.
              </span>
              <span className="text-xs text-purple-500 font-semibold">Disponibles para NyTEX Ventas</span>
            </div>
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center text-xl font-bold">
              👔
            </div>
          </div>
        </div>

        {/* Tabla de Inventario */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
          <div className="flex flex-wrap items-center justify-between border-b border-gray-100 px-6 py-4 bg-gray-50/50 gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {/* Buscador predictivo en vivo */}
              <div className="relative min-w-[260px]">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 text-xs">
                  🔍
                </span>
                <input
                  type="text"
                  placeholder="Buscar por SKU, nombre, rack..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-7 py-1.5 bg-white border border-gray-300 rounded-lg text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#006EAD] focus:ring-1 focus:ring-[#006EAD]"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-gray-400 hover:text-gray-600 text-xs font-bold"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Filtro Categoría */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {['Todas', 'Materia Prima', 'Insumo Químico', 'Producto Terminado', 'Inventario para Vender', 'Kit / Canasta'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      activeCategory === cat 
                        ? 'bg-[#006EAD] text-white shadow-sm' 
                        : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {cat === 'Kit / Canasta' ? '🧺 Kits / Canastas' : cat}
                  </button>
                ))}
              </div>

              {/* Filtro Estado */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#006EAD]"
              >
                <option value="Todos">Todos los Estados</option>
                <option value="Stock Negativo">🔴 Solo Stock Negativo (Por Regularizar)</option>
                <option value="Inventario para Vender">🏷️ Inventario para Vender (Disponible)</option>
                <option value="Óptimo">Solo Óptimo</option>
                <option value="Bajo Stock">Solo Bajo Stock (Críticos)</option>
                <option value="Agotado">Solo Agotado (0)</option>
              </select>

              {/* Filtro Sucursal */}
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="px-2.5 py-1.5 bg-indigo-50 border border-indigo-200 rounded-lg text-xs font-bold text-indigo-900 focus:outline-none focus:border-indigo-500"
                title="Ver existencias consolidadas o por sucursal específica"
              >
                <option value="Todas">🏢 Todas las Sucursales (Total)</option>
                {branches.map(b => (
                  <option key={b} value={b}>🏢 {b}</option>
                ))}
              </select>
            </div>

            <div className="text-xs text-gray-500 flex items-center gap-2">
              <span>Mostrando <strong className="text-gray-800">{filteredItems.length}</strong> de <strong className="text-gray-800">{items.length}</strong> items</span>
              {(searchTerm || activeCategory !== 'Todas' || statusFilter !== 'Todos' || branchFilter !== 'Todas') && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setActiveCategory('Todas');
                    setStatusFilter('Todos');
                    setBranchFilter('Todas');
                  }}
                  className="text-xs text-[#006EAD] hover:underline font-bold"
                >
                  Restablecer filtros
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold border-b border-gray-100">
                <tr>
                  <th className="px-6 py-3.5">SKU</th>
                  <th className="px-6 py-3.5">Descripción del Material / Producto</th>
                  <th className="px-6 py-3.5">Categoría</th>
                  <th className="px-6 py-3.5 text-right">Existencia Actual</th>
                  <th className="px-6 py-3.5 text-right">Stock Mín / Máx</th>
                  <th className="px-6 py-3.5">Almacén & Rack</th>
                  <th className="px-6 py-3.5 text-center">Estado Stock</th>
                  <th className="px-6 py-3.5 text-right">Acción Integrada</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-8 text-center text-gray-400">Cargando catálogo de inventario...</td>
                  </tr>
                ) : paginatedItems.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-8 text-center text-gray-400">No hay productos que coincidan con los filtros.</td>
                  </tr>
                ) : (
                  paginatedItems.map(it => (
                    <tr key={it.id} className={it.status === 'Stock Negativo' ? 'bg-rose-50/40 hover:bg-rose-50/70 transition' : 'hover:bg-emerald-50/20 transition'}>
                      <td className="px-6 py-4 font-mono font-bold text-[#006EAD]">
                        <div>{it.sku}</div>
                        {it.isKit && (
                          <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-sans text-[10px] font-black">
                            🧺 KIT ({(it.kitComponents || []).length} SKUs)
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900 flex items-center flex-wrap gap-1.5">
                          <span>{it.name}</span>
                          {it.promotionName && (
                            <span className="text-[10px] font-bold bg-purple-50 text-purple-800 border border-purple-200 px-1.5 py-0.2 rounded">
                              🎯 {it.promotionName}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-400 font-mono flex flex-wrap items-center gap-x-2">
                          <span>Costo Unit: ${it.unitCost} / {it.unit}</span>
                          {it.salePrice !== null && it.salePrice !== undefined && Number(it.salePrice) > 0 && (
                            <span className="text-emerald-700 font-bold">• P. Venta: ${Number(it.salePrice).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                          {it.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-mono font-extrabold text-gray-900 text-base">
                        {branchFilter === 'Todas' ? (
                          <div>
                            <div className={(Number(it.stock) || 0) < 0 ? 'text-rose-700' : ''}>
                              {it.stock} <span className="text-xs font-normal text-gray-500">{it.unit}</span>
                            </div>
                            {it.branchStock && typeof it.branchStock === 'object' && Object.keys(it.branchStock).length > 0 && (
                              <div className="flex flex-wrap justify-end gap-1 mt-1 font-sans">
                                {branches.map(b => {
                                  const q = getItemBranchQty(it, b);
                                  return (
                                    <span
                                      key={b}
                                      title={`${b}: ${q} ${it.unit}`}
                                      className={`text-[9px] px-1.5 py-0.5 rounded border font-bold ${
                                        q < 0
                                          ? 'bg-rose-600 text-white border-rose-700'
                                          : q > 0
                                          ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                          : 'bg-gray-50 text-gray-400 border-gray-200'
                                      }`}
                                    >
                                      {getShortBranchLabel(b)}: {q}
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div>
                            <div className={getItemBranchQty(it, branchFilter) <= 0 ? 'text-rose-600' : 'text-indigo-900'}>
                              {getItemBranchQty(it, branchFilter)} <span className="text-xs font-normal text-gray-500">{it.unit}</span>
                            </div>
                            <div className="text-[10px] font-sans font-semibold text-gray-400">
                              Total red: {it.stock} {it.unit}
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-xs text-gray-500">
                        <div>Mín: {it.minStock} {it.unit}</div>
                        {it.maxStock !== null && it.maxStock !== undefined && (
                          <div className="text-[11px] text-indigo-600 font-semibold">Máx: {it.maxStock} {it.unit}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs">
                        <div className="font-semibold text-gray-800">{it.warehouse}</div>
                        <div className="text-gray-400 font-mono">{it.location}</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs border ${getStatusBadge(it.status)}`}>
                          {it.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {it.isKit ? (
                            <>
                              <button
                                onClick={() => {
                                  setKitToAddMore(it);
                                  setKitReuseFromLog(null);
                                  setKitAssembleModalOpen(true);
                                }}
                                className="px-2 py-1 text-xs bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold rounded shadow-sm transition cursor-pointer"
                                title={`Armar más unidades de ${it.sku} descontando SKUs individuales`}
                              >
                                + Armar
                              </button>
                              <button
                                onClick={() => setKitDismantleTarget(it)}
                                className="px-2 py-1 text-xs bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 font-bold rounded shadow-sm transition cursor-pointer"
                                title={`Desarmar sobrantes de ${it.sku} y devolver existencias a SKUs individuales (opcionalmente eliminar SKU)`}
                              >
                                🔓 Desarmar / Eliminar
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => {
                                  setInboundItemId(it.id);
                                  setInboundQuantity('');
                                  setInboundModalOpen(true);
                                }}
                                className="px-2 py-1 text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold rounded shadow-sm transition"
                                title={`Registrar entrada de stock para SKU ${it.sku}`}
                              >
                                + Entrada
                              </button>
                              <button
                                onClick={() => {
                                  setOutboundItemId(it.id);
                                  setOutboundQuantity('');
                                  setOutboundReference('');
                                  setOutboundModalOpen(true);
                                }}
                                className="px-2 py-1 text-xs bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 font-bold rounded shadow-sm transition"
                                title={`Registrar salida por merma o desecho para SKU ${it.sku}`}
                              >
                                - Merma
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => openKardex(it.id)}
                            className="px-2.5 py-1 text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-300 font-bold rounded shadow-sm transition flex items-center gap-1"
                            title={`Ver Kardex y bitácora histórica de movimientos de ${it.sku}`}
                          >
                            <span>📜</span> Kardex
                          </button>
                          {it.stock <= it.minStock && !it.isKit && it.category !== 'Producto Terminado' && it.category !== 'Inventario para Vender' && it.category !== 'Kit / Canasta' ? (
                            <button
                              onClick={() => navigate('/app/compras')}
                              className="px-2.5 py-1 text-xs bg-amber-600 hover:bg-amber-700 text-white font-bold rounded shadow-sm transition"
                              title="Reordenar insumo a través de NyTEX Compras"
                            >
                              ⚡ Compras ➔
                            </button>
                          ) : (it.isKit || it.category === 'Producto Terminado' || it.category === 'Inventario para Vender' || it.category === 'Kit / Canasta') ? (
                            <button
                              onClick={() => navigate('/app/ventas')}
                              className="px-2.5 py-1 text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded shadow-sm transition"
                              title="Facturar o cotizar este SKU en NyTEX Ventas"
                            >
                              Ventas ➔
                            </button>
                          ) : (
                            <span className="text-xs text-emerald-600 font-bold px-1">✓ OK</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Paginación y Resumen */}
          <div className="flex flex-wrap items-center justify-between border-t border-gray-100 px-6 py-3.5 bg-gray-50/60 gap-4 text-xs text-gray-600">
            <div className="flex items-center gap-2">
              <span>Registros por página:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-white border border-gray-200 rounded px-2 py-1 font-semibold text-gray-700 focus:outline-none focus:border-[#006EAD]"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
              <span className="text-gray-400">|</span>
              <span>Página <strong>{safeCurrentPage}</strong> de <strong>{totalPages}</strong> ({filteredItems.length} SKUs filtrados)</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                disabled={safeCurrentPage === 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="px-3 py-1 bg-white border border-gray-200 rounded hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed font-medium shadow-sm transition"
              >
                ← Anterior
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p)}
                  className={`w-7 h-7 rounded text-xs font-bold transition ${
                    safeCurrentPage === p ? 'bg-[#006EAD] text-white shadow-sm' : 'bg-white border border-gray-200 hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                disabled={safeCurrentPage === totalPages}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                className="px-3 py-1 bg-white border border-gray-200 rounded hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed font-medium shadow-sm transition"
              >
                Siguiente →
              </button>
            </div>
          </div>
        </div>

        {/* Modal Crear SKU */}
        {createModalOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540]">Alta de Nuevo SKU en Inventario</h3>
                  <p className="text-xs text-gray-500">Integración de catálogo con Compras, Producción y Ventas</p>
                </div>
                <button type="button" onClick={() => setCreateModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">✕</button>
              </div>

              <form onSubmit={handleCreateItem} className="space-y-4 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Código SKU</label>
                    <input
                      type="text"
                      required
                      placeholder="ej. MP-HIL-501"
                      value={newSku}
                      onChange={(e) => setNewSku(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Categoría</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:border-blue-600"
                    >
                      <option value="Materia Prima">Materia Prima</option>
                      <option value="Insumo Químico">Insumo Químico</option>
                      <option value="Producto Terminado">Producto Terminado</option>
                      <option value="Inventario para Vender">Inventario para Vender (Mercadería)</option>
                      <option value="Empaque">Empaque</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Nombre / Descripción del Material</label>
                  <input
                    type="text"
                    required
                    placeholder="ej. Componente Industrial Grado A"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-800 text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Stock Inicial</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      required
                      value={newStock}
                      onChange={(e) => setNewStock(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-right text-sm focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1" title="Alerta de Reorden">Stock Mínimo</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      required
                      value={newMinStock}
                      onChange={(e) => setNewMinStock(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-right text-sm focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Stock Máximo</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      placeholder="ej. 3000"
                      value={newMaxStock}
                      onChange={(e) => setNewMaxStock(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-right text-sm focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Unidad Medida</label>
                    <input
                      type="text"
                      required
                      placeholder="kg, rollos, m"
                      value={newUnit}
                      onChange={(e) => setNewUnit(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Sucursal Inicial</label>
                    <select
                      value={newBranch}
                      onChange={(e) => setNewBranch(e.target.value)}
                      className="w-full px-3 py-2 border border-indigo-300 bg-indigo-50/40 rounded-lg text-gray-900 font-semibold text-xs focus:outline-none focus:border-indigo-600"
                    >
                      {branches.map(b => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Ubicación / Rack</label>
                    <input
                      type="text"
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Costo Unitario ($ USD)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={newUnitCost}
                      onChange={(e) => setNewUnitCost(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-right text-sm focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-gray-700 uppercase">Precio de Venta ($ USD)</label>
                      {Number(newSalePrice) > 0 && Number(newUnitCost) > 0 && (
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          Number(newSalePrice) >= Number(newUnitCost)
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}>
                          Margen: {(((Number(newSalePrice) - Number(newUnitCost)) / Number(newUnitCost)) * 100).toFixed(1)}%
                        </span>
                      )}
                    </div>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="Opcional (ej. 120.00)"
                      value={newSalePrice}
                      onChange={(e) => setNewSalePrice(e.target.value)}
                      className="w-full px-3 py-2 border border-emerald-300 bg-emerald-50/20 rounded-lg font-mono text-right text-sm focus:outline-none focus:border-emerald-600"
                    />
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
                    className="px-5 py-2 text-sm bg-[#006EAD] hover:bg-[#005587] text-white font-bold rounded-lg shadow-sm transition"
                  >
                    Guardar en Inventario
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Registrar Entrada / Ingreso de Stock */}
        {inboundModalOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540] flex items-center gap-2">
                    <span>📥</span> Registro de Ingreso / Entrada de Stock
                  </h3>
                  <p className="text-xs text-gray-500">Incrementa físicamente las existencias del SKU en almacén</p>
                </div>
                <button onClick={() => setInboundModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">✕</button>
              </div>

              <form onSubmit={handleInboundSubmit} className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Seleccionar SKU / Material</label>
                  <SearchableSelect
                    options={items.map((it) => ({
                      value: String(it.id),
                      displayLabel: `${it.sku} - ${it.name}`,
                      title: it.name,
                      code: it.sku,
                      meta: [`Existencia: ${it.stock} ${it.unit}`],
                      badge: it.category || undefined,
                      searchFields: [it.category, it.warehouse, it.location]
                    }))}
                    value={String(inboundItemId || '')}
                    onChange={(val) => setInboundItemId(val)}
                    placeholder="Escribir SKU, nombre o ubicación..."
                    hint="Escriba SKU, nombre o almacén"
                    itemSingular="artículo"
                    itemPlural="artículos"
                    accent="emerald"
                    minDropdownWidth={380}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Sucursal Destino</label>
                  <select
                    value={inboundBranch}
                    onChange={(e) => setInboundBranch(e.target.value)}
                    className="w-full px-3 py-2 border border-indigo-300 bg-indigo-50/40 rounded-lg text-gray-900 font-semibold text-sm focus:outline-none focus:border-indigo-600"
                  >
                    {branches.map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                {(() => {
                  const selected = items.find(it => String(it.id) === String(inboundItemId));
                  if (!selected) return null;
                  const branchQty = getItemBranchQty(selected, inboundBranch);
                  return (
                    <div className="bg-blue-50/60 p-3 rounded-lg border border-blue-200 text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Material:</span>
                        <strong className="text-gray-900">{selected.name}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Almacén y Rack:</span>
                        <span className="font-mono text-gray-800">{selected.warehouse} ({selected.location})</span>
                      </div>
                      <div className="flex justify-between border-t border-blue-200 pt-1">
                        <span className="text-gray-600">Existencia en {inboundBranch}:</span>
                        <span className="font-mono font-bold text-[#006EAD] text-sm">{branchQty} {selected.unit}</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-gray-500">
                        <span>Total consolidado empresa:</span>
                        <span className="font-mono font-semibold">{selected.stock} {selected.unit}</span>
                      </div>
                    </div>
                  );
                })()}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Cantidad a Ingresar</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      placeholder="ej. 50"
                      value={inboundQuantity}
                      onChange={(e) => setInboundQuantity(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-right text-sm focus:outline-none focus:border-emerald-600 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Motivo / Tipo de Ingreso</label>
                    <select
                      value={inboundReason}
                      onChange={(e) => setInboundReason(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-800 text-sm focus:outline-none focus:border-blue-600"
                    >
                      {inboundReason && ![
                        'Entrada Directa / Recepción de Almacén',
                        'Devolución de Producción / Sobrante',
                        'Ajuste Positivo por Conteo Físico',
                        'Ingreso Inicial de Stock',
                        'Regularización de Venta en Negativo (Ingreso de Compra)'
                      ].includes(inboundReason) && (
                        <option value={inboundReason}>{inboundReason}</option>
                      )}
                      <option value="Entrada Directa / Recepción de Almacén">Entrada Directa / Recepción</option>
                      <option value="Regularización de Venta en Negativo (Ingreso de Compra)">Regularización de Venta en Negativo</option>
                      <option value="Devolución de Producción / Sobrante">Devolución de Producción</option>
                      <option value="Ajuste Positivo por Conteo Físico">Ajuste por Conteo Físico</option>
                      <option value="Ingreso Inicial de Stock">Ingreso Inicial de Stock</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => setInboundModalOpen(false)}
                    className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-sm bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-sm transition"
                  >
                    Confirmar Entrada en Almacén
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Registrar Salida / Merma de Stock */}
        {outboundModalOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540] flex items-center gap-2">
                    <span className="text-rose-600">📉</span> Registro de Salida / Merma Operativa
                  </h3>
                  <p className="text-xs text-gray-500">Rebaja existencias físicas por merma, rotura o ajuste negativo</p>
                </div>
                <button onClick={() => setOutboundModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">✕</button>
              </div>

              <form onSubmit={handleOutboundSubmit} className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Seleccionar SKU / Material</label>
                  <SearchableSelect
                    options={items.map((it) => ({
                      value: String(it.id),
                      displayLabel: `${it.sku} - ${it.name}`,
                      title: it.name,
                      code: it.sku,
                      meta: [`Existencia: ${it.stock} ${it.unit}`],
                      badge: it.category || undefined,
                      searchFields: [it.category, it.warehouse, it.location]
                    }))}
                    value={String(outboundItemId || '')}
                    onChange={(val) => setOutboundItemId(val)}
                    placeholder="Escribir SKU, nombre o ubicación..."
                    hint="Escriba SKU, nombre o almacén"
                    itemSingular="artículo"
                    itemPlural="artículos"
                    accent="rose"
                    minDropdownWidth={380}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Sucursal Origen</label>
                  <select
                    value={outboundBranch}
                    onChange={(e) => setOutboundBranch(e.target.value)}
                    className="w-full px-3 py-2 border border-rose-300 bg-rose-50/30 rounded-lg text-gray-900 font-semibold text-sm focus:outline-none focus:border-rose-600"
                  >
                    {branches.map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                {(() => {
                  const selected = items.find(it => String(it.id) === String(outboundItemId));
                  if (!selected) return null;
                  const branchQty = getItemBranchQty(selected, outboundBranch);
                  return (
                    <div className="bg-rose-50/60 p-3 rounded-lg border border-rose-200 text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Material:</span>
                        <strong className="text-gray-900">{selected.name}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Almacén y Ubicación:</span>
                        <span className="font-mono text-gray-800">{selected.warehouse} ({selected.location})</span>
                      </div>
                      <div className="flex justify-between border-t border-rose-200 pt-1">
                        <span className="text-gray-600">Disponible en {outboundBranch}:</span>
                        <span className="font-mono font-bold text-rose-700 text-sm">{branchQty} {selected.unit}</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-gray-500">
                        <span>Total consolidado empresa:</span>
                        <span className="font-mono font-semibold">{selected.stock} {selected.unit}</span>
                      </div>
                    </div>
                  );
                })()}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Cantidad a Rebajar</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      placeholder="ej. 15.5"
                      value={outboundQuantity}
                      onChange={(e) => setOutboundQuantity(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-right text-sm focus:outline-none focus:border-rose-600 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Folio / Referencia</label>
                    <input
                      type="text"
                      placeholder="ej. ACTA-MERMA-01"
                      value={outboundReference}
                      onChange={(e) => setOutboundReference(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-rose-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Motivo / Causa de la Merma</label>
                  <select
                    value={outboundReason}
                    onChange={(e) => setOutboundReason(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-800 text-sm focus:outline-none focus:border-rose-600"
                  >
                    <option value="Merma por Defecto de Calidad / desecho operativo">Merma por Defecto de Calidad / desecho operativo</option>
                    <option value="Merma por Evaporación / Merma Química">Merma por Evaporación / Merma Química</option>
                    <option value="Ajuste Negativo por Conteo Físico / Faltante">Ajuste Negativo por Conteo Físico / Faltante</option>
                    <option value="Consumo Interno / Muestras de Laboratorio">Consumo Interno / Muestras de Laboratorio</option>
                    <option value="Salida Especial Autorizada por Gerencia">Salida Especial Autorizada por Gerencia</option>
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => setOutboundModalOpen(false)}
                    className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-sm bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg shadow-sm transition"
                  >
                    Confirmar Salida / Merma
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Kardex Detallado por SKU */}
        {kardexModalOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-4xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
              <div className="flex justify-between items-center border-b pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-xl font-bold">
                    📜
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#0A2540] flex items-center gap-2">
                      Kardex Físico y Valuado de Inventario
                    </h3>
                    <p className="text-xs text-gray-500">Trazabilidad cronológica de entradas, consumos, mermas y saldos valorizados</p>
                  </div>
                </div>
                <button onClick={() => setKardexModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">✕</button>
              </div>

              {loadingKardex || !kardexData ? (
                <div className="py-16 text-center text-gray-400 text-sm">
                  Consultando bitácora de movimientos en servidor...
                </div>
              ) : (
                <div className="overflow-y-auto space-y-4 flex-1 pr-1">
                  {/* Ficha Resumen del SKU */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                    <div>
                      <span className="text-gray-400 font-bold uppercase block text-[10px]">SKU / Código</span>
                      <strong className="text-sm font-mono text-[#006EAD]">{kardexData.item.sku}</strong>
                      <span className="block text-gray-700 font-medium truncate">{kardexData.item.name}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 font-bold uppercase block text-[10px]">Categoría & Unidad</span>
                      <strong className="text-gray-800">{kardexData.item.category}</strong>
                      <span className="block text-gray-500 font-mono">Unidad: {kardexData.item.unit}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 font-bold uppercase block text-[10px]">Existencia Actual</span>
                      <strong className="text-base font-extrabold text-emerald-700 font-mono">
                        {kardexData.item.stock} {kardexData.item.unit}
                      </strong>
                      <span className="block text-gray-500">Ubicación: {kardexData.item.location}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 font-bold uppercase block text-[10px]">Valuación Total</span>
                      <strong className="text-base font-extrabold text-[#0A2540] font-mono">
                        ${((kardexData.item.stock || 0) * (kardexData.item.unitCost || 0)).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      </strong>
                      <span className="block text-gray-500">Costo Prom. (CPP): ${Number(kardexData.item.unitCost || 0).toFixed(4)}</span>
                    </div>
                  </div>

                  {/* Existencias Actuales por Sucursal */}
                  {kardexData.item.branchStock && typeof kardexData.item.branchStock === 'object' && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      {branches.map(b => {
                        const qty = getItemBranchQty(kardexData.item, b);
                        return (
                          <div key={b} className={`p-2.5 rounded-lg border ${qty > 0 ? 'bg-indigo-50/60 border-indigo-200' : 'bg-gray-50 border-gray-200'}`}>
                            <div className="text-[10px] font-bold text-gray-500 truncate" title={b}>🏢 {b}</div>
                            <div className={`text-sm font-mono font-extrabold mt-0.5 ${qty > 0 ? 'text-indigo-900' : 'text-rose-600'}`}>
                              {qty} <span className="text-[10px] font-normal">{kardexData.item.unit}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Tabla de Movimientos */}
                  <div className="border border-gray-200 rounded-xl overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-100 text-gray-600 font-bold uppercase text-[10px] border-b border-gray-200">
                        <tr>
                          <th className="p-3">Fecha / Hora</th>
                          <th className="p-3">Folio / Ref</th>
                          <th className="p-3 text-center">Tipo</th>
                          <th className="p-3">Motivo / Detalle</th>
                          <th className="p-3 text-right">Cantidad</th>
                          <th className="p-3 text-right">Saldo Final</th>
                          <th className="p-3 text-right">Costo Unit. / Mov.</th>
                          <th className="p-3">Usuario</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 font-mono">
                        {kardexData.movements.map((mov, idx) => {
                          const isCostOnly = mov.type.includes('AJUSTE_COSTO');
                          const isPositive = mov.type.includes('ENTRADA') || mov.type.includes('ALTA') || mov.type.includes('INICIAL') || mov.type.includes('REINGRESO');
                          const movUnitCost = Number(mov.unitCost ?? kardexData.item.unitCost ?? 0);
                          return (
                            <tr key={idx} className="hover:bg-indigo-50/20">
                              <td className="p-3 text-gray-500 font-sans text-[11px]">
                                {new Date(mov.createdAt).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}
                              </td>
                              <td className="p-3 font-bold text-[#006EAD]">
                                {mov.reference || `MOV-${mov.id}`}
                              </td>
                              <td className="p-3 text-center">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  isCostOnly
                                    ? 'bg-indigo-100 text-indigo-800'
                                    : isPositive 
                                      ? 'bg-emerald-100 text-emerald-800' 
                                      : 'bg-rose-100 text-rose-800'
                                }`}>
                                  {mov.type.replace(/_/g, ' ')}
                                </span>
                              </td>
                              <td className="p-3 font-sans text-gray-700 max-w-[240px] truncate" title={mov.reason}>
                                {mov.reason || 'Sin justificación'}
                              </td>
                              <td className={`p-3 text-right font-bold text-sm ${
                                isCostOnly ? 'text-indigo-700' : isPositive ? 'text-emerald-700' : 'text-rose-700'
                              }`}>
                                {isCostOnly
                                  ? '±0 (CPP)'
                                  : `${isPositive ? `+${mov.quantity}` : `-${mov.quantity}`} ${kardexData.item.unit}`}
                              </td>
                              <td className="p-3 text-right font-bold text-gray-900 bg-gray-50/60">
                                {mov.newStock} {kardexData.item.unit}
                              </td>
                              <td className="p-3 text-right text-gray-600">
                                {isCostOnly ? (
                                  <span className="font-bold text-indigo-800">CPP: ${movUnitCost.toFixed(4)}</span>
                                ) : (
                                  <div>
                                    <div className="font-bold text-gray-900">${(mov.quantity * movUnitCost).toFixed(2)}</div>
                                    <div className="text-[10px] text-gray-500">@ ${movUnitCost.toFixed(4)}</div>
                                  </div>
                                )}
                              </td>
                              <td className="p-3 font-sans text-gray-500 text-[11px]">
                                {mov.user || 'Sistema'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center pt-3 border-t">
                <span className="text-xs text-gray-500">
                  {kardexData ? `${kardexData.movements.length} movimientos auditados en Kardex` : ''}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setKardexModalOpen(false)}
                    className="px-5 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg"
                  >
                    Cerrar Kardex
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Carga Masiva (Batch) de SKUs */}
        {batchModalOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540] flex items-center gap-2">
                    <span>📂</span> Importación y Carga Masiva (Batch) de SKUs
                  </h3>
                  <p className="text-xs text-gray-500">Carga múltiples productos e insumos desde un archivo CSV o copiando celdas de Excel</p>
                </div>
                <button onClick={() => setBatchModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">✕</button>
              </div>

              <div className="overflow-y-auto space-y-4 flex-1 pr-1">
                {/* Opciones de carga */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl">
                  <div>
                    <span className="text-xs font-bold text-indigo-950 block">¿No tienes el formato?</span>
                    <span className="text-[11px] text-indigo-700">Descarga la plantilla oficial con ejemplos de columnas</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadTemplate}
                    className="bg-white hover:bg-indigo-100 text-indigo-700 border border-indigo-300 font-bold px-3 py-1.5 rounded-lg text-xs shadow-sm transition flex items-center gap-1.5"
                  >
                    <span>📥</span> Descargar Plantilla CSV
                  </button>
                </div>

                {/* Subir archivo */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Opción 1: Seleccionar archivo CSV / TXT</label>
                  <input
                    type="file"
                    accept=".csv,.txt"
                    onChange={handleFileUpload}
                    className="block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 file:cursor-pointer border border-gray-200 rounded-lg p-1.5 bg-gray-50"
                  />
                  {batchFileName && (
                    <span className="text-xs text-indigo-600 font-semibold block mt-1">Archivo cargado: {batchFileName}</span>
                  )}
                </div>

                {/* O pegar texto */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Opción 2: O pega texto copiado de Excel / CSV</label>
                  <textarea
                    rows={4}
                    placeholder="Pega aquí los datos copiados de Excel o texto delimitado por comas / tabulaciones..."
                    value={batchText}
                    onChange={(e) => {
                      setBatchText(e.target.value);
                      parseBatchString(e.target.value);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-xs focus:outline-none focus:border-indigo-600"
                  />
                </div>

                {batchError && (
                  <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold">
                    ⚠️ {batchError}
                  </div>
                )}

                {/* Vista previa de datos parseados */}
                {parsedBatchItems.length > 0 && (
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-xs font-bold text-gray-700 uppercase">
                        Vista Previa: {parsedBatchItems.length} SKUs listos para procesar
                      </span>
                      <span className="text-[11px] text-emerald-600 font-bold">✓ Formato validado</span>
                    </div>
                    <div className="border border-gray-200 rounded-lg overflow-x-auto max-h-48 text-xs">
                      <table className="w-full text-left">
                        <thead className="bg-gray-100 text-gray-600 font-bold uppercase text-[10px] sticky top-0">
                          <tr>
                            <th className="p-2">SKU</th>
                            <th className="p-2">Nombre</th>
                            <th className="p-2">Categoría</th>
                            <th className="p-2 text-right">Stock</th>
                            <th className="p-2 text-right">Mín</th>
                            <th className="p-2">Unidad</th>
                            <th className="p-2 text-right">Costo ($ USD)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 font-mono">
                          {parsedBatchItems.slice(0, 50).map((it, idx) => (
                            <tr key={idx} className="hover:bg-gray-50">
                              <td className="p-2 font-bold text-indigo-700">{it.sku}</td>
                              <td className="p-2 font-sans font-medium text-gray-800 truncate max-w-[150px]">{it.name}</td>
                              <td className="p-2 font-sans">{it.category}</td>
                              <td className="p-2 text-right font-bold">{it.stock}</td>
                              <td className="p-2 text-right text-gray-500">{it.minStock}</td>
                              <td className="p-2">{it.unit}</td>
                              <td className="p-2 text-right">${it.unitCost}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {parsedBatchItems.length > 50 && (
                      <p className="text-[11px] text-gray-400 mt-1 italic">... y {parsedBatchItems.length - 50} productos más.</p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex justify-between items-center pt-3 border-t">
                <span className="text-xs text-gray-500">
                  {parsedBatchItems.length > 0 ? `${parsedBatchItems.length} registros para importar` : 'Sin registros aún'}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setBatchModalOpen(false)}
                    className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={parsedBatchItems.length === 0 || isProcessingBatch}
                    onClick={handleBatchSubmit}
                    className="px-5 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-lg shadow-sm transition flex items-center gap-1.5"
                  >
                    {isProcessingBatch ? 'Procesando Lote...' : `Importar ${parsedBatchItems.length} SKUs al Inventario`}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modales de Kits / Canastas Promocionales (Armado, Desarmado e Historial) */}
        <AssembleKitModal
          isOpen={kitAssembleModalOpen}
          onClose={() => {
            setKitAssembleModalOpen(false);
            setKitToAddMore(null);
            setKitReuseFromLog(null);
          }}
          items={items}
          branches={branches}
          existingKit={kitToAddMore}
          reuseFromLog={kitReuseFromLog}
          onSuccess={(msg) => {
            setActionMessage(msg);
            setTimeout(() => setActionMessage(''), 8000);
            fetchItems();
            fetchKitHistory();
            try {
              const ch = new BroadcastChannel('nytex_sales_sync');
              ch.postMessage({ type: 'INVENTORY_UPDATED', time: Date.now() });
              ch.close();
            } catch (_) {}
          }}
        />

        <DismantleKitModal
          isOpen={Boolean(kitDismantleTarget)}
          onClose={() => setKitDismantleTarget(null)}
          kitItem={kitDismantleTarget}
          branches={branches}
          onSuccess={(msg) => {
            setActionMessage(msg);
            setTimeout(() => setActionMessage(''), 8000);
            fetchItems();
            fetchKitHistory();
            try {
              const ch = new BroadcastChannel('nytex_sales_sync');
              ch.postMessage({ type: 'INVENTORY_UPDATED', time: Date.now() });
              ch.close();
            } catch (_) {}
          }}
        />

        <KitHistoryModal
          isOpen={kitHistoryModalOpen}
          onClose={() => setKitHistoryModalOpen(false)}
          historyLogs={kitHistoryLogs}
          loading={loadingKitHistory}
          onReuseRecipe={(log) => {
            setKitHistoryModalOpen(false);
            setKitToAddMore(null);
            setKitReuseFromLog(log);
            setKitAssembleModalOpen(true);
          }}
          onDismantleActive={(activeItemId) => {
            const target = items.find(x => x.id === activeItemId);
            if (target) {
              setKitHistoryModalOpen(false);
              setKitDismantleTarget(target);
            }
          }}
        />

      </div>
    </div>
  );
}
