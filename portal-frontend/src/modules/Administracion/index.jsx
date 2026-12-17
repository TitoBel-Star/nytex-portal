import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const fmtMoney = (n) =>
  '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const MONTHS_ES = [
  { key: '01', short: 'Ene', label: 'Enero' },
  { key: '02', short: 'Feb', label: 'Febrero' },
  { key: '03', short: 'Mar', label: 'Marzo' },
  { key: '04', short: 'Abr', label: 'Abril' },
  { key: '05', short: 'May', label: 'Mayo' },
  { key: '06', short: 'Jun', label: 'Junio' },
  { key: '07', short: 'Jul', label: 'Julio' },
  { key: '08', short: 'Ago', label: 'Agosto' },
  { key: '09', short: 'Sep', label: 'Septiembre' },
  { key: '10', short: 'Oct', label: 'Octubre' },
  { key: '11', short: 'Nov', label: 'Noviembre' },
  { key: '12', short: 'Dic', label: 'Diciembre' }
];

const getCurrentYearMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

const formatBudgetPeriodLabel = (period, periodMonth) => {
  const pm = String(periodMonth || '').trim();
  const mMatch = pm.match(/^(\d{4})-(0[1-9]|1[0-2])$/);
  if (mMatch) {
    const mInfo = MONTHS_ES.find((x) => x.key === mMatch[2]);
    return `${mInfo ? mInfo.label : mMatch[2]} ${mMatch[1]}`;
  }
  return `${period || '2026'} (Ene–Dic)`;
};

const distributeAmountAcrossMonths = (totalAmount) => {
  const total = Math.round((parseFloat(totalAmount) || 0) * 100) / 100;
  const plan = {};
  if (total <= 0) {
    MONTHS_ES.forEach((m) => { plan[m.key] = ''; });
    return plan;
  }
  const perMonth = Math.floor((total / 12) * 100) / 100;
  let acc = 0;
  MONTHS_ES.forEach((m, idx) => {
    if (idx === 11) {
      plan[m.key] = String(Math.round((total - acc) * 100) / 100);
    } else {
      plan[m.key] = String(perMonth);
      acc = Math.round((acc + perMonth) * 100) / 100;
    }
  });
  return plan;
};

const normalizeMonthlyPlanForForm = (monthlyPlan = {}) => {
  const out = {};
  MONTHS_ES.forEach((m) => {
    const v = monthlyPlan && monthlyPlan[m.key];
    out[m.key] = v !== undefined && v !== null && Number(v) > 0 ? String(v) : '';
  });
  return out;
};

const computeDefaultDueDate = (priority = 'Media') => {
  const dt = new Date();
  const p = String(priority || 'Media').toLowerCase();
  const days = p === 'urgente' ? 1 : p === 'alta' ? 3 : p === 'baja' ? 10 : 5;
  dt.setDate(dt.getDate() + days);
  return dt.toISOString().split('T')[0];
};

const DEFAULT_VIEWER_PROFILE = {
  key: 'global_default',
  scope: 'global_manager',
  employeeCode: '',
  department: 'Dirección General',
  name: 'Gerencia General (Acceso Total)'
};

const loadSavedViewerProfile = () => {
  try {
    const raw = sessionStorage.getItem('nytex_admin_req_viewer');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.key && parsed.scope) return parsed;
    }
  } catch (_) {}
  return DEFAULT_VIEWER_PROFILE;
};

const formatConversationDate = (raw) => {
  if (!raw) return '';
  const str = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const dt = new Date(str);
  if (Number.isNaN(dt.getTime())) return str;
  const pad = (n) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())} ${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
};

const getConversationRoleMeta = (entry) => {
  if (entry.kind === 'initial') {
    return {
      label: '👤 Solicitante · Solicitud inicial',
      badgeCls: 'bg-sky-50 text-sky-700 border-sky-200',
      dotCls: 'bg-sky-500 border-sky-200',
      cardCls: 'bg-sky-50/40 border-sky-200/80'
    };
  }
  if (entry.authorScope === 'requester' || entry.kind === 'requester_reply') {
    return {
      label: '👤 Solicitante',
      badgeCls: 'bg-sky-50 text-sky-700 border-sky-200',
      dotCls: 'bg-sky-500 border-sky-200',
      cardCls: 'bg-sky-50/30 border-sky-200/80'
    };
  }
  if (entry.kind === 'status_action') {
    return {
      label: '⚙️ Acción de Gestión',
      badgeCls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      dotCls: 'bg-emerald-500 border-emerald-200',
      cardCls: 'bg-emerald-50/30 border-emerald-200/80'
    };
  }
  if (entry.authorScope === 'global_manager') {
    return {
      label: '👑 Gerencia General',
      badgeCls: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      dotCls: 'bg-indigo-600 border-indigo-200',
      cardCls: 'bg-white border-indigo-200/80'
    };
  }
  return {
    label: entry.authorDepartment ? `🏢 Jefatura · ${entry.authorDepartment}` : '🏢 Jefatura',
    badgeCls: 'bg-amber-50 text-amber-800 border-amber-200',
    dotCls: 'bg-amber-500 border-amber-200',
    cardCls: 'bg-white border-amber-200/80'
  };
};

const buildRequestConversation = (r) => {
  const targetDept = r.targetDepartment || r.department || 'Administración';
  const initialDate = r.createdAt || r.requestDate || '';
  const initialParsed = initialDate ? new Date(initialDate).getTime() : NaN;
  const initialEntry = {
    id: `INIT-${r.requestCode}`,
    kind: 'initial',
    authorName: r.requesterName || 'Solicitante',
    authorScope: 'requester',
    authorDepartment: r.requesterDepartment || '',
    date: initialDate,
    sortTime: Number.isNaN(initialParsed) ? 0 : initialParsed,
    seqOrder: 0,
    statusChange: 'Requerida',
    titleLine: r.title || '',
    message: r.notes && String(r.notes).trim() ? String(r.notes).trim() : (r.title || 'Solicitud registrada.')
  };

  const rawReplies = Array.isArray(r.responsesLog) ? r.responsesLog : [];
  const normalizedReplies = rawReplies.map((entry, idx) => {
    const rawDate = entry.date || '';
    const parsedTime = rawDate ? new Date(rawDate).getTime() : NaN;
    return {
      id: entry.id || `REPLY-${r.requestCode}-${idx}`,
      kind: entry.kind || (entry.authorScope === 'requester' ? 'requester_reply' : 'manager_reply'),
      authorName: entry.authorName || `Jefatura de ${targetDept}`,
      authorScope: entry.authorScope || 'dept_manager',
      authorDepartment: entry.authorDepartment || '',
      date: rawDate,
      sortTime: Number.isNaN(parsedTime) ? (initialEntry.sortTime + idx + 1) : parsedTime,
      seqOrder: idx + 1,
      statusChange: entry.statusChange || '',
      message: entry.message || ''
    };
  });

  normalizedReplies.sort((a, b) => {
    if (a.sortTime !== b.sortTime) return a.sortTime - b.sortTime;
    return a.seqOrder - b.seqOrder;
  });

  if (normalizedReplies.length === 0 && r.responseMessage) {
    const legacyDate = r.respondedAt || '';
    const legacyParsed = legacyDate ? new Date(legacyDate).getTime() : NaN;
    normalizedReplies.push({
      id: `LEGACY-${r.requestCode}`,
      kind: 'manager_reply',
      authorName: r.respondedBy || `Jefatura de ${targetDept}`,
      authorScope: 'dept_manager',
      authorDepartment: targetDept,
      date: legacyDate,
      sortTime: Number.isNaN(legacyParsed) ? (initialEntry.sortTime + 1) : legacyParsed,
      seqOrder: 1,
      statusChange: r.status || '',
      message: r.responseMessage
    });
  }

  return [initialEntry, ...normalizedReplies];
};

export default function Administracion() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('contratos'); // 'contratos' | 'solicitudes' | 'resguardos_flota' | 'boveda_presupuesto'
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [viewerProfile, setViewerProfile] = useState(loadSavedViewerProfile);
  const viewerRef = useRef(viewerProfile);
  viewerRef.current = viewerProfile;

  const [data, setData] = useState({
    kpis: {},
    viewerContext: DEFAULT_VIEWER_PROFILE,
    requestSummary: { total: 0, requeridas: 0, enProceso: 0, enTiempo: 0, atrasadas: 0, finalizadas: 0, rechazadas: 0, byDepartment: {} },
    contracts: [],
    requests: [],
    custodies: [],
    fleet: [],
    documents: [],
    budgetLines: [],
    budgetByDepartment: [],
    catalogs: {
      vendors: [],
      assets: [],
      employees: [],
      authorizedRequesters: [],
      globalManagers: [],
      departmentManagers: [],
      departments: [],
      expenseAccounts: []
    }
  });

  // Filtros
  const [contractFilter, setContractFilter] = useState('Todos');
  const [contractSearch, setContractSearch] = useState('');
  const [requestFilter, setRequestFilter] = useState('Todas');
  const [requestDeptFilter, setRequestDeptFilter] = useState('Todos');
  const [requestSearch, setRequestSearch] = useState('');
  const [collapsedHistoryCodes, setCollapsedHistoryCodes] = useState({});
  const [requestViewMode, setRequestViewMode] = useState('cards'); // 'cards' | 'timeline'
  const [budgetDeptFilter, setBudgetDeptFilter] = useState('Todos');
  const [budgetYearFilter, setBudgetYearFilter] = useState('Todos');
  const [budgetMonthFilter, setBudgetMonthFilter] = useState('Todos');
  const [budgetViewMode, setBudgetViewMode] = useState('lines'); // 'lines' | 'cashflow'
  const [docSearch, setDocSearch] = useState('');

  const toggleRequestHistory = (requestCode) => {
    setCollapsedHistoryCodes((prev) => ({
      ...prev,
      [requestCode]: !prev[requestCode]
    }));
  };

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
    targetDepartment: 'Administración',
    requesterEmployeeCode: '',
    requesterName: '',
    priority: 'Media',
    dueDate: computeDefaultDueDate('Media'),
    estimatedAmount: '',
    vendorCode: '',
    vendorName: '',
    accountingCode: '6102-06',
    notes: ''
  });

  const [respondModalReq, setRespondModalReq] = useState(null);
  const [respondForm, setRespondForm] = useState({
    responseMessage: '',
    newStatus: 'En Proceso',
    estimatedAmount: '',
    vendorName: '',
    dueDate: ''
  });

  const [accessModalOpen, setAccessModalOpen] = useState(false);
  const [accessDraft, setAccessDraft] = useState([]);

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
    department: 'Administración',
    category: '',
    accountingCode: '6102-01',
    budgetedAmount: '',
    baseExecutedAmount: '0',
    periodMode: 'month', // 'month' | 'annual'
    period: String(new Date().getFullYear()),
    periodMonth: getCurrentYearMonth(),
    monthlyPlan: normalizeMonthlyPlanForForm({}),
    projectionYears: '1',
    annualGrowthPct: '0',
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

  const fetchOverview = async (overrideProfile = null) => {
    try {
      const active = overrideProfile || viewerRef.current || DEFAULT_VIEWER_PROFILE;
      const params = new URLSearchParams();
      if (active.scope) params.set('viewerScope', active.scope);
      if (active.department) params.set('viewerDepartment', active.department);
      if (active.employeeCode) params.set('viewerEmployeeCode', active.employeeCode);
      if (active.name) params.set('viewerName', active.name);

      const res = await fetch(`/api/administracion/overview?${params.toString()}`);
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

  const handleViewerChange = (selectedKey) => {
    const emps = data.catalogs?.employees || [];
    let nextProfile = DEFAULT_VIEWER_PROFILE;

    if (selectedKey === 'global_default') {
      nextProfile = DEFAULT_VIEWER_PROFILE;
    } else if (selectedKey.startsWith('emp:')) {
      const code = selectedKey.slice(4);
      const emp = emps.find((e) => e.employeeCode === code);
      if (emp) {
        const scope = emp.adminAccessScope === 'global_manager'
          ? 'global_manager'
          : emp.adminAccessScope === 'dept_manager'
          ? 'dept_manager'
          : 'requester';
        nextProfile = {
          key: selectedKey,
          scope,
          employeeCode: emp.employeeCode,
          department: scope === 'dept_manager' ? (emp.managedDepartment || emp.department || 'Administración') : (emp.department || 'Dirección General'),
          name: emp.fullName
        };
      }
    } else if (selectedKey.startsWith('dept:')) {
      const dept = selectedKey.slice(5);
      nextProfile = {
        key: selectedKey,
        scope: 'dept_manager',
        employeeCode: '',
        department: dept,
        name: `Jefatura de ${dept}`
      };
    }

    setViewerProfile(nextProfile);
    viewerRef.current = nextProfile;
    setRequestDeptFilter('Todos');
    setCollapsedHistoryCodes({});
    try {
      sessionStorage.setItem('nytex_admin_req_viewer', JSON.stringify(nextProfile));
    } catch (_) {}
    fetchOverview(nextProfile);
  };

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
  const openNewRequestModal = () => {
    const authReqs = data.catalogs?.authorizedRequesters || [];
    const depts = data.catalogs?.departments || ['Administración'];
    const activeCtx = data.viewerContext || viewerProfile;
    const preferredRequester =
      authReqs.find((e) => e.employeeCode === activeCtx.employeeCode) || authReqs[0] || null;
    const defaultTargetDept =
      activeCtx.scope === 'dept_manager' && depts.includes(activeCtx.department)
        ? activeCtx.department
        : depts[0] || 'Administración';

    setRequestForm({
      title: '',
      category: 'Mantenimiento Edificio',
      targetDepartment: defaultTargetDept,
      requesterEmployeeCode: preferredRequester ? preferredRequester.employeeCode : '',
      requesterName: preferredRequester ? preferredRequester.fullName : '',
      priority: 'Media',
      dueDate: computeDefaultDueDate('Media'),
      estimatedAmount: '',
      vendorCode: '',
      vendorName: '',
      accountingCode: '6102-06',
      notes: ''
    });
    setRequestModalOpen(true);
  };

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    if (!requestForm.requesterEmployeeCode) {
      notifyError('Debe seleccionar un solicitante autorizado del listado.');
      return;
    }
    if (!requestForm.targetDepartment) {
      notifyError('Debe seleccionar el departamento destino al que va dirigido el requerimiento.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/administracion/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...requestForm,
          department: requestForm.targetDepartment
        })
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

  const openRespondModal = (reqItem) => {
    setRespondModalReq(reqItem);
    setRespondForm({
      responseMessage: '',
      newStatus: reqItem.status === 'Pendiente' ? 'En Proceso' : reqItem.status,
      estimatedAmount: reqItem.estimatedAmount ? String(reqItem.estimatedAmount) : '',
      vendorName: reqItem.vendorName || '',
      dueDate: reqItem.dueDate || computeDefaultDueDate(reqItem.priority)
    });
  };

  const handleRespondRequest = async (e) => {
    e.preventDefault();
    if (!respondModalReq) return;
    setSubmitting(true);
    try {
      const active = viewerRef.current || DEFAULT_VIEWER_PROFILE;
      const res = await fetch(`/api/administracion/requests/${respondModalReq.requestCode}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...respondForm,
          actorEmployeeCode: active.employeeCode,
          actorScope: active.scope,
          actorDepartment: active.department,
          actorName: active.name
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error enviando respuesta');
      const answeredCode = respondModalReq.requestCode;
      setRespondModalReq(null);
      setCollapsedHistoryCodes((prev) => ({ ...prev, [answeredCode]: false }));
      notify(`💬 ${json.message}`);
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
      const active = viewerRef.current || DEFAULT_VIEWER_PROFILE;
      const res = await fetch(`/api/administracion/requests/${reqItem.requestCode}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          actorEmployeeCode: active.employeeCode,
          actorScope: active.scope,
          actorDepartment: active.department,
          actorName: active.name
        })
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

  const openAccessConfigModal = () => {
    const emps = data.catalogs?.employees || [];
    setAccessDraft(
      emps.map((e) => ({
        employeeCode: e.employeeCode,
        fullName: e.fullName,
        jobTitle: e.jobTitle,
        department: e.department,
        avatar: e.avatar || '👤',
        status: e.status,
        canRequestAdmin: Boolean(e.canRequestAdmin),
        adminAccessScope: e.adminAccessScope || 'none',
        managedDepartment: e.managedDepartment || e.department || 'Administración'
      }))
    );
    setAccessModalOpen(true);
  };

  const handleSaveAccessConfig = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/administracion/access-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employees: accessDraft })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error guardando permisos');
      setAccessModalOpen(false);
      notify(`🔐 ${json.message}`);

      // Si el perfil activo es un empleado editado, refrescar su scope y departamento
      const active = viewerRef.current;
      if (active?.employeeCode) {
        const updatedEmp = accessDraft.find((x) => x.employeeCode === active.employeeCode);
        if (updatedEmp) {
          const scope = updatedEmp.adminAccessScope === 'global_manager'
            ? 'global_manager'
            : updatedEmp.adminAccessScope === 'dept_manager'
            ? 'dept_manager'
            : 'requester';
          const syncedProfile = {
            ...active,
            scope,
            department: scope === 'dept_manager' ? (updatedEmp.managedDepartment || updatedEmp.department) : updatedEmp.department
          };
          setViewerProfile(syncedProfile);
          viewerRef.current = syncedProfile;
          try { sessionStorage.setItem('nytex_admin_req_viewer', JSON.stringify(syncedProfile)); } catch (_) {}
          await fetchOverview(syncedProfile);
          return;
        }
      }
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

      const isMonthMode = budgetForm.periodMode === 'month';
      const cleanPeriodMonth = isMonthMode ? String(budgetForm.periodMonth || getCurrentYearMonth()).trim() : '';
      const resolvedYear = isMonthMode
        ? (cleanPeriodMonth.slice(0, 4) || String(new Date().getFullYear()))
        : (String(budgetForm.period || new Date().getFullYear()).trim().slice(0, 4));

      const numericMonthlyPlan = {};
      if (!isMonthMode && budgetForm.monthlyPlan) {
        MONTHS_ES.forEach((m) => {
          const v = parseFloat(budgetForm.monthlyPlan[m.key]);
          if (!Number.isNaN(v) && v > 0) {
            numericMonthlyPlan[m.key] = Math.round(v * 100) / 100;
          }
        });
      }

      const payload = {
        department: budgetForm.department,
        category: budgetForm.category,
        accountingCode: budgetForm.accountingCode,
        budgetedAmount: budgetForm.budgetedAmount,
        baseExecutedAmount: budgetForm.baseExecutedAmount,
        period: resolvedYear,
        periodMonth: cleanPeriodMonth,
        monthlyPlan: numericMonthlyPlan,
        projectionYears: editingBudget ? 1 : (parseInt(budgetForm.projectionYears, 10) || 1),
        annualGrowthPct: editingBudget ? 0 : (parseFloat(budgetForm.annualGrowthPct) || 0),
        responsible: budgetForm.responsible,
        notes: budgetForm.notes
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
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
    if (requestFilter === 'Requeridas' && r.lifecycleGroup !== 'Requeridas') return false;
    if (requestFilter === 'En Proceso' && r.lifecycleGroup !== 'En Proceso') return false;
    if (requestFilter === 'En Tiempo' && r.slaStatus !== 'En Tiempo') return false;
    if (requestFilter === 'Atrasadas' && r.slaStatus !== 'Atrasada') return false;
    if (requestFilter === 'Finalizadas' && r.lifecycleGroup !== 'Finalizadas') return false;
    if (['Pendiente', 'Aprobada', 'Enviada a CxP', 'Completada', 'Rechazada'].includes(requestFilter) && r.status !== requestFilter) {
      return false;
    }
    if (requestDeptFilter !== 'Todos' && (r.targetDepartment || r.department) !== requestDeptFilter) {
      return false;
    }
    if (requestSearch.trim()) {
      const q = requestSearch.toLowerCase();
      return (
        String(r.requestCode || '').toLowerCase().includes(q) ||
        String(r.title || '').toLowerCase().includes(q) ||
        String(r.targetDepartment || r.department || '').toLowerCase().includes(q) ||
        String(r.requesterName || '').toLowerCase().includes(q) ||
        String(r.category || '').toLowerCase().includes(q) ||
        String(r.vendorName || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const renderSlaBadge = (r) => {
    if (r.slaStatus === 'Finalizada') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          ✅ Finalizada
        </span>
      );
    }
    if (r.slaStatus === 'Rechazada') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
          ⛔ Rechazada
        </span>
      );
    }
    if (r.slaStatus === 'Atrasada') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
          🔴 Atrasada ({r.daysOverdue}d)
        </span>
      );
    }
    const rem = r.daysToDue;
    const remText = rem === 0 ? 'vence hoy' : rem > 0 ? `${rem}d restantes` : '';
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
        🟢 En Tiempo {remText ? `(${remText})` : ''}
      </span>
    );
  };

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
              onClick={openNewRequestModal}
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
          <div className="flex flex-wrap gap-1.5 mt-2 text-xs">
            {(k.overdueRequests || 0) > 0 && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                🔴 {k.overdueRequests} atrasadas
              </span>
            )}
            {(k.urgentRequests || 0) > 0 ? (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                🔥 {k.urgentRequests} urgentes
              </span>
            ) : (
              (k.overdueRequests || 0) === 0 && (
                <span className="text-emerald-600 font-semibold">En tiempo · sin urgentes</span>
              )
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
          {activeTab === 'solicitudes' && (() => {
            const activeCtx = data.viewerContext || viewerProfile;
            const summary = data.requestSummary || {
              total: data.requests.length,
              requeridas: 0,
              enProceso: 0,
              enTiempo: 0,
              atrasadas: 0,
              finalizadas: 0,
              byDepartment: {}
            };
            const isGlobalViewer = activeCtx.scope === 'global_manager';
            const isDeptViewer = activeCtx.scope === 'dept_manager';
            const deptEntries = Object.entries(summary.byDepartment || {});
            const globalMgrs = data.catalogs?.globalManagers || [];
            const deptMgrs = data.catalogs?.departmentManagers || [];
            const authOnlyReqs = (data.catalogs?.authorizedRequesters || []).filter(
              (e) => e.adminAccessScope === 'none'
            );
            const allDepts = data.catalogs?.departments || [];

            return (
              <div className="space-y-4">
                {/* BARRA DE PERFIL / CONTROL DE ACCESO POR GERENCIA Y DEPARTAMENTO */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
                  <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-500">
                          🔐 Perfil de Acceso Activo:
                        </span>
                      </div>
                      <select
                        value={viewerProfile.key}
                        onChange={(e) => handleViewerChange(e.target.value)}
                        className="px-3 py-2 text-xs font-bold border border-slate-300 rounded-xl bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-md w-full"
                      >
                        <optgroup label="👑 Gerentes con Acceso Total (Ven todas las solicitudes)">
                          <option value="global_default">
                            👑 Gerencia General / Dirección (Acceso Total a todos los Deptos.)
                          </option>
                          {globalMgrs.map((emp) => (
                            <option key={emp.employeeCode} value={`emp:${emp.employeeCode}`}>
                              👑 {emp.fullName} ({emp.employeeCode}) — Gerente Acceso Total
                            </option>
                          ))}
                        </optgroup>

                        {deptMgrs.length > 0 && (
                          <optgroup label="🏢 Gerencias / Jefaturas Asignadas (Solo su Departamento)">
                            {deptMgrs.map((emp) => (
                              <option key={emp.employeeCode} value={`emp:${emp.employeeCode}`}>
                                🔒 {emp.fullName} — Jefatura: {emp.managedDepartment || emp.department}
                              </option>
                            ))}
                          </optgroup>
                        )}

                        <optgroup label="🏢 Bandeja Exclusiva por Departamento (Solo ver y contestar su área)">
                          {allDepts.map((dept) => (
                            <option key={dept} value={`dept:${dept}`}>
                              🔒 Gerencia / Jefatura de: {dept}
                            </option>
                          ))}
                        </optgroup>

                        {authOnlyReqs.length > 0 && (
                          <optgroup label="👤 Vista de Solicitante Autorizado (Solo sus propias solicitudes)">
                            {authOnlyReqs.map((emp) => (
                              <option key={emp.employeeCode} value={`emp:${emp.employeeCode}`}>
                                👤 {emp.fullName} ({emp.department}) — Solicitante
                              </option>
                            ))}
                          </optgroup>
                        )}
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={openAccessConfigModal}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition-colors"
                      >
                        ⚙️ Autorizar Solicitantes y Gerencias ({(data.catalogs?.authorizedRequesters || []).length})
                      </button>
                      <button
                        onClick={openNewRequestModal}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                      >
                        + Registrar Solicitud
                      </button>
                    </div>
                  </div>

                  {/* BANNER EXPLICATIVO DE SEGREGACIÓN ACTIVA */}
                  <div
                    className={`mt-3 px-3.5 py-2 rounded-xl text-xs font-semibold flex flex-wrap items-center justify-between gap-2 border ${
                      isGlobalViewer
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : isDeptViewer
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-slate-100 border-slate-200 text-slate-700'
                    }`}
                  >
                    {isGlobalViewer ? (
                      <span>
                        🌐 <strong>Gerencia con Acceso Total ({activeCtx.employeeName || viewerProfile.name}):</strong>{' '}
                        Visualiza todas las solicitudes de todos los departamentos (Requeridas, En Proceso, En Tiempo, Atrasadas y Finalizadas).
                      </span>
                    ) : isDeptViewer ? (
                      <span>
                        🔒 <strong>Bandeja Exclusiva de "{activeCtx.department}" ({activeCtx.employeeName || viewerProfile.name}):</strong>{' '}
                        Solamente puede ver y contestar los requerimientos dirigidos a <strong>{activeCtx.department}</strong>. Las solicitudes de otros departamentos permanecen ocultas.
                      </span>
                    ) : (
                      <span>
                        👤 <strong>Vista de Solicitante ({activeCtx.employeeName || viewerProfile.name}):</strong>{' '}
                        Solo visualiza las solicitudes enviadas por usted. Únicamente la jefatura del departamento destino puede contestarlas.
                      </span>
                    )}
                    <span className="font-mono text-[11px] opacity-80">
                      Mostrando {data.requests.length} solicitud{data.requests.length === 1 ? '' : 'es'} autorizada{data.requests.length === 1 ? '' : 's'}
                    </span>
                  </div>
                </div>

                {/* TABLERO EJECUTIVO DE ESTADOS Y SLA: REQUERIDAS, EN PROCESO, EN TIEMPO, ATRASADAS, FINALIZADAS, RECHAZADAS */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {[
                    {
                      key: 'Requeridas',
                      label: 'Requeridas',
                      sub: 'Pendientes de atención',
                      count: summary.requeridas || 0,
                      icon: '📥',
                      activeCls: 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-200',
                      numCls: 'text-blue-700'
                    },
                    {
                      key: 'En Proceso',
                      label: 'En Proceso',
                      sub: 'Aprobadas / en ejecución',
                      count: summary.enProceso || 0,
                      icon: '⚙️',
                      activeCls: 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-200',
                      numCls: 'text-indigo-700'
                    },
                    {
                      key: 'En Tiempo',
                      label: 'En Tiempo',
                      sub: 'Dentro de fecha límite',
                      count: summary.enTiempo || 0,
                      icon: '🟢',
                      activeCls: 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-200',
                      numCls: 'text-emerald-700'
                    },
                    {
                      key: 'Atrasadas',
                      label: 'Atrasadas',
                      sub: 'Fecha límite vencida',
                      count: summary.atrasadas || 0,
                      icon: '🔴',
                      activeCls: 'border-rose-500 bg-rose-50/70 ring-2 ring-rose-200',
                      numCls: 'text-rose-700'
                    },
                    {
                      key: 'Finalizadas',
                      label: 'Finalizadas',
                      sub: 'Completadas y cerradas',
                      count: summary.finalizadas || 0,
                      icon: '✅',
                      activeCls: 'border-slate-800 bg-slate-100 ring-2 ring-slate-300',
                      numCls: 'text-slate-900'
                    },
                    {
                      key: 'Rechazada',
                      label: 'Rechazadas',
                      sub: 'No aprobadas / denegadas',
                      count: summary.rechazadas || 0,
                      icon: '⛔',
                      activeCls: 'border-rose-700 bg-rose-50/80 ring-2 ring-rose-200',
                      numCls: 'text-rose-800'
                    }
                  ].map((card) => {
                    const isSelected = requestFilter === card.key;
                    return (
                      <button
                        key={card.key}
                        type="button"
                        onClick={() => setRequestFilter(isSelected ? 'Todas' : card.key)}
                        className={`text-left p-3.5 rounded-2xl border bg-white shadow-sm transition-all hover:shadow ${
                          isSelected ? card.activeCls : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{card.label}</span>
                          <span className="text-base">{card.icon}</span>
                        </div>
                        <div className={`text-2xl font-black mt-1 ${card.numCls}`}>{card.count}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{card.sub}</div>
                      </button>
                    );
                  })}
                </div>

                {/* RESUMEN POR DEPARTAMENTO (SOLO VISIBLE PARA GERENTES CON ACCESO TOTAL) */}
                {isGlobalViewer && deptEntries.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                      <h3 className="text-xs font-black uppercase tracking-wider text-slate-600">
                        📊 Vista Global por Departamento Destino (clic para filtrar)
                      </h3>
                      {requestDeptFilter !== 'Todos' && (
                        <button
                          type="button"
                          onClick={() => setRequestDeptFilter('Todos')}
                          className="text-xs font-bold text-blue-600 hover:underline"
                        >
                          Mostrar todos los departamentos
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {deptEntries.map(([dept, stats]) => {
                        const active = requestDeptFilter === dept;
                        return (
                          <button
                            key={dept}
                            type="button"
                            onClick={() => setRequestDeptFilter(active ? 'Todos' : dept)}
                            className={`px-3 py-2 rounded-xl border text-left transition-all text-xs ${
                              active
                                ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                            }`}
                          >
                            <div className="font-bold flex items-center gap-1.5">
                              <span>🏢 {dept}</span>
                              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${active ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                                {stats.total}
                              </span>
                            </div>
                            <div className={`text-[10px] mt-1 flex flex-wrap gap-2 ${active ? 'text-slate-200' : 'text-slate-500'}`}>
                              <span>Req: <strong>{stats.requeridas}</strong></span>
                              <span>Proc: <strong>{stats.enProceso}</strong></span>
                              <span className={active ? 'text-emerald-300' : 'text-emerald-700'}>Tiempo: <strong>{stats.enTiempo}</strong></span>
                              {stats.atrasadas > 0 && (
                                <span className={active ? 'text-rose-300 font-bold' : 'text-rose-600 font-bold'}>
                                  Atrasadas: {stats.atrasadas}
                                </span>
                              )}
                              <span>Fin: <strong>{stats.finalizadas}</strong></span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* LISTA DE SOLICITUDES CON FILTROS Y CONVERSACIONES SECUENCIALES */}
                {(() => {
                  const conversationsByCode = {};
                  const globalSequentialMessages = [];

                  filteredRequests.forEach((r) => {
                    const targetDept = r.targetDepartment || r.department || 'Administración';
                    const conv = buildRequestConversation(r);
                    conversationsByCode[r.requestCode] = conv;
                    conv.forEach((entry, idx) => {
                      globalSequentialMessages.push({
                        key: `${r.requestCode}-${entry.id || idx}`,
                        request: r,
                        requestCode: r.requestCode,
                        requestTitle: r.title,
                        targetDept,
                        entry,
                        reqMessageIndex: idx + 1,
                        reqTotalMessages: conv.length
                      });
                    });
                  });

                  globalSequentialMessages.sort((a, b) => {
                    if (a.entry.sortTime !== b.entry.sortTime) return a.entry.sortTime - b.entry.sortTime;
                    if (a.requestCode !== b.requestCode) return a.requestCode.localeCompare(b.requestCode);
                    return a.reqMessageIndex - b.reqMessageIndex;
                  });

                  const allCollapsed =
                    filteredRequests.length > 0 &&
                    filteredRequests.every((r) => Boolean(collapsedHistoryCodes[r.requestCode]));

                  const toggleAllHistories = () => {
                    if (allCollapsed) {
                      setCollapsedHistoryCodes({});
                    } else {
                      const next = {};
                      filteredRequests.forEach((r) => {
                        next[r.requestCode] = true;
                      });
                      setCollapsedHistoryCodes(next);
                    }
                  };

                  return (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-4 border-b border-slate-100 space-y-3">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5">
                        {['Todas', 'Requeridas', 'En Proceso', 'En Tiempo', 'Atrasadas', 'Finalizadas', 'Aprobada', 'Rechazada', 'Enviada a CxP'].map((st) => (
                          <button
                            key={st}
                            onClick={() => setRequestFilter(st)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                              requestFilter === st
                                ? st === 'Atrasadas'
                                  ? 'bg-rose-600 text-white'
                                  : st === 'Rechazada'
                                  ? 'bg-rose-700 text-white'
                                  : st === 'En Tiempo'
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-blue-600 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {isGlobalViewer ? (
                          <select
                            value={requestDeptFilter}
                            onChange={(e) => setRequestDeptFilter(e.target.value)}
                            className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="Todos">🏢 Todos los Departamentos</option>
                            {allDepts.map((d) => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                          </select>
                        ) : isDeptViewer ? (
                          <span className="px-3 py-1.5 text-xs font-bold rounded-lg bg-amber-100 text-amber-900 border border-amber-200">
                            🔒 Depto: {activeCtx.department}
                          </span>
                        ) : null}

                        <input
                          type="text"
                          value={requestSearch}
                          onChange={(e) => setRequestSearch(e.target.value)}
                          placeholder="🔍 Buscar código, título o solicitante..."
                          className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg w-full sm:w-56 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    {/* SELECTOR DE VISTA: TARJETAS CON CONVERSACIÓN COMPLETA VS BITÁCORA SECUENCIAL GLOBAL */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200">
                        <button
                          type="button"
                          onClick={() => setRequestViewMode('cards')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                            requestViewMode === 'cards'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          📋 Por Solicitud ({filteredRequests.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setRequestViewMode('timeline')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                            requestViewMode === 'timeline'
                              ? 'bg-indigo-600 text-white shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          📜 Todas las Conversaciones en Orden Secuencial ({globalSequentialMessages.length})
                        </button>
                      </div>

                      {requestViewMode === 'cards' && filteredRequests.length > 0 && (
                        <button
                          type="button"
                          onClick={toggleAllHistories}
                          className="text-xs font-bold text-indigo-700 hover:text-indigo-900 hover:underline cursor-pointer"
                        >
                          {allCollapsed ? '▼ Expandir todas las conversaciones' : '▲ Contraer todas las conversaciones'}
                        </button>
                      )}
                    </div>
                  </div>

                  {requestViewMode === 'timeline' ? (
                    <div className="p-4">
                      {globalSequentialMessages.length > 0 ? (
                        <div className="relative pl-5 border-l-2 border-indigo-200 space-y-3">
                          {globalSequentialMessages.map((item, globalIdx) => {
                            const roleMeta = getConversationRoleMeta(item.entry);
                            const formattedDate = formatConversationDate(item.entry.date);
                            const isInitial = item.entry.kind === 'initial';
                            const showTitleLine = isInitial && item.entry.titleLine && item.entry.titleLine !== item.entry.message;
                            return (
                              <div key={item.key} className="relative">
                                <span
                                  className={`absolute -left-[25px] top-3.5 w-3 h-3 rounded-full border-2 ${roleMeta.dotCls}`}
                                />
                                <div className={`p-3 rounded-xl border text-xs ${roleMeta.cardCls}`}>
                                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-mono text-[10px] font-black">
                                        #{globalIdx + 1}
                                      </span>
                                      <span className="font-mono text-[11px] font-bold text-blue-700">
                                        {item.requestCode}
                                      </span>
                                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200">
                                        🎯 {item.targetDept}
                                      </span>
                                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${roleMeta.badgeCls}`}>
                                        {roleMeta.label}
                                      </span>
                                      <span className="font-bold text-slate-900">
                                        {item.entry.authorName}
                                      </span>
                                      {item.entry.authorDepartment && (
                                        <span className="text-[11px] text-slate-500">({item.entry.authorDepartment})</span>
                                      )}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                                      <span className="font-mono text-[10px] text-slate-400">
                                        Msg {item.reqMessageIndex}/{item.reqTotalMessages}
                                      </span>
                                      {formattedDate && <span className="font-mono">{formattedDate}</span>}
                                      {item.entry.statusChange && (
                                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px]">
                                          {item.entry.statusChange === 'Completada' ? 'Finalizada' : item.entry.statusChange}
                                        </span>
                                      )}
                                      {(item.request.canRespond || item.request.canComment) && (
                                        <button
                                          type="button"
                                          onClick={() => openRespondModal(item.request)}
                                          className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                                        >
                                          💬 {item.request.canRespond ? 'Contestar' : 'Responder'}
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                  <div className="text-[11px] font-bold text-slate-600 mb-1">
                                    Asunto: {item.requestTitle}
                                  </div>
                                  {showTitleLine && (
                                    <div className="font-semibold text-slate-900 mb-0.5">{item.entry.titleLine}</div>
                                  )}
                                  <div className="text-slate-800 whitespace-pre-wrap">{item.entry.message}</div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="py-10 text-center text-slate-400 text-sm">
                          No hay conversaciones que coincidan con los filtros seleccionados.
                        </div>
                      )}
                    </div>
                  ) : (
                  <div className="divide-y divide-slate-100">
                    {filteredRequests.map((r) => {
                      const targetDept = r.targetDepartment || r.department || 'Administración';
                      const conversation = conversationsByCode[r.requestCode] || buildRequestConversation(r);
                      const repliesCount = Math.max(0, conversation.length - 1);
                      const isHistoryOpen = !collapsedHistoryCodes[r.requestCode];
                      const latestEntry = conversation[conversation.length - 1];
                      const latestDate = formatConversationDate(latestEntry?.date || r.respondedAt || r.requestDate);

                      return (
                        <div key={r.requestCode} className="p-4 hover:bg-slate-50/70 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1.5">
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
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                                  r.status === 'Rechazada'
                                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                                    : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                                }`}
                              >
                                {r.status === 'Completada' ? 'Finalizada' : r.status}
                              </span>
                              {renderSlaBadge(r)}
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-sky-800 border border-sky-200">
                                🎯 Dirigido a: {targetDept}
                              </span>
                            </div>

                            <div className="font-bold text-slate-900 text-sm">{r.title}</div>

                            <div className="text-xs text-slate-500 mt-1 flex flex-wrap gap-x-2 gap-y-0.5">
                              <span><strong>{r.category}</strong></span>
                              <span>·</span>
                              <span>
                                👤 Solicitante: <strong className="text-slate-700">{r.requesterName}</strong>
                                {r.requesterDepartment ? ` (${r.requesterDepartment})` : ''}
                              </span>
                              {r.vendorName && (
                                <>
                                  <span>·</span>
                                  <span>Proveedor: {r.vendorName}</span>
                                </>
                              )}
                              <span>·</span>
                              <span>Fecha: {r.requestDate}</span>
                              {r.dueDate && (
                                <>
                                  <span>·</span>
                                  <span className={r.slaStatus === 'Atrasada' ? 'text-rose-600 font-bold' : 'font-medium'}>
                                    Límite SLA: {r.dueDate}
                                  </span>
                                </>
                              )}
                            </div>

                            {/* HISTORIAL COMPLETO DE LA CONVERSACIÓN EN ORDEN SECUENCIAL (VISIBLE PARA TODOS LOS PERFILES) */}
                            <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                                <span className="font-bold text-slate-700">
                                  💬 Historial de Conversación Secuencial ({conversation.length}{' '}
                                  {conversation.length === 1 ? 'mensaje' : 'mensajes'})
                                </span>
                                <div className="flex flex-wrap items-center gap-2">
                                  {latestDate && <span className="font-mono text-[11px]">{latestDate}</span>}
                                  <button
                                    type="button"
                                    onClick={() => toggleRequestHistory(r.requestCode)}
                                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md font-bold text-[11px] border transition-colors cursor-pointer ${
                                      isHistoryOpen
                                        ? 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700'
                                        : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                                    }`}
                                  >
                                    {isHistoryOpen
                                      ? `▲ Ocultar historial (${conversation.length})`
                                      : `📜 Ver historial completo (${conversation.length}) ▾`}
                                  </button>
                                </div>
                              </div>

                              {!isHistoryOpen ? (
                                <div className="mt-2 text-slate-700 whitespace-pre-wrap">
                                  <span className="font-bold text-slate-800">
                                    #{conversation.length} {latestEntry?.authorName}:
                                  </span>{' '}
                                  {latestEntry?.message}
                                </div>
                              ) : (
                                <div className="mt-2.5 pt-2.5 border-t border-slate-200">
                                  <div className="relative pl-4 border-l-2 border-indigo-200 space-y-2.5">
                                    {conversation.map((entry, idx) => {
                                      const roleMeta = getConversationRoleMeta(entry);
                                      const formattedDate = formatConversationDate(entry.date);
                                      const isLatest = idx === conversation.length - 1 && conversation.length > 1;
                                      const showTitleLine = entry.kind === 'initial' && entry.titleLine && entry.titleLine !== entry.message;

                                      return (
                                        <div key={entry.id || idx} className="relative">
                                          <span
                                            className={`absolute -left-[21px] top-3 w-2.5 h-2.5 rounded-full border-2 ${roleMeta.dotCls}`}
                                          />
                                          <div
                                            className={`p-2.5 rounded-lg border text-xs ${
                                              isLatest ? 'bg-white border-indigo-300 shadow-2xs' : roleMeta.cardCls
                                            }`}
                                          >
                                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 mb-1">
                                              <div className="flex flex-wrap items-center gap-1.5">
                                                <span className="px-1.5 py-0.5 rounded bg-slate-900 text-white font-mono text-[10px] font-bold">
                                                  #{idx + 1}
                                                </span>
                                                <span className={`px-1.5 py-0.5 rounded-full border text-[10px] font-bold ${roleMeta.badgeCls}`}>
                                                  {roleMeta.label}
                                                </span>
                                                <span className="font-bold text-slate-800">
                                                  {entry.authorName}
                                                </span>
                                                {entry.authorDepartment && (
                                                  <span className="text-[10px] text-slate-400">({entry.authorDepartment})</span>
                                                )}
                                                {isLatest && (
                                                  <span className="px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold">
                                                    Último mensaje
                                                  </span>
                                                )}
                                              </div>
                                              <div className="flex items-center gap-1.5">
                                                {formattedDate && <span className="font-mono text-[11px]">{formattedDate}</span>}
                                                {entry.statusChange && (
                                                  <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px]">
                                                    {entry.statusChange === 'Completada' ? 'Finalizada' : entry.statusChange}
                                                  </span>
                                                )}
                                              </div>
                                            </div>
                                            {showTitleLine && (
                                              <div className="font-semibold text-slate-900 mb-0.5">{entry.titleLine}</div>
                                            )}
                                            <div className="text-slate-700 whitespace-pre-wrap">{entry.message}</div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>

                                  {repliesCount === 0 && !['Completada', 'Finalizada', 'Rechazada'].includes(r.status) && (
                                    <div className="mt-2.5 text-[11px] text-amber-700 font-medium">
                                      ⏳ Pendiente de respuesta por la gerencia/jefatura de <strong>{targetDept}</strong>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col sm:flex-row lg:flex-col items-end gap-3 shrink-0">
                            <div className="text-right">
                              <div className="text-xs text-slate-400">Monto Estimado</div>
                              <div className="font-black text-slate-900">{fmtMoney(r.estimatedAmount)}</div>
                              <div className="mt-1">{renderCxpStatusBadge(r.cxpStatus, r.linkedBillCode)}</div>
                            </div>

                            {r.canRespond ? (
                              <div className="flex flex-wrap justify-end gap-1.5">
                                <button
                                  disabled={submitting}
                                  onClick={() => openRespondModal(r)}
                                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs cursor-pointer"
                                >
                                  💬 Contestar{repliesCount > 0 ? ` (${repliesCount})` : ''}
                                </button>
                                {r.status === 'Pendiente' && (
                                  <button
                                    disabled={submitting}
                                    onClick={() => handleRequestAction(r, { status: 'Aprobada' })}
                                    className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 cursor-pointer"
                                  >
                                    ✓ Aprobar
                                  </button>
                                )}
                                {!r.linkedBillCode && r.status !== 'Rechazada' && (r.estimatedAmount || 0) > 0 && (
                                  <button
                                    disabled={submitting}
                                    onClick={() => handleRequestAction(r, { sendToCxp: true, amount: r.estimatedAmount })}
                                    className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 cursor-pointer"
                                  >
                                    📤 Enviar a CxP [9]
                                  </button>
                                )}
                                {r.status !== 'Completada' && r.status !== 'Rechazada' && (
                                  <button
                                    disabled={submitting}
                                    onClick={() => handleRequestAction(r, { status: 'Completada' })}
                                    className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
                                  >
                                    ✓ Finalizar
                                  </button>
                                )}
                              </div>
                            ) : (
                              <div className="flex flex-wrap justify-end items-center gap-1.5">
                                {r.canComment && (
                                  <button
                                    type="button"
                                    disabled={submitting}
                                    onClick={() => openRespondModal(r)}
                                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-xs cursor-pointer"
                                  >
                                    💬 Responder / Seguimiento{repliesCount > 0 ? ` (${repliesCount})` : ''}
                                  </button>
                                )}
                                <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                                  🔒 Gestión: {targetDept}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {filteredRequests.length === 0 && (
                      <div className="py-10 text-center text-slate-400 text-sm">
                        {isDeptViewer
                          ? `No hay solicitudes dirigidas al departamento "${activeCtx.department}" con el filtro seleccionado.`
                          : 'No hay solicitudes que coincidan con los filtros seleccionados.'}
                      </div>
                    )}
                  </div>
                  )}
                </div>
                  );
                })()}
              </div>
            );
          })()}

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
              {/* PRESUPUESTO ADMINISTRATIVO POR DEPARTAMENTO Y FLUJO DE EFECTIVO MULTI-AÑO */}
              {(() => {
                const allBudgetDepts = data.catalogs?.departments || ['Administración'];
                const availableYears = Array.from(
                  new Set(data.budgetLines.map((b) => String(b.period || '2026').slice(0, 4)))
                ).sort();

                const yearFilteredLines = data.budgetLines.filter((b) => {
                  const bYear = String(b.period || '2026').slice(0, 4);
                  return budgetYearFilter === 'Todos' || bYear === budgetYearFilter;
                });

                const deptSummaryMap = {};
                yearFilteredLines.forEach((b) => {
                  const dept = b.department || 'Administración';
                  if (!deptSummaryMap[dept]) {
                    deptSummaryMap[dept] = {
                      department: dept,
                      linesCount: 0,
                      budgetedAmount: 0,
                      executedAmount: 0,
                      variance: 0,
                      executionPct: 0
                    };
                  }
                  const agg = deptSummaryMap[dept];
                  agg.linesCount += 1;
                  agg.budgetedAmount = Math.round((agg.budgetedAmount + (b.budgetedAmount || 0)) * 100) / 100;
                  agg.executedAmount = Math.round((agg.executedAmount + (b.executedAmount || 0)) * 100) / 100;
                  agg.variance = Math.round((agg.budgetedAmount - agg.executedAmount) * 100) / 100;
                  agg.executionPct = agg.budgetedAmount > 0 ? Math.round((agg.executedAmount / agg.budgetedAmount) * 1000) / 10 : 0;
                });
                const deptSummaries = Object.values(deptSummaryMap).sort((a, b) =>
                  a.department.localeCompare(b.department, 'es')
                );

                const filteredBudgetLines = yearFilteredLines.filter((b) => {
                  const bDept = b.department || 'Administración';
                  if (budgetDeptFilter !== 'Todos' && bDept !== budgetDeptFilter) return false;
                  if (budgetMonthFilter !== 'Todos') {
                    const plan = b.monthlyPlan || {};
                    const monthAmt = Number(plan[budgetMonthFilter] || 0);
                    const isExactMonth = String(b.periodMonth || '').endsWith(`-${budgetMonthFilter}`);
                    if (monthAmt <= 0 && !isExactMonth) return false;
                  }
                  return true;
                });

                const getLineMonthAmount = (b, monthKey) => {
                  const plan = b.monthlyPlan || {};
                  return Math.round((Number(plan[monthKey] || 0)) * 100) / 100;
                };

                const filteredTotalBudget = Math.round(
                  filteredBudgetLines.reduce(
                    (s, b) => s + (budgetMonthFilter !== 'Todos' ? getLineMonthAmount(b, budgetMonthFilter) : (b.budgetedAmount || 0)),
                    0
                  ) * 100
                ) / 100;
                const filteredTotalExecuted = Math.round(filteredBudgetLines.reduce((s, b) => s + (b.executedAmount || 0), 0) * 100) / 100;
                const filteredVariance = Math.round((filteredTotalBudget - filteredTotalExecuted) * 100) / 100;
                const filteredPct = filteredTotalBudget > 0 ? Math.round((filteredTotalExecuted / filteredTotalBudget) * 1000) / 10 : 0;

                const yearsInView = Array.from(
                  new Set(filteredBudgetLines.map((b) => String(b.period || '2026').slice(0, 4)))
                ).sort();

                const cashflowByYear = yearsInView.map((yr) => {
                  const lines = filteredBudgetLines.filter((b) => String(b.period || '2026').slice(0, 4) === yr);
                  const monthTotals = {};
                  MONTHS_ES.forEach((m) => {
                    monthTotals[m.key] = Math.round(
                      lines.reduce((s, b) => s + getLineMonthAmount(b, m.key), 0) * 100
                    ) / 100;
                  });
                  const yearTotal = Math.round(
                    MONTHS_ES.reduce((s, m) => s + (monthTotals[m.key] || 0), 0) * 100
                  ) / 100;
                  return { year: yr, lines, monthTotals, yearTotal };
                });

                const multiYearGrandTotal = Math.round(
                  cashflowByYear.reduce((s, y) => s + y.yearTotal, 0) * 100
                ) / 100;

                const openNewBudgetForDept = (preselectedDept = '') => {
                  const targetDept = preselectedDept || (budgetDeptFilter !== 'Todos' ? budgetDeptFilter : (allBudgetDepts[0] || 'Administración'));
                  const defaultYr = budgetYearFilter !== 'Todos' ? budgetYearFilter : String(new Date().getFullYear());
                  const defaultMo = budgetMonthFilter !== 'Todos' ? budgetMonthFilter : String(new Date().getMonth() + 1).padStart(2, '0');
                  setEditingBudget(null);
                  setBudgetForm({
                    department: targetDept,
                    category: '',
                    accountingCode: '6102-01',
                    budgetedAmount: '',
                    baseExecutedAmount: '0',
                    periodMode: 'month',
                    period: defaultYr,
                    periodMonth: `${defaultYr}-${defaultMo}`,
                    monthlyPlan: normalizeMonthlyPlanForForm({}),
                    projectionYears: '1',
                    annualGrowthPct: '0',
                    responsible: `Jefatura de ${targetDept}`,
                    notes: ''
                  });
                  setBudgetModalOpen(true);
                };

                const openEditBudget = (b) => {
                  const deptName = b.department || 'Administración';
                  const hasSpecificMonth = /^\d{4}-(0[1-9]|1[0-2])$/.test(String(b.periodMonth || ''));
                  const yr = String(b.period || '2026').slice(0, 4);
                  setEditingBudget(b);
                  setBudgetForm({
                    department: deptName,
                    category: b.category,
                    accountingCode: b.accountingCode,
                    budgetedAmount: String(b.budgetedAmount),
                    baseExecutedAmount: String(b.baseExecutedAmount || 0),
                    periodMode: hasSpecificMonth ? 'month' : 'annual',
                    period: yr,
                    periodMonth: hasSpecificMonth ? b.periodMonth : `${yr}-01`,
                    monthlyPlan: normalizeMonthlyPlanForForm(b.monthlyPlan || {}),
                    projectionYears: '1',
                    annualGrowthPct: '0',
                    responsible: b.responsible || '',
                    notes: b.notes || ''
                  });
                  setBudgetModalOpen(true);
                };

                return (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-black text-slate-900">📊 Presupuesto por Departamento &amp; Flujo de Efectivo Multi-Año</h2>
                    <p className="text-xs text-slate-500">
                      Asigne partidas por <strong>departamento, mes y año</strong> para proyectar su flujo de efectivo a varios años. Cada gasto enviado a <strong>CxP [9]</strong> se descuenta automáticamente.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={budgetDeptFilter}
                      onChange={(e) => setBudgetDeptFilter(e.target.value)}
                      className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Todos">🏢 Todos los Deptos ({yearFilteredLines.length})</option>
                      {allBudgetDepts.map((dept) => {
                        const match = deptSummaries.find((x) => x.department === dept);
                        return (
                          <option key={dept} value={dept}>
                            {dept}{match ? ` (${fmtMoney(match.budgetedAmount)})` : ' (Sin partidas)'}
                          </option>
                        );
                      })}
                    </select>

                    <select
                      value={budgetYearFilter}
                      onChange={(e) => setBudgetYearFilter(e.target.value)}
                      className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Todos">📅 Todos los Años ({availableYears.length})</option>
                      {availableYears.map((yr) => (
                        <option key={yr} value={yr}>Año {yr}</option>
                      ))}
                    </select>

                    <select
                      value={budgetMonthFilter}
                      onChange={(e) => setBudgetMonthFilter(e.target.value)}
                      className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Todos">🗓️ Todos los Meses</option>
                      {MONTHS_ES.map((m) => (
                        <option key={m.key} value={m.key}>{m.label}</option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => openNewBudgetForDept()}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer shadow-xs"
                    >
                      + Nueva Partida
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/app/tesoreria?tab=flujo')}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs"
                      title="Ver Flujo de Efectivo Corporativo con Bancos, CxC, CxP, Nómina, Pasivos y Simulador de Inversiones"
                    >
                      📈 Flujo Corporativo &amp; Bancos [10] ➔
                    </button>
                  </div>
                </div>

                {/* RESUMEN POR DEPARTAMENTO (CLIC PARA FILTRAR) */}
                {deptSummaries.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                      <span className="text-[11px] font-black uppercase tracking-wider text-slate-600">
                        🏢 Presupuesto Consolidado por Departamento {budgetYearFilter !== 'Todos' ? `(${budgetYearFilter})` : '(Multi-Año)'} — clic para filtrar
                      </span>
                      {(budgetDeptFilter !== 'Todos' || budgetYearFilter !== 'Todos' || budgetMonthFilter !== 'Todos') && (
                        <button
                          type="button"
                          onClick={() => {
                            setBudgetDeptFilter('Todos');
                            setBudgetYearFilter('Todos');
                            setBudgetMonthFilter('Todos');
                          }}
                          className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                        >
                          Limpiar filtros
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
                      {deptSummaries.map((d) => {
                        const isActive = budgetDeptFilter === d.department;
                        return (
                          <button
                            key={d.department}
                            type="button"
                            onClick={() => setBudgetDeptFilter(isActive ? 'Todos' : d.department)}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                              isActive
                                ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                                : 'bg-white hover:bg-indigo-50/40 text-slate-800 border-slate-200 hover:border-indigo-300'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="font-bold text-xs truncate">🏢 {d.department}</span>
                              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black shrink-0 ${isActive ? 'bg-white/20 text-white' : 'bg-indigo-50 text-indigo-700'}`}>
                                {d.linesCount} {d.linesCount === 1 ? 'part.' : 'parts.'}
                              </span>
                            </div>
                            <div className="mt-1.5 flex items-baseline justify-between text-[11px]">
                              <span className={isActive ? 'text-slate-300' : 'text-slate-500'}>Presupuestado:</span>
                              <span className="font-black">{fmtMoney(d.budgetedAmount)}</span>
                            </div>
                            <div className="flex items-baseline justify-between text-[11px]">
                              <span className={isActive ? 'text-slate-300' : 'text-slate-500'}>Ejecutado:</span>
                              <span className="font-bold">{fmtMoney(d.executedAmount)} ({d.executionPct}%)</span>
                            </div>
                            <div className="w-full h-1.5 rounded-full overflow-hidden mt-1.5 bg-slate-200/80">
                              <div
                                className={`h-full rounded-full ${
                                  d.executionPct >= 100
                                    ? 'bg-rose-500'
                                    : d.executionPct >= 80
                                    ? 'bg-amber-500'
                                    : 'bg-emerald-500'
                                }`}
                                style={{ width: `${Math.min(100, d.executionPct)}%` }}
                              />
                            </div>
                            <div className={`text-[10px] font-bold mt-1.5 ${
                              d.variance < 0
                                ? (isActive ? 'text-rose-300' : 'text-rose-600')
                                : (isActive ? 'text-emerald-300' : 'text-emerald-700')
                            }`}>
                              {d.variance < 0
                                ? `Excedido: ${fmtMoney(Math.abs(d.variance))}`
                                : `Disponible: ${fmtMoney(d.variance)}`}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* SELECTOR DE VISTA: PARTIDAS VS FLUJO DE EFECTIVO MENSUAL / MULTI-AÑO */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setBudgetViewMode('lines')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        budgetViewMode === 'lines'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      📋 Vista por Partidas ({filteredBudgetLines.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setBudgetViewMode('cashflow')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        budgetViewMode === 'cashflow'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      💵 Flujo de Efectivo Mensual / Multi-Año ({yearsInView.length} {yearsInView.length === 1 ? 'año' : 'años'})
                    </button>
                  </div>

                  {/* SUBTOTAL DEL FILTRO ACTIVO */}
                  <div className="flex flex-wrap items-center gap-3 px-3.5 py-2 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs">
                    <span className="font-bold text-indigo-900">
                      {budgetDeptFilter === 'Todos' ? 'Total Global' : `🏢 ${budgetDeptFilter}`}
                      {budgetYearFilter !== 'Todos' ? ` · ${budgetYearFilter}` : ''}
                      {budgetMonthFilter !== 'Todos' ? ` · ${MONTHS_ES.find((m) => m.key === budgetMonthFilter)?.label}` : ''}
                    </span>
                    <span>
                      {budgetMonthFilter !== 'Todos' ? 'Presup. Mes:' : 'Presupuestado:'}{' '}
                      <strong className="text-slate-900">{fmtMoney(filteredTotalBudget)}</strong>
                    </span>
                    {budgetMonthFilter === 'Todos' && (
                      <>
                        <span>Ejecutado: <strong className="text-slate-900">{fmtMoney(filteredTotalExecuted)}</strong> ({filteredPct}%)</span>
                        <span className={`font-black ${filteredVariance < 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                          {filteredVariance < 0 ? `Excedido: ${fmtMoney(Math.abs(filteredVariance))}` : `Disponible: ${fmtMoney(filteredVariance)}`}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {budgetViewMode === 'cashflow' ? (
                  <div className="space-y-4">
                    {/* RESUMEN MULTI-AÑO */}
                    {cashflowByYear.length > 0 ? (
                      <>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                          {cashflowByYear.map((yrBlock) => (
                            <div key={yrBlock.year} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                              <div className="text-[11px] font-bold uppercase text-slate-500">📅 Flujo Año {yrBlock.year}</div>
                              <div className="text-lg font-black text-slate-900 mt-0.5">{fmtMoney(yrBlock.yearTotal)}</div>
                              <div className="text-[10px] text-slate-500">
                                {yrBlock.lines.length} {yrBlock.lines.length === 1 ? 'partida' : 'partidas'} · Prom. {fmtMoney(yrBlock.yearTotal / 12)}/mes
                              </div>
                            </div>
                          ))}
                          {cashflowByYear.length > 1 && (
                            <div className="p-3 rounded-xl bg-indigo-600 text-white shadow-xs">
                              <div className="text-[11px] font-bold uppercase text-indigo-100">
                                📈 Total Flujo ({cashflowByYear.length} Años)
                              </div>
                              <div className="text-lg font-black mt-0.5">{fmtMoney(multiYearGrandTotal)}</div>
                              <div className="text-[10px] text-indigo-100">
                                {cashflowByYear[0].year} – {cashflowByYear[cashflowByYear.length - 1].year}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* MATRIZ MENSUAL POR CADA AÑO */}
                        {cashflowByYear.map((yrBlock) => (
                          <div key={yrBlock.year} className="rounded-xl border border-slate-200 overflow-hidden">
                            <div className="px-4 py-2.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-black tracking-wide">
                                📅 FLUJO DE EFECTIVO PRESUPUESTADO — AÑO {yrBlock.year}
                              </span>
                              <span className="text-xs font-bold text-emerald-300">
                                Total Anual: {fmtMoney(yrBlock.yearTotal)}
                              </span>
                            </div>
                            <div className="overflow-x-auto">
                              <table className="w-full text-left border-collapse text-xs">
                                <thead>
                                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase text-slate-500 font-bold">
                                    <th className="py-2.5 px-3 w-[235px] min-w-[235px] max-w-[235px] sticky left-0 bg-slate-50 z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">Departamento / Partida</th>
                                    {MONTHS_ES.map((m) => (
                                      <th
                                        key={m.key}
                                        className={`py-2.5 px-2.5 text-right whitespace-nowrap ${
                                          budgetMonthFilter === m.key ? 'bg-indigo-100 text-indigo-800' : ''
                                        }`}
                                      >
                                        {m.short}
                                      </th>
                                    ))}
                                    <th className="py-2.5 px-3 text-right bg-indigo-50 text-indigo-800 whitespace-nowrap">Total {yrBlock.year}</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {yrBlock.lines.map((b) => {
                                    const rowTotal = Math.round(
                                      MONTHS_ES.reduce((s, m) => s + getLineMonthAmount(b, m.key), 0) * 100
                                    ) / 100;
                                    return (
                                      <tr key={b.budgetCode} className="hover:bg-slate-50/80">
                                        <td className="py-2 px-3 w-[235px] min-w-[235px] max-w-[235px] sticky left-0 bg-white z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                                          <div className="flex items-center gap-1.5">
                                            <span className="font-mono text-[10px] font-bold text-indigo-600">{b.budgetCode}</span>
                                            <span className="px-1.5 py-0.5 rounded bg-sky-50 text-sky-800 text-[10px] font-bold truncate">
                                              {b.department || 'Administración'}
                                            </span>
                                          </div>
                                          <div className="font-bold text-slate-800 text-[11px] truncate" title={b.category}>
                                            {b.category}
                                          </div>
                                        </td>
                                        {MONTHS_ES.map((m) => {
                                          const val = getLineMonthAmount(b, m.key);
                                          return (
                                            <td
                                              key={m.key}
                                              className={`py-2 px-2.5 text-right font-mono text-[11px] whitespace-nowrap ${
                                                budgetMonthFilter === m.key ? 'bg-indigo-50/70 font-bold text-indigo-900' : val > 0 ? 'text-slate-700' : 'text-slate-300'
                                              }`}
                                            >
                                              {val > 0 ? fmtMoney(val) : '—'}
                                            </td>
                                          );
                                        })}
                                        <td className="py-2 px-3 text-right font-mono font-black text-slate-900 bg-indigo-50/40 whitespace-nowrap">
                                          {fmtMoney(rowTotal)}
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                                <tfoot>
                                  <tr className="bg-slate-100 border-t-2 border-slate-300 font-black text-slate-900">
                                    <td className="py-2.5 px-3 w-[235px] min-w-[235px] max-w-[235px] sticky left-0 bg-slate-100 z-10 text-[11px] uppercase shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                                      Total Mensual {yrBlock.year}
                                    </td>
                                    {MONTHS_ES.map((m) => (
                                      <td
                                        key={m.key}
                                        className={`py-2.5 px-2.5 text-right font-mono text-[11px] whitespace-nowrap ${
                                          budgetMonthFilter === m.key ? 'bg-indigo-200/70 text-indigo-900' : ''
                                        }`}
                                      >
                                        {fmtMoney(yrBlock.monthTotals[m.key] || 0)}
                                      </td>
                                    ))}
                                    <td className="py-2.5 px-3 text-right font-mono text-xs bg-indigo-600 text-white whitespace-nowrap">
                                      {fmtMoney(yrBlock.yearTotal)}
                                    </td>
                                  </tr>
                                </tfoot>
                              </table>
                            </div>
                          </div>
                        ))}
                      </>
                    ) : (
                      <div className="py-8 px-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/50 text-center space-y-2">
                        <div className="text-sm font-bold text-slate-600">
                          No hay partidas presupuestarias para construir el flujo de efectivo con los filtros actuales.
                        </div>
                        <button
                          type="button"
                          onClick={() => openNewBudgetForDept()}
                          className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                        >
                          + Crear Partida / Proyección Multi-Año
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                /* LISTADO DE PARTIDAS */
                <div className="space-y-3">
                  {filteredBudgetLines.map((b) => {
                    const deptName = b.department || 'Administración';
                    const periodBadge = formatBudgetPeriodLabel(b.period, b.periodMonth);
                    const monthSpecificAmt = budgetMonthFilter !== 'Todos' ? getLineMonthAmount(b, budgetMonthFilter) : null;
                    return (
                    <div key={b.budgetCode} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-indigo-600">{b.budgetCode}</span>
                          <span className="font-bold text-slate-900">{b.category}</span>
                          <button
                            type="button"
                            onClick={() => setBudgetDeptFilter(budgetDeptFilter === deptName ? 'Todos' : deptName)}
                            title="Filtrar por este departamento"
                            className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 cursor-pointer"
                          >
                            🏢 {deptName}
                          </button>
                          <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                            📖 {b.accountingCode}
                          </span>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700">
                            📅 {periodBadge}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          {monthSpecificAmt !== null && (
                            <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 font-bold">
                              {MONTHS_ES.find((m) => m.key === budgetMonthFilter)?.short}: {fmtMoney(monthSpecificAmt)}
                            </span>
                          )}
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
                            type="button"
                            onClick={() => openEditBudget(b)}
                            className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold cursor-pointer"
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
                      <div className="flex flex-wrap justify-between gap-2 text-[11px] text-slate-500 mt-1">
                        <span>
                          Responsable: <strong>{b.responsible || `Jefatura de ${deptName}`}</strong>
                          {b.notes ? ` · 📝 ${b.notes}` : ''}
                        </span>
                        <span className="font-bold">{b.executionPct}% ejecutado</span>
                      </div>
                    </div>
                    );
                  })}

                  {filteredBudgetLines.length === 0 && (
                    <div className="py-8 px-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/50 text-center space-y-2">
                      <div className="text-sm font-bold text-slate-600">
                        No hay partidas presupuestarias con los filtros seleccionados.
                      </div>
                      <p className="text-xs text-slate-500">
                        Puede digitar el monto mensual o anual y proyectarlo a varios años para este departamento.
                      </p>
                      <button
                        type="button"
                        onClick={() => openNewBudgetForDept(budgetDeptFilter !== 'Todos' ? budgetDeptFilter : '')}
                        className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                      >
                        + Asignar Presupuesto{budgetDeptFilter !== 'Todos' ? ` a ${budgetDeptFilter}` : ''}
                      </button>
                    </div>
                  )}
                </div>
                )}
              </div>
                );
              })()}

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
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[92vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 mb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900">Nueva Solicitud Interna / Mantenimiento</h3>
                <p className="text-xs text-slate-500">
                  Seleccione un solicitante autorizado y el departamento de la empresa al que va dirigido el requerimiento.
                </p>
              </div>
              <button onClick={() => setRequestModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>
            <form onSubmit={handleCreateRequest} className="space-y-3.5 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Descripción de la Solicitud *</label>
                <input
                  required
                  value={requestForm.title}
                  onChange={(e) => setRequestForm({ ...requestForm, title: e.target.value })}
                  placeholder="Ej. Reparación de luminarias LED en almacén"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Categoría</label>
                  <select
                    value={requestForm.category}
                    onChange={(e) => setRequestForm({ ...requestForm, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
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
                  <label className="block text-xs font-bold text-slate-600 mb-1">Prioridad (define SLA sugerido)</label>
                  <select
                    value={requestForm.priority}
                    onChange={(e) => {
                      const nextPriority = e.target.value;
                      setRequestForm({
                        ...requestForm,
                        priority: nextPriority,
                        dueDate: computeDefaultDueDate(nextPriority)
                      });
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Baja">Baja (10 días)</option>
                    <option value="Media">Media (5 días)</option>
                    <option value="Alta">Alta (3 días)</option>
                    <option value="Urgente">Urgente (1 día)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-600">Solicitante Autorizado *</label>
                    <button
                      type="button"
                      onClick={() => {
                        setRequestModalOpen(false);
                        openAccessConfigModal();
                      }}
                      className="text-[11px] font-bold text-indigo-600 hover:underline"
                    >
                      ⚙️ Autorizar empleados
                    </button>
                  </div>
                  {(data.catalogs?.authorizedRequesters || []).length > 0 ? (
                    <select
                      required
                      value={requestForm.requesterEmployeeCode}
                      onChange={(e) => {
                        const emp = (data.catalogs?.authorizedRequesters || []).find(
                          (x) => x.employeeCode === e.target.value
                        );
                        setRequestForm({
                          ...requestForm,
                          requesterEmployeeCode: e.target.value,
                          requesterName: emp ? emp.fullName : ''
                        });
                      }}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-medium"
                    >
                      <option value="">-- Seleccione empleado autorizado --</option>
                      {(data.catalogs?.authorizedRequesters || []).map((emp) => (
                        <option key={emp.employeeCode} value={emp.employeeCode}>
                          {emp.employeeCode} · {emp.fullName} ({emp.department})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                      No hay empleados autorizados para emitir solicitudes. Haga clic en <strong>Autorizar empleados</strong>.
                    </div>
                  )}
                  <p className="text-[11px] text-slate-400 mt-1">
                    Solo aparecen empleados autorizados desde RRHH [13].
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Departamento Destino (a quién va dirigido) *
                  </label>
                  <select
                    required
                    value={requestForm.targetDepartment}
                    onChange={(e) => setRequestForm({ ...requestForm, targetDepartment: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-medium"
                  >
                    <option value="">-- Seleccione departamento --</option>
                    {(data.catalogs?.departments || []).map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Solo la jefatura de este departamento y gerentes con acceso total podrán verla y contestarla.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Fecha Límite (SLA)</label>
                  <input
                    type="date"
                    required
                    value={requestForm.dueDate}
                    onChange={(e) => setRequestForm({ ...requestForm, dueDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Monto Estimado ($ USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={requestForm.estimatedAmount}
                    onChange={(e) => setRequestForm({ ...requestForm, estimatedAmount: e.target.value })}
                    placeholder="0.00"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Proveedor Sugerido</label>
                  <input
                    list="admin-vendors-list"
                    value={requestForm.vendorName}
                    onChange={(e) => setRequestForm({ ...requestForm, vendorName: e.target.value })}
                    placeholder="Opcional"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                  <datalist id="admin-vendors-list">
                    {(data.catalogs?.vendors || []).map((v) => (
                      <option key={v.code} value={v.name} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Notas / Detalles Adicionales</label>
                <textarea
                  rows={2}
                  value={requestForm.notes}
                  onChange={(e) => setRequestForm({ ...requestForm, notes: e.target.value })}
                  placeholder="Detalle ubicación, urgencia técnica o especificaciones..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setRequestModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                >
                  Cancelar
                </button>
                <button
                  disabled={submitting || (data.catalogs?.authorizedRequesters || []).length === 0}
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs disabled:opacity-50"
                >
                  {submitting ? 'Enviando...' : 'Crear Solicitud'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: CONTESTAR / SEGUIMIENTO DE SOLICITUD ==================== */}
      {respondModalReq && (() => {
        const modalConversation = buildRequestConversation(respondModalReq);
        const isManagerResponder = Boolean(respondModalReq.canRespond);
        return (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-6">
            <div className="flex justify-between items-start pb-3 border-b border-slate-200 mb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-mono text-xs font-bold text-indigo-700">{respondModalReq.requestCode}</span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-sky-800 border border-sky-200">
                    🎯 Depto: {respondModalReq.targetDepartment || respondModalReq.department}
                  </span>
                  {renderSlaBadge(respondModalReq)}
                </div>
                <h3 className="text-base font-black text-slate-900">{respondModalReq.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Solicitante: <strong>{respondModalReq.requesterName}</strong> ·{' '}
                  {isManagerResponder ? 'Contestando como:' : 'Agregando seguimiento como:'}{' '}
                  <strong>{data.viewerContext?.employeeName || viewerProfile.name}</strong>
                </p>
              </div>
              <button onClick={() => setRespondModalReq(null)} className="text-slate-400 hover:text-slate-600 font-bold ml-2">✕</button>
            </div>

            {/* HISTORIAL COMPLETO DE LA CONVERSACIÓN EN ORDEN SECUENCIAL */}
            <div className="mb-4">
              <div className="text-xs font-bold text-indigo-700 uppercase tracking-wider mb-2">
                Historial Completo en Orden Secuencial ({modalConversation.length}{' '}
                {modalConversation.length === 1 ? 'mensaje' : 'mensajes'})
              </div>
              <div className="relative pl-4 border-l-2 border-indigo-200 space-y-2 max-h-64 overflow-y-auto pr-1">
                {modalConversation.map((entry, idx) => {
                  const roleMeta = getConversationRoleMeta(entry);
                  const formattedDate = formatConversationDate(entry.date);
                  const showTitleLine = entry.kind === 'initial' && entry.titleLine && entry.titleLine !== entry.message;
                  return (
                    <div key={entry.id || idx} className="relative">
                      <span className={`absolute -left-[21px] top-3 w-2.5 h-2.5 rounded-full border-2 ${roleMeta.dotCls}`} />
                      <div className={`p-2.5 rounded-xl border text-xs ${roleMeta.cardCls}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 mb-0.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-1.5 py-0.5 rounded bg-slate-900 text-white font-mono text-[10px] font-bold">
                              #{idx + 1}
                            </span>
                            <span className={`px-1.5 py-0.5 rounded-full border text-[10px] font-bold ${roleMeta.badgeCls}`}>
                              {roleMeta.label}
                            </span>
                            <span className="font-bold text-slate-800">{entry.authorName}</span>
                          </div>
                          <span>
                            {formattedDate}
                            {entry.statusChange ? (
                              <>
                                {' · '}
                                <strong>{entry.statusChange === 'Completada' ? 'Finalizada' : entry.statusChange}</strong>
                              </>
                            ) : null}
                          </span>
                        </div>
                        {showTitleLine && (
                          <div className="font-semibold text-slate-900 mb-0.5">{entry.titleLine}</div>
                        )}
                        <div className="text-slate-700 whitespace-pre-wrap">{entry.message}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleRespondRequest} className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  {isManagerResponder
                    ? 'Respuesta / Dictamen de Gerencia o Jefatura *'
                    : 'Mensaje de Seguimiento / Respuesta del Solicitante *'}
                </label>
                <textarea
                  required
                  rows={3}
                  value={respondForm.responseMessage}
                  onChange={(e) => setRespondForm({ ...respondForm, responseMessage: e.target.value })}
                  placeholder={
                    isManagerResponder
                      ? 'Escriba la respuesta oficial, acciones asignadas, fecha de atención o motivo...'
                      : 'Escriba su respuesta o comentario de seguimiento para continuar la conversación...'
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {isManagerResponder ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Actualizar Estado</label>
                      <select
                        value={respondForm.newStatus}
                        onChange={(e) => setRespondForm({ ...respondForm, newStatus: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold"
                      >
                        <option value="Pendiente">Pendiente (Requerida)</option>
                        <option value="En Proceso">En Proceso</option>
                        <option value="Aprobada">Aprobada</option>
                        <option value="Completada">Finalizada (Completada)</option>
                        <option value="Rechazada">Rechazada</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Fecha Límite / Compromiso (SLA)</label>
                      <input
                        type="date"
                        value={respondForm.dueDate}
                        onChange={(e) => setRespondForm({ ...respondForm, dueDate: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Monto Estimado ($ USD)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={respondForm.estimatedAmount}
                        onChange={(e) => setRespondForm({ ...respondForm, estimatedAmount: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Proveedor Asignado</label>
                      <input
                        list="admin-vendors-list"
                        value={respondForm.vendorName}
                        onChange={(e) => setRespondForm({ ...respondForm, vendorName: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-2.5 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-800">
                  Su mensaje se agregará en orden secuencial al historial de esta solicitud. El cambio de estado y aprobaciones permanecen reservados para la jefatura de{' '}
                  <strong>{respondModalReq.targetDepartment || respondModalReq.department}</strong>.
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setRespondModalReq(null)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                >
                  Cancelar
                </button>
                <button
                  disabled={submitting}
                  type="submit"
                  className={`px-5 py-2 rounded-lg text-white font-bold text-xs disabled:opacity-50 ${
                    isManagerResponder ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-sky-600 hover:bg-sky-700'
                  }`}
                >
                  {submitting
                    ? 'Guardando...'
                    : isManagerResponder
                    ? '💬 Enviar Respuesta'
                    : '💬 Enviar Seguimiento'}
                </button>
              </div>
            </form>
          </div>
        </div>
        );
      })()}

      {/* ==================== MODAL: CONFIGURAR SOLICITANTES AUTORIZADOS Y PERMISOS DE GERENCIAS ==================== */}
      {accessModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex justify-between items-start p-5 border-b border-slate-200">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  🔐 Autorización de Solicitantes, Jefaturas por Departamento y Gerentes Globales
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Defina qué empleados de <strong>RRHH [13]</strong> están autorizados para aparecer en <strong>"Solicitante *"</strong>, qué jefaturas solo pueden ver y contestar su departamento, y qué gerentes tienen acceso total a todas las solicitudes.
                </p>
                <div className="flex flex-wrap gap-2 mt-2.5 text-[11px] font-bold">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    ✅ Solicitantes Autorizados: {accessDraft.filter((e) => e.canRequestAdmin).length} / {accessDraft.length}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    🔒 Jefaturas por Depto: {accessDraft.filter((e) => e.adminAccessScope === 'dept_manager').length}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    👑 Gerentes Acceso Total: {accessDraft.filter((e) => e.adminAccessScope === 'global_manager').length}
                  </span>
                </div>
              </div>
              <button onClick={() => setAccessModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold ml-4">✕</button>
            </div>

            <form onSubmit={handleSaveAccessConfig} className="flex flex-col flex-1 overflow-hidden">
              <div className="overflow-y-auto flex-1">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500 font-bold z-10">
                    <tr>
                      <th className="py-3 px-4">Colaborador (RRHH [13])</th>
                      <th className="py-3 px-3 text-center">¿Autorizado a Solicitar?</th>
                      <th className="py-3 px-3">Nivel de Acceso Gerencial</th>
                      <th className="py-3 px-4">Departamento que Gestiona</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {accessDraft.map((emp, idx) => (
                      <tr key={emp.employeeCode} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">
                            {emp.avatar} {emp.fullName}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            <span className="font-mono font-semibold text-indigo-600">{emp.employeeCode}</span> · {emp.jobTitle} · Depto. RRHH: {emp.department}
                          </div>
                        </td>

                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...accessDraft];
                              next[idx] = { ...next[idx], canRequestAdmin: !next[idx].canRequestAdmin };
                              setAccessDraft(next);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
                              emp.canRequestAdmin
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                                : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                            }`}
                          >
                            {emp.canRequestAdmin ? '✅ Autorizado' : '⛔ No autorizado'}
                          </button>
                        </td>

                        <td className="py-3 px-3">
                          <select
                            value={emp.adminAccessScope}
                            onChange={(e) => {
                              const next = [...accessDraft];
                              const nextScope = e.target.value;
                              next[idx] = {
                                ...next[idx],
                                adminAccessScope: nextScope,
                                managedDepartment:
                                  nextScope === 'dept_manager'
                                    ? next[idx].managedDepartment || next[idx].department || 'Administración'
                                    : nextScope === 'global_manager'
                                    ? 'Dirección General'
                                    : ''
                              };
                              setAccessDraft(next);
                            }}
                            className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white font-semibold text-xs"
                          >
                            <option value="none">Sin bandeja gerencial (solo colaborador)</option>
                            <option value="dept_manager">🔒 Gerencia / Jefatura de Depto (Solo su Depto.)</option>
                            <option value="global_manager">👑 Gerente Acceso Total (Ve todas)</option>
                          </select>
                        </td>

                        <td className="py-3 px-4">
                          {emp.adminAccessScope === 'dept_manager' ? (
                            <select
                              value={emp.managedDepartment}
                              onChange={(e) => {
                                const next = [...accessDraft];
                                next[idx] = { ...next[idx], managedDepartment: e.target.value };
                                setAccessDraft(next);
                              }}
                              className="w-full px-2.5 py-1.5 border border-amber-300 bg-amber-50/50 rounded-lg font-semibold text-xs text-amber-950"
                            >
                              {(data.catalogs?.departments || []).map((dept) => (
                                <option key={dept} value={dept}>{dept}</option>
                              ))}
                            </select>
                          ) : emp.adminAccessScope === 'global_manager' ? (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-[11px] border border-emerald-200">
                              🌐 Todos los Departamentos
                            </span>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">No aplica</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between gap-2 p-4 border-t border-slate-200 bg-slate-50">
                <span className="text-[11px] text-slate-500">
                  Los cambios se guardan en la base de datos y se aplican inmediatamente al formulario y a las bandejas.
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setAccessModalOpen(false)}
                    className="px-4 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 font-bold text-xs"
                  >
                    Cancelar
                  </button>
                  <button
                    disabled={submitting}
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs disabled:opacity-50"
                  >
                    {submitting ? 'Guardando...' : '💾 Guardar Permisos'}
                  </button>
                </div>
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

      {/* ==================== MODAL: PRESUPUESTO POR DEPARTAMENTO CON CALENDARIO Y FLUJO MULTI-AÑO ==================== */}
      {budgetModalOpen && (() => {
        const isMonthMode = budgetForm.periodMode === 'month';
        const projYears = Math.min(10, Math.max(1, parseInt(budgetForm.projectionYears, 10) || 1));
        const growthPct = parseFloat(budgetForm.annualGrowthPct) || 0;
        const startYr = isMonthMode
          ? (parseInt(String(budgetForm.periodMonth || '2026-01').slice(0, 4), 10) || 2026)
          : (parseInt(String(budgetForm.period || '2026').slice(0, 4), 10) || 2026);
        const baseAmt = parseFloat(budgetForm.budgetedAmount) || 0;
        let projectedCumulative = 0;
        for (let i = 0; i < projYears; i++) {
          projectedCumulative += Math.round(baseAmt * Math.pow(1 + growthPct / 100, i) * 100) / 100;
        }
        projectedCumulative = Math.round(projectedCumulative * 100) / 100;

        const handleMonthCellChange = (monthKey, rawVal) => {
          const nextPlan = { ...(budgetForm.monthlyPlan || {}), [monthKey]: rawVal };
          let sum = 0;
          MONTHS_ES.forEach((m) => {
            const v = parseFloat(nextPlan[m.key]);
            if (!Number.isNaN(v) && v > 0) sum += v;
          });
          setBudgetForm({
            ...budgetForm,
            monthlyPlan: nextPlan,
            budgetedAmount: sum > 0 ? String(Math.round(sum * 100) / 100) : ''
          });
        };

        return (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[92vh] overflow-y-auto p-6">
            <div className="flex justify-between items-start pb-3 border-b border-slate-200 mb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  {editingBudget ? `Ajustar Partida ${editingBudget.budgetCode}` : 'Nueva Partida Presupuestaria por Departamento'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Seleccione departamento, mes/año en el calendario y proyecte su flujo de efectivo a uno o varios años.
                </p>
              </div>
              <button type="button" onClick={() => setBudgetModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>
            <form onSubmit={handleSaveBudget} className="space-y-3.5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Departamento de la Empresa *</label>
                  <select
                    required
                    value={budgetForm.department}
                    onChange={(e) => setBudgetForm({ ...budgetForm, department: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {(data.catalogs?.departments || ['Administración']).map((dept) => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-600">Periodo (Calendario: Mes / Año) *</label>
                    <div className="inline-flex rounded-md border border-slate-200 overflow-hidden text-[10px] font-bold">
                      <button
                        type="button"
                        onClick={() => setBudgetForm({ ...budgetForm, periodMode: 'month' })}
                        className={`px-2 py-0.5 cursor-pointer ${
                          isMonthMode ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        📅 Mes
                      </button>
                      <button
                        type="button"
                        onClick={() => setBudgetForm({
                          ...budgetForm,
                          periodMode: 'annual',
                          period: String(budgetForm.periodMonth || budgetForm.period || '2026').slice(0, 4),
                          monthlyPlan:
                            Object.values(budgetForm.monthlyPlan || {}).some((x) => Number(x) > 0)
                              ? budgetForm.monthlyPlan
                              : distributeAmountAcrossMonths(budgetForm.budgetedAmount)
                        })}
                        className={`px-2 py-0.5 cursor-pointer ${
                          !isMonthMode ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        📆 Año (12m)
                      </button>
                    </div>
                  </div>

                  {isMonthMode ? (
                    <>
                      <input
                        type="month"
                        required
                        min="2020-01"
                        max="2045-12"
                        value={budgetForm.periodMonth}
                        onChange={(e) => {
                          const val = e.target.value;
                          setBudgetForm({
                            ...budgetForm,
                            periodMonth: val,
                            period: val ? val.slice(0, 4) : budgetForm.period
                          });
                        }}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <p className="text-[10px] text-indigo-700 font-semibold mt-0.5">
                        📅 {formatBudgetPeriodLabel(budgetForm.period, budgetForm.periodMonth)}
                      </p>
                    </>
                  ) : (
                    <>
                      <input
                        type="number"
                        required
                        min="2020"
                        max="2045"
                        value={budgetForm.period}
                        onChange={(e) => setBudgetForm({ ...budgetForm, period: e.target.value })}
                        placeholder="2026"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <p className="text-[10px] text-indigo-700 font-semibold mt-0.5">
                        📆 Flujo mensual completo Ene–Dic {budgetForm.period || '2026'}
                      </p>
                    </>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Categoría / Concepto de Partida *</label>
                <input
                  required
                  value={budgetForm.category}
                  onChange={(e) => setBudgetForm({ ...budgetForm, category: e.target.value })}
                  placeholder="Ej. Mantenimiento Planta, Capacitación RRHH, Publicidad..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {isMonthMode ? 'Presupuesto del Mes ($ USD) *' : 'Presupuesto Anual ($ USD) *'}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={budgetForm.budgetedAmount}
                    onChange={(e) => setBudgetForm({ ...budgetForm, budgetedAmount: e.target.value })}
                    placeholder="0.00"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Ejecutado Base ($ USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={budgetForm.baseExecutedAmount}
                    onChange={(e) => setBudgetForm({ ...budgetForm, baseExecutedAmount: e.target.value })}
                    placeholder="0.00"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Se suma automáticamente con facturas enviadas a CxP [9].</p>
                </div>
              </div>

              {/* DESGLOSE MENSUAL ENE-DIC PARA FLUJO DE EFECTIVO */}
              {!isMonthMode && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-black uppercase tracking-wider text-slate-700">
                      🗓️ Desglose Mensual de Flujo de Efectivo ({budgetForm.period || '2026'})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setBudgetForm({
                          ...budgetForm,
                          monthlyPlan: distributeAmountAcrossMonths(budgetForm.budgetedAmount)
                        })
                      }
                      className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 cursor-pointer"
                    >
                      ⚖️ Distribuir monto ÷ 12 meses
                    </button>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {MONTHS_ES.map((m) => (
                      <div key={m.key}>
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">{m.label}</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={(budgetForm.monthlyPlan && budgetForm.monthlyPlan[m.key]) || ''}
                          onChange={(e) => handleMonthCellChange(m.key, e.target.value)}
                          placeholder="0.00"
                          className="w-full px-2 py-1 text-xs font-mono border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PROYECCIÓN DE FLUJO DE EFECTIVO A X AÑOS (SOLO AL CREAR) */}
              {!editingBudget && (
                <div className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-200 space-y-2">
                  <div className="text-[11px] font-black uppercase tracking-wider text-indigo-800">
                    📈 Proyección de Flujo de Efectivo a Varios Años
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Horizonte de Proyección</label>
                      <select
                        value={budgetForm.projectionYears}
                        onChange={(e) => setBudgetForm({ ...budgetForm, projectionYears: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs font-semibold border border-indigo-200 rounded-lg bg-white"
                      >
                        <option value="1">1 año (solo {startYr})</option>
                        <option value="2">2 años ({startYr} – {startYr + 1})</option>
                        <option value="3">3 años ({startYr} – {startYr + 2})</option>
                        <option value="4">4 años ({startYr} – {startYr + 3})</option>
                        <option value="5">5 años ({startYr} – {startYr + 4})</option>
                        <option value="7">7 años ({startYr} – {startYr + 6})</option>
                        <option value="10">10 años ({startYr} – {startYr + 9})</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Ajuste / Inflación Anual (%)</label>
                      <input
                        type="number"
                        step="0.5"
                        min="-50"
                        max="200"
                        value={budgetForm.annualGrowthPct}
                        onChange={(e) => setBudgetForm({ ...budgetForm, annualGrowthPct: e.target.value })}
                        placeholder="0"
                        className="w-full px-3 py-1.5 text-xs border border-indigo-200 rounded-lg bg-white"
                      />
                    </div>
                  </div>
                  {projYears > 1 && baseAmt > 0 && (
                    <div className="text-[11px] text-indigo-900 font-semibold">
                      ✓ Se generarán <strong>{projYears} partidas</strong> ({startYr}–{startYr + projYears - 1}) con un flujo acumulado proyectado de{' '}
                      <strong>{fmtMoney(projectedCumulative)}</strong>.
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Cuenta Contable [12]</label>
                  <select
                    value={budgetForm.accountingCode}
                    onChange={(e) => setBudgetForm({ ...budgetForm, accountingCode: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {data.catalogs.expenseAccounts.map((a) => (
                      <option key={a.code} value={a.code}>{a.code} - {a.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Responsable del Presupuesto</label>
                  <input
                    list="budget-responsibles-list"
                    value={budgetForm.responsible}
                    onChange={(e) => setBudgetForm({ ...budgetForm, responsible: e.target.value })}
                    placeholder="Ej. Jefatura de Logística"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                  <datalist id="budget-responsibles-list">
                    {(data.catalogs?.employees || []).map((emp) => (
                      <option key={emp.employeeCode} value={`${emp.fullName} (${emp.department})`} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Notas / Alcance de la Partida</label>
                <textarea
                  rows={2}
                  value={budgetForm.notes}
                  onChange={(e) => setBudgetForm({ ...budgetForm, notes: e.target.value })}
                  placeholder="Detalle qué rubros o gastos cubre esta asignación..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setBudgetModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs">Cancelar</button>
                <button disabled={submitting} type="submit" className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs disabled:opacity-50">
                  {submitting
                    ? 'Guardando...'
                    : !editingBudget && projYears > 1
                    ? `Guardar Proyección (${projYears} años)`
                    : 'Guardar Presupuesto'}
                </button>
              </div>
            </form>
          </div>
        </div>
        );
      })()}
    </div>
  );
}
