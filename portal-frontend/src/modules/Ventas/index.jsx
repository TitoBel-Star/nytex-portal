import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const DEFAULT_BRANCHES = [
  'Sucursal Central (San Salvador)',
  'Sucursal Norte (Santa Ana)',
  'Sucursal Oriente (San Miguel)',
  'Sucursal Occidente (Sonsonate)'
];

const DEFAULT_CATALOG = [
  { sku: 'PT-TEL-101', name: 'Lote Producto Terminado Estándar Alfa', price: 1850, stock: 35, minStock: 10, unit: 'rollos', category: 'Producto Terminado', branchStock: { 'Sucursal Central (San Salvador)': 20, 'Sucursal Norte (Santa Ana)': 8, 'Sucursal Oriente (San Miguel)': 5, 'Sucursal Occidente (Sonsonate)': 2 } },
  { sku: 'PT-POP-102', name: 'Lote Producto Terminado Modelo Estándar', price: 2150, stock: 15, minStock: 8, unit: 'unidades', category: 'Producto Terminado', branchStock: { 'Sucursal Central (San Salvador)': 8, 'Sucursal Norte (Santa Ana)': 4, 'Sucursal Oriente (San Miguel)': 3, 'Sucursal Occidente (Sonsonate)': 0 } },
  { sku: 'PT-RIB-103', name: 'Lote Producto Terminado Modelo Reforzado', price: 1950, stock: 22, minStock: 10, unit: 'unidades', category: 'Producto Terminado', branchStock: { 'Sucursal Central (San Salvador)': 12, 'Sucursal Norte (Santa Ana)': 5, 'Sucursal Oriente (San Miguel)': 3, 'Sucursal Occidente (Sonsonate)': 2 } },
  { sku: 'PT-FLE-104', name: 'Lote Producto Terminado Modelo Industrial', price: 2800, stock: 18, minStock: 8, unit: 'unidades', category: 'Producto Terminado', branchStock: { 'Sucursal Central (San Salvador)': 10, 'Sucursal Norte (Santa Ana)': 5, 'Sucursal Oriente (San Miguel)': 3, 'Sucursal Occidente (Sonsonate)': 0 } },
  { sku: 'PT-PIQ-105', name: 'Lote Producto Terminado Modelo Plus', price: 2100, stock: 26, minStock: 10, unit: 'unidades', category: 'Producto Terminado', branchStock: { 'Sucursal Central (San Salvador)': 14, 'Sucursal Norte (Santa Ana)': 6, 'Sucursal Oriente (San Miguel)': 4, 'Sucursal Occidente (Sonsonate)': 2 } },
  { sku: 'SKU-TEL-01', name: 'Lote Producto Terminado Serie 100', price: 1850, stock: 45, minStock: 15, unit: 'unidades', category: 'Producto Terminado', branchStock: { 'Sucursal Central (San Salvador)': 25, 'Sucursal Norte (Santa Ana)': 10, 'Sucursal Oriente (San Miguel)': 6, 'Sucursal Occidente (Sonsonate)': 4 } },
  { sku: 'SKU-TEL-02', name: 'Lote Producto Terminado Serie 200', price: 1850, stock: 32, minStock: 12, unit: 'unidades', category: 'Producto Terminado', branchStock: { 'Sucursal Central (San Salvador)': 18, 'Sucursal Norte (Santa Ana)': 7, 'Sucursal Oriente (San Miguel)': 4, 'Sucursal Occidente (Sonsonate)': 3 } },
  { sku: 'SKU-TEL-03', name: 'Lote Producto Terminado Serie 300', price: 1780, stock: 60, minStock: 15, unit: 'unidades', category: 'Producto Terminado', branchStock: { 'Sucursal Central (San Salvador)': 35, 'Sucursal Norte (Santa Ana)': 12, 'Sucursal Oriente (San Miguel)': 8, 'Sucursal Occidente (Sonsonate)': 5 } },
  { sku: 'SKU-MEZ-01', name: 'Lote Producto Terminado Serie 400', price: 2400, stock: 28, minStock: 10, unit: 'unidades', category: 'Producto Terminado', branchStock: { 'Sucursal Central (San Salvador)': 16, 'Sucursal Norte (Santa Ana)': 6, 'Sucursal Oriente (San Miguel)': 4, 'Sucursal Occidente (Sonsonate)': 2 } },
  { sku: 'SKU-MEZ-02', name: 'Lote Producto Terminado Serie 500', price: 2650, stock: 19, minStock: 8, unit: 'unidades', category: 'Producto Terminado', branchStock: { 'Sucursal Central (San Salvador)': 11, 'Sucursal Norte (Santa Ana)': 4, 'Sucursal Oriente (San Miguel)': 4, 'Sucursal Occidente (Sonsonate)': 0 } },
  { sku: 'SKU-POL-01', name: 'Lote Producto Terminado Compuesto', price: 1450, stock: 55, minStock: 15, unit: 'unidades', category: 'Producto Terminado', branchStock: { 'Sucursal Central (San Salvador)': 30, 'Sucursal Norte (Santa Ana)': 12, 'Sucursal Oriente (San Miguel)': 8, 'Sucursal Occidente (Sonsonate)': 5 } },
  { sku: 'MP-HIL-01', name: 'Materia Prima Base MP-01', price: 380, stock: 120, minStock: 50, unit: 'kg', category: 'Materia Prima', branchStock: { 'Sucursal Central (San Salvador)': 75, 'Sucursal Norte (Santa Ana)': 25, 'Sucursal Oriente (San Miguel)': 15, 'Sucursal Occidente (Sonsonate)': 5 } },
  { sku: 'MP-POL-02', name: 'Materia Prima Sintética MP-02', price: 240, stock: 450, minStock: 100, unit: 'kg', category: 'Materia Prima', branchStock: { 'Sucursal Central (San Salvador)': 260, 'Sucursal Norte (Santa Ana)': 95, 'Sucursal Oriente (San Miguel)': 60, 'Sucursal Occidente (Sonsonate)': 35 } },
  { sku: 'MP-TIN-03', name: 'Compuesto Reactivo Azul Marino', price: 490, stock: 18, minStock: 10, unit: 'litros', category: 'Insumo Químico', branchStock: { 'Sucursal Central (San Salvador)': 10, 'Sucursal Norte (Santa Ana)': 5, 'Sucursal Oriente (San Miguel)': 3, 'Sucursal Occidente (Sonsonate)': 0 } }
];

const getItemBranchStock = (item, branch) => {
  if (!item) return 0;
  const bs = item.branchStock;
  if (bs && typeof bs === 'object' && Object.keys(bs).length > 0) {
    const val = Number(bs[branch]);
    return Number.isFinite(val) ? Math.round(val * 10000) / 10000 : 0;
  }
  return branch === DEFAULT_BRANCHES[0] ? (Number(item.stock) || 0) : 0;
};

const getOtherBranchesStock = (item, currentBranch) => {
  if (!item || !item.branchStock || typeof item.branchStock !== 'object') return [];
  return Object.entries(item.branchStock)
    .filter(([bName, qty]) => bName !== currentBranch && (Number(qty) || 0) > 0)
    .map(([bName, qty]) => ({ branch: bName, stock: Number(qty) || 0 }));
};

const normalizeSearchText = (str) =>
  String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const highlightPartnerMatch = (text, query) => {
  const source = String(text || '');
  const terms = normalizeSearchText(query).trim().split(/\s+/).filter(Boolean);
  if (!source || terms.length === 0) return source;

  const chars = Array.from(source);
  const normChars = chars.map(ch =>
    ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  );
  const normString = normChars.join('');
  const posToCharIdx = [];
  normChars.forEach((nc, charIdx) => {
    for (let k = 0; k < nc.length; k++) posToCharIdx.push(charIdx);
  });

  const matchedFlags = new Array(chars.length).fill(false);
  terms.forEach(term => {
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
      <mark key={idx} className="bg-yellow-200 text-blue-950 font-extrabold rounded px-0.5">
        {seg.text}
      </mark>
    ) : (
      <React.Fragment key={idx}>{seg.text}</React.Fragment>
    )
  );
};

export default function Ventas() {
  const navigate = useNavigate();
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [partners, setPartners] = useState([]);
  const [branches, setBranches] = useState(DEFAULT_BRANCHES);
  const [inventoryCatalog, setInventoryCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Todas');
  const [actionMessage, setActionMessage] = useState('');

  // Política de Facturación en Negativo (Sin Existencias) + Indicador de SKUs en Negativo
  const [allowNegativeStock, setAllowNegativeStock] = useState(false);
  const [orderAllowNegative, setOrderAllowNegative] = useState(false);
  const [negativeSkusCount, setNegativeSkusCount] = useState(0);
  const [negativePendingUnits, setNegativePendingUnits] = useState(0);
  const [togglingNegative, setTogglingNegative] = useState(false);
  
  // Modal Crear Orden
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(DEFAULT_BRANCHES[0]);
  const [deliveryMode, setDeliveryMode] = useState('logistica'); // 'logistica' | 'mostrador' | 'mixto'
  const [selectedPartnerCode, setSelectedPartnerCode] = useState('');
  const [partnerSearchQuery, setPartnerSearchQuery] = useState('');
  const [partnerDropdownOpen, setPartnerDropdownOpen] = useState(false);
  const [partnerFilterOnlyClients, setPartnerFilterOnlyClients] = useState(false);
  const [partnerActiveIndex, setPartnerActiveIndex] = useState(0);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('Crédito 30 días');
  const [paymentMethod, setPaymentMethod] = useState('Crédito en Cuenta');
  const [amountReceived, setAmountReceived] = useState('');
  const [items, setItems] = useState([]);
  const [orderError, setOrderError] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Buscador Rápido en Tabla Principal
  const [tableSearchQuery, setTableSearchQuery] = useState('');

  // Buscador Rápido de Productos por SKU / Descripción en Modal de Creación
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('Todas');
  const [searchNotification, setSearchNotification] = useState('');

  // Modales
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [printOrder, setPrintOrder] = useState(null);

  // Refs para evitar que el polling periódico (cada 6s) sobrescriba la modalidad, cliente o punto de entrega del formulario
  const partnerInitializedRef = useRef(false);
  const createModalOpenRef = useRef(false);
  const deliveryModeRef = useRef('logistica');
  const partnerContainerRef = useRef(null);
  const partnerInputRef = useRef(null);

  useEffect(() => {
    createModalOpenRef.current = createModalOpen;
  }, [createModalOpen]);

  useEffect(() => {
    deliveryModeRef.current = deliveryMode;
  }, [deliveryMode]);

  useEffect(() => {
    const handleClickOutsidePartner = (event) => {
      if (partnerContainerRef.current && !partnerContainerRef.current.contains(event.target)) {
        setPartnerDropdownOpen(false);
        setPartnerSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutsidePartner);
    return () => document.removeEventListener('mousedown', handleClickOutsidePartner);
  }, []);

  useEffect(() => {
    if (partnerDropdownOpen) {
      const id = requestAnimationFrame(() => {
        partnerInputRef.current?.focus();
      });
      return () => cancelAnimationFrame(id);
    }
  }, [partnerDropdownOpen]);

  const getMostradorPoint = (br) => `Mostrador / Caja (${br || DEFAULT_BRANCHES[0]})`;
  const getMixtoPoint = (br) => `Entrega de Menudeo en Caja y Bultos en Rampa Bodega (${br || DEFAULT_BRANCHES[0]})`;
  const getRampaBodegaPoint = (br) => `Entrega en Rampa de Bodega (${br || DEFAULT_BRANCHES[0]})`;

  const resetOrderForm = (partnerList = partners, branchList = branches) => {
    const defaultBr = (branchList && branchList.length > 0 ? branchList[0] : DEFAULT_BRANCHES[0]);
    const defaultPartner = (partnerList && partnerList.length > 0)
      ? (partnerList.find(p => String(p.type || '').toLowerCase().includes('cliente')) || partnerList[0])
      : null;
    setSelectedBranch(defaultBr);
    setDeliveryMode('logistica');
    setPaymentTerms('Crédito 30 días');
    setPaymentMethod('Crédito en Cuenta');
    setAmountReceived('');
    setSelectedPartnerCode(defaultPartner ? defaultPartner.code : '');
    setPartnerSearchQuery('');
    setPartnerDropdownOpen(false);
    setPartnerFilterOnlyClients(false);
    setPartnerActiveIndex(0);
    // En modalidad Logística (Domicilio), toma la dirección de Business Partners si existe; si no, queda vacía para digitarla
    setDeliveryAddress(defaultPartner?.address ? String(defaultPartner.address).trim() : '');
    setItems([]);
    setOrderAllowNegative(false);
    setSearchQuery('');
    setSearchCategory('Todas');
    setSearchNotification('');
    setOrderError('');
    setSubmittingOrder(false);
  };

  const openCreateModal = () => {
    resetOrderForm();
    fetchData();
    setCreateModalOpen(true);
  };

  const closeCreateModal = () => {
    setCreateModalOpen(false);
    resetOrderForm();
  };

  const goToNegativeInventoryMonitor = () => {
    try {
      sessionStorage.setItem('nytex_open_negative_monitor', '1');
    } catch (_) {}
    if (location.pathname.includes('/workspace')) {
      const p = new URLSearchParams(location.search || '').get('phase') || localStorage.getItem('nytex_active_phase') || '4';
      navigate(`/app/workspace?phase=${p}&mod=inventario&tab=negativos`);
    } else {
      navigate('/app/inventario?tab=negativos');
    }
  };

  const handleToggleGlobalNegativeStock = async (nextVal) => {
    const target = typeof nextVal === 'boolean' ? nextVal : !allowNegativeStock;
    setTogglingNegative(true);
    try {
      const res = await fetch('/api/ventas/negative-stock-setting', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ allowNegativeStock: target })
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setAllowNegativeStock(Boolean(json.allowNegativeStock));
        setActionMessage(json.message);
        setTimeout(() => setActionMessage(''), 8000);
        try {
          window.dispatchEvent(new Event('nytex:data-sync'));
          const ch = new BroadcastChannel('nytex_sales_sync');
          ch.postMessage({ type: 'CONFIG_UPDATED', allowNegativeStock: Boolean(json.allowNegativeStock), time: Date.now() });
          ch.close();
        } catch (_) {}
      }
    } catch (err) {
      console.error('Error actualizando política de stock negativo:', err);
    } finally {
      setTogglingNegative(false);
    }
  };

  const fetchData = async () => {
    try {
      const [resOrders, resPartners, resInv, resBranches, resNegReport] = await Promise.all([
        fetch(`/api/ventas/orders?_t=${Date.now()}`, { cache: 'no-store' }),
        fetch('/api/business-partners', { cache: 'no-store' }),
        fetch(`/api/inventario/items?_t=${Date.now()}`, { cache: 'no-store' }),
        fetch('/api/inventario/branches', { cache: 'no-store' }).catch(() => null),
        fetch(`/api/inventario/negative-stock-report?_t=${Date.now()}`, { cache: 'no-store' }).catch(() => null)
      ]);
      if (resNegReport && resNegReport.ok) {
        const negData = await resNegReport.json();
        setAllowNegativeStock(Boolean(negData.allowNegativeStock));
        setNegativeSkusCount(Number(negData.summary?.negativeSkusCount) || 0);
        setNegativePendingUnits(Number(negData.summary?.totalNegativeUnits) || 0);
      }
      if (resOrders.ok) {
        const dataOrders = await resOrders.json();
        setOrders(dataOrders);
      }
      if (resPartners.ok) {
        const dataPartners = await resPartners.json();
        setPartners(dataPartners);
        // Solo inicializar cliente/dirección la primera vez y NUNCA sobrescribir durante el polling o con el modal abierto
        if (dataPartners.length > 0 && !partnerInitializedRef.current && !createModalOpenRef.current) {
          partnerInitializedRef.current = true;
          const initialPartner = dataPartners.find(p => String(p.type || '').toLowerCase().includes('cliente')) || dataPartners[0];
          setSelectedPartnerCode(initialPartner.code);
          if (deliveryModeRef.current === 'logistica') {
            setDeliveryAddress(initialPartner.address ? String(initialPartner.address).trim() : '');
          }
        }
      }
      if (resBranches && resBranches.ok) {
        const branchData = await resBranches.json();
        if (Array.isArray(branchData.branches) && branchData.branches.length > 0) {
          setBranches(branchData.branches);
        }
      }
      if (resInv.ok) {
        const dataInv = await resInv.json();
        if (Array.isArray(dataInv) && dataInv.length > 0) {
          const formatted = dataInv.map(it => ({
            id: it.id,
            sku: it.sku,
            name: it.name,
            price: (it.salePrice !== null && it.salePrice !== undefined && Number(it.salePrice) > 0) ? Number(it.salePrice) : (it.unitCost ? Math.round(it.unitCost * 1.35) : 1500),
            unitCost: it.unitCost,
            salePrice: it.salePrice,
            stock: Number(it.stock) || 0,
            minStock: Number(it.minStock) || 10,
            branchStock: it.branchStock && typeof it.branchStock === 'object' ? it.branchStock : { [DEFAULT_BRANCHES[0]]: Number(it.stock) || 0 },
            unit: it.unit || 'unidades',
            category: it.category || 'Producto Terminado',
            isKit: Boolean(it.isKit),
            warehouse: it.warehouse || 'Almacén General Central',
            location: it.location || ''
          }));
          setInventoryCatalog(formatted);
        } else {
          setInventoryCatalog(DEFAULT_CATALOG);
        }
      } else {
        setInventoryCatalog(prev => (prev.length > 0 ? prev : DEFAULT_CATALOG));
      }
    } catch (err) {
      console.error('Error fetching data in Ventas:', err);
      setInventoryCatalog(prev => (prev.length > 0 ? prev : DEFAULT_CATALOG));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // 1. Polling periódico cada 6 segundos para mantener la bandeja de Ventas y Cajera 100% sincronizada
    const interval = setInterval(() => {
      fetchData();
    }, 6000);

    // 2. Al volver a enfocar la pestaña del navegador
    const handleFocus = () => {
      fetchData();
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') fetchData();
    };
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    // 3. Sincronización instantánea entre pestañas abiertas vía BroadcastChannel y Storage
    let channel;
    try {
      channel = new BroadcastChannel('nytex_sales_sync');
      channel.onmessage = (msg) => {
        if (msg.data?.type === 'ORDER_CREATED') {
          fetchData();
        }
      };
    } catch (e) {
      // Ignorar si BroadcastChannel no está soportado en algún navegador
    }

    const handleStorage = (e) => {
      if (e.key === 'nytex_new_order_timestamp') {
        fetchData();
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('storage', handleStorage);
      if (channel) channel.close();
    };
  }, []);

  const selectedPartner = useMemo(() => {
    return partners.find(p => p.code === selectedPartnerCode) || null;
  }, [partners, selectedPartnerCode]);

  const clientOnlyCount = useMemo(() => {
    return partners.filter(p => String(p.type || '').toLowerCase().includes('cliente')).length;
  }, [partners]);

  const filteredPartners = useMemo(() => {
    const baseList = partnerFilterOnlyClients
      ? partners.filter(p => String(p.type || '').toLowerCase().includes('cliente'))
      : partners;

    const rawQ = normalizeSearchText(partnerSearchQuery).trim();
    if (!rawQ) {
      return [...baseList].sort((a, b) => {
        const aIsClient = String(a.type || '').toLowerCase().includes('cliente') ? 0 : 1;
        const bIsClient = String(b.type || '').toLowerCase().includes('cliente') ? 0 : 1;
        if (aIsClient !== bIsClient) return aIsClient - bIsClient;
        return String(a.name || '').localeCompare(String(b.name || ''), 'es');
      });
    }

    const terms = rawQ.split(/\s+/).filter(Boolean);
    const hasDigitOrDash = /[\d-]/.test(rawQ);

    // Filtrar por nombre del cliente (y por código/NIT si digita números o guiones)
    let matches = baseList.filter(p => {
      const nameNorm = normalizeSearchText(p.name);
      const codeNorm = normalizeSearchText(p.code);
      const taxNorm = normalizeSearchText(p.taxId);
      const target = hasDigitOrDash ? `${nameNorm} ${codeNorm} ${taxNorm}` : nameNorm;
      return terms.every(t => target.includes(t));
    });

    // Respaldo: si no coincide ningún nombre con letras puras (ej. "bp" o "prv"), buscar en código/NIT
    if (matches.length === 0 && !hasDigitOrDash) {
      matches = baseList.filter(p => {
        const codeNorm = normalizeSearchText(p.code);
        const taxNorm = normalizeSearchText(p.taxId);
        const target = `${codeNorm} ${taxNorm}`;
        return terms.every(t => target.includes(t));
      });
    }

    const scorePartner = (p) => {
      const nameNorm = normalizeSearchText(p.name);
      if (nameNorm.startsWith(rawQ)) return 0;
      const words = nameNorm.split(/[\s,.-]+/);
      if (words.some(w => w.startsWith(rawQ))) return 1;
      if (nameNorm.includes(rawQ)) return 2;
      return 3;
    };

    return [...matches].sort((a, b) => {
      const sa = scorePartner(a);
      const sb = scorePartner(b);
      if (sa !== sb) return sa - sb;
      return String(a.name || '').localeCompare(String(b.name || ''), 'es');
    });
  }, [partners, partnerSearchQuery, partnerFilterOnlyClients]);

  const handleSelectPartner = (partner) => {
    if (!partner) return;
    partnerInputRef.current?.blur();
    setSelectedPartnerCode(partner.code);
    setPartnerSearchQuery('');
    setPartnerDropdownOpen(false);
    setPartnerActiveIndex(0);
    // Solo actualizar dirección desde Business Partners si la modalidad es Envío por Logística (Domicilio)
    if (deliveryMode === 'logistica') {
      setDeliveryAddress(partner.address ? String(partner.address).trim() : '');
    }
  };

  const handlePartnerTriggerKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setPartnerSearchQuery('');
      setPartnerActiveIndex(0);
      setPartnerDropdownOpen(true);
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      setPartnerSearchQuery(e.key);
      setPartnerActiveIndex(0);
      setPartnerDropdownOpen(true);
    }
  };

  const handlePartnerKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setPartnerActiveIndex(prev => (filteredPartners.length > 0 ? (prev + 1) % filteredPartners.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setPartnerActiveIndex(prev => (filteredPartners.length > 0 ? (prev - 1 + filteredPartners.length) % filteredPartners.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredPartners.length > 0) {
        const chosen = filteredPartners[Math.min(partnerActiveIndex, filteredPartners.length - 1)];
        handleSelectPartner(chosen);
      }
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      partnerInputRef.current?.blur();
      setPartnerDropdownOpen(false);
      setPartnerSearchQuery('');
    }
  };

  const handleBranchChange = (newBranch) => {
    setSelectedBranch(newBranch);
    setOrderError('');
    if (deliveryMode === 'mostrador') {
      setDeliveryAddress(getMostradorPoint(newBranch));
    } else if (deliveryMode === 'mixto') {
      setDeliveryAddress(getMixtoPoint(newBranch));
    } else if (deliveryMode === 'rampa_bodega') {
      setDeliveryAddress(getRampaBodegaPoint(newBranch));
    }
  };

  const handleDeliveryModeChange = (mode) => {
    setDeliveryMode(mode);
    setOrderError('');
    if (mode === 'mostrador') {
      setDeliveryAddress(getMostradorPoint(selectedBranch));
      setPaymentTerms('Contado / Anticipado');
      setPaymentMethod('Efectivo');
    } else if (mode === 'mixto') {
      setDeliveryAddress(getMixtoPoint(selectedBranch));
      setPaymentTerms('Contado / Anticipado');
      setPaymentMethod('Efectivo');
    } else if (mode === 'rampa_bodega') {
      setDeliveryAddress(getRampaBodegaPoint(selectedBranch));
      setPaymentTerms('Contado / Anticipado');
      setPaymentMethod('Efectivo');
    } else {
      const p = partners.find(part => part.code === selectedPartnerCode);
      setDeliveryAddress(p?.address ? String(p.address).trim() : '');
      setPaymentTerms('Crédito 30 días');
      setPaymentMethod('Crédito en Cuenta');
    }
  };

  const handleAddItem = () => {
    setOrderError('');
    setItems([...items, { sku: '', description: '', quantity: '1', unitPrice: '0', dispatchLocation: 'Caja' }]);
  };

  const effectiveAllowNegative = allowNegativeStock || orderAllowNegative;

  const handleAddCatalogItem = (product) => {
    setOrderError('');
    const isService = String(product.category || '').toLowerCase() === 'servicio' || String(product.sku || '').toUpperCase().startsWith('SRV-');
    const availableInBranch = getItemBranchStock(product, selectedBranch);
    const existingQtyInOrder = items
      .filter(it => (it.sku || '').trim().toLowerCase() === (product.sku || '').trim().toLowerCase())
      .reduce((sum, it) => sum + (Number(it.quantity) || 0), 0);

    if (!isService && !effectiveAllowNegative && availableInBranch <= 0) {
      setSearchNotification(`⚠️ Sin existencias de [${product.sku}] en ${selectedBranch} (${availableInBranch} ${product.unit || 'uds'}). Active "Permitir Facturar en Negativo" si el producto llegó sin ingreso de compra.`);
      setTimeout(() => setSearchNotification(''), 5500);
      return;
    }

    if (!isService && !effectiveAllowNegative && existingQtyInOrder + 1 > availableInBranch) {
      setSearchNotification(`⚠️ Tope de inventario alcanzado para [${product.sku}] en ${selectedBranch}: máximo ${availableInBranch} ${product.unit || 'uds'}.`);
      setTimeout(() => setSearchNotification(''), 4500);
      return;
    }

    const newPrice = product.price || Math.round((product.unitCost || 1200) * 1.35) || 1850;
    const defaultLocation = (product.name && product.name.toLowerCase().includes('rollo')) || (product.category || '').toLowerCase().includes('materia') ? 'Bodega' : 'Caja';
    
    // Si la lista tiene solo un ítem vacío o con 'SKU-NUEVO', lo reemplazamos
    const hasPlaceholder = items.length === 1 && (!items[0].sku || items[0].sku === 'SKU-NUEVO');
    if (hasPlaceholder) {
      setItems([{
        sku: product.sku,
        description: product.name,
        quantity: '1',
        unitPrice: String(newPrice),
        dispatchLocation: defaultLocation
      }]);
    } else {
      // Si el SKU ya está en la orden, sumamos +1 a su cantidad
      const existingIdx = items.findIndex(it => (it.sku || '').trim().toLowerCase() === product.sku.toLowerCase());
      if (existingIdx !== -1) {
        const updated = [...items];
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: String((Number(updated[existingIdx].quantity) || 0) + 1)
        };
        setItems(updated);
      } else {
        setItems([...items, {
          sku: product.sku,
          description: product.name,
          quantity: '1',
          unitPrice: String(newPrice),
          dispatchLocation: defaultLocation
        }]);
      }
    }
    const willBeNeg = !isService && (existingQtyInOrder + 1) > availableInBranch;
    setSearchNotification(
      willBeNeg
        ? `⚠️ Agregado EN NEGATIVO: [${product.sku}] ${product.name} • Stock en ${selectedBranch}: ${availableInBranch} → ${Math.round((availableInBranch - (existingQtyInOrder + 1)) * 10000) / 10000} ${product.unit || 'uds'}`
        : `✓ Agregado: [${product.sku}] ${product.name} • Existencia en ${selectedBranch}: ${availableInBranch} ${product.unit || 'uds'}`
    );
    setTimeout(() => setSearchNotification(''), 4000);
  };

  const toggleDispatchLocation = (index) => {
    const newItems = [...items];
    const current = newItems[index].dispatchLocation || 'Caja';
    newItems[index] = { ...newItems[index], dispatchLocation: current === 'Caja' ? 'Bodega' : 'Caja' };
    setItems(newItems);
  };

  const handleRemoveItem = (index) => {
    setOrderError('');
    setItems(items.filter((_, idx) => idx !== index));
  };

  const handleItemChange = (index, field, value) => {
    setOrderError('');
    const newItems = [...items];
    const row = { ...newItems[index] };
    if (field === 'quantity') {
      let clean = String(value ?? '').replace(/[^0-9]/g, '');
      if (clean.length > 1 && clean.startsWith('0')) {
        clean = clean.replace(/^0+/, '');
      }
      row[field] = clean;
    } else if (field === 'unitPrice') {
      let clean = String(value ?? '').replace(/[^0-9.]/g, '');
      const parts = clean.split('.');
      if (parts.length > 2) clean = parts[0] + '.' + parts.slice(1).join('');
      if (clean.length > 1 && clean.startsWith('0') && !clean.startsWith('0.')) {
        clean = clean.replace(/^0+/, '');
      }
      row[field] = clean;
    } else {
      row[field] = value;
      // Autocompletar inteligente al escribir o seleccionar un SKU
      if (field === 'sku') {
        const found = inventoryCatalog.find(c => c.sku.toLowerCase() === value.trim().toLowerCase());
        if (found) {
          row.description = found.name;
          row.unitPrice = String(found.price || Math.round((found.unitCost || 1200) * 1.35) || 1850);
        }
      } else if (field === 'description') {
        const found = inventoryCatalog.find(c => c.name.toLowerCase() === value.trim().toLowerCase());
        if (found) {
          row.sku = found.sku;
          row.unitPrice = String(found.price || Math.round((found.unitCost || 1200) * 1.35) || 1850);
        }
      }
    }
    newItems[index] = row;
    setItems(newItems);
  };

  const handleAdjustLineToMaxStock = (index, maxAvailable) => {
    setOrderError('');
    if (maxAvailable <= 0) return;
    const targetSku = String(items[index]?.sku || '').trim().toUpperCase();
    const otherRowsQty = items.reduce((sum, it, i) => {
      if (i === index) return sum;
      if (String(it.sku || '').trim().toUpperCase() === targetSku) {
        return sum + (Number(it.quantity) || 0);
      }
      return sum;
    }, 0);
    const allowedForRow = Math.max(1, Math.floor(maxAvailable - otherRowsQty));
    handleItemChange(index, 'quantity', String(allowedForRow));
  };

  const catalogBySku = useMemo(() => {
    const map = new Map();
    inventoryCatalog.forEach(c => {
      if (c && c.sku) map.set(String(c.sku).trim().toUpperCase(), c);
    });
    return map;
  }, [inventoryCatalog]);

  // Validación en tiempo real de existencias de la sucursal seleccionada por partida y consolidado por SKU
  const stockValidation = useMemo(() => {
    const requestedBySku = new Map();
    items.forEach(it => {
      const skuKey = String(it.sku || '').trim().toUpperCase();
      if (!skuKey) return;
      const qty = it.quantity === '' ? 0 : (Number(it.quantity) || 0);
      requestedBySku.set(skuKey, (requestedBySku.get(skuKey) || 0) + qty);
    });

    const insufficientMap = new Map();
    const lineStates = items.map(it => {
      const skuKey = String(it.sku || '').trim().toUpperCase();
      const rowQty = it.quantity === '' ? 0 : (Number(it.quantity) || 0);
      if (!skuKey) {
        return {
          emptySku: true,
          isService: false,
          notFound: true,
          availableInBranch: 0,
          totalStock: 0,
          requestedForSku: rowQty,
          isInsufficient: true,
          missing: rowQty,
          remainingAfter: 0,
          otherBranches: [],
          unit: 'uds',
          catalogItem: null
        };
      }
      const catalogItem = catalogBySku.get(skuKey) || null;
      const isService = skuKey.startsWith('SRV-') || (catalogItem && String(catalogItem.category || '').toLowerCase() === 'servicio');
      const requestedForSku = requestedBySku.get(skuKey) || rowQty;

      if (isService) {
        return {
          emptySku: false,
          isService: true,
          notFound: false,
          availableInBranch: 999999,
          totalStock: 999999,
          requestedForSku,
          isInsufficient: false,
          missing: 0,
          remainingAfter: 999999,
          otherBranches: [],
          unit: catalogItem?.unit || 'servicio',
          catalogItem
        };
      }

      if (!catalogItem) {
        if (!insufficientMap.has(skuKey)) {
          insufficientMap.set(skuKey, {
            sku: it.sku,
            description: it.description || 'Producto no encontrado en inventario',
            requested: requestedForSku,
            availableInBranch: 0,
            totalStock: 0,
            missing: requestedForSku,
            unit: 'uds',
            notFound: true,
            otherBranches: []
          });
        }
        return {
          emptySku: false,
          isService: false,
          notFound: true,
          availableInBranch: 0,
          totalStock: 0,
          requestedForSku,
          isInsufficient: true,
          missing: requestedForSku,
          remainingAfter: 0,
          otherBranches: [],
          unit: 'uds',
          catalogItem: null
        };
      }

      const availableInBranch = getItemBranchStock(catalogItem, selectedBranch);
      const totalStock = Number(catalogItem.stock) || 0;
      const otherBranches = getOtherBranchesStock(catalogItem, selectedBranch);
      const isInsufficient = requestedForSku > availableInBranch;
      const missing = isInsufficient ? Math.round((requestedForSku - availableInBranch) * 10000) / 10000 : 0;
      const remainingAfter = Math.round((availableInBranch - requestedForSku) * 10000) / 10000;

      if (isInsufficient && !insufficientMap.has(skuKey)) {
        insufficientMap.set(skuKey, {
          sku: catalogItem.sku,
          description: catalogItem.name || it.description,
          requested: requestedForSku,
          availableInBranch,
          totalStock,
          missing,
          projectedAfter: remainingAfter,
          unit: catalogItem.unit || 'uds',
          notFound: false,
          otherBranches
        });
      }

      return {
        emptySku: false,
        isService: false,
        notFound: false,
        availableInBranch,
        totalStock,
        requestedForSku,
        isInsufficient,
        missing,
        remainingAfter,
        otherBranches,
        unit: catalogItem.unit || 'uds',
        catalogItem
      };
    });

    const insufficientList = Array.from(insufficientMap.values());
    return {
      requestedBySku,
      lineStates,
      insufficientItems: insufficientList,
      hasNotFoundSku: insufficientList.some(i => i.notFound),
      hasEmptySku: lineStates.some(s => s.emptySku)
    };
  }, [items, catalogBySku, selectedBranch]);

  const branchInventorySummary = useMemo(() => {
    let skusWithStock = 0;
    let totalUnits = 0;
    inventoryCatalog.forEach(item => {
      const bQty = getItemBranchStock(item, selectedBranch);
      if (bQty > 0) skusWithStock++;
      totalUnits += bQty;
    });
    return { skusWithStock, totalSkus: inventoryCatalog.length, totalUnits: Math.round(totalUnits * 100) / 100 };
  }, [inventoryCatalog, selectedBranch]);

  const filteredCatalog = inventoryCatalog.filter(item => {
    if (searchCategory !== 'Todas') {
      const cat = String(item.category || '').toLowerCase();
      if (searchCategory === 'Producto Terminado' && !item.isKit && !cat.includes('terminado') && !cat.includes('vender') && !cat.includes('kit') && !cat.includes('canasta')) return false;
      if (searchCategory === 'Materia Prima' && !cat.includes('materia') && !cat.includes('insumo') && !cat.includes('químico') && !cat.includes('quimico')) return false;
    }
    if (!searchQuery.trim()) {
      return true;
    }
    const q = searchQuery.toLowerCase().trim();
    const skuMatch = (item.sku || '').toLowerCase().includes(q);
    const nameMatch = (item.name || '').toLowerCase().includes(q);
    const catMatch = (item.category || '').toLowerCase().includes(q);
    return skuMatch || nameMatch || catMatch;
  });

  const subtotalCalc = items.reduce((sum, it) => {
    const q = it.quantity === '' ? 0 : (Number(it.quantity) || 0);
    const p = it.unitPrice === '' ? 0 : (Number(it.unitPrice) || 0);
    return sum + (q * p);
  }, 0);
  const taxCalc = Math.round(subtotalCalc * 0.13 * 100) / 100;
  const totalCalc = Math.round((subtotalCalc + taxCalc) * 100) / 100;

  // Cálculo en tiempo real de cambio / vuelto a entregar
  const numericAmountReceived = parseFloat(amountReceived) || 0;
  const changeToGive = numericAmountReceived > totalCalc ? Math.round((numericAmountReceived - totalCalc) * 100) / 100 : 0;

  const willSellInNegative = effectiveAllowNegative && !stockValidation.hasNotFoundSku && stockValidation.insufficientItems.length > 0;
  const hasStockBlocker = stockValidation.hasEmptySku || stockValidation.hasNotFoundSku || (!effectiveAllowNegative && stockValidation.insufficientItems.length > 0);

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setOrderError('');

    if (items.length === 0) {
      setOrderError('Debe agregar al menos un producto del catálogo o una partida válida antes de registrar la orden.');
      return;
    }
    if (stockValidation.hasEmptySku) {
      setOrderError('Hay partidas sin SKU asignado. Seleccione un SKU del catálogo o elimine las filas vacías.');
      return;
    }
    if (stockValidation.hasNotFoundSku) {
      const nf = stockValidation.insufficientItems.filter(i => i.notFound).map(i => i.sku).join(', ');
      setOrderError(`SKU no registrado en el catálogo de inventario: ${nf}. Cree el SKU en Inventario [3] primero.`);
      return;
    }
    if (!effectiveAllowNegative && stockValidation.insufficientItems.length > 0) {
      const detail = stockValidation.insufficientItems
        .map(it => `${it.sku}: solicita ${it.requested} ${it.unit}, disponible en ${selectedBranch}: ${it.availableInBranch} ${it.unit}`)
        .join(' | ');
      setOrderError(`No hay suficiente inventario en ${selectedBranch} para completar esta venta. ${detail}`);
      return;
    }

    const partner = partners.find(p => p.code === selectedPartnerCode) || { name: 'Cliente General' };
    const validatedItems = items.map(it => ({
      ...it,
      sku: String(it.sku || '').trim(),
      quantity: it.quantity === '' || Number(it.quantity) <= 0 ? 1 : Number(it.quantity),
      unitPrice: it.unitPrice === '' || Number(it.unitPrice) < 0 ? 0 : Number(it.unitPrice),
      dispatchLocation: deliveryMode === 'rampa_bodega'
        ? 'Bodega'
        : deliveryMode === 'mostrador'
          ? 'Caja'
          : (it.dispatchLocation || ((it.description && it.description.toLowerCase().includes('rollo')) ? 'Bodega' : 'Caja'))
    }));

    const finalPaymentMethod = paymentTerms.includes('Crédito') ? 'Crédito en Cuenta' : paymentMethod;
    const finalAmountReceived = finalPaymentMethod === 'Efectivo' 
      ? (numericAmountReceived > 0 ? numericAmountReceived : totalCalc)
      : totalCalc;
    const finalChangeGiven = finalPaymentMethod === 'Efectivo' ? changeToGive : 0;

    const effectiveDeliveryAddress = deliveryMode === 'mostrador'
      ? getMostradorPoint(selectedBranch)
      : deliveryMode === 'mixto'
        ? (String(deliveryAddress || '').trim() || getMixtoPoint(selectedBranch))
        : deliveryMode === 'rampa_bodega'
          ? (String(deliveryAddress || '').trim() || getRampaBodegaPoint(selectedBranch))
          : String(deliveryAddress || '').trim();

    if (deliveryMode === 'logistica' && !effectiveDeliveryAddress) {
      setOrderError('Debe ingresar la dirección de entrega a domicilio para envíos por logística.');
      return;
    }

    setSubmittingOrder(true);
    try {
      const res = await fetch('/api/ventas/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientCode: selectedPartnerCode,
          clientName: partner.name,
          branch: selectedBranch,
          deliveryAddress: effectiveDeliveryAddress,
          paymentTerms,
          deliveryMode,
          paymentMethod: finalPaymentMethod,
          amountReceived: finalAmountReceived,
          changeGiven: finalChangeGiven,
          allowNegativeStock: effectiveAllowNegative,
          items: validatedItems
        })
      });
      const newOrd = await res.json();
      if (res.ok) {
        const negNotice = newOrd.wentNegative
          ? ' ⚠️ FACTURADA EN NEGATIVO: registrada en el Monitor de Regularización de Inventario [3] para ajuste al ingresar compra.'
          : '';
        if (deliveryMode === 'mostrador') {
          setActionMessage(`Venta de Mostrador ${newOrd.orderCode} registrada en ${selectedBranch} con estado ENTREGADO y descuento automático en Kardex.${negNotice}`);
        } else if (deliveryMode === 'mixto') {
          setActionMessage(`Despacho Mixto ${newOrd.orderCode} (${selectedBranch}): Mercancía ligera entregada en caja; bultos mayores enviados a Bodega y stock rebajado en Kardex.${negNotice}`);
        } else if (deliveryMode === 'rampa_bodega') {
          setActionMessage(`Entrega en Rampa de Bodega ${newOrd.orderCode} (${selectedBranch}): Toda la orden fue enviada a Bodega / WMS para retiro en rampa y stock rebajado en Kardex.${negNotice}`);
        } else {
          setActionMessage(`Cotización ${newOrd.orderCode} creada exitosamente en ${selectedBranch}.${effectiveAllowNegative && stockValidation.insufficientItems.length > 0 ? ' (Autorizada para descuento en negativo al confirmar/facturar).' : ''}`);
        }
        setTimeout(() => setActionMessage(''), 9000);
        closeCreateModal();
        try {
          window.dispatchEvent(new Event('nytex:data-sync'));
          const channel = new BroadcastChannel('nytex_sales_sync');
          channel.postMessage({ type: 'ORDER_CREATED', orderCode: newOrd.orderCode, time: Date.now() });
          channel.close();
        } catch (_) {}
        fetchData();
      } else {
        setOrderError(newOrd.error || 'Error al crear orden');
        fetchData();
      }
    } catch (err) {
      console.error(err);
      setOrderError('Error de conexión al intentar registrar la orden.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  // Confirmar entrega de bultos en bodega / rampa / mostrador
  const handleCompleteDelivery = async (orderCode) => {
    try {
      const res = await fetch(`/api/ventas/orders/${orderCode}/deliver`, {
        method: 'POST'
      });
      const result = await res.json();
      if (res.ok) {
        setActionMessage(result.message);
        setTimeout(() => setActionMessage(''), 6000);
        try {
          const channel = new BroadcastChannel('nytex_sales_sync');
          channel.postMessage({ type: 'ORDER_DELIVERED', orderCode, time: Date.now() });
          channel.close();
        } catch (_) {}
        fetchData();
      } else {
        alert(result.error || 'Error al confirmar entrega');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Confirmar y disparar a WMS
  const handleConfirmOrder = async (orderCode) => {
    try {
      const res = await fetch(`/api/ventas/orders/${orderCode}/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ allowNegativeStock })
      });
      const result = await res.json();
      if (res.ok) {
        setActionMessage(result.message);
        setTimeout(() => setActionMessage(''), 7000);
        try {
          window.dispatchEvent(new Event('nytex:data-sync'));
          const channel = new BroadcastChannel('nytex_sales_sync');
          channel.postMessage({ type: 'ORDER_CONFIRMED', orderCode, time: Date.now() });
          channel.close();
        } catch (_) {}
        fetchData();
      } else {
        alert(result.error || 'Error al confirmar orden');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Facturar y disparar a CxC
  const handleInvoiceOrder = async (orderCode) => {
    try {
      const res = await fetch(`/api/ventas/orders/${orderCode}/invoice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ allowNegativeStock })
      });
      const result = await res.json();
      if (res.ok) {
        setActionMessage(result.message);
        setTimeout(() => setActionMessage(''), 6000);
        try {
          const channel = new BroadcastChannel('nytex_sales_sync');
          channel.postMessage({
            type: 'ORDER_INVOICED',
            orderCode,
            invoiceCode: result.invoiceCode || result.order?.invoiceCode || null,
            time: Date.now()
          });
          channel.close();
        } catch (e) {}
        fetchData();
      } else {
        alert(result.error || 'Error al facturar orden');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Limpiar todas las ventas, facturas (CxC) y despachos
  const handleClearAllOrders = async () => {
    if (!window.confirm(`¿Está seguro de eliminar permanentemente TODAS las órdenes de venta (${orders.length}) y todas las facturaciones en CxC?\n\nEl módulo de Ventas y Facturación quedará completamente limpio en $0.`)) {
      return;
    }
    try {
      const res = await fetch('/api/ventas/orders/clear-all', {
        method: 'POST'
      });
      const result = await res.json().catch(() => ({}));
      if (res.ok && result.success) {
        setOrders([]);
        setSelectedOrder(null);
        setPrintOrder(null);
        setActionMessage(result.message || '🧹 Todas las ventas y facturaciones fueron eliminadas.');
        setTimeout(() => setActionMessage(''), 6000);
        try {
          const channel = new BroadcastChannel('nytex_sales_sync');
          channel.postMessage({ type: 'ORDERS_CLEARED', time: Date.now() });
          channel.close();
        } catch (e) {}
        fetchData();
      } else {
        alert(result.error || 'Error al limpiar ventas y facturaciones');
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión al intentar limpiar las ventas.');
    }
  };

  // Cancelar / Anular Orden (Liberación de inventario y cancelación de WMS)
  const handleCancelOrder = async (orderCode) => {
    if (!window.confirm(`¿Está seguro de que desea ANULAR la orden ${orderCode}?\n\nEsta acción cambiará el estado a 'Cancelada' y anulará automáticamente la tarea en WMS.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/ventas/orders/${orderCode}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Cancelada a petición del usuario en Mostrador / Ventas' })
      });
      const result = await res.json();
      if (res.ok) {
        setActionMessage(result.message);
        setTimeout(() => setActionMessage(''), 6000);
        fetchData();
      } else {
        alert(result.error || 'Error al cancelar la orden');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Cotización': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'En Preparación WMS': return 'bg-blue-100 text-blue-800 border-blue-300 animate-pulse';
      case 'Listo para Retiro en Bodega': return 'bg-amber-100 text-amber-900 border-amber-400';
      case 'Listo para Despacho': return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'En Tránsito': return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'Entregado': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Cancelada': return 'bg-rose-100 text-rose-800 border-rose-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const filteredOrders = orders.filter(o => {
    // 1. Filtro por Pestañas
    if (activeTab === 'Cotizaciones' && o.status !== 'Cotización') return false;
    if (activeTab === 'En Proceso' && (o.status === 'Cotización' || o.status === 'Entregado' || o.status === 'Cancelada')) return false;
    if (activeTab === 'Entregadas' && o.status !== 'Entregado') return false;
    if (activeTab === 'Canceladas' && o.status !== 'Cancelada') return false;

    // 2. Buscador Rápido de Texto
    if (!tableSearchQuery.trim()) return true;
    const q = tableSearchQuery.toLowerCase().trim();
    const orderCodeMatch = (o.orderCode || '').toLowerCase().includes(q);
    const clientNameMatch = (o.clientName || '').toLowerCase().includes(q);
    const clientCodeMatch = (o.clientCode || '').toLowerCase().includes(q);
    const invoiceMatch = (o.invoiceCode || '').toLowerCase().includes(q);
    const paymentMatch = (o.paymentMethod || '').toLowerCase().includes(q) || (o.paymentTerms || '').toLowerCase().includes(q);
    const itemsMatch = Array.isArray(o.items) && o.items.some(it => 
      (it.sku || '').toLowerCase().includes(q) || (it.description || '').toLowerCase().includes(q)
    );
    const crmMatch = (o.originCrmTitle || '').toLowerCase().includes(q);
    const branchMatch = (o.branch || '').toLowerCase().includes(q);
    return orderCodeMatch || clientNameMatch || clientCodeMatch || invoiceMatch || paymentMatch || itemsMatch || crmMatch || branchMatch;
  });

  const totalFacturado = orders.filter(o => o.isInvoiced).reduce((sum, o) => sum + (o.total || 0), 0);

  return (
    <div className="h-full flex flex-col bg-[#f4f7f9] overflow-y-auto w-full">
      {/* Top Header */}
      <div className="flex flex-col border-b border-gray-200 px-3 sm:px-6 py-3 sm:py-4 bg-white sticky top-0 z-10 shrink-0 shadow-sm w-full">
        <div className="flex flex-wrap justify-between items-center gap-2.5 sm:gap-3">
          <div className="flex flex-wrap items-center text-base sm:text-lg text-gray-700 gap-y-1">
            <span className="cursor-pointer hover:underline text-[#006EAD]" onClick={() => navigate('/portal')}>Portal</span>
            <span className="mx-2 text-gray-400">/</span>
            <span className="font-bold text-[#0A2540] flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-800 font-bold rounded">Módulo [1]</span>
              NyTEX Ventas & Facturación
            </span>
          </div>
          <div className="flex items-center flex-wrap gap-2">
            <button 
              onClick={() => { setLoading(true); fetchData(); }}
              className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 px-3 py-1.5 rounded-md text-xs font-bold shadow-xs transition flex items-center gap-1.5"
              title="Refrescar lista de órdenes en tiempo real"
            >
              <i className={`fas fa-sync-alt ${loading ? 'animate-spin' : ''}`}></i>
              <span>Actualizar</span>
            </button>
            <button
              onClick={handleClearAllOrders}
              disabled={orders.length === 0}
              className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-3 py-1.5 rounded-md text-xs font-bold shadow-xs transition flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
              title="Eliminar todas las órdenes de venta y facturas registradas para empezar en cero"
            >
              <i className="fas fa-trash-alt"></i>
              <span>Limpiar Ventas y Facturas</span>
            </button>
            <button
              type="button"
              disabled={togglingNegative}
              onClick={() => handleToggleGlobalNegativeStock(!allowNegativeStock)}
              className={`px-3 py-1.5 rounded-md text-xs font-black shadow-xs transition flex items-center gap-1.5 border cursor-pointer ${
                allowNegativeStock
                  ? 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-400'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
              }`}
              title="Permite facturar SKUs sin existencias cuando la mercadería física llega antes que la factura de compra"
            >
              <span>{allowNegativeStock ? '⚠️' : '🔒'}</span>
              <span>{allowNegativeStock ? 'Venta en Negativo: ON' : 'Venta en Negativo: OFF'}</span>
            </button>
            {negativeSkusCount > 0 && (
              <button
                type="button"
                onClick={goToNegativeInventoryMonitor}
                className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-md text-xs font-black shadow-sm transition flex items-center gap-1.5 animate-pulse cursor-pointer"
                title="Ver todos los SKUs facturados en negativo pendientes de ajuste al ingresar factura de compra"
              >
                <span>🔴</span>
                <span>{negativeSkusCount} SKU{negativeSkusCount === 1 ? '' : 's'} en Negativo (-{negativePendingUnits})</span>
              </button>
            )}
            <button 
              onClick={() => navigate('/app/circuito-comercial')}
              className="bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 px-3 py-1.5 rounded-md text-xs font-bold shadow-sm transition"
            >
              ⚡ Monitor Trazabilidad O2C
            </button>
            <button 
              onClick={openCreateModal}
              className="bg-[#006EAD] hover:bg-[#005587] text-white px-4 py-2 rounded-md text-sm font-bold shadow-sm transition flex items-center gap-1.5"
            >
              <span>+</span> NUEVA ORDEN / COTIZACIÓN
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 text-gray-800 w-full space-y-6">
        {/* Banner Mensaje Automatización */}
        {actionMessage && (
          <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-r-lg shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xl">⚡</span>
              <div>
                <p className="text-sm font-bold text-emerald-900">Circuito O2C Automatizado</p>
                <p className="text-xs text-emerald-700">{actionMessage}</p>
              </div>
            </div>
            <button onClick={() => setActionMessage('')} className="text-emerald-700 hover:text-emerald-900 text-xs font-bold">✕ Cerrar</button>
          </div>
        )}

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
            <div>
              <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Total Facturado</span>
              <span className="block text-2xl font-extrabold text-[#0A2540]">
                ${totalFacturado.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-xs text-emerald-600 font-semibold">Emitido hacia CxC</span>
            </div>
            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center text-xl font-bold">
              💰
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
            <div>
              <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Órdenes Totales</span>
              <span className="block text-3xl font-extrabold text-[#006EAD]">{orders.length}</span>
              <span className="text-xs text-gray-400">Registradas en sistema</span>
            </div>
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold">
              📑
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
            <div>
              <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">En Flujo (WMS / Logística)</span>
              <span className="block text-3xl font-extrabold text-amber-600">
                {orders.filter(o => o.status !== 'Cotización' && o.status !== 'Entregado').length}
              </span>
              <span className="text-xs text-amber-500 font-semibold">En preparación o tránsito</span>
            </div>
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center text-xl font-bold">
              🔄
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
            <div>
              <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Cotizaciones Abiertas</span>
              <span className="block text-3xl font-extrabold text-purple-600">
                {orders.filter(o => o.status === 'Cotización').length}
              </span>
              <span className="text-xs text-purple-500 font-semibold">Pendientes de confirmación</span>
            </div>
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center text-xl font-bold">
              📝
            </div>
          </div>
        </div>

        {/* Tabla Principal */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 px-6 py-3 bg-gray-50/50">
            <div className="flex flex-wrap items-center gap-1.5">
              {['Todas', 'Cotizaciones', 'En Proceso', 'Entregadas', 'Canceladas'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition ${
                    activeTab === tab 
                      ? 'bg-[#006EAD] text-white shadow-xs' 
                      : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Buscador Rápido en la Tabla */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <input
                  type="text"
                  value={tableSearchQuery}
                  onChange={(e) => setTableSearchQuery(e.target.value)}
                  placeholder="🔍 Buscar folio, cliente, SKU..."
                  className="w-56 sm:w-64 pl-8 pr-7 py-1.5 text-xs bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 font-medium"
                />
                <span className="absolute left-2.5 top-1.5 text-gray-400 text-xs">🔎</span>
                {tableSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setTableSearchQuery('')}
                    className="absolute right-2 top-1.5 text-gray-400 hover:text-gray-700 text-xs font-bold"
                  >
                    ✕
                  </button>
                )}
              </div>
              <div className="text-xs text-gray-500 shrink-0 font-medium">
                {filteredOrders.length} {filteredOrders.length === 1 ? 'orden' : 'órdenes'}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold border-b border-gray-100">
                <tr>
                  <th className="px-6 py-3.5">Folio</th>
                  <th className="px-6 py-3.5">Cliente (Business Partner)</th>
                  <th className="px-6 py-3.5">Términos & Pago</th>
                  <th className="px-6 py-3.5 text-right">Total ($ USD)</th>
                  <th className="px-6 py-3.5 text-center">Estado Operativo</th>
                  <th className="px-6 py-3.5 text-center">Facturación (CxC)</th>
                  <th className="px-6 py-3.5 text-right">Acciones de Circuito</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-gray-400">Cargando órdenes de venta...</td>
                  </tr>
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-gray-400">
                      {tableSearchQuery ? `No se encontraron órdenes con el criterio "${tableSearchQuery}".` : 'No hay órdenes en este estado.'}
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map(order => (
                    <tr key={order.id} className="hover:bg-blue-50/30 transition">
                      <td className="px-6 py-4 font-mono font-bold text-[#006EAD]">
                        <div>{order.orderCode}</div>
                        {order.branch && (
                          <div className="mt-1 text-[10px] font-sans font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded inline-block">
                            🏢 {order.branch}
                          </div>
                        )}
                        {order.deliveryMode && (
                          <div className={`mt-1 text-[10px] font-sans font-bold px-1.5 py-0.5 rounded border inline-block ml-1 ${
                            order.deliveryMode === 'mostrador'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : order.deliveryMode === 'mixto'
                              ? 'bg-amber-50 text-amber-900 border-amber-300'
                              : order.deliveryMode === 'rampa_bodega'
                              ? 'bg-indigo-50 text-indigo-900 border-indigo-300'
                              : 'bg-blue-50 text-blue-800 border-blue-200'
                          }`}>
                            {order.deliveryMode === 'mostrador'
                              ? '🏪 Mostrador / Caja'
                              : order.deliveryMode === 'mixto'
                              ? '📦 Mixto (Rampa Bodega)'
                              : order.deliveryMode === 'rampa_bodega'
                              ? '🏭 Rampa de Bodega'
                              : '🚚 Domicilio'}
                          </div>
                        )}
                        {order.originCrmTitle && (
                          <span className="inline-block mt-1 text-[10px] bg-purple-50 text-purple-700 font-bold px-1.5 py-0.5 rounded border border-purple-200" title={`Generado desde Oportunidad CRM: ${order.originCrmTitle}`}>
                            CRM: {order.originCrmTitle.length > 25 ? order.originCrmTitle.substring(0, 25) + '...' : order.originCrmTitle}
                          </span>
                        )}
                        {order.soldInNegative && (
                          <span
                            onClick={goToNegativeInventoryMonitor}
                            className="inline-block mt-1 ml-1 text-[10px] font-sans bg-rose-100 text-rose-800 font-black px-1.5 py-0.5 rounded border border-rose-300 cursor-pointer hover:bg-rose-200"
                            title="Orden facturada con SKU(s) en negativo — clic para ver indicador de regularización en Inventario [3]"
                          >
                            ⚠️ En Negativo
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-800">{order.clientName}</div>
                        <div className="text-xs text-gray-400 font-mono">{order.clientCode}</div>
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-600">
                        <div className="font-semibold text-gray-700">{order.paymentTerms}</div>
                        {order.paymentMethod && order.paymentMethod !== 'Por Definir' && (
                          <span className="inline-block mt-0.5 px-1.5 py-0.2 text-[10px] font-bold rounded bg-slate-100 text-slate-700 border border-slate-200">
                            {order.paymentMethod === 'Efectivo' ? '💵 Efectivo' :
                             order.paymentMethod === 'Tarjeta POS' ? '💳 Tarjeta POS' :
                             order.paymentMethod === 'Transferencia' ? '🏦 Transf' :
                             order.paymentMethod === 'Cheque' ? '📝 Cheque' : order.paymentMethod}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right font-mono font-bold text-gray-900">
                        ${order.total.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {order.isInvoiced ? (
                          <span className="inline-block px-2.5 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            ✓ {order.invoiceCode}
                          </span>
                        ) : (
                          <span className="inline-block px-2.5 py-0.5 rounded text-xs font-semibold bg-gray-100 text-gray-500">
                            No Facturada
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1.5 flex-wrap">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="px-2.5 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded"
                          >
                            Detalle
                          </button>

                          {/* Botón de Impresión de Ticket / Factura */}
                          <button
                            onClick={() => setPrintOrder(order)}
                            className="px-2.5 py-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-bold rounded shadow-2xs transition flex items-center gap-1"
                            title="Ver e Imprimir Ticket Térmico / Factura"
                          >
                            <span>🖨️</span> Ticket
                          </button>

                          {order.status === 'Cotización' && (
                            <button
                              onClick={() => handleConfirmOrder(order.orderCode)}
                              className="px-2.5 py-1 text-xs bg-[#006EAD] hover:bg-[#005587] text-white font-bold rounded shadow-sm transition"
                              title="Pasa la orden a WMS para picking y empaque"
                            >
                              ⚡ Confirmar ➔ WMS
                            </button>
                          )}

                          {order.status !== 'Cotización' && order.status !== 'Entregado' && order.status !== 'Cancelada' && (
                            order.deliveryMode === 'logistica' ? (
                              order.status === 'Listo para Despacho' ? (
                                <button
                                  onClick={() => navigate(`/app/logistica?order=${encodeURIComponent(order.orderCode)}`)}
                                  className="px-2.5 py-1 text-xs bg-blue-600 hover:bg-blue-700 text-white font-bold rounded shadow-sm transition"
                                  title="Seguimiento de envío a domicilio en Módulo Logística [7]"
                                >
                                  🚚 Ver en Logística ➔
                                </button>
                              ) : (
                                <button
                                  onClick={() => navigate('/app/wms')}
                                  className="px-2.5 py-1 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded shadow-sm transition"
                                  title="Completar picking y liberación a Logística en Módulo WMS [17]"
                                >
                                  📦 Surtir en WMS ➔
                                </button>
                              )
                            ) : (
                              <button
                                onClick={() => handleCompleteDelivery(order.orderCode)}
                                className="px-2.5 py-1 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded shadow-sm transition"
                                title={order.deliveryMode === 'mostrador'
                                  ? 'Confirmar entrega presencial al cliente en Mostrador / Sucursal'
                                  : 'Confirmar que el cliente retiró los bultos en Rampa de Bodega'}
                              >
                                {order.deliveryMode === 'mostrador' ? '✓ Entregar en Sucursal' : '✓ Entrega Bodega'}
                              </button>
                            )
                          )}

                          {!order.isInvoiced && order.status !== 'Cancelada' && (
                            <button
                              onClick={() => handleInvoiceOrder(order.orderCode)}
                              className="px-2.5 py-1 text-xs bg-purple-600 hover:bg-purple-700 text-white font-bold rounded shadow-sm transition"
                              title="Genera factura y la registra en Cuentas por Cobrar"
                            >
                              🧾 Facturar ➔ CxC
                            </button>
                          )}

                          {/* Botón Cancelar / Anular Orden */}
                          {order.status !== 'Cancelada' && !order.isInvoiced && (
                            <button
                              onClick={() => handleCancelOrder(order.orderCode)}
                              className="px-2 py-1 text-xs bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded transition"
                              title="Anular orden y cancelar tarea asociada en WMS"
                            >
                              ✕ Anular
                            </button>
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

        {/* Modal Crear Orden */}
        {createModalOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540]">Crear Nueva Cotización / Orden de Venta</h3>
                  <p className="text-xs text-gray-500">Integrada en tiempo real con Business Partners e Inventario por Sucursal</p>
                </div>
                <button type="button" onClick={closeCreateModal} className="text-gray-400 hover:text-gray-600 text-xl font-bold cursor-pointer">✕</button>
              </div>

              <form onSubmit={handleCreateOrder} className="space-y-4 text-sm">
                {/* SELECTOR DE SUCURSAL DE VENTA / INVENTARIO EN VIVO */}
                <div className="p-3 bg-indigo-50/80 border border-indigo-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-extrabold text-indigo-950 uppercase mb-1 flex items-center gap-1.5">
                      <span>🏢</span>
                      <span>Sucursal de Venta / Existencias en Vivo</span>
                    </label>
                    <select
                      value={selectedBranch}
                      onChange={(e) => handleBranchChange(e.target.value)}
                      className="w-full px-3 py-2 border-2 border-indigo-300 bg-white rounded-lg text-gray-900 font-bold text-xs focus:outline-none focus:border-indigo-600 shadow-2xs"
                    >
                      {branches.map(b => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>
                  <div className="bg-white border border-indigo-200 rounded-lg px-3 py-2 text-xs shrink-0 shadow-2xs">
                    <div className="text-[10px] font-bold uppercase text-indigo-700">Existencias Actuales Sucursal</div>
                    <div className="font-extrabold text-[#0A2540] mt-0.5">
                      {branchInventorySummary.skusWithStock}/{branchInventorySummary.totalSkus} SKUs con stock
                    </div>
                    <div className="text-[11px] text-emerald-700 font-mono font-bold">
                      {branchInventorySummary.totalUnits.toLocaleString('es-MX')} uds disponibles
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* BUSCADOR PREDICTIVO DE CLIENTE (BUSINESS PARTNER) */}
                  <div ref={partnerContainerRef} className="relative">
                    <div className="flex items-center justify-between gap-2 mb-1 min-h-[20px]">
                      <label className="block text-xs font-bold text-gray-700 uppercase">
                        Cliente (Business Partner)
                      </label>
                      {selectedPartner && (
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border truncate max-w-[160px] ${
                          String(selectedPartner.type || '').toLowerCase().includes('cliente')
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}>
                          {selectedPartner.code} • {selectedPartner.type}
                        </span>
                      )}
                    </div>

                    {/* Botón selector del cliente actual (al hacer clic abre el buscador) */}
                    <button
                      type="button"
                      onClick={() => {
                        if (partnerDropdownOpen) {
                          setPartnerDropdownOpen(false);
                          setPartnerSearchQuery('');
                        } else {
                          setPartnerSearchQuery('');
                          setPartnerActiveIndex(0);
                          setPartnerDropdownOpen(true);
                        }
                      }}
                      onKeyDown={handlePartnerTriggerKeyDown}
                      title={selectedPartner ? `${selectedPartner.name} (${selectedPartner.code}) - ${selectedPartner.type}` : 'Haga clic para buscar y seleccionar cliente'}
                      className={`w-full px-3 py-2 border rounded-lg text-left transition flex items-center justify-between gap-2 cursor-pointer ${
                        partnerDropdownOpen
                          ? 'border-blue-600 ring-2 ring-blue-500/20 bg-blue-50/30 text-gray-900'
                          : 'border-gray-300 bg-white text-gray-800 hover:border-blue-400'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0 flex-1">
                        <span className="text-gray-400 text-xs shrink-0">🔎</span>
                        <span className="text-xs sm:text-sm font-semibold truncate">
                          {selectedPartner
                            ? selectedPartner.name
                            : 'Haga clic para buscar cliente...'}
                        </span>
                      </span>
                      <span className="text-gray-500 text-xs shrink-0">
                        {partnerDropdownOpen ? '▴' : '▾'}
                      </span>
                    </button>

                    {/* Desplegable con buscador dedicado y coincidencias en tiempo real */}
                    {partnerDropdownOpen && (
                      <div className="absolute left-0 top-full mt-1.5 w-full sm:w-[460px] max-w-[calc(100vw-3rem)] bg-white border-2 border-blue-500 rounded-xl shadow-2xl z-50 overflow-hidden">
                        {/* Caja de búsqueda dedicada (se desmonta al cerrar, nunca se reabre sola) */}
                        <div className="p-2.5 bg-blue-50/70 border-b border-blue-200">
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-500 text-xs pointer-events-none">
                              🔎
                            </span>
                            <input
                              ref={partnerInputRef}
                              type="text"
                              autoComplete="off"
                              value={partnerSearchQuery}
                              onChange={(e) => {
                                setPartnerSearchQuery(e.target.value);
                                setPartnerActiveIndex(0);
                              }}
                              onKeyDown={handlePartnerKeyDown}
                              placeholder="Escriba una o varias letras para buscar cliente..."
                              className="w-full pl-8 pr-8 py-2 bg-white border-2 border-blue-400 focus:border-blue-600 rounded-lg text-xs font-semibold text-gray-900 placeholder-gray-400 focus:outline-none shadow-2xs"
                            />
                            {partnerSearchQuery && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPartnerSearchQuery('');
                                  setPartnerActiveIndex(0);
                                  partnerInputRef.current?.focus();
                                }}
                                title="Limpiar texto"
                                className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 text-xs font-bold cursor-pointer"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Cabecera con contador y filtro rápido */}
                        <div className="px-3 py-1.5 bg-slate-50 border-b border-gray-200 flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-bold text-slate-600 truncate">
                            {partnerSearchQuery.trim()
                              ? `Coincidencias para "${partnerSearchQuery.trim()}" (${filteredPartners.length})`
                              : `Seleccione un cliente (${filteredPartners.length})`}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPartnerFilterOnlyClients(false);
                                setPartnerActiveIndex(0);
                                partnerInputRef.current?.focus();
                              }}
                              className={`px-2 py-0.5 rounded font-bold transition cursor-pointer ${
                                !partnerFilterOnlyClients
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-100'
                              }`}
                            >
                              Todos ({partners.length})
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPartnerFilterOnlyClients(true);
                                setPartnerActiveIndex(0);
                                partnerInputRef.current?.focus();
                              }}
                              className={`px-2 py-0.5 rounded font-bold transition cursor-pointer ${
                                partnerFilterOnlyClients
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-100'
                              }`}
                            >
                              Solo Clientes ({clientOnlyCount})
                            </button>
                          </div>
                        </div>

                        {/* Lista de coincidencias */}
                        <div className="max-h-60 overflow-y-auto divide-y divide-gray-100">
                          {filteredPartners.length === 0 ? (
                            <div className="p-4 text-center text-xs text-gray-500 space-y-2">
                              <div>
                                No se encontraron clientes con <strong>"{partnerSearchQuery}"</strong>
                                {partnerFilterOnlyClients ? ' en "Solo Clientes"' : ''}.
                              </div>
                              <div className="flex items-center justify-center gap-2">
                                {partnerSearchQuery && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setPartnerSearchQuery('');
                                      partnerInputRef.current?.focus();
                                    }}
                                    className="px-2.5 py-1 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold border border-blue-200 cursor-pointer"
                                  >
                                    Limpiar texto
                                  </button>
                                )}
                                {partnerFilterOnlyClients && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setPartnerFilterOnlyClients(false);
                                      partnerInputRef.current?.focus();
                                    }}
                                    className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold border border-slate-300 cursor-pointer"
                                  >
                                    Buscar en Todos
                                  </button>
                                )}
                              </div>
                            </div>
                          ) : (
                            filteredPartners.map((p, idx) => {
                              const isSelected = p.code === selectedPartnerCode;
                              const isActive = idx === partnerActiveIndex;
                              const isClientType = String(p.type || '').toLowerCase().includes('cliente');
                              return (
                                <button
                                  key={p.code}
                                  type="button"
                                  onMouseEnter={() => setPartnerActiveIndex(idx)}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleSelectPartner(p);
                                  }}
                                  className={`w-full text-left px-3 py-2.5 transition flex items-start justify-between gap-2 cursor-pointer ${
                                    isActive
                                      ? 'bg-blue-50'
                                      : isSelected
                                      ? 'bg-emerald-50/60'
                                      : 'hover:bg-slate-50'
                                  }`}
                                >
                                  <div className="min-w-0 flex-1">
                                    <div className="text-xs font-bold text-gray-900 leading-snug">
                                      {highlightPartnerMatch(p.name, partnerSearchQuery)}
                                    </div>
                                    <div className="flex items-center flex-wrap gap-1.5 mt-0.5 text-[10px] text-gray-500">
                                      <span className="font-mono font-bold text-blue-900 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-200">
                                        {highlightPartnerMatch(p.code, partnerSearchQuery)}
                                      </span>
                                      <span className={`font-bold px-1.5 py-0.2 rounded border ${
                                        isClientType
                                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                          : 'bg-gray-100 text-gray-600 border-gray-200'
                                      }`}>
                                        {p.type}
                                      </span>
                                      {p.taxId && (
                                        <span className="font-mono text-gray-400">
                                          NIT: {highlightPartnerMatch(p.taxId, partnerSearchQuery)}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  {isSelected && (
                                    <span className="shrink-0 text-[10px] font-extrabold text-emerald-700 bg-emerald-100 border border-emerald-300 px-1.5 py-0.5 rounded-full">
                                      ✓ Actual
                                    </span>
                                  )}
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center mb-1 min-h-[20px]">
                      <label className="block text-xs font-bold text-gray-700 uppercase">Condiciones de Pago</label>
                    </div>
                    <select
                      value={paymentTerms}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPaymentTerms(val);
                        if (val.includes('Crédito')) {
                          setPaymentMethod('Crédito en Cuenta');
                        } else {
                          setPaymentMethod('Efectivo');
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:border-blue-600"
                    >
                      <option value="Contado / Anticipado">Contado / Anticipado</option>
                      <option value="Crédito 15 días">Crédito 15 días</option>
                      <option value="Crédito 30 días">Crédito 30 días</option>
                    </select>
                  </div>
                </div>

                {/* REGISTRO DE MEDIO DE PAGO EN CAJA */}
                {paymentTerms === 'Contado / Anticipado' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-emerald-50/70 border border-emerald-300 rounded-xl">
                    <div>
                      <label className="block text-xs font-extrabold text-emerald-950 uppercase mb-1 flex items-center gap-1.5">
                        <span>💳</span>
                        <span>Medio de Pago en Caja</span>
                      </label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-full px-3 py-2 border border-emerald-300 bg-white rounded-lg text-gray-900 font-bold text-xs focus:outline-none focus:border-emerald-600 shadow-2xs"
                      >
                        <option value="Efectivo">💵 Efectivo (Cash USD)</option>
                        <option value="Tarjeta POS">💳 Tarjeta Débito / Crédito (POS)</option>
                        <option value="Transferencia">🏦 Transferencia Bancaria Directa</option>
                        <option value="Cheque">📝 Cheque Certificado</option>
                      </select>
                    </div>

                    {paymentMethod === 'Efectivo' ? (
                      <div>
                        <label className="block text-xs font-extrabold text-emerald-950 uppercase mb-1">
                          Efectivo Recibido ($ USD)
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            inputMode="decimal"
                            placeholder={`Monto (ej: $${totalCalc})`}
                            value={amountReceived}
                            onChange={(e) => {
                              let clean = e.target.value.replace(/[^0-9.]/g, '');
                              const parts = clean.split('.');
                              if (parts.length > 2) clean = parts[0] + '.' + parts.slice(1).join('');
                              setAmountReceived(clean);
                            }}
                            className="w-full px-3 py-2 border border-emerald-300 rounded-lg text-xs font-mono font-bold bg-white text-gray-900 focus:outline-none focus:border-emerald-600 shadow-2xs"
                          />
                          {numericAmountReceived >= totalCalc && numericAmountReceived > 0 && (
                            <div className="px-2.5 py-1.5 bg-emerald-700 text-white rounded-lg text-xs font-mono font-black whitespace-nowrap shadow-xs animate-fadeIn">
                              Vuelto: ${changeToGive.toFixed(2)}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center text-xs text-emerald-800 font-semibold pt-4">
                        <span>✓ Cobro registrado por el importe exacto (${totalCalc.toLocaleString('es-MX', { minimumFractionDigits: 2 })} USD).</span>
                      </div>
                    )}
                  </div>
                )}

                {/* SELECTOR DE MODALIDAD DE DESPACHO Y DESTINO */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3 bg-gradient-to-r from-blue-50/60 to-indigo-50/60 border border-blue-200/80 rounded-xl">
                  <div>
                    <label className="block text-xs font-extrabold text-[#0A2540] uppercase mb-1 flex items-center gap-1.5">
                      <span>⚡</span>
                      <span>Modalidad de Despacho</span>
                    </label>
                    <select
                      value={deliveryMode}
                      onChange={(e) => handleDeliveryModeChange(e.target.value)}
                      className="w-full px-3 py-2 border-2 border-blue-300 bg-white rounded-lg text-gray-900 font-bold text-xs focus:outline-none focus:border-blue-600 shadow-xs"
                    >
                      <option value="logistica">🚚 Envío por Logística (Flujo B2B / Camión a Domicilio)</option>
                      <option value="mostrador">🏪 Entrega Inmediata en Caja / Mostrador (Supermercado / Retail)</option>
                      <option value="mixto">📦 Despacho Mixto (Menudeo en Caja + Bultos en Rampa Bodega)</option>
                      <option value="rampa_bodega">🏭 Entregar en Rampa de Bodega (Retiro Total en Bodega)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1 flex items-center justify-between gap-2">
                      <span>
                        {deliveryMode === 'mostrador' 
                          ? 'Punto de Entrega Física' 
                          : deliveryMode === 'mixto'
                          ? 'Punto de Entrega Física (Bodega Sucursal)'
                          : deliveryMode === 'rampa_bodega'
                          ? 'Punto de Entrega Física (Rampa de Bodega)'
                          : 'Dirección de Entrega (A Domicilio)'}
                      </span>
                      {deliveryMode === 'mostrador' && (
                        <span className="text-[10px] normal-case bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold border border-emerald-200">
                          🔒 Fijo Mostrador / Caja
                        </span>
                      )}
                      {deliveryMode === 'mixto' && (
                        <span className="text-[10px] normal-case bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded font-bold border border-amber-300">
                          📦 Rampa Bodega (WMS)
                        </span>
                      )}
                      {deliveryMode === 'rampa_bodega' && (
                        <span className="text-[10px] normal-case bg-indigo-100 text-indigo-900 px-1.5 py-0.5 rounded font-bold border border-indigo-300">
                          🏭 Rampa de Bodega (WMS)
                        </span>
                      )}
                    </label>
                    <input
                      type="text"
                      required
                      readOnly={deliveryMode === 'mostrador'}
                      value={deliveryMode === 'mostrador' ? getMostradorPoint(selectedBranch) : deliveryAddress}
                      onChange={(e) => {
                        if (deliveryMode !== 'mostrador') setDeliveryAddress(e.target.value);
                      }}
                      placeholder={
                        deliveryMode === 'mostrador' 
                          ? 'Mostrador / Caja' 
                          : deliveryMode === 'mixto'
                          ? 'Entrega de Menudeo en Caja y Bultos en Rampa Bodega'
                          : deliveryMode === 'rampa_bodega'
                          ? 'Entrega en Rampa de Bodega'
                          : 'Sin dirección en Business Partners — digite la dirección de entrega aquí...'
                      }
                      className={`w-full px-3 py-2 border rounded-lg text-xs focus:outline-none ${
                        deliveryMode === 'mostrador'
                          ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950 font-bold cursor-not-allowed'
                          : deliveryMode === 'mixto'
                          ? 'border-amber-300 bg-amber-50/40 text-amber-950 font-semibold focus:border-amber-600'
                          : deliveryMode === 'rampa_bodega'
                          ? 'border-indigo-300 bg-indigo-50/50 text-indigo-950 font-semibold focus:border-indigo-600'
                          : 'border-gray-300 bg-white text-gray-800 focus:border-blue-600'
                      }`}
                    />
                    {deliveryMode === 'logistica' && !deliveryAddress.trim() && (
                      <p className="text-[10px] text-amber-700 font-semibold mt-1">
                        💡 Este cliente no tiene dirección registrada en Business Partners; puede digitarla directamente aquí.
                      </p>
                    )}
                  </div>

                  {deliveryMode === 'mostrador' && (
                    <div className="col-span-full text-[11px] bg-emerald-50 border border-emerald-300 text-emerald-900 font-semibold px-3 py-2 rounded-lg flex items-center gap-2">
                      <span className="text-base">🏪</span>
                      <span>
                        <strong>Modalidad Supermercado / Retail activada:</strong> El punto de entrega permanece fijo en <strong>Mostrador / Caja ({selectedBranch})</strong>. Los artículos se entregan en el acto al cliente y se rebajan del inventario de la sucursal con estado <strong>«Entregado»</strong>.
                      </span>
                    </div>
                  )}

                  {deliveryMode === 'mixto' && (
                    <div className="col-span-full text-[11px] bg-amber-50 border border-amber-300 text-amber-900 font-semibold px-3 py-2 rounded-lg flex items-center gap-2">
                      <span className="text-base">📦</span>
                      <span>
                        <strong>Modalidad Despacho Mixto activada:</strong> El menudeo se entrega en caja y los bultos mayores se envían directamente a la pantalla de <strong>Bodega / WMS ({selectedBranch})</strong> como <strong>«Entrega de Menudeo en Caja y Bultos en Rampa Bodega»</strong> (NO se envía a despacho a domicilio).
                      </span>
                    </div>
                  )}

                  {deliveryMode === 'rampa_bodega' && (
                    <div className="col-span-full text-[11px] bg-indigo-50 border border-indigo-300 text-indigo-950 font-semibold px-3 py-2 rounded-lg flex items-center gap-2">
                      <span className="text-base">🏭</span>
                      <span>
                        <strong>Modalidad Entregar en Rampa de Bodega activada:</strong> El <strong>100% de los artículos de la orden</strong> se envía directamente a <strong>Bodega / WMS ({selectedBranch})</strong> para ser alistados y entregados al cliente en la <strong>Rampa de Bodega</strong> (NO se envía a despacho a domicilio). El stock se rebaja en Kardex y el ticket genera el <em>Vale de Retiro en Rampa</em>.
                      </span>
                    </div>
                  )}
                </div>

                {/* BUSCADOR RÁPIDO DE CATÁLOGO (SKU / DESCRIPCIÓN) CON PESTAÑAS */}
                <div className="bg-slate-50 border-2 border-blue-200/80 rounded-xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="text-base">🏷️</span>
                      <span className="text-xs font-black text-[#0A2540] uppercase tracking-wide">
                        Buscar Producto en Catálogo (SKU / Descripción)
                      </span>
                      <span className="text-[10px] bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded-full border border-indigo-200">
                        🏢 Stock: {selectedBranch}
                      </span>
                    </div>

                    {/* Pestañas de Filtro Rápido */}
                    <div className="flex items-center gap-1 text-[11px]">
                      {[
                        { id: 'Todas', label: 'Todos' },
                        { id: 'Producto Terminado', label: 'Terminados (PT)' },
                        { id: 'Materia Prima', label: 'Insumos (MP)' }
                      ].map(tab => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setSearchCategory(tab.id)}
                          className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                            searchCategory === tab.id
                              ? 'bg-blue-600 text-white shadow-xs'
                              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-300'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Input de Búsqueda Instantánea */}
                  <div className="relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="🔍 Escriba una letra o número (ej: P, 1, 01, PROD, Insumo, PT)..."
                      className="w-full pl-9 pr-8 py-2 bg-white border-2 border-blue-300 focus:border-blue-600 rounded-lg text-xs font-semibold text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400/30 transition-all shadow-xs"
                    />
                    <span className="absolute left-3 top-2.5 text-gray-400 text-xs">🔎</span>
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-2 text-gray-400 hover:text-gray-700 text-xs font-bold bg-gray-100 hover:bg-gray-200 rounded-full w-5 h-5 flex items-center justify-center"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* Notificación de Producto Agregado / Alerta */}
                  {searchNotification && (
                    <div className={`text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 animate-fadeIn border ${
                      searchNotification.startsWith('⚠️')
                        ? 'bg-rose-50 border-rose-300 text-rose-800'
                        : 'bg-emerald-100 border-emerald-300 text-emerald-800'
                    }`}>
                      <span>{searchNotification}</span>
                    </div>
                  )}

                  {/* Resultados Encontrados por Letra / Número */}
                  {filteredCatalog.length > 0 && (
                    <div className="bg-white border border-blue-200 rounded-lg p-1.5 max-h-52 overflow-y-auto divide-y divide-gray-100 shadow-xs">
                      <div className="text-[10px] text-gray-400 uppercase font-bold px-2 py-1 flex justify-between bg-slate-50/50 rounded">
                        <span>{searchQuery ? `Resultados para "${searchQuery}" (${filteredCatalog.length})` : `Catálogo en ${selectedBranch} (${filteredCatalog.length} productos)`}</span>
                        <span className="text-blue-600 font-black">Haga clic o pulse "+ Agregar"</span>
                      </div>
                      {filteredCatalog.map(p => {
                        const branchQty = getItemBranchStock(p, selectedBranch);
                        const totalQty = Number(p.stock) || 0;
                        const minThreshold = Number(p.minStock) || 10;
                        const inOrderQty = stockValidation.requestedBySku.get(String(p.sku || '').trim().toUpperCase()) || 0;
                        const otherBranches = getOtherBranchesStock(p, selectedBranch);
                        const outOfStock = branchQty <= 0;
                        const atLimit = !outOfStock && inOrderQty >= branchQty;
                        const lowStock = !outOfStock && branchQty <= Math.max(3, Math.ceil(minThreshold * 0.35));

                        return (
                          <div
                            key={p.sku}
                            onClick={() => handleAddCatalogItem(p)}
                            className={`p-2 rounded-md transition-colors flex items-center justify-between gap-3 group ${
                              outOfStock && !effectiveAllowNegative
                                ? 'bg-rose-50/40 hover:bg-rose-50/80 cursor-not-allowed'
                                : outOfStock && effectiveAllowNegative
                                ? 'bg-amber-50/40 hover:bg-amber-50/90 cursor-pointer'
                                : 'hover:bg-blue-50/80 cursor-pointer'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className={`font-mono font-black text-xs px-2 py-0.5 rounded border shrink-0 ${
                                outOfStock && !effectiveAllowNegative
                                  ? 'text-rose-800 bg-rose-100 border-rose-200'
                                  : outOfStock && effectiveAllowNegative
                                  ? 'text-amber-900 bg-amber-100 border-amber-300'
                                  : 'text-blue-900 bg-blue-100 border-blue-200'
                              }`}>
                                {p.sku}
                              </span>
                              <div className="min-w-0">
                                <p className="font-bold text-xs text-gray-800 truncate group-hover:text-blue-700 transition-colors">
                                  {p.name}
                                </p>
                                <div className="flex items-center flex-wrap gap-1.5 text-[10px] text-gray-500 mt-0.5">
                                  <span className="bg-gray-100 px-1.5 py-0.2 rounded text-gray-600 font-semibold">{p.category}</span>
                                  <span>•</span>
                                  <span className={`font-bold px-1.5 py-0.2 rounded border ${
                                    branchQty < 0
                                      ? 'bg-rose-600 text-white border-rose-700'
                                      : outOfStock
                                      ? 'bg-rose-100 text-rose-800 border-rose-300'
                                      : lowStock
                                      ? 'bg-amber-100 text-amber-800 border-amber-300'
                                      : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  }`}>
                                    {branchQty < 0
                                      ? `🔴 Negativo en sucursal (${branchQty} ${p.unit || 'uds'})`
                                      : outOfStock
                                      ? `Sin stock en sucursal (0 ${p.unit || 'uds'})`
                                      : `Sucursal: ${branchQty} ${p.unit || 'uds'}`}
                                  </span>
                                  {totalQty !== branchQty && (
                                    <span className="text-[10px] text-slate-500 font-medium">
                                      (Total red: {totalQty})
                                    </span>
                                  )}
                                  {inOrderQty > 0 && (
                                    <span className="bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.2 rounded font-bold">
                                      En orden: {inOrderQty}
                                    </span>
                                  )}
                                </div>
                                {outOfStock && otherBranches.length > 0 && (
                                  <div className="text-[10px] text-indigo-700 font-semibold mt-0.5">
                                    Disponible en: {otherBranches.map(ob => `${ob.branch.split(' (')[0]} (${ob.stock})`).join(', ')}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <div className="text-right">
                                <span className="text-[10px] text-gray-400 block leading-tight">Precio Ref:</span>
                                <span className="font-mono font-extrabold text-xs text-gray-900">
                                  ${(p.price || Math.round((p.unitCost || 1200) * 1.35) || 1850).toLocaleString('es-MX')} USD
                                </span>
                              </div>
                              <button
                                type="button"
                                disabled={!effectiveAllowNegative && (outOfStock || atLimit)}
                                onClick={(e) => { e.stopPropagation(); handleAddCatalogItem(p); }}
                                title={
                                  outOfStock && !effectiveAllowNegative
                                    ? `Sin existencias disponibles en ${selectedBranch} (active Venta en Negativo para agregar)`
                                    : atLimit && !effectiveAllowNegative
                                    ? `Ya agregó el máximo disponible (${branchQty}) en ${selectedBranch}`
                                    : (outOfStock || atLimit) && effectiveAllowNegative
                                    ? 'Agregar en negativo (pendiente de ingreso de compra)'
                                    : 'Agregar a la orden'
                                }
                                className={`px-2.5 py-1 text-xs font-bold rounded shadow-xs transition-transform whitespace-nowrap ${
                                  (outOfStock || atLimit) && effectiveAllowNegative
                                    ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 active:scale-95 cursor-pointer'
                                    : outOfStock
                                    ? 'bg-rose-100 text-rose-600 border border-rose-200 cursor-not-allowed'
                                    : atLimit
                                    ? 'bg-amber-100 text-amber-700 border border-amber-200 cursor-not-allowed'
                                    : 'bg-blue-600 hover:bg-blue-700 text-white active:scale-95 cursor-pointer'
                                }`}
                              >
                                {(outOfStock || atLimit) && effectiveAllowNegative
                                  ? '⚠️ + En Negativo'
                                  : outOfStock
                                  ? 'Sin stock'
                                  : atLimit
                                  ? 'Tope stock'
                                  : '+ Agregar'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {searchQuery && filteredCatalog.length === 0 && (
                    <div className="bg-white border border-dashed border-gray-300 rounded-lg p-3 text-center text-xs text-gray-500">
                      No se encontraron productos con "{searchQuery}". Puede dar de alta la partida manualmente abajo.
                    </div>
                  )}
                </div>

                {/* Datalists para Autocompletado Nativo en las partidas */}
                <datalist id="inventory-sku-datalist">
                  {inventoryCatalog.map(c => (
                    <option key={c.sku} value={c.sku}>{c.name} — Stock {selectedBranch}: {getItemBranchStock(c, selectedBranch)} {c.unit}</option>
                  ))}
                </datalist>
                <datalist id="inventory-desc-datalist">
                  {inventoryCatalog.map(c => (
                    <option key={c.sku} value={c.name}>{c.sku} — Stock {selectedBranch}: {getItemBranchStock(c, selectedBranch)} {c.unit}</option>
                  ))}
                </datalist>

                {/* Ítems */}
                <div>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 mb-2">
                    <div>
                      <div className="flex items-center flex-wrap gap-2">
                        <label className="text-xs font-bold text-gray-700 uppercase">
                          Partidas de la Orden ({items.length})
                        </label>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                          Existencias verificadas en: {selectedBranch}
                        </span>
                      </div>
                      {deliveryMode === 'mixto' && (
                        <p className="text-[11px] text-amber-800 font-semibold mt-0.5">
                          💡 En cada fila puede hacer clic en <strong>[🏪 Caja]</strong> o <strong>[📦 Bodega]</strong> si el producto no está en mostrador y el cliente debe recogerlo en bodega.
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleAddItem}
                      className="text-xs text-[#006EAD] hover:underline font-bold self-start sm:self-auto cursor-pointer"
                    >
                      + Agregar Fila Manual
                    </button>
                  </div>

                  <div className="space-y-2 border border-gray-200 rounded-lg p-3 bg-gray-50 max-h-64 overflow-y-auto">
                    {items.length === 0 ? (
                      <div className="py-6 text-center text-xs text-gray-500 border border-dashed border-gray-300 rounded-lg bg-white">
                        <div className="text-lg mb-1">🛒</div>
                        <p className="font-semibold text-gray-700">No hay partidas agregadas a esta orden.</p>
                        <p className="text-[11px] text-gray-400 mt-0.5">
                          Seleccione productos en el buscador superior o pulse <strong>"+ Agregar Fila Manual"</strong>.
                        </p>
                      </div>
                    ) : (
                      items.map((it, idx) => {
                        const loc = it.dispatchLocation || ((it.description && it.description.toLowerCase().includes('rollo')) ? 'Bodega' : 'Caja');
                        const st = stockValidation.lineStates[idx] || {};
                        const isRowError = Boolean(st.isInsufficient || st.emptySku);
                        return (
                          <div
                            key={idx}
                            className={`rounded-lg border p-2.5 shadow-2xs space-y-2 transition-colors ${
                              isRowError
                                ? 'bg-rose-50/70 border-rose-400'
                                : 'bg-white border-gray-200'
                            }`}
                          >
                            <div className="flex flex-wrap md:flex-nowrap gap-2 items-center text-xs">
                              {/* SKU */}
                              <input
                                type="text"
                                list="inventory-sku-datalist"
                                placeholder="SKU"
                                value={it.sku}
                                onChange={(e) => handleItemChange(idx, 'sku', e.target.value)}
                                className={`w-28 px-2 py-1.5 border rounded bg-white font-mono font-bold shrink-0 ${
                                  st.emptySku || st.notFound ? 'border-rose-500 text-rose-800' : 'border-gray-300 text-blue-900'
                                }`}
                              />

                              {/* Descripción */}
                              <input
                                type="text"
                                list="inventory-desc-datalist"
                                placeholder="Descripción"
                                value={it.description}
                                onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                                className="flex-1 min-w-[130px] px-2 py-1.5 border border-gray-300 rounded bg-white"
                              />

                              {/* BOTÓN INTERACTIVO DEL CAJERO: CAJA VS BODEGA */}
                              {deliveryMode === 'mixto' && (
                                <button
                                  type="button"
                                  onClick={() => toggleDispatchLocation(idx)}
                                  title="Haga clic si el producto no está en piso de venta y el cliente debe retirarlo en bodega"
                                  className={`px-2 py-1.5 rounded-md font-bold text-[11px] border shrink-0 transition-all flex items-center gap-1 cursor-pointer ${
                                    loc === 'Bodega'
                                      ? 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200'
                                      : 'bg-emerald-100 text-emerald-900 border-emerald-300 hover:bg-emerald-200'
                                  }`}
                                >
                                  <span>{loc === 'Bodega' ? '📦 Bodega' : '🏪 Caja'}</span>
                                  <span className="text-[9px] text-gray-500 font-normal underline">cambiar</span>
                                </button>
                              )}

                              {/* Cantidad */}
                              <div className="w-20 shrink-0">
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
                                  className={`w-full px-2 py-1.5 border rounded font-mono text-right ${
                                    st.isInsufficient && !st.emptySku
                                      ? 'border-rose-500 bg-rose-50 text-rose-800 font-extrabold ring-1 ring-rose-300'
                                      : 'border-gray-300 bg-white'
                                  }`}
                                />
                              </div>

                              {/* Precio */}
                              <div className="w-20 shrink-0">
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  placeholder="P. Unit"
                                  value={it.unitPrice}
                                  onFocus={(e) => e.target.select()}
                                  onBlur={() => {
                                    if (it.unitPrice === '' || Number(it.unitPrice) < 0) {
                                      handleItemChange(idx, 'unitPrice', '0');
                                    }
                                  }}
                                  onChange={(e) => handleItemChange(idx, 'unitPrice', e.target.value)}
                                  className="w-full px-2 py-1.5 border border-gray-300 rounded bg-white font-mono text-right"
                                />
                              </div>

                              {/* Subtotal */}
                              <div className="w-20 text-right font-mono font-bold text-gray-700 text-xs shrink-0">
                                ${((Number(it.quantity) || 0) * (Number(it.unitPrice) || 0)).toLocaleString('es-MX')}
                              </div>

                              {/* Eliminar */}
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(idx)}
                                className="text-red-500 hover:text-red-700 font-bold px-1 text-center shrink-0 cursor-pointer"
                                title="Eliminar partida"
                              >
                                ✕
                              </button>
                            </div>

                            {/* BARRA DE EXISTENCIAS ACTUALES DE LA SUCURSAL POR PARTIDA */}
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-gray-200/70 text-[11px]">
                              {st.emptySku ? (
                                <span className="text-rose-700 font-bold">
                                  ⚠️ Ingrese o seleccione un SKU válido del catálogo para verificar existencias en {selectedBranch}.
                                </span>
                              ) : st.isService ? (
                                <span className="text-indigo-700 font-semibold">
                                  🛠️ Servicio (no requiere inventario físico en sucursal).
                                </span>
                              ) : st.notFound ? (
                                <span className="text-rose-700 font-bold">
                                  ❌ SKU "{it.sku}" no registrado en el inventario de {selectedBranch} (0 existencias disponibles).
                                </span>
                              ) : st.isInsufficient ? (
                                <div className="flex flex-wrap items-center justify-between gap-2 w-full">
                                  <div className={effectiveAllowNegative ? 'text-amber-900 font-bold' : 'text-rose-800 font-bold'}>
                                    {effectiveAllowNegative ? (
                                      <>
                                        ⚠️ Venta en negativo autorizada en <span className="underline">{selectedBranch}</span>: solicita <span className="font-mono">{st.requestedForSku.toLocaleString('es-MX')}</span>, existencia actual: <span className="font-mono">{st.availableInBranch.toLocaleString('es-MX')} {st.unit}</span> → quedará en <span className="font-mono text-rose-700 font-black">{st.remainingAfter.toLocaleString('es-MX')} {st.unit}</span> (marcado para ajuste al ingresar compra).
                                      </>
                                    ) : (
                                      <>
                                        ⚠️ Inventario insuficiente en <span className="underline">{selectedBranch}</span>: solicita <span className="font-mono">{st.requestedForSku.toLocaleString('es-MX')}</span>, existencia actual: <span className="font-mono">{st.availableInBranch.toLocaleString('es-MX')} {st.unit}</span> (faltan <span className="font-mono">{st.missing.toLocaleString('es-MX')}</span>).
                                      </>
                                    )}
                                  </div>
                                  <div className="flex items-center flex-wrap gap-1.5">
                                    {st.availableInBranch > 0 && !effectiveAllowNegative && (
                                      <button
                                        type="button"
                                        onClick={() => handleAdjustLineToMaxStock(idx, st.availableInBranch)}
                                        className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold cursor-pointer"
                                      >
                                        Ajustar a máx. ({st.availableInBranch})
                                      </button>
                                    )}
                                    {st.otherBranches && st.otherBranches.length > 0 && (
                                      <span className="text-[10px] text-indigo-800 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded font-semibold">
                                        Otras sucursales: {st.otherBranches.map(ob => `${ob.branch.split(' (')[0]} (${ob.stock})`).join(' · ')}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <div className="flex flex-wrap items-center justify-between gap-2 w-full text-emerald-800">
                                  <span className="font-bold">
                                    ✓ Existencia en {selectedBranch}: <span className="font-mono">{st.availableInBranch.toLocaleString('es-MX')} {st.unit}</span>
                                  </span>
                                  <div className="flex items-center gap-2 text-[10px]">
                                    <span className="bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-semibold">
                                      Quedarán tras venta: <span className="font-mono font-bold">{st.remainingAfter.toLocaleString('es-MX')} {st.unit}</span>
                                    </span>
                                    {st.totalStock !== st.availableInBranch && (
                                      <span className="text-slate-500 font-medium">
                                        Total empresa: {st.totalStock.toLocaleString('es-MX')} {st.unit}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* ALERTA CONSOLIDADA DE INVENTARIO INSUFICIENTE / OPCIÓN FACTURAR EN NEGATIVO */}
                {stockValidation.insufficientItems.length > 0 && (
                  <div className={`border-2 rounded-xl p-3.5 text-xs space-y-2 shadow-xs ${
                    willSellInNegative
                      ? 'bg-amber-50 border-amber-400 text-amber-950'
                      : 'bg-rose-50 border-rose-400 text-rose-900'
                  }`}>
                    <div className={`font-extrabold flex items-center justify-between gap-2 flex-wrap ${
                      willSellInNegative ? 'text-amber-950' : 'text-rose-950'
                    }`}>
                      <div className="flex items-center gap-2">
                        <span className="text-base">{willSellInNegative ? '⚠️' : '🚫'}</span>
                        <span>
                          {willSellInNegative
                            ? `Facturación en Negativo Autorizada en ${selectedBranch} — Pendiente de Regularización por Compra`
                            : `No hay suficiente inventario en ${selectedBranch} para realizar esta venta`}
                        </span>
                      </div>
                      {allowNegativeStock && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black">
                          Política Global Activa
                        </span>
                      )}
                    </div>
                    <ul className="list-disc pl-5 space-y-1 text-[11px]">
                      {stockValidation.insufficientItems.map(ins => (
                        <li key={ins.sku}>
                          <strong className="font-mono">{ins.sku}</strong> ({ins.description}):{' '}
                          {ins.notFound ? (
                            <span>No existe en el catálogo de inventario (0 existencias en sucursal).</span>
                          ) : (
                            <span>
                              Solicita <strong>{ins.requested.toLocaleString('es-MX')} {ins.unit}</strong>, existencia actual: <strong>{ins.availableInBranch.toLocaleString('es-MX')} {ins.unit}</strong>
                              {willSellInNegative
                                ? <> → quedará en <strong className="text-rose-700 font-mono">{(ins.projectedAfter ?? (ins.availableInBranch - ins.requested)).toLocaleString('es-MX')} {ins.unit}</strong>.</>
                                : <> (faltan <strong>{ins.missing.toLocaleString('es-MX')} {ins.unit}</strong>).</>}
                              {ins.otherBranches && ins.otherBranches.length > 0 && (
                                <span className="text-indigo-800 font-semibold">
                                  {' '}Stock en otras sucursales: {ins.otherBranches.map(ob => `${ob.branch.split(' (')[0]} (${ob.stock})`).join(', ')}.
                                </span>
                              )}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>

                    {!stockValidation.hasNotFoundSku && !allowNegativeStock && (
                      <div className="pt-1.5 border-t border-rose-200 flex flex-wrap items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-2 cursor-pointer text-[11px] font-bold text-slate-900 bg-white/90 px-2.5 py-1.5 rounded-lg border border-amber-400">
                          <input
                            type="checkbox"
                            checked={orderAllowNegative}
                            onChange={(e) => setOrderAllowNegative(e.target.checked)}
                            className="w-4 h-4 accent-amber-600 cursor-pointer"
                          />
                          <span>Autorizar esta venta en negativo (mercadería ya recibida físicamente, pendiente factura de compra)</span>
                        </label>
                        <button
                          type="button"
                          disabled={togglingNegative}
                          onClick={() => handleToggleGlobalNegativeStock(true)}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-[11px] font-black cursor-pointer transition"
                        >
                          Activar globalmente
                        </button>
                      </div>
                    )}

                    {willSellInNegative && (
                      <p className="text-[11px] text-amber-900 font-semibold pt-0.5">
                        Estos productos quedarán registrados automáticamente en el <strong>Indicador de SKUs Facturados en Negativo</strong> de <strong>[3] Inventario</strong> para ajustarse al ingresar la factura de compra o recepción en Bodega.
                      </p>
                    )}
                  </div>
                )}

                {orderError && (
                  <div className="bg-red-50 border border-red-300 text-red-800 rounded-lg px-3 py-2 text-xs font-bold flex items-center justify-between gap-2">
                    <span>⚠️ {orderError}</span>
                    <button type="button" onClick={() => setOrderError('')} className="text-red-700 hover:text-red-900 font-black">✕</button>
                  </div>
                )}

                {/* Resumen Totales */}
                <div className="bg-blue-50/50 p-4 rounded-lg space-y-1 text-right text-xs">
                  <div>Subtotal: <span className="font-mono font-bold">${subtotalCalc.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span></div>
                  <div>IVA (13%): <span className="font-mono font-bold">${taxCalc.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span></div>
                  <div className="text-base font-extrabold text-[#0A2540] border-t border-blue-200 pt-1">
                    Total: <span className="font-mono">${totalCalc.toLocaleString('es-MX', { minimumFractionDigits: 2 })} USD</span>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t">
                  <button
                    type="button"
                    onClick={closeCreateModal}
                    className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={items.length === 0 || hasStockBlocker || submittingOrder}
                    className={`px-5 py-2 text-sm text-white font-bold rounded-lg shadow-sm transition ${
                      items.length === 0 || hasStockBlocker || submittingOrder
                        ? 'bg-gray-400 cursor-not-allowed opacity-80'
                        : willSellInNegative
                        ? 'bg-amber-600 hover:bg-amber-700 cursor-pointer'
                        : deliveryMode === 'mostrador' 
                        ? 'bg-emerald-600 hover:bg-emerald-700 cursor-pointer' 
                        : deliveryMode === 'mixto'
                        ? 'bg-amber-600 hover:bg-amber-700 cursor-pointer'
                        : deliveryMode === 'rampa_bodega'
                        ? 'bg-indigo-600 hover:bg-indigo-700 cursor-pointer'
                        : 'bg-[#006EAD] hover:bg-[#005587] cursor-pointer'
                    }`}
                  >
                    {submittingOrder
                      ? 'Procesando...'
                      : hasStockBlocker
                      ? '🚫 Inventario Insuficiente en Sucursal'
                      : items.length === 0
                      ? 'Agregue al menos 1 producto'
                      : willSellInNegative
                      ? (deliveryMode === 'mostrador'
                          ? '⚠️ Registrar Venta Mostrador en Negativo'
                          : '⚠️ Registrar Orden en Negativo')
                      : deliveryMode === 'mostrador' 
                      ? '🏪 Registrar Venta Entregada en Caja' 
                      : deliveryMode === 'mixto'
                      ? '📦 Registrar Despacho Mixto (Caja + Bodega)'
                      : deliveryMode === 'rampa_bodega'
                      ? '🏭 Registrar Entrega en Rampa de Bodega'
                      : 'Registrar Cotización'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Detalle de Orden */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540]">Orden {selectedOrder.orderCode}</h3>
                  <p className="text-xs text-gray-500">{selectedOrder.clientName} ({selectedOrder.clientCode})</p>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">✕</button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-gray-50 rounded-lg space-y-1">
                  {selectedOrder.branch && (
                    <div>
                      <span className="font-bold text-gray-400 uppercase">Sucursal de Venta / Inventario:</span>
                      <p className="text-indigo-900 font-bold text-xs mt-0.5">🏢 {selectedOrder.branch}</p>
                    </div>
                  )}
                  <div>
                    <span className="font-bold text-gray-400 uppercase">Destino de Entrega:</span>
                    <p className="text-gray-800 text-sm mt-0.5">{selectedOrder.deliveryAddress}</p>
                  </div>
                </div>

                <div>
                  <span className="font-bold text-gray-400 uppercase">Partidas de la Orden:</span>
                  <div className="space-y-1.5 mt-1 max-h-48 overflow-y-auto">
                    {selectedOrder.items && selectedOrder.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between items-center p-2 bg-gray-50 rounded border text-xs">
                        <div>
                          <div className="font-semibold text-gray-800 flex items-center gap-1.5">
                            <span>{it.description || it.sku}</span>
                            {it.dispatchLocation && (
                              <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold border ${
                                it.dispatchLocation === 'Bodega'
                                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                                  : 'bg-emerald-100 text-emerald-900 border-emerald-300'
                              }`}>
                                {it.dispatchLocation === 'Bodega' ? '📦 Retiro en Bodega' : '🏪 Entregado en Caja'}
                              </span>
                            )}
                          </div>
                          <div className="text-gray-400 font-mono">SKU: {it.sku} x {it.quantity} un.</div>
                        </div>
                        <div className="font-mono font-bold text-gray-800">
                          ${((Number(it.quantity) || 1) * (Number(it.unitPrice) || 0)).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Resumen de Pago */}
                <div className="p-3 bg-gray-50 rounded-lg space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500 font-bold uppercase">Forma de Pago:</span>
                    <span className="font-bold text-gray-800">{selectedOrder.paymentMethod || selectedOrder.paymentTerms || 'Contado'}</span>
                  </div>
                  {selectedOrder.amountReceived > 0 && selectedOrder.paymentMethod === 'Efectivo' && (
                    <>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-500">Monto Recibido:</span>
                        <span className="font-mono font-bold">${selectedOrder.amountReceived.toLocaleString('es-MX', { minimumFractionDigits: 2 })} USD</span>
                      </div>
                      <div className="flex justify-between items-center text-xs text-emerald-700 font-bold">
                        <span>Cambio Entregado:</span>
                        <span className="font-mono">${(selectedOrder.changeGiven || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })} USD</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="p-3 bg-blue-50/50 rounded-lg flex justify-between items-center text-sm font-bold border border-blue-100">
                  <span>Importe Total:</span>
                  <span className="text-[#006EAD] font-mono text-base">${selectedOrder.total.toLocaleString('es-MX', { minimumFractionDigits: 2 })} USD</span>
                </div>
              </div>

              <div className="flex justify-between items-center pt-3 border-t">
                <button
                  type="button"
                  onClick={() => {
                    const toPrint = selectedOrder;
                    setSelectedOrder(null);
                    setPrintOrder(toPrint);
                  }}
                  className="px-3.5 py-2 text-xs bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition"
                >
                  <span>🖨️</span> Ver / Imprimir Ticket
                </button>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Impresión de Ticket / Factura y Talón de Retiro en Bodega */}
        {printOrder && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 my-8 relative">
              {/* Barra de Acciones Superior (No se imprime) */}
              <div className="flex justify-between items-center pb-3 border-b border-gray-200 no-print">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🖨️</span>
                  <span className="font-bold text-gray-800 text-sm">Vista Previa de Impresión</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3 py-1.5 bg-[#006EAD] hover:bg-[#005587] text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <span>🖨️</span> Imprimir / PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintOrder(null)}
                    className="text-gray-400 hover:text-gray-700 text-lg font-bold px-1 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* TICKET / COMPROBANTE FÍSICO IMPRIMIBLE */}
              <div id="printable-ticket" className="bg-white font-mono text-[11px] text-gray-900 space-y-3 leading-tight p-2">
                {/* Cabecera */}
                <div className="text-center space-y-1">
                  <div className="text-base font-black tracking-widest text-[#0A2540]">NYTEX INDUSTRIAL & COMMERCIAL</div>
                  <div className="text-[10px] text-gray-600">S.A. DE C.V. • NIT: 0614-280392-102-1</div>
                  <div className="text-[10px] text-gray-600">Carretera Panamericana Km 28, Complejo Industrial</div>
                  <div className="text-[10px] text-gray-600">PBX: (503) 2250-9000 • ventas@nytex.com</div>
                  <div className="border-b-2 border-dashed border-gray-400 pt-1"></div>
                </div>

                {/* Datos del Comprobante */}
                <div className="space-y-0.5 text-[10px]">
                  <div className="flex justify-between">
                    <span className="font-bold">ORDEN / FOLIO:</span>
                    <span className="font-black text-xs text-[#006EAD]">{printOrder.orderCode}</span>
                  </div>
                  {printOrder.invoiceCode && (
                    <div className="flex justify-between">
                      <span className="font-bold">FACTURA DTE:</span>
                      <span className="font-bold text-emerald-800">{printOrder.invoiceCode}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>FECHA / HORA:</span>
                    <span>{new Date(printOrder.createdAt || Date.now()).toLocaleDateString('es-MX')} {new Date(printOrder.createdAt || Date.now()).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>CLIENTE:</span>
                    <span className="font-bold truncate max-w-[190px]">{printOrder.clientName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>CÓDIGO:</span>
                    <span>{printOrder.clientCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>SUCURSAL:</span>
                    <span className="font-bold truncate max-w-[190px] text-[9px]">{printOrder.branch || DEFAULT_BRANCHES[0]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ENTREGA:</span>
                    <span className="truncate max-w-[190px] text-[9px]">{printOrder.deliveryAddress}</span>
                  </div>
                  <div className="border-b border-dashed border-gray-300 pt-1"></div>
                </div>

                {/* Partidas */}
                <div>
                  <div className="flex justify-between font-bold text-[10px] uppercase border-b border-gray-400 pb-0.5 mb-1">
                    <span>Cant / Descripción</span>
                    <span>Importe</span>
                  </div>
                  <div className="space-y-1.5">
                    {printOrder.items && printOrder.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between items-start text-[10px]">
                        <div className="flex-1 pr-2">
                          <div className="font-bold leading-tight flex items-center gap-1">
                            <span>{it.description || it.sku}</span>
                            {it.dispatchLocation && (
                              <span className={`text-[8px] px-1 rounded font-bold border ${
                                it.dispatchLocation === 'Bodega'
                                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                                  : 'bg-emerald-100 text-emerald-900 border-emerald-300'
                              }`}>
                                {it.dispatchLocation === 'Bodega' ? '📦 Bodega' : '🏪 Caja'}
                              </span>
                            )}
                          </div>
                          <div className="text-[9px] text-gray-500">
                            {it.quantity} un. x ${(Number(it.unitPrice) || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                          </div>
                        </div>
                        <div className="font-bold font-mono text-right shrink-0">
                          ${((Number(it.quantity) || 1) * (Number(it.unitPrice) || 0)).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="border-b border-dashed border-gray-300 pt-1"></div>
                </div>

                {/* Totales y Finanzas */}
                <div className="space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-mono">${(printOrder.total / 1.13).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>IVA (13%):</span>
                    <span className="font-mono">${(printOrder.total - (printOrder.total / 1.13)).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-sm font-black border-t border-b border-gray-800 py-1">
                    <span>TOTAL:</span>
                    <span>${printOrder.total.toLocaleString('es-MX', { minimumFractionDigits: 2 })} USD</span>
                  </div>
                </div>

                {/* Desglose de Pago en Caja */}
                <div className="bg-gray-50 p-2 rounded border border-gray-200 text-[10px] space-y-0.5">
                  <div className="flex justify-between">
                    <span className="font-bold">CONDICIONES:</span>
                    <span>{printOrder.paymentTerms}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-bold">FORMA DE PAGO:</span>
                    <span className="font-bold text-gray-800">{printOrder.paymentMethod || 'Contado / Efectivo'}</span>
                  </div>
                  {(printOrder.paymentMethod === 'Efectivo' || !printOrder.paymentMethod) && (
                    <>
                      <div className="flex justify-between">
                        <span>IMPORTE RECIBIDO:</span>
                        <span className="font-mono font-bold">${(printOrder.amountReceived || printOrder.total).toLocaleString('es-MX', { minimumFractionDigits: 2 })} USD</span>
                      </div>
                      <div className="flex justify-between text-emerald-800 font-bold">
                        <span>CAMBIO ENTREGADO:</span>
                        <span className="font-mono">${(printOrder.changeGiven || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })} USD</span>
                      </div>
                    </>
                  )}
                </div>

                {/* TALÓN DESPRENDIBLE DE RETIRO EN BODEGA */}
                {Array.isArray(printOrder.items) && (printOrder.deliveryMode === 'rampa_bodega' || printOrder.items.some(it => it.dispatchLocation === 'Bodega')) && (
                  <div className="pt-3">
                    <div className="text-center text-[9px] text-gray-500 font-bold tracking-widest border-t-2 border-dashed border-gray-500 pt-2 mb-2">
                      ✂️ CORTE AQUÍ • TALÓN DE RETIRO EN BODEGA 📦
                    </div>
                    <div className="border-2 border-gray-800 rounded p-2.5 bg-amber-50/50 space-y-2">
                      <div className="flex justify-between items-center text-[10px]">
                        <div>
                          <div className="font-black text-xs text-amber-950">VALE DE RETIRO EN RAMPA / BODEGA</div>
                          <div className="text-[9px] text-gray-600">Folio: <strong>{printOrder.orderCode}</strong></div>
                        </div>
                        <div className="text-right text-[9px]">
                          <div>Fecha: {new Date(printOrder.createdAt || Date.now()).toLocaleDateString('es-MX')}</div>
                          <div className="font-bold text-emerald-800">✓ PAGADO EN CAJA</div>
                        </div>
                      </div>

                      <div className="text-[10px] border-t border-b border-gray-300 py-1 space-y-1">
                        <div className="font-bold text-[9px] text-gray-700 uppercase">Bultos Autorizados para Entrega:</div>
                        {(printOrder.deliveryMode === 'rampa_bodega'
                          ? printOrder.items
                          : printOrder.items.filter(it => it.dispatchLocation === 'Bodega')
                        ).map((it, idx) => (
                          <div key={idx} className="flex items-center justify-between text-[10px]">
                            <span className="flex items-center gap-1.5">
                              <span className="font-bold">[  ]</span>
                              <span className="font-semibold">{it.description || it.sku}</span>
                            </span>
                            <span className="font-mono font-bold">{it.quantity} un.</span>
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-2 text-[9px] text-center">
                        <div className="border-t border-gray-500 pt-1">
                          <p className="font-bold">Firma Cliente Recibí Conforme</p>
                        </div>
                        <div className="border-t border-gray-500 pt-1">
                          <p className="font-bold">Sello Despacho Bodega WMS</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Pie del Ticket */}
                <div className="text-center pt-2 text-[9px] text-gray-500 border-t border-dashed border-gray-300">
                  <p className="font-bold text-gray-700">¡GRACIAS POR SU COMPRA!</p>
                  <p>Conserve este comprobante para cualquier reclamo o garantía.</p>
                  <p className="font-mono text-[8px] text-gray-400 mt-1">SISTEMA NYTEX ERP v2.4 • TRAZABILIDAD O2C CERTIFICADA</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Estilos CSS aislados para la ventana de impresión (window.print) */}
        <style>{`
          @media print {
            body * {
              visibility: hidden;
            }
            #printable-ticket, #printable-ticket * {
              visibility: visible;
            }
            #printable-ticket {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              margin: 0;
              padding: 15px;
              box-shadow: none !important;
              border: none !important;
            }
            .no-print {
              display: none !important;
            }
          }
        `}</style>

      </div>
    </div>
  );
}