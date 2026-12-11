import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const fmtMoney = (n) =>
  '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function Administracion() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('contratos'); // 'contratos' | 'solicitudes' | 'resguardos_flota' | 'boveda_presupuesto'
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [data, setData] = useState({
    kpis: {},
    contracts: [],
    requests: [],
    custodies: [],
    fleet: [],
    documents: [],
    budgetLines: [],
    catalogs: { vendors: [], assets: [], employees: [], expenseAccounts: [] }
  });

  // Filtros
  const [contractFilter, setContractFilter] = useState('Todos');
  const [contractSearch, setContractSearch] = useState('');
  const [requestFilter, setRequestFilter] = useState('Todas');
  const [docSearch, setDocSearch] = useState('');

  // Modales
  const [contractModalOpen, setContractModalOpen] = useState(false);
  const [editingContract, setEditingContract] = useState(null);
  const [contractForm, setContractForm] = useState({
    title: '',
    category: 'Arrendamiento',
    vendorCode: '',
    vendorName: '',
    accountingCode: '6102-02',
    frequency: 'Mensual',
    amount: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    alertDaysBefore: 30,
    responsible: 'Gerencia Administrativa',
    notes: ''
  });

  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [requestForm, setRequestForm] = useState({
    title: '',
    category: 'Mantenimiento Edificio',
    department: 'Administración',
    requesterName: '',
    priority: 'Media',
    estimatedAmount: '',
    vendorCode: '',
    vendorName: '',
    accountingCode: '6102-06',
    notes: ''
  });

  const [custodyModalOpen, setCustodyModalOpen] = useState(false);
  const [custodyForm, setCustodyForm] = useState({
    assetCode: '',
    assetName: '',
    assetCategory: 'Equipo de Cómputo',
    employeeCode: '',
    employeeName: '',
    department: 'Administración',
    serialNumber: '',
    condition: 'Bueno',
    notes: ''
  });

  const [vehicleModalOpen, setVehicleModalOpen] = useState(false);
  const [vehicleForm, setVehicleForm] = useState({
    plate: '',
    brandModel: '',
    vehicleType: 'Pick-up',
    assetCode: '',
    assignedDriver: '',
    odometerKm: '',
    nextServiceKm: '',
    insuranceExpiry: '',
    registrationExpiry: ''
  });

  const [fleetLogModalVehicle, setFleetLogModalVehicle] = useState(null);
  const [fleetLogForm, setFleetLogForm] = useState({
    logType: 'Combustible',
    km: '',
    cost: '',
    vendorCode: '',
    vendorName: '',
    nextServiceKm: '',
    status: 'Operativo',
    sendToCxp: true,
    notes: ''
  });

  const [docModalOpen, setDocModalOpen] = useState(false);
  const [docForm, setDocForm] = useState({
    title: '',
    category: 'Escritura / Acta',
    issuer: '',
    issueDate: new Date().toISOString().split('T')[0],
    expiryDate: '',
    fileRef: '',
    confidentiality: 'Confidencial',
    custodian: 'Gerencia Administrativa',
    notes: ''
  });

  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [budgetForm, setBudgetForm] = useState({
    category: '',
    accountingCode: '6102-01',
    budgetedAmount: '',
    baseExecutedAmount: '0',
    period: '2026',
    responsible: 'Gerencia Administrativa',
    notes: ''
  });

  const notify = (msg) => {
    setErrorMessage('');
    setActionMessage(msg);
    setTimeout(() => setActionMessage(''), 7000);
  };

  const notifyError = (msg) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(''), 7000);
  };

  const fetchOverview = async () => {
    try {
      const res = await fetch('/api/administracion/overview');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error al cargar Administración');
      setData(json);
    } catch (err) {
      notifyError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
    const onSync = () => fetchOverview();
    const onVisible = () => { if (document.visibilityState === 'visible') fetchOverview(); };
    window.addEventListener('nytex:data-sync', onSync);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('nytex:data-sync', onSync);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  // --- HANDLERS CONTRATOS ---
  const openNewContractModal = () => {
    setEditingContract(null);
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    setContractForm({
      title: '',
      category: 'Arrendamiento',
      vendorCode: data.catalogs.vendors[0]?.code || '',
      vendorName: data.catalogs.vendors[0]?.name || '',
      accountingCode: '6102-02',
      frequency: 'Mensual',
      amount: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: nextYear.toISOString().split('T')[0],
      alertDaysBefore: 30,
      responsible: 'Gerencia Administrativa',
      notes: ''
    });
    setContractModalOpen(true);
  };

  const openRenewContractModal = (c) => {
    setEditingContract(c);
    const baseEnd = c.endDate ? new Date(`${c.endDate}T00:00:00`) : new Date();
    baseEnd.setFullYear(baseEnd.getFullYear() + 1);
    setContractForm({
      title: c.title,
      category: c.category,
      vendorCode: c.vendorCode || '',
      vendorName: c.vendorName || '',
      accountingCode: c.accountingCode || '6102-01',
      frequency: c.frequency || 'Mensual',
      amount: String(c.amount || ''),
      startDate: c.startDate || new Date().toISOString().split('T')[0],
      endDate: baseEnd.toISOString().split('T')[0],
      alertDaysBefore: c.alertDaysBefore || 30,
      responsible: c.responsible || 'Gerencia Administrativa',
      notes: c.notes || ''
    });
    setContractModalOpen(true);
  };

  const handleSaveContract = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const url = editingContract
        ? `/api/administracion/contracts/${editingContract.contractCode}`
        : '/api/administracion/contracts';
      const method = editingContract ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...contractForm, status: editingContract ? 'Renovado' : 'Vigente' })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error guardando contrato');
      setContractModalOpen(false);
      notify(`✅ ${json.message}`);
      await fetchOverview();
    } catch (err) {
      notifyError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendContractToCxp = async (c) => {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/administracion/contracts/${c.contractCode}/send-to-cxp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: c.amount, creditDays: 15 })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error enviando a CxP');
      notify(`📤 ${json.message}`);
      await fetchOverview();
    } catch (err) {
      notifyError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // --- HANDLERS SOLICITUDES ---
  const handleCreateRequest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/administracion/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestForm)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error creando solicitud');
      setRequestModalOpen(false);
      notify(`✅ ${json.message}`);
      await fetchOverview();
    } catch (err) {
      notifyError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestAction = async (reqItem, payload) => {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/administracion/requests/${reqItem.requestCode}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error actualizando solicitud');
      notify(`✅ ${json.message}`);
      await fetchOverview();
    } catch (err) {
      notifyError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // --- HANDLERS RESGUARDOS ---
  const handleCreateCustody = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/administracion/custodies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(custodyForm)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error emitiendo resguardo');
      setCustodyModalOpen(false);
      notify(`✅ ${json.message}`);
      await fetchOverview();
    } catch (err) {
      notifyError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReturnCustody = async (custody, status) => {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/administracion/custodies/${custody.custodyCode}/return`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error actualizando resguardo');
      notify(`✅ ${json.message}`);
      await fetchOverview();
    } catch (err) {
      notifyError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // --- HANDLERS FLOTA ---
  const handleCreateVehicle = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/administracion/fleet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vehicleForm)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error registrando vehículo');
      setVehicleModalOpen(false);
      notify(`✅ ${json.message}`);
      await fetchOverview();
    } catch (err) {
      notifyError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddFleetLog = async (e) => {
    e.preventDefault();
    if (!fleetLogModalVehicle) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/administracion/fleet/${fleetLogModalVehicle.vehicleCode}/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fleetLogForm)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error registrando bitácora');
      setFleetLogModalVehicle(null);
      notify(`✅ ${json.message}`);
      await fetchOverview();
    } catch (err) {
      notifyError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // --- HANDLERS DOCUMENTOS ---
  const handleCreateDoc = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/administracion/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(docForm)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error archivando documento');
      setDocModalOpen(false);
      notify(`✅ ${json.message}`);
      await fetchOverview();
    } catch (err) {
      notifyError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // --- HANDLERS PRESUPUESTO ---
  const handleSaveBudget = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const url = editingBudget
        ? `/api/administracion/budget/${editingBudget.budgetCode}`
        : '/api/administracion/budget';
      const method = editingBudget ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(budgetForm)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error guardando presupuesto');
      setBudgetModalOpen(false);
      notify(`✅ ${json.message}`);
      await fetchOverview();
    } catch (err) {
      notifyError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // --- FILTROS DERIVADOS ---
  const filteredContracts = data.contracts.filter((c) => {
    if (contractFilter !== 'Todos' && c.computedStatus !== contractFilter) return false;
    if (contractSearch.trim()) {
      const q = contractSearch.toLowerCase();
      return (
        String(c.title).toLowerCase().includes(q) ||
        String(c.vendorName).toLowerCase().includes(q) ||
        String(c.contractCode).toLowerCase().includes(q) ||
        String(c.category).toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filteredRequests = data.requests.filter((r) => {
    if (requestFilter !== 'Todas' && r.status !== requestFilter) return false;
    return true;
  });

  const filteredDocs = data.documents.filter((d) => {
    if (!docSearch.trim()) return true;
    const q = docSearch.toLowerCase();
    return (
      String(d.title).toLowerCase().includes(q) ||
      String(d.category).toLowerCase().includes(q) ||
      String(d.issuer).toLowerCase().includes(q) ||
      String(d.docCode).toLowerCase().includes(q)
    );
  });

  const renderSemaphoreBadge = (status, days) => {
    if (status === 'Vencido') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
          🔴 Vencido {days !== null ? `(hace ${Math.abs(days)}d)` : ''}
        </span>
      );
    }
    if (status === 'Por Vencer') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
          🟡 Por Vencer {days !== null ? `(en ${days}d)` : ''}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
        🟢 Vigente {days !== null ? `(${days}d)` : ''}
      </span>
    );
  };

  const renderCxpStatusBadge = (status, billCode) => {
    if (status === 'Pagado en Tesorería') {
      return (
        <div className="flex flex-col gap-0.5">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 w-fit">
            ✓ Pagado en Tesorería [10]
          </span>
          {billCode && <span className="text-[10px] font-mono text-slate-500">{billCode}</span>}
        </div>
      );
    }
    if (status === 'Pendiente en CxP [9]' || status === 'Abono Parcial (CxP)') {
      return (
        <div className="flex flex-col gap-0.5">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 w-fit">
            ⏳ {status}
          </span>
          {billCode && <span className="text-[10px] font-mono text-slate-500">{billCode}</span>}
        </div>
      );
    }
    return <span className="text-xs text-slate-400 italic">Sin enviar a CxP</span>;
  };

  const k = data.kpis || {};

  return (
    <div className="p-4 md:p-6 bg-slate-50 min-h-screen text-slate-800">
      {/* HEADER */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
                Módulo [27]
              </span>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
                Administración &amp; Servicios Generales
              </h1>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                🛡️ Segregación Activa con Finanzas
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Orden interno, contratos, vencimientos, solicitudes, resguardos de activos, flota vehicular y presupuesto operativo. Envía obligaciones a <strong>CxP [9]</strong> y monitorea pagos de <strong>Tesorería [10]</strong> sin exponer saldos bancarios ni pólizas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => navigate('/app/workspace?mod=cxp')}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700"
            >
              [9] CxP
            </button>
            <button
              onClick={() => navigate('/app/workspace?mod=tesoreria')}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700"
            >
              [10] Tesorería
            </button>
            <button
              onClick={() => navigate('/app/workspace?mod=activosfijos')}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700"
            >
              [11] Activos Fijos
            </button>
            <button
              onClick={() => navigate('/app/workspace?mod=rrhh')}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700"
            >
              [13] RRHH
            </button>
            <button
              onClick={openNewContractModal}
              className="px-3.5 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
            >
              + Nuevo Contrato
            </button>
            <button
              onClick={() => setRequestModalOpen(true)}
              className="px-3.5 py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
            >
              + Nueva Solicitud
            </button>
            <button
              onClick={() => {
                setCustodyForm({
                  assetCode: data.catalogs.assets[0]?.assetCode || '',
                  assetName: data.catalogs.assets[0]?.name || '',
                  assetCategory: data.catalogs.assets[0]?.category || 'Equipo de Cómputo',
                  employeeCode: data.catalogs.employees[0]?.employeeCode || '',
                  employeeName: data.catalogs.employees[0]?.fullName || '',
                  department: data.catalogs.employees[0]?.department || 'Administración',
                  serialNumber: '',
                  condition: 'Bueno',
                  notes: ''
                });
                setCustodyModalOpen(true);
              }}
              className="px-3.5 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
            >
              + Resguardo Activo
            </button>
          </div>
        </div>

        {/* TABS */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-slate-100">
          {[
            { id: 'contratos', label: `📋 Contratos, Licencias & Vencimientos (${data.contracts.length})` },
            { id: 'solicitudes', label: `🛠️ Solicitudes Internas & Mantenimiento (${data.requests.length})` },
            { id: 'resguardos_flota', label: `🚗 Resguardos de Activos & Flota (${data.custodies.length} / ${data.fleet.length})` },
            { id: 'boveda_presupuesto', label: `🗂️ Bóveda Documental & Presupuesto (${data.documents.length})` }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === t.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ALERTAS */}
      {actionMessage && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold shadow-sm flex items-center justify-between">
          <span>{actionMessage}</span>
          <button onClick={() => setActionMessage('')} className="text-emerald-600 font-bold ml-4">✕</button>
        </div>
      )}
      {errorMessage && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold shadow-sm flex items-center justify-between">
          <span>⚠️ {errorMessage}</span>
          <button onClick={() => setErrorMessage('')} className="text-rose-600 font-bold ml-4">✕</button>
        </div>
      )}

      {/* KPIs EN VIVO */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Contratos &amp; Licencias</span>
            <span className="text-lg">📋</span>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">{k.totalContracts || 0} Activos</div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              {k.activeContracts || 0} Vigentes
            </span>
            {(k.expiringSoonCount || 0) > 0 && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                {k.expiringSoonCount} Por vencer
              </span>
            )}
            {(k.expiredCount || 0) > 0 && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                {k.expiredCount} Vencidos
              </span>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Solicitudes Internas</span>
            <span className="text-lg">🛠️</span>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">{k.openRequests || 0} Abiertas</div>
          <div className="text-xs text-slate-500 mt-2">
            {(k.urgentRequests || 0) > 0 ? (
              <span className="text-rose-600 font-bold">🔥 {k.urgentRequests} prioridad urgente</span>
            ) : (
              <span className="text-emerald-600 font-semibold">Sin tickets urgentes pendientes</span>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Activos &amp; Flota Vehicular</span>
            <span className="text-lg">🚗</span>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {k.assignedAssetsCount || 0} Resguardos
          </div>
          <div className="text-xs text-slate-500 mt-2">
            Flota operativa: <strong className="text-slate-700">{k.activeVehiclesCount || 0} / {k.totalVehicles || 0}</strong> unidades
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Presupuesto Administrativo</span>
            <span className="text-lg">📊</span>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-slate-900">{k.executionPct || 0}%</span>
            <span className="text-xs text-slate-500">{fmtMoney(k.totalExecuted)} / {fmtMoney(k.totalBudget)}</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-2">
            <div
              className={`h-full rounded-full ${
                (k.executionPct || 0) >= 100
                  ? 'bg-rose-500'
                  : (k.executionPct || 0) >= 80
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, k.executionPct || 0)}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500 mt-1.5 flex justify-between">
            <span>CxP Pendiente: <strong>{fmtMoney(k.pendingInCxpAmount)}</strong></span>
            <span>Pagado Tesorería: <strong className="text-emerald-700">{fmtMoney(k.paidByTreasuryAmount)}</strong></span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 font-semibold">
          Cargando Módulo [27] Administración &amp; Servicios Generales...
        </div>
      ) : (
        <>
          {/* ==================== TAB 1: CONTRATOS & VENCIMIENTOS ==================== */}
          {activeTab === 'contratos' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {['Todos', 'Vencido', 'Por Vencer', 'Vigente'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setContractFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                        contractFilter === st
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={contractSearch}
                  onChange={(e) => setContractSearch(e.target.value)}
                  placeholder="🔍 Buscar contrato, proveedor o categoría..."
                  className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg w-full md:w-72 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500 font-bold">
                      <th className="py-3 px-4">Contrato / Categoría</th>
                      <th className="py-3 px-4">Proveedor &amp; Cuenta [12]</th>
                      <th className="py-3 px-4">Monto &amp; Periodicidad</th>
                      <th className="py-3 px-4">Vigencia / Semáforo</th>
                      <th className="py-3 px-4">Estado Financiero (CxP / Tesorería)</th>
                      <th className="py-3 px-4 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredContracts.map((c) => (
                      <tr key={c.contractCode} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4">
                          <div className="font-mono text-[11px] font-bold text-indigo-600">{c.contractCode}</div>
                          <div className="font-bold text-slate-900">{c.title}</div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">{c.category}</span>
                            {' · '}Resp: {c.responsible}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-800">{c.vendorName}</div>
                          <div className="text-xs text-slate-500 font-mono mt-0.5">
                            {c.vendorCode || 'Sin código'} · 📖 {c.accountingCode}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-black text-slate-900">{fmtMoney(c.amount)}</div>
                          <div className="text-xs text-slate-500">{c.frequency} (+ IVA al enviar)</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="mb-1">{renderSemaphoreBadge(c.computedStatus, c.daysToExpiry)}</div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            {c.startDate} ➔ {c.endDate}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          {renderCxpStatusBadge(c.cxpStatus, c.lastCxpBillCode)}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              disabled={submitting}
                              onClick={() => handleSendContractToCxp(c)}
                              title="Crea factura en CxP [9] y póliza de provisión en Contabilidad [12] sin tocar bancos"
                              className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 disabled:opacity-50"
                            >
                              📤 Enviar a CxP [9]
                            </button>
                            <button
                              onClick={() => openRenewContractModal(c)}
                              className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700"
                            >
                              🔄 Renovar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredContracts.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400 text-sm">
                          No hay contratos que coincidan con el filtro seleccionado.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================== TAB 2: SOLICITUDES INTERNAS & MANTENIMIENTO ==================== */}
          {activeTab === 'solicitudes' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {['Todas', 'Pendiente', 'Aprobada', 'Enviada a CxP', 'En Proceso', 'Completada'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setRequestFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                        requestFilter === st
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setRequestModalOpen(true)}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white"
                >
                  + Registrar Solicitud
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {filteredRequests.map((r) => (
                  <div key={r.requestCode} className="p-4 hover:bg-slate-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-mono text-xs font-bold text-blue-700">{r.requestCode}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            r.priority === 'Urgente'
                              ? 'bg-rose-100 text-rose-800'
                              : r.priority === 'Alta'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {r.priority}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700">
                          {r.status}
                        </span>
                        <span className="text-xs text-slate-400">{r.requestDate}</span>
                      </div>
                      <div className="font-bold text-slate-900">{r.title}</div>
                      <div className="text-xs text-slate-500 mt-1">
                        <strong>{r.category}</strong> · Depto: {r.department} · Solicitante: {r.requesterName}
                        {r.vendorName ? ` · Proveedor: ${r.vendorName}` : ''}
                      </div>
                      {r.notes && <div className="text-xs text-slate-500 italic mt-1">{r.notes}</div>}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="text-right">
                        <div className="text-xs text-slate-400">Monto Estimado</div>
                        <div className="font-black text-slate-900">{fmtMoney(r.estimatedAmount)}</div>
                        <div className="mt-1">{renderCxpStatusBadge(r.cxpStatus, r.linkedBillCode)}</div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {r.status === 'Pendiente' && (
                          <button
                            disabled={submitting}
                            onClick={() => handleRequestAction(r, { status: 'Aprobada' })}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                          >
                            ✓ Aprobar
                          </button>
                        )}
                        {!r.linkedBillCode && r.status !== 'Rechazada' && (r.estimatedAmount || 0) > 0 && (
                          <button
                            disabled={submitting}
                            onClick={() => handleRequestAction(r, { sendToCxp: true, amount: r.estimatedAmount })}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200"
                          >
                            📤 Enviar a CxP [9]
                          </button>
                        )}
                        {r.status !== 'Completada' && r.status !== 'Rechazada' && (
                          <button
                            disabled={submitting}
                            onClick={() => handleRequestAction(r, { status: 'Completada' })}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white"
                          >
                            ✓ Completar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {filteredRequests.length === 0 && (
                  <div className="py-8 text-center text-slate-400 text-sm">No hay solicitudes en este estado.</div>
                )}
              </div>
            </div>
          )}

          {/* ==================== TAB 3: RESGUARDOS DE ACTIVOS & FLOTA VEHICULAR ==================== */}
          {activeTab === 'resguardos_flota' && (
            <div className="space-y-6">
              {/* ACTAS DE RESGUARDO */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-black text-slate-900">🪪 Actas de Resguardo de Activos por Empleado</h2>
                    <p className="text-xs text-slate-500">
                      Sincronizado automáticamente con <strong>Activos Fijos [11]</strong> y directorio de <strong>RRHH [13]</strong>.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setCustodyForm({
                        assetCode: data.catalogs.assets[0]?.assetCode || '',
                        assetName: data.catalogs.assets[0]?.name || '',
                        assetCategory: data.catalogs.assets[0]?.category || 'Equipo de Cómputo',
                        employeeCode: data.catalogs.employees[0]?.employeeCode || '',
                        employeeName: data.catalogs.employees[0]?.fullName || '',
                        department: data.catalogs.employees[0]?.department || 'Administración',
                        serialNumber: '',
                        condition: 'Bueno',
                        notes: ''
                      });
                      setCustodyModalOpen(true);
                    }}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    + Asignar Activo
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500 font-bold">
                        <th className="py-3 px-4">Acta / Activo [11]</th>
                        <th className="py-3 px-4">Custodio [13] &amp; Depto</th>
                        <th className="py-3 px-4">Serie / Condición</th>
                        <th className="py-3 px-4">Estado</th>
                        <th className="py-3 px-4 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {data.custodies.map((cs) => (
                        <tr key={cs.custodyCode} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4">
                            <div className="font-mono text-[11px] font-bold text-emerald-700">
                              {cs.custodyCode} · {cs.assetCode}
                            </div>
                            <div className="font-bold text-slate-900">{cs.assetName}</div>
                            <div className="text-xs text-slate-500">{cs.assetCategory} · Entregado: {cs.assignedDate}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-800">{cs.employeeName}</div>
                            <div className="text-xs text-slate-500">{cs.employeeCode} · {cs.department}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-mono text-xs text-slate-700">{cs.serialNumber || 'N/A'}</div>
                            <div className="text-xs text-slate-500">Condición: {cs.condition}</div>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                cs.status === 'Asignado'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : cs.status === 'En Mantenimiento'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {cs.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            {cs.status === 'Asignado' && (
                              <div className="flex justify-end gap-1.5">
                                <button
                                  disabled={submitting}
                                  onClick={() => handleReturnCustody(cs, 'Devuelto')}
                                  className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700"
                                >
                                  ↩️ Devolver
                                </button>
                                <button
                                  disabled={submitting}
                                  onClick={() => handleReturnCustody(cs, 'En Mantenimiento')}
                                  className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200"
                                >
                                  🔧 A Taller
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* FLOTA VEHICULAR */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-base font-black text-slate-900">🚗 Control de Flota Vehicular, Combustible &amp; Talleres</h2>
                    <p className="text-xs text-slate-500">
                      Monitorea kilometraje, próximo servicio, seguros y envía facturas de combustible/taller a <strong>CxP [9]</strong>.
                    </p>
                  </div>
                  <button
                    onClick={() => setVehicleModalOpen(true)}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white"
                  >
                    + Agregar Vehículo
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.fleet.map((v) => {
                    const kmRemaining = (v.nextServiceKm || 0) - (v.odometerKm || 0);
                    const logs = Array.isArray(v.maintenanceLog) ? v.maintenanceLog : [];
                    return (
                      <div key={v.vehicleCode} className="rounded-xl border border-slate-200 p-4 bg-slate-50/50">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-slate-900 text-white">
                                {v.plate}
                              </span>
                              <span className="font-mono text-xs text-slate-500">{v.vehicleCode}</span>
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                {v.status}
                              </span>
                            </div>
                            <h3 className="font-bold text-slate-900 mt-1">{v.brandModel}</h3>
                            <div className="text-xs text-slate-500">
                              {v.vehicleType} · Conductor: <strong>{v.assignedDriver}</strong>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              setFleetLogModalVehicle(v);
                              setFleetLogForm({
                                logType: 'Combustible',
                                km: String(v.odometerKm || ''),
                                cost: '',
                                vendorCode: data.catalogs.vendors[0]?.code || '',
                                vendorName: 'Estación de Servicio / Taller',
                                nextServiceKm: String(v.nextServiceKm || ''),
                                status: v.status || 'Operativo',
                                sendToCxp: true,
                                notes: ''
                              });
                            }}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white"
                          >
                            + Bitácora / Gasto
                          </button>
                        </div>

                        <div className="grid grid-cols-3 gap-2 mt-3 text-xs">
                          <div className="bg-white rounded-lg p-2 border border-slate-200">
                            <div className="text-[10px] text-slate-400 uppercase font-bold">Odómetro</div>
                            <div className="font-black text-slate-800">{Number(v.odometerKm || 0).toLocaleString()} km</div>
                            <div className={`text-[10px] font-bold ${kmRemaining <= 1000 ? 'text-amber-600' : 'text-slate-400'}`}>
                              {kmRemaining > 0 ? `Faltan ${kmRemaining.toLocaleString()} km` : 'Servicio vencido'}
                            </div>
                          </div>
                          <div className="bg-white rounded-lg p-2 border border-slate-200">
                            <div className="text-[10px] text-slate-400 uppercase font-bold">Combustible Mes</div>
                            <div className="font-black text-slate-800">{fmtMoney(v.monthlyFuelSpent)}</div>
                          </div>
                          <div className="bg-white rounded-lg p-2 border border-slate-200">
                            <div className="text-[10px] text-slate-400 uppercase font-bold">Talleres Mes</div>
                            <div className="font-black text-slate-800">{fmtMoney(v.monthlyMaintSpent)}</div>
                          </div>
                        </div>

                        <div className="text-[11px] text-slate-500 mt-2 flex flex-wrap gap-3">
                          <span>🛡️ Seguro vence: <strong>{v.insuranceExpiry || 'N/D'}</strong></span>
                          <span>🪪 Refrenda: <strong>{v.registrationExpiry || 'N/D'}</strong></span>
                        </div>

                        {logs.length > 0 && (
                          <div className="mt-3 pt-2 border-t border-slate-200 space-y-1">
                            <div className="text-[10px] uppercase font-bold text-slate-400">Últimos registros:</div>
                            {logs.slice(0, 2).map((l, idx) => (
                              <div key={idx} className="text-xs flex justify-between text-slate-600">
                                <span>
                                  {l.date} · <strong>{l.type}</strong> ({Number(l.km || 0).toLocaleString()} km)
                                  {l.billCode && <span className="ml-1 font-mono text-[10px] text-blue-600">[{l.billCode}]</span>}
                                </span>
                                <span className="font-bold">{fmtMoney(l.cost)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 4: BÓVEDA DOCUMENTAL & PRESUPUESTO ==================== */}
          {activeTab === 'boveda_presupuesto' && (
            <div className="space-y-6">
              {/* PRESUPUESTO ADMINISTRATIVO VS REAL */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-base font-black text-slate-900">📊 Presupuesto Administrativo vs. Ejecutado (En Vivo)</h2>
                    <p className="text-xs text-slate-500">
                      Cada obligación enviada por Administración a <strong>CxP [9]</strong> se refleja automáticamente en su partida contable <code>6102-xx</code>.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setEditingBudget(null);
                      setBudgetForm({
                        category: '',
                        accountingCode: '6102-01',
                        budgetedAmount: '',
                        baseExecutedAmount: '0',
                        period: '2026',
                        responsible: 'Gerencia Administrativa',
                        notes: ''
                      });
                      setBudgetModalOpen(true);
                    }}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    + Nueva Partida
                  </button>
                </div>

                <div className="space-y-3">
                  {data.budgetLines.map((b) => (
                    <div key={b.budgetCode} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                        <div>
                          <span className="font-mono text-xs font-bold text-indigo-600 mr-2">{b.budgetCode}</span>
                          <span className="font-bold text-slate-900">{b.category}</span>
                          <span className="ml-2 font-mono text-[11px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                            📖 {b.accountingCode}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs">
                          <span>
                            Ejecutado: <strong className="text-slate-900">{fmtMoney(b.executedAmount)}</strong>
                            {(b.liveCxpExecuted || 0) > 0 && (
                              <span className="text-blue-600 ml-1">(+{fmtMoney(b.liveCxpExecuted)} CxP)</span>
                            )}
                          </span>
                          <span>Presupuestado: <strong>{fmtMoney(b.budgetedAmount)}</strong></span>
                          <span className={`font-bold ${b.variance < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                            {b.variance < 0 ? `Excedido ${fmtMoney(Math.abs(b.variance))}` : `Disponible ${fmtMoney(b.variance)}`}
                          </span>
                          <button
                            onClick={() => {
                              setEditingBudget(b);
                              setBudgetForm({
                                category: b.category,
                                accountingCode: b.accountingCode,
                                budgetedAmount: String(b.budgetedAmount),
                                baseExecutedAmount: String(b.baseExecutedAmount),
                                period: b.period,
                                responsible: b.responsible,
                                notes: b.notes || ''
                              });
                              setBudgetModalOpen(true);
                            }}
                            className="px-2 py-1 rounded bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold"
                          >
                            ✏️ Ajustar
                          </button>
                        </div>
                      </div>
                      <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            b.executionPct >= 100
                              ? 'bg-rose-500'
                              : b.executionPct >= 80
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(100, b.executionPct)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                        <span>Responsable: {b.responsible}</span>
                        <span className="font-bold">{b.executionPct}% ejecutado</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* BÓVEDA DOCUMENTAL CORPORATIVA */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-black text-slate-900">🗂️ Bóveda Documental Corporativa</h2>
                    <p className="text-xs text-slate-500">
                      Escrituras, actas de junta directiva, poderes legales, matrículas de comercio y pólizas corporativas.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={docSearch}
                      onChange={(e) => setDocSearch(e.target.value)}
                      placeholder="🔍 Buscar documento..."
                      className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      onClick={() => setDocModalOpen(true)}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white"
                    >
                      + Archivar Documento
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500 font-bold">
                        <th className="py-3 px-4">Código &amp; Documento</th>
                        <th className="py-3 px-4">Emisor / Custodio</th>
                        <th className="py-3 px-4">Confidencialidad</th>
                        <th className="py-3 px-4">Vigencia</th>
                        <th className="py-3 px-4">Referencia Archivo</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredDocs.map((d) => (
                        <tr key={d.docCode} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4">
                            <div className="font-mono text-[11px] font-bold text-slate-500">{d.docCode}</div>
                            <div className="font-bold text-slate-900">{d.title}</div>
                            <div className="text-xs text-slate-500">{d.category}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-800">{d.issuer}</div>
                            <div className="text-xs text-slate-500">Custodio: {d.custodian}</div>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                d.confidentiality === 'Restringido Gerencia'
                                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                  : d.confidentiality === 'Confidencial'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              🔒 {d.confidentiality}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {d.expiryDate ? (
                              <div>
                                {renderSemaphoreBadge(d.computedStatus, d.daysToExpiry)}
                                <div className="text-[11px] text-slate-500 font-mono mt-0.5">Vence: {d.expiryDate}</div>
                              </div>
                            ) : (
                              <span className="text-xs font-semibold text-emerald-700">Permanente</span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-indigo-700">{d.fileRef}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ==================== MODAL: CONTRATO ==================== */}
      {contractModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 mb-4">
              <h3 className="text-lg font-black text-slate-900">
                {editingContract ? `Renovar / Editar ${editingContract.contractCode}` : 'Nuevo Contrato, Licencia o Póliza'}
              </h3>
              <button onClick={() => setContractModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>
            <form onSubmit={handleSaveContract} className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Título del Contrato / Licencia *</label>
                <input
                  required
                  value={contractForm.title}
                  onChange={(e) => setContractForm({ ...contractForm, title: e.target.value })}
                  placeholder="Ej. Arrendamiento Bodega Zona Franca"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Categoría</label>
                  <select
                    value={contractForm.category}
                    onChange={(e) => setContractForm({ ...contractForm, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option>Arrendamiento</option>
                    <option>Seguro / Póliza</option>
                    <option>Licencia / Permiso</option>
                    <option>Servicios Básicos</option>
                    <option>Suscripción / Software</option>
                    <option>Mantenimiento</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Frecuencia</label>
                  <select
                    value={contractForm.frequency}
                    onChange={(e) => setContractForm({ ...contractForm, frequency: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option>Mensual</option>
                    <option>Trimestral</option>
                    <option>Semestral</option>
                    <option>Anual</option>
                    <option>Único</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Proveedor (Business Partners [6])</label>
                  <select
                    value={contractForm.vendorCode}
                    onChange={(e) => {
                      const v = data.catalogs.vendors.find((x) => x.code === e.target.value);
                      setContractForm({ ...contractForm, vendorCode: e.target.value, vendorName: v ? v.name : contractForm.vendorName });
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option value="">-- Proveedor libre --</option>
                    {data.catalogs.vendors.map((v) => (
                      <option key={v.code} value={v.code}>{v.code} - {v.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Nombre Proveedor / Entidad *</label>
                  <input
                    required
                    value={contractForm.vendorName}
                    onChange={(e) => setContractForm({ ...contractForm, vendorName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Monto Periódico ($ USD sin IVA)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={contractForm.amount}
                    onChange={(e) => setContractForm({ ...contractForm, amount: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Cuenta Contable Gasto [12]</label>
                  <select
                    value={contractForm.accountingCode}
                    onChange={(e) => setContractForm({ ...contractForm, accountingCode: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    {data.catalogs.expenseAccounts.map((a) => (
                      <option key={a.code} value={a.code}>{a.code} - {a.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Fecha Inicio *</label>
                  <input
                    type="date"
                    required
                    value={contractForm.startDate}
                    onChange={(e) => setContractForm({ ...contractForm, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Fecha Vencimiento *</label>
                  <input
                    type="date"
                    required
                    value={contractForm.endDate}
                    onChange={(e) => setContractForm({ ...contractForm, endDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Notas / Condiciones</label>
                <textarea
                  rows={2}
                  value={contractForm.notes}
                  onChange={(e) => setContractForm({ ...contractForm, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setContractModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs">Cancelar</button>
                <button disabled={submitting} type="submit" className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs">
                  {submitting ? 'Guardando...' : 'Guardar Contrato'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: SOLICITUD INTERNA ==================== */}
      {requestModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 mb-4">
              <h3 className="text-lg font-black text-slate-900">Nueva Solicitud Interna / Mantenimiento</h3>
              <button onClick={() => setRequestModalOpen(false)} className="text-slate-400 font-bold">✕</button>
            </div>
            <form onSubmit={handleCreateRequest} className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Descripción de la Solicitud *</label>
                <input
                  required
                  value={requestForm.title}
                  onChange={(e) => setRequestForm({ ...requestForm, title: e.target.value })}
                  placeholder="Ej. Reparación de luminarias LED en almacén"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Categoría</label>
                  <select
                    value={requestForm.category}
                    onChange={(e) => setRequestForm({ ...requestForm, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option>Mantenimiento Edificio</option>
                    <option>Insumos de Oficina</option>
                    <option>Servicios Generales</option>
                    <option>Soporte IT / Equipos</option>
                    <option>Logística Interna</option>
                    <option>Trámites Legales</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Prioridad</label>
                  <select
                    value={requestForm.priority}
                    onChange={(e) => setRequestForm({ ...requestForm, priority: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option>Baja</option>
                    <option>Media</option>
                    <option>Alta</option>
                    <option>Urgente</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Solicitante *</label>
                  <input
                    required
                    value={requestForm.requesterName}
                    onChange={(e) => setRequestForm({ ...requestForm, requesterName: e.target.value })}
                    placeholder="Nombre del colaborador"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Departamento</label>
                  <input
                    value={requestForm.department}
                    onChange={(e) => setRequestForm({ ...requestForm, department: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Monto Estimado ($ USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={requestForm.estimatedAmount}
                    onChange={(e) => setRequestForm({ ...requestForm, estimatedAmount: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Proveedor Sugerido</label>
                  <input
                    value={requestForm.vendorName}
                    onChange={(e) => setRequestForm({ ...requestForm, vendorName: e.target.value })}
                    placeholder="Opcional"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setRequestModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs">Cancelar</button>
                <button disabled={submitting} type="submit" className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs">Crear Solicitud</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: RESGUARDO DE ACTIVO ==================== */}
      {custodyModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 mb-4">
              <h3 className="text-lg font-black text-slate-900">Emitir Acta de Resguardo de Activo</h3>
              <button onClick={() => setCustodyModalOpen(false)} className="text-slate-400 font-bold">✕</button>
            </div>
            <form onSubmit={handleCreateCustody} className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Activo Fijo [11]</label>
                <select
                  value={custodyForm.assetCode}
                  onChange={(e) => {
                    const a = data.catalogs.assets.find((x) => x.assetCode === e.target.value);
                    setCustodyForm({
                      ...custodyForm,
                      assetCode: e.target.value,
                      assetName: a ? a.name : '',
                      assetCategory: a ? a.category : 'Equipo de Cómputo'
                    });
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  {data.catalogs.assets.map((a) => (
                    <option key={a.assetCode} value={a.assetCode}>{a.assetCode} - {a.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Empleado Custodio (RRHH [13]) *</label>
                <select
                  value={custodyForm.employeeCode}
                  onChange={(e) => {
                    const emp = data.catalogs.employees.find((x) => x.employeeCode === e.target.value);
                    setCustodyForm({
                      ...custodyForm,
                      employeeCode: e.target.value,
                      employeeName: emp ? emp.fullName : '',
                      department: emp ? emp.department : 'Administración'
                    });
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  {data.catalogs.employees.map((emp) => (
                    <option key={emp.employeeCode} value={emp.employeeCode}>{emp.employeeCode} - {emp.fullName} ({emp.department})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Número de Serie / VIN</label>
                  <input
                    value={custodyForm.serialNumber}
                    onChange={(e) => setCustodyForm({ ...custodyForm, serialNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Condición Física</label>
                  <select
                    value={custodyForm.condition}
                    onChange={(e) => setCustodyForm({ ...custodyForm, condition: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option>Nuevo</option>
                    <option>Bueno</option>
                    <option>Regular</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setCustodyModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs">Cancelar</button>
                <button disabled={submitting} type="submit" className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">Emitir Resguardo</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: NUEVO VEHÍCULO ==================== */}
      {vehicleModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 mb-4">
              <h3 className="text-lg font-black text-slate-900">Agregar Vehículo a la Flota</h3>
              <button onClick={() => setVehicleModalOpen(false)} className="text-slate-400 font-bold">✕</button>
            </div>
            <form onSubmit={handleCreateVehicle} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Placa *</label>
                  <input required value={vehicleForm.plate} onChange={(e) => setVehicleForm({ ...vehicleForm, plate: e.target.value })} placeholder="Ej. P 902-331" className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Tipo</label>
                  <select value={vehicleForm.vehicleType} onChange={(e) => setVehicleForm({ ...vehicleForm, vehicleType: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg">
                    <option>Pick-up</option>
                    <option>Sedán</option>
                    <option>Panel / Carga</option>
                    <option>Camión</option>
                    <option>Motocicleta</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Marca / Modelo / Año *</label>
                <input required value={vehicleForm.brandModel} onChange={(e) => setVehicleForm({ ...vehicleForm, brandModel: e.target.value })} placeholder="Ej. Nissan Frontier NP300 2025" className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Conductor Asignado</label>
                  <input value={vehicleForm.assignedDriver} onChange={(e) => setVehicleForm({ ...vehicleForm, assignedDriver: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Odómetro Actual (km)</label>
                  <input type="number" value={vehicleForm.odometerKm} onChange={(e) => setVehicleForm({ ...vehicleForm, odometerKm: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Vencimiento Seguro</label>
                  <input type="date" value={vehicleForm.insuranceExpiry} onChange={(e) => setVehicleForm({ ...vehicleForm, insuranceExpiry: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Vencimiento Refrenda</label>
                  <input type="date" value={vehicleForm.registrationExpiry} onChange={(e) => setVehicleForm({ ...vehicleForm, registrationExpiry: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setVehicleModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs">Cancelar</button>
                <button disabled={submitting} type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-bold text-xs">Guardar Vehículo</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: BITÁCORA FLOTA ==================== */}
      {fleetLogModalVehicle && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 mb-4">
              <h3 className="text-lg font-black text-slate-900">Bitácora {fleetLogModalVehicle.plate}</h3>
              <button onClick={() => setFleetLogModalVehicle(null)} className="text-slate-400 font-bold">✕</button>
            </div>
            <form onSubmit={handleAddFleetLog} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Tipo</label>
                  <select value={fleetLogForm.logType} onChange={(e) => setFleetLogForm({ ...fleetLogForm, logType: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg">
                    <option>Combustible</option>
                    <option>Mantenimiento Preventivo</option>
                    <option>Reparación Taller</option>
                    <option>Llantas / Batería</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Costo ($ USD sin IVA)</label>
                  <input type="number" step="0.01" required value={fleetLogForm.cost} onChange={(e) => setFleetLogForm({ ...fleetLogForm, cost: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Kilometraje</label>
                  <input type="number" value={fleetLogForm.km} onChange={(e) => setFleetLogForm({ ...fleetLogForm, km: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Proveedor / Taller</label>
                  <input value={fleetLogForm.vendorName} onChange={(e) => setFleetLogForm({ ...fleetLogForm, vendorName: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
                </div>
              </div>
              <label className="flex items-center gap-2 p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-xs font-bold text-blue-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={fleetLogForm.sendToCxp}
                  onChange={(e) => setFleetLogForm({ ...fleetLogForm, sendToCxp: e.target.checked })}
                />
                📤 Enviar factura automáticamente a CxP [9] y Contabilidad [12]
              </label>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setFleetLogModalVehicle(null)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs">Cancelar</button>
                <button disabled={submitting} type="submit" className="px-5 py-2 rounded-lg bg-blue-600 text-white font-bold text-xs">Registrar Bitácora</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: DOCUMENTO CORPORATIVO ==================== */}
      {docModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 mb-4">
              <h3 className="text-lg font-black text-slate-900">Archivar Documento Corporativo</h3>
              <button onClick={() => setDocModalOpen(false)} className="text-slate-400 font-bold">✕</button>
            </div>
            <form onSubmit={handleCreateDoc} className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Título del Documento *</label>
                <input required value={docForm.title} onChange={(e) => setDocForm({ ...docForm, title: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Categoría</label>
                  <select value={docForm.category} onChange={(e) => setDocForm({ ...docForm, category: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg">
                    <option>Escritura / Acta</option>
                    <option>Poder Legal</option>
                    <option>Licencia / Permiso</option>
                    <option>Póliza de Seguro</option>
                    <option>Contrato Firmado</option>
                    <option>Certificación Fiscal / ISO</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Nivel de Confidencialidad</label>
                  <select value={docForm.confidentiality} onChange={(e) => setDocForm({ ...docForm, confidentiality: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg">
                    <option>Uso Interno</option>
                    <option>Confidencial</option>
                    <option>Restringido Gerencia</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Entidad Emisora</label>
                  <input value={docForm.issuer} onChange={(e) => setDocForm({ ...docForm, issuer: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Fecha Vencimiento (Opcional)</label>
                  <input type="date" value={docForm.expiryDate} onChange={(e) => setDocForm({ ...docForm, expiryDate: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Referencia / Ruta Archivo</label>
                <input value={docForm.fileRef} onChange={(e) => setDocForm({ ...docForm, fileRef: e.target.value })} placeholder="Ej. BOVEDA/LEGAL/Acta-2026.pdf" className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setDocModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs">Cancelar</button>
                <button disabled={submitting} type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-bold text-xs">Guardar en Bóveda</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: PRESUPUESTO ==================== */}
      {budgetModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 mb-4">
              <h3 className="text-lg font-black text-slate-900">
                {editingBudget ? `Ajustar ${editingBudget.budgetCode}` : 'Nueva Partida Presupuestaria'}
              </h3>
              <button onClick={() => setBudgetModalOpen(false)} className="text-slate-400 font-bold">✕</button>
            </div>
            <form onSubmit={handleSaveBudget} className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Categoría *</label>
                <input required disabled={!!editingBudget} value={budgetForm.category} onChange={(e) => setBudgetForm({ ...budgetForm, category: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-100" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Presupuesto Anual ($ USD)</label>
                  <input type="number" step="0.01" required value={budgetForm.budgetedAmount} onChange={(e) => setBudgetForm({ ...budgetForm, budgetedAmount: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Cuenta Contable [12]</label>
                  <select disabled={!!editingBudget} value={budgetForm.accountingCode} onChange={(e) => setBudgetForm({ ...budgetForm, accountingCode: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-100">
                    {data.catalogs.expenseAccounts.map((a) => (
                      <option key={a.code} value={a.code}>{a.code} - {a.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setBudgetModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs">Cancelar</button>
                <button disabled={submitting} type="submit" className="px-5 py-2 rounded-lg bg-indigo-600 text-white font-bold text-xs">Guardar Presupuesto</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
