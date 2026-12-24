import React, { useState, useEffect, useMemo } from 'react';

const MONTHS_SHORT = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const MONTHS_FULL = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

const fmtMoney = (n) => {
  const num = Number(n || 0);
  const sign = num < 0 ? '-' : '';
  return `${sign}$${Math.abs(num).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const fmtCompact = (n) => {
  const num = Number(n || 0);
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  if (abs >= 1000000) return `${sign}$${(abs / 1000000).toFixed(2)}M`;
  if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(1)}k`;
  return `${sign}$${abs.toFixed(0)}`;
};

const formatYm = (ym) => {
  if (!ym || !/^\d{4}-(0[1-9]|1[0-2])$/.test(ym)) return ym || 'N/D';
  const y = ym.slice(0, 4);
  const mIdx = parseInt(ym.slice(5, 7), 10) - 1;
  return `${MONTHS_FULL[mIdx] || ym.slice(5, 7)} ${y}`;
};

const SECTION_META = {
  INGRESOS: {
    title: '(+) 1. ENTRADAS DE EFECTIVO (INGRESOS & COBRANZA)',
    short: 'Ingresos',
    badgeCls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    headerBg: 'bg-emerald-50/70 text-emerald-900',
    categories: ['Ventas & Cobranza Recurrente', 'Contratos / Proyectos Especiales', 'Rendimientos Financieros', 'Otros Ingresos Operativos']
  },
  FINANCIAMIENTO: {
    title: '(+) FINANCIAMIENTO & APORTES DE CAPITAL',
    short: 'Financiamiento',
    badgeCls: 'bg-teal-50 text-teal-800 border-teal-200',
    headerBg: 'bg-teal-50/70 text-teal-900',
    categories: ['Desembolso Préstamo Bancario', 'Línea de Crédito Revolvente', 'Aporte de Capital Accionistas', 'Venta de Activos']
  },
  COSTOS: {
    title: '(-) 2. COSTOS DIRECTOS, COMPRAS & PRODUCCIÓN (COGS)',
    short: 'Costos',
    badgeCls: 'bg-amber-50 text-amber-800 border-amber-200',
    headerBg: 'bg-amber-50/70 text-amber-900',
    categories: ['Costo de Ventas / Compras', 'Materia Prima e Insumos', 'Logística, Fletes y Aduanas', 'Subcontratación / Maquila']
  },
  GASTOS: {
    title: '(-) 3. GASTOS OPERATIVOS, NÓMINA & PRESUPUESTOS (OPEX)',
    short: 'Gastos',
    badgeCls: 'bg-blue-50 text-blue-800 border-blue-200',
    headerBg: 'bg-blue-50/70 text-blue-900',
    categories: ['Gastos Administrativos', 'Gastos Comerciales y Marketing', 'Tecnología, Software y Cloud', 'Mantenimiento y Servicios', 'Alquileres y Seguros']
  },
  PASIVOS: {
    title: '(-) 4. PASIVOS, PROVEEDORES, IMPUESTOS & SERVICIO DE DEUDA',
    short: 'Pasivos',
    badgeCls: 'bg-purple-50 text-purple-800 border-purple-200',
    headerBg: 'bg-purple-50/70 text-purple-900',
    categories: ['Impuestos y Obligaciones Fiscales', 'Servicio de Deuda Bancaria', 'Cuotas Leasing / Arrendamiento Financiero', 'Pago de Dividendos', 'Otras Obligaciones y Pasivos']
  },
  INVERSIONES: {
    title: '(-) 5. INVERSIONES DE CAPITAL (CAPEX & PROYECTOS)',
    short: 'Inversión CAPEX',
    badgeCls: 'bg-rose-50 text-rose-800 border-rose-200',
    headerBg: 'bg-rose-50/70 text-rose-900',
    categories: ['CAPEX: Maquinaria / Expansión', 'Apertura Nueva Sucursal / Bodega', 'Compra de Flota Vehicular', 'Infraestructura TI / ERP', 'Adquisición de Inmueble / Terreno']
  }
};

export default function CashFlowProyectado({ accounts = [], onNotify }) {
  const currentYear = new Date().getFullYear();
  const [startYear, setStartYear] = useState(currentYear);
  const [years, setYears] = useState(3);
  const [minCashBuffer, setMinCashBuffer] = useState(15000);
  const [includeErpCxcCxp, setIncludeErpCxcCxp] = useState(true);
  const [includeErpPayroll, setIncludeErpPayroll] = useState(true);
  const [includeErpBudgets, setIncludeErpBudgets] = useState(true);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [projection, setProjection] = useState(null);
  const [selectedYearTab, setSelectedYearTab] = useState(String(currentYear)); // '2026' | '2027' | ... | 'MULTI'
  const [collapsedSections, setCollapsedSections] = useState({});

  // Simulador instantáneo de inversión ("¿Alcanza el efectivo si invertimos $X en Mes Y, Año Z?")
  const [simEnabled, setSimEnabled] = useState(false);
  const [simConcept, setSimConcept] = useState('Compra de Maquinaria / Expansión');
  const [simAmount, setSimAmount] = useState('100000');
  const [simMonth, setSimMonth] = useState(`${currentYear + 1}-06`);
  const [simDepartment, setSimDepartment] = useState('Dirección General');

  // Modal Agregar / Editar Partida de Flujo
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemForm, setItemForm] = useState({
    section: 'INVERSIONES',
    category: 'CAPEX: Maquinaria / Expansión',
    concept: '',
    department: 'Dirección General',
    bankCode: '',
    amount: '',
    frequency: 'Único',
    startMonth: `${currentYear + 1}-06`,
    endMonth: '',
    annualGrowthPct: '0',
    isSimulation: true,
    active: true,
    notes: ''
  });

  const fetchProjection = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        startYear: String(startYear),
        years: String(years),
        minCashBuffer: String(minCashBuffer),
        includeErpCxcCxp: String(includeErpCxcCxp),
        includeErpPayroll: String(includeErpPayroll),
        includeErpBudgets: String(includeErpBudgets)
      });
      const res = await fetch(`/api/tesoreria/cashflow-projection?${params.toString()}`);
      const json = await res.json();
      if (res.ok) {
        setProjection(json);
        const validYears = (json.annualSummary || []).map((a) => a.year);
        if (selectedYearTab !== 'MULTI' && validYears.length > 0 && !validYears.includes(selectedYearTab)) {
          setSelectedYearTab(validYears[0]);
        }
      }
    } catch (err) {
      console.error('Error cargando flujo de efectivo proyectado:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjection();
  }, [startYear, years, minCashBuffer, includeErpCxcCxp, includeErpPayroll, includeErpBudgets]);

  // Aplicar escenario del Simulador Instantáneo en memoria sobre la cascada real de bancos
  const simulatedData = useMemo(() => {
    if (!projection) return null;
    const amt = simEnabled ? Math.max(0, parseFloat(simAmount) || 0) : 0;
    const targetYm = simEnabled && /^\d{4}-(0[1-9]|1[0-2])$/.test(simMonth) ? simMonth : '';
    const isInHorizon = targetYm && projection.monthKeys.includes(targetYm);

    const timeline = [];
    let running = projection.bankSummary.openingBankBalance;
    let minBal = Infinity;
    let minMonth = projection.monthKeys[0];
    let firstDeficit = null;
    let deficitCount = 0;
    let lowBufCount = 0;
    let beforeSimBalance = null;
    let afterSimBalance = null;
    let postSimMinBalance = Infinity;
    let postSimMinMonth = targetYm;

    for (const m of projection.monthlyTimeline) {
      const extraInv = isInHorizon && m.ym === targetYm ? amt : 0;
      const totalInvestments = Math.round((m.totalInvestments + extraInv) * 100) / 100;
      const netCashFlow = Math.round((m.totalInflows - m.totalCosts - m.totalOpex - m.totalLiabilities - totalInvestments) * 100) / 100;
      const openingBalance = Math.round(running * 100) / 100;
      const closingBalance = Math.round((openingBalance + netCashFlow) * 100) / 100;
      running = closingBalance;

      if (isInHorizon && m.ym === targetYm) {
        beforeSimBalance = m.closingBalance;
        afterSimBalance = closingBalance;
      }
      if (isInHorizon && m.ym >= targetYm && closingBalance < postSimMinBalance) {
        postSimMinBalance = closingBalance;
        postSimMinMonth = m.ym;
      }

      let status = 'OK';
      if (closingBalance < 0) {
        status = 'DEFICIT';
        deficitCount += 1;
        if (!firstDeficit) firstDeficit = m.ym;
      } else if (closingBalance < minCashBuffer) {
        status = 'LOW_BUFFER';
        lowBufCount += 1;
      }
      if (closingBalance < minBal) {
        minBal = closingBalance;
        minMonth = m.ym;
      }

      timeline.push({
        ...m,
        openingBalance,
        simInvestment: extraInv,
        totalInvestments,
        netCashFlow,
        closingBalance,
        status,
        shortfall: closingBalance < 0 ? Math.round(Math.abs(closingBalance) * 100) / 100 : 0
      });
    }

    if (minBal === Infinity) minBal = projection.bankSummary.openingBankBalance;
    if (postSimMinBalance === Infinity) postSimMinBalance = minBal;

    const annual = [];
    for (let y = projection.startYear; y < projection.startYear + projection.years; y++) {
      const yrStr = String(y);
      const yrMs = timeline.filter((m) => m.year === yrStr);
      const sumF = (f) => Math.round(yrMs.reduce((s, m) => s + (m[f] || 0), 0) * 100) / 100;
      const minB = yrMs.reduce((mn, m) => Math.min(mn, m.closingBalance), Infinity);
      annual.push({
        year: yrStr,
        openingBalance: yrMs[0]?.openingBalance ?? projection.bankSummary.openingBankBalance,
        totalInflows: sumF('totalInflows'),
        totalCosts: sumF('totalCosts'),
        totalOpex: sumF('totalOpex'),
        totalLiabilities: sumF('totalLiabilities'),
        operatingCashFlow: sumF('operatingCashFlow'),
        totalInvestments: sumF('totalInvestments'),
        netCashFlow: sumF('netCashFlow'),
        closingBalance: yrMs[yrMs.length - 1]?.closingBalance ?? projection.bankSummary.openingBankBalance,
        minClosingBalance: minB === Infinity ? projection.bankSummary.openingBankBalance : Math.round(minB * 100) / 100,
        deficitMonthsCount: yrMs.filter((m) => m.status === 'DEFICIT').length
      });
    }

    const endingBalance = timeline[timeline.length - 1]?.closingBalance ?? projection.bankSummary.openingBankBalance;
    const maxShortfall = minBal < 0 ? Math.round(Math.abs(minBal) * 100) / 100 : 0;
    const recommendedFinancing = minBal < minCashBuffer ? Math.ceil((minCashBuffer - minBal) / 100) * 100 : 0;

    return {
      timeline,
      annual,
      simApplied: Boolean(isInHorizon && amt > 0),
      simOutOfHorizon: Boolean(simEnabled && amt > 0 && !isInHorizon),
      simMeta: {
        amount: amt,
        ym: targetYm,
        beforeSimBalance,
        afterSimBalance,
        postSimMinBalance: Math.round(postSimMinBalance * 100) / 100,
        postSimMinMonth
      },
      verdict: {
        isViable: minBal >= 0,
        meetsBuffer: minBal >= minCashBuffer,
        openingBankBalance: projection.bankSummary.openingBankBalance,
        endingBankBalance: endingBalance,
        minClosingBalance: Math.round(minBal * 100) / 100,
        minClosingMonth: minMonth,
        maxShortfall,
        firstDeficitMonth: firstDeficit,
        deficitMonthsCount: deficitCount,
        lowBufferMonthsCount: lowBufCount,
        recommendedFinancing
      }
    };
  }, [projection, simEnabled, simAmount, simMonth, minCashBuffer]);

  const openNewItemModal = (presetSection = 'INVERSIONES') => {
    const meta = SECTION_META[presetSection] || SECTION_META.INVERSIONES;
    setEditingItem(null);
    setItemForm({
      section: presetSection,
      category: meta.categories[0] || presetSection,
      concept: '',
      department: 'Dirección General',
      bankCode: accounts[0]?.bankCode || '',
      amount: '',
      frequency: presetSection === 'INVERSIONES' || presetSection === 'FINANCIAMIENTO' ? 'Único' : 'Mensual',
      startMonth: presetSection === 'INVERSIONES' ? `${startYear + (years > 1 ? 1 : 0)}-06` : `${startYear}-01`,
      endMonth: '',
      annualGrowthPct: presetSection === 'INVERSIONES' ? '0' : '3',
      isSimulation: presetSection === 'INVERSIONES',
      active: true,
      notes: ''
    });
    setItemModalOpen(true);
  };

  const openEditItemModal = (item) => {
    setEditingItem(item);
    setItemForm({
      section: item.section,
      category: item.category || '',
      concept: item.concept || '',
      department: item.department || 'Dirección General',
      bankCode: item.bankCode || '',
      amount: String(item.amount || ''),
      frequency: item.frequency || 'Único',
      startMonth: item.startMonth || `${startYear}-01`,
      endMonth: item.endMonth || '',
      annualGrowthPct: String(item.annualGrowthPct || 0),
      isSimulation: Boolean(item.isSimulation),
      active: Boolean(item.active),
      notes: item.notes || ''
    });
    setItemModalOpen(true);
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const url = editingItem
        ? `/api/tesoreria/cashflow-items/${editingItem.itemCode}`
        : '/api/tesoreria/cashflow-items';
      const method = editingItem ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemForm)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error guardando partida');
      setItemModalOpen(false);
      if (onNotify) onNotify(`✓ ${json.message}`);
      await fetchProjection();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCommitSimulatedInvestment = async () => {
    const amt = parseFloat(simAmount) || 0;
    if (amt <= 0 || !simMonth) {
      alert('Ingrese un monto mayor a $0 y un mes/año válido en el simulador.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/tesoreria/cashflow-items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          section: 'INVERSIONES',
          category: 'CAPEX: Inversión Simulada',
          concept: simConcept.trim() || 'Proyecto de Inversión CAPEX',
          department: simDepartment || 'Dirección General',
          amount: amt,
          frequency: 'Único',
          startMonth: simMonth,
          endMonth: '',
          annualGrowthPct: 0,
          isSimulation: true,
          active: true,
          notes: 'Incorporada desde el Simulador Instantáneo de Inversiones.'
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error guardando inversión');
      setSimEnabled(false);
      if (onNotify) onNotify(`✓ ${json.message}`);
      await fetchProjection();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleItemActive = async (item) => {
    try {
      const res = await fetch(`/api/tesoreria/cashflow-items/${item.itemCode}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !item.active })
      });
      if (res.ok) {
        await fetchProjection();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteItem = async (item) => {
    if (!window.confirm(`¿Eliminar la partida "${item.concept}" (${item.itemCode}) del flujo proyectado?`)) return;
    try {
      const res = await fetch(`/api/tesoreria/cashflow-items/${item.itemCode}`, { method: 'DELETE' });
      const json = await res.json();
      if (res.ok) {
        if (onNotify) onNotify(`✓ ${json.message}`);
        await fetchProjection();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleExportCsv = () => {
    if (!projection || !simulatedData) return;
    const headers = ['Concepto / Rubro', 'Seccion', 'Origen', ...projection.monthKeys, 'TOTAL HORIZONTE'];
    const csvRows = [];
    const pushLine = (label, sec, src, vals) => {
      const tot = vals.reduce((s, v) => s + v, 0);
      csvRows.push([`"${label.replace(/"/g, '""')}"`, sec, src, ...vals.map((v) => v.toFixed(2)), tot.toFixed(2)].join(','));
    };
    csvRows.push(['"SALDO INICIAL EN BANCOS"', 'BANCOS', 'REAL', ...simulatedData.timeline.map((m) => m.openingBalance.toFixed(2)), simulatedData.verdict.openingBankBalance.toFixed(2)].join(','));
    for (const r of projection.rows) {
      pushLine(r.label, r.section, r.badge || r.source, projection.monthKeys.map((ym) => r.byMonth[ym] || 0));
    }
    if (simulatedData.simApplied) {
      pushLine(`[SIMULADOR] ${simConcept}`, 'INVERSIONES', 'SIMULACION', simulatedData.timeline.map((m) => m.simInvestment || 0));
    }
    pushLine('FLUJO OPERATIVO NETO', 'RESUMEN', 'CALCULO', simulatedData.timeline.map((m) => m.operatingCashFlow));
    pushLine('FLUJO NETO DEL MES', 'RESUMEN', 'CALCULO', simulatedData.timeline.map((m) => m.netCashFlow));
    csvRows.push(['"SALDO FINAL PROYECTADO EN BANCOS"', 'BANCOS', 'PROYECCION', ...simulatedData.timeline.map((m) => m.closingBalance.toFixed(2)), simulatedData.verdict.endingBankBalance.toFixed(2)].join(','));

    const csv = '\uFEFF' + [headers.join(','), ...csvRows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Flujo_Efectivo_Proyectado_${startYear}_${startYear + years - 1}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading && !projection) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
        Calculando Flujo de Efectivo Proyectado Multi-Año desde Bancos, CxC, CxP, Nómina y Presupuestos...
      </div>
    );
  }

  if (!projection || !simulatedData) return null;

  const { verdict, timeline, annual, simApplied, simOutOfHorizon, simMeta } = simulatedData;
  const totalOperatingHorizon = Math.round(annual.reduce((s, a) => s + a.operatingCashFlow, 0) * 100) / 100;
  const totalInvestmentsHorizon = Math.round(annual.reduce((s, a) => s + a.totalInvestments, 0) * 100) / 100;

  const activeYearMonths = selectedYearTab === 'MULTI'
    ? []
    : timeline.filter((m) => m.year === selectedYearTab);

  const chartMonths = selectedYearTab === 'MULTI'
    ? timeline.filter((m) => m.year === String(startYear))
    : activeYearMonths;

  const maxChartAbs = Math.max(
    minCashBuffer * 1.2,
    ...chartMonths.map((m) => Math.abs(m.closingBalance)),
    1000
  );

  const toggleSection = (sec) => {
    setCollapsedSections((prev) => ({ ...prev, [sec]: !prev[sec] }));
  };

  const renderSectionGroup = (sectionKey, extraSections = []) => {
    const meta = SECTION_META[sectionKey];
    const allSecs = [sectionKey, ...extraSections];
    const secRows = projection.rows.filter((r) => allSecs.includes(r.section));
    const hasSimRow = sectionKey === 'INVERSIONES' && simApplied;
    const isCollapsed = Boolean(collapsedSections[sectionKey]);

    const getMonthTotal = (ym) => {
      const base = secRows.reduce((s, r) => s + (r.byMonth[ym] || 0), 0);
      const simExtra = hasSimRow && ym === simMeta.ym ? simMeta.amount : 0;
      return Math.round((base + simExtra) * 100) / 100;
    };

    const yearGroupTotal = Math.round(
      activeYearMonths.reduce((s, m) => s + getMonthTotal(m.ym), 0) * 100
    ) / 100;

    return (
      <React.Fragment key={sectionKey}>
        <tr
          onClick={() => toggleSection(sectionKey)}
          className={`${meta.headerBg} border-t border-slate-200 cursor-pointer select-none font-black`}
        >
          <td className="py-2 px-3 sticky left-0 z-10 w-[280px] min-w-[280px] max-w-[280px] shadow-[2px_0_5px_-2px_rgba(0,0,0,0.12)]" style={{ backgroundColor: 'inherit' }}>
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="truncate">{isCollapsed ? '▸' : '▾'} {meta.title}</span>
            </div>
          </td>
          {activeYearMonths.map((m) => {
            const val = getMonthTotal(m.ym);
            return (
              <td key={m.ym} className="py-2 px-2.5 text-right font-mono text-[11px] whitespace-nowrap">
                {val > 0 ? fmtMoney(val) : '—'}
              </td>
            );
          })}
          <td className="py-2 px-3 text-right font-mono text-xs font-black whitespace-nowrap">
            {fmtMoney(yearGroupTotal)}
          </td>
        </tr>

        {!isCollapsed && secRows.map((r) => {
          const rowYearTotal = Math.round(
            activeYearMonths.reduce((s, m) => s + (r.byMonth[m.ym] || 0), 0) * 100
          ) / 100;
          if (rowYearTotal <= 0 && r.source !== 'ERP_REAL') return null;
          return (
            <tr key={r.id} className="hover:bg-slate-50/90 border-t border-slate-100">
              <td className="py-1.5 px-3 pl-5 sticky left-0 bg-white z-10 w-[280px] min-w-[280px] max-w-[280px] shadow-[2px_0_5px_-2px_rgba(0,0,0,0.10)]">
                <div className="flex items-center gap-1.5">
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border shrink-0 ${
                    r.source === 'ERP_REAL'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : r.source === 'SIMULACION'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}>
                    {r.badge}
                  </span>
                  <span className="text-[11px] text-slate-700 truncate" title={r.label}>{r.label}</span>
                </div>
              </td>
              {activeYearMonths.map((m) => {
                const v = r.byMonth[m.ym] || 0;
                return (
                  <td key={m.ym} className={`py-1.5 px-2.5 text-right font-mono text-[11px] whitespace-nowrap ${v > 0 ? 'text-slate-700' : 'text-slate-300'}`}>
                    {v > 0 ? fmtMoney(v) : '—'}
                  </td>
                );
              })}
              <td className="py-1.5 px-3 text-right font-mono text-[11px] font-bold text-slate-800 whitespace-nowrap bg-slate-50/60">
                {fmtMoney(rowYearTotal)}
              </td>
            </tr>
          );
        })}

        {!isCollapsed && hasSimRow && (
          <tr className="bg-rose-50/60 border-t border-rose-200">
            <td className="py-1.5 px-3 pl-5 sticky left-0 bg-rose-50 z-10 w-[280px] min-w-[280px] max-w-[280px] shadow-[2px_0_5px_-2px_rgba(0,0,0,0.10)]">
              <div className="flex items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-rose-600 text-white shrink-0">🧪 SIMULADOR</span>
                <span className="text-[11px] font-bold text-rose-900 truncate" title={simConcept}>{simConcept || 'Inversión Simulada'}</span>
              </div>
            </td>
            {activeYearMonths.map((m) => {
              const v = m.ym === simMeta.ym ? simMeta.amount : 0;
              return (
                <td key={m.ym} className={`py-1.5 px-2.5 text-right font-mono text-[11px] whitespace-nowrap ${v > 0 ? 'font-black text-rose-700' : 'text-slate-300'}`}>
                  {v > 0 ? fmtMoney(v) : '—'}
                </td>
              );
            })}
            <td className="py-1.5 px-3 text-right font-mono text-[11px] font-black text-rose-700 whitespace-nowrap bg-rose-100/50">
              {fmtMoney(activeYearMonths.some((m) => m.ym === simMeta.ym) ? simMeta.amount : 0)}
            </td>
          </tr>
        )}
      </React.Fragment>
    );
  };

  return (
    <div className="space-y-5">
      {/* 1. CABECERA DE PARÁMETROS DEL FLUJO CORPORATIVO */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span>📈</span> Flujo de Efectivo Proyectado Corporativo (CFO) &amp; Simulador de Inversiones
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Consolida <strong>Saldos Reales en Bancos + Cajas</strong>, <strong>CxC [8]</strong>, <strong>Costos</strong>, <strong>Nómina [14]</strong>, <strong>Presupuestos Deptos. [27]</strong>, <strong>CxP [9]</strong>, <strong>Pasivos / Deuda</strong> e <strong>Inversiones CAPEX</strong> para validar si el efectivo alcanza mes a mes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openNewItemModal('INVERSIONES')}
              className="px-3.5 py-2 rounded-lg text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-xs cursor-pointer"
            >
              💎 + Programar Inversión (CAPEX)
            </button>
            <button
              type="button"
              onClick={() => openNewItemModal('INGRESOS')}
              className="px-3.5 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs cursor-pointer"
            >
              + Nueva Partida (Ingreso / Costo / Gasto / Pasivo)
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 cursor-pointer"
            >
              📥 Exportar Excel (CSV)
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3 pt-3 border-t border-slate-100 text-xs">
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Año Inicial</label>
            <input
              type="number"
              min="2020"
              max="2040"
              value={startYear}
              onChange={(e) => setStartYear(parseInt(e.target.value, 10) || currentYear)}
              className="w-24 px-2.5 py-1.5 border border-slate-300 rounded-lg font-bold text-slate-900"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Horizonte de Proyección</label>
            <select
              value={years}
              onChange={(e) => setYears(parseInt(e.target.value, 10) || 3)}
              className="px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-bold text-slate-900"
            >
              <option value={1}>1 Año (12 meses)</option>
              <option value={2}>2 Años (24 meses)</option>
              <option value={3}>3 Años (36 meses)</option>
              <option value={4}>4 Años (48 meses)</option>
              <option value={5}>5 Años (60 meses)</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Colchón Mínimo Bancos ($ USD)</label>
            <input
              type="number"
              step="1000"
              min="0"
              value={minCashBuffer}
              onChange={(e) => setMinCashBuffer(Math.max(0, parseFloat(e.target.value) || 0))}
              className="w-36 px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono font-bold text-slate-900"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 ml-auto">
            <span className="text-[10px] font-black uppercase text-slate-400">Fuentes ERP en vivo:</span>
            <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 font-semibold cursor-pointer">
              <input type="checkbox" checked={includeErpCxcCxp} onChange={(e) => setIncludeErpCxcCxp(e.target.checked)} />
              CxC [8] / CxP [9]
            </label>
            <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 font-semibold cursor-pointer">
              <input type="checkbox" checked={includeErpPayroll} onChange={(e) => setIncludeErpPayroll(e.target.checked)} />
              Nómina [14] ({fmtCompact(projection.erpSources.monthlyPayrollFullCost)}/m)
            </label>
            <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 font-semibold cursor-pointer">
              <input type="checkbox" checked={includeErpBudgets} onChange={(e) => setIncludeErpBudgets(e.target.checked)} />
              Presup. Deptos [27] ({projection.erpSources.adminBudgetLinesCount})
            </label>
          </div>
        </div>
      </div>

      {/* 2. DICTAMEN DE VIABILIDAD DE CAJA ("¿ALCANZA EL EFECTIVO?") */}
      <div
        className={`rounded-2xl border p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
          !verdict.isViable
            ? 'bg-rose-50 border-rose-300 text-rose-950'
            : !verdict.meetsBuffer
            ? 'bg-amber-50 border-amber-300 text-amber-950'
            : 'bg-emerald-50 border-emerald-300 text-emerald-950'
        }`}
      >
        <div className="space-y-1">
          <div className="text-sm font-black flex items-center gap-2">
            {!verdict.isViable ? (
              <>🔴 DÉFICIT DE CAJA DETECTADO — EL EFECTIVO EN BANCOS NO ALCANZA</>
            ) : !verdict.meetsBuffer ? (
              <>⚠️ ALERTA DE LIQUIDEZ — EL EFECTIVO ALCANZA, PERO BAJA DEL COLCHÓN MÍNIMO ({fmtMoney(minCashBuffer)})</>
            ) : (
              <>✅ LIQUIDEZ ÓPTIMA — EL EFECTIVO EN BANCOS ALCANZA EN TODO EL HORIZONTE ({startYear}–{startYear + years - 1})</>
            )}
          </div>
          <div className="text-xs opacity-90">
            {!verdict.isViable ? (
              <>
                Primer mes con saldo bancario negativo: <strong>{formatYm(verdict.firstDeficitMonth)}</strong> ·
                Déficit máximo proyectado: <strong>-{fmtMoney(verdict.maxShortfall)}</strong> ({verdict.deficitMonthsCount} {verdict.deficitMonthsCount === 1 ? 'mes' : 'meses'} en rojo).
                Financiamiento / capital mínimo requerido para mantener colchón: <strong>{fmtMoney(verdict.recommendedFinancing)}</strong>.
              </>
            ) : !verdict.meetsBuffer ? (
              <>
                El saldo mínimo en bancos llega a <strong>{fmtMoney(verdict.minClosingBalance)}</strong> en <strong>{formatYm(verdict.minClosingMonth)}</strong> ({verdict.lowBufferMonthsCount} {verdict.lowBufferMonthsCount === 1 ? 'mes' : 'meses'} por debajo del colchón de {fmtMoney(minCashBuffer)}).
              </>
            ) : (
              <>
                Punto más bajo en bancos: <strong>{fmtMoney(verdict.minClosingBalance)}</strong> en <strong>{formatYm(verdict.minClosingMonth)}</strong> (siempre por encima del colchón mínimo de {fmtMoney(minCashBuffer)}).
              </>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!verdict.isViable && (
            <button
              type="button"
              onClick={() => openNewItemModal('FINANCIAMIENTO')}
              className="px-3.5 py-2 rounded-lg text-xs font-black bg-rose-700 hover:bg-rose-800 text-white cursor-pointer"
            >
              🏦 + Simular Línea de Crédito ({fmtMoney(verdict.recommendedFinancing)})
            </button>
          )}
        </div>
      </div>

      {/* 3. KPIs EJECUTIVOS DE CAJA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="text-[10px] font-bold uppercase text-slate-400">Saldo Inicial Real (Bancos + Cajas)</div>
          <div className="text-xl font-black text-slate-900 mt-1">{fmtMoney(verdict.openingBankBalance)}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Líquido: {fmtCompact(projection.bankSummary.liquidBanksBalance)} · Cajas: {fmtCompact(projection.bankSummary.cajasBalance)}
            {projection.bankSummary.plazoFijoBalance > 0 ? ` (+Plazo Fijo ${fmtCompact(projection.bankSummary.plazoFijoBalance)})` : ''}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="text-[10px] font-bold uppercase text-slate-400">Flujo Operativo ({years} {years === 1 ? 'año' : 'años'})</div>
          <div className={`text-xl font-black mt-1 ${totalOperatingHorizon >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
            {fmtMoney(totalOperatingHorizon)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Entradas − Costos − Gastos − Pasivos</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="text-[10px] font-bold uppercase text-slate-400">Inversiones CAPEX ({years} {years === 1 ? 'año' : 'años'})</div>
          <div className="text-xl font-black text-rose-700 mt-1">{fmtMoney(totalInvestmentsHorizon)}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {simApplied ? `Incluye simulador (+${fmtCompact(simMeta.amount)})` : 'Proyectos e inversiones programadas'}
          </div>
        </div>
        <div className={`rounded-xl border p-4 shadow-xs ${!verdict.isViable ? 'bg-rose-50 border-rose-200' : !verdict.meetsBuffer ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-200'}`}>
          <div className="text-[10px] font-bold uppercase text-slate-500">Saldo Mínimo Proyectado</div>
          <div className={`text-xl font-black mt-1 ${!verdict.isViable ? 'text-rose-700' : !verdict.meetsBuffer ? 'text-amber-700' : 'text-emerald-700'}`}>
            {fmtMoney(verdict.minClosingBalance)}
          </div>
          <div className="text-[11px] text-slate-600 mt-0.5">Punto crítico: <strong>{formatYm(verdict.minClosingMonth)}</strong></div>
        </div>
        <div className="bg-slate-900 text-white rounded-xl p-4 shadow-xs">
          <div className="text-[10px] font-bold uppercase text-slate-300">Saldo Final Bancos (Dic {startYear + years - 1})</div>
          <div className={`text-xl font-black mt-1 ${verdict.endingBankBalance >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
            {fmtMoney(verdict.endingBankBalance)}
          </div>
          <div className="text-[11px] text-slate-300 mt-0.5">
            Variación neta: {fmtMoney(verdict.endingBankBalance - verdict.openingBankBalance)}
          </div>
        </div>
      </div>

      {/* 4. SIMULADOR INSTANTÁNEO DE INVERSIÓN ("¿ALCANZA SI INVERTIMOS $X EN MES Y / AÑO Z?") */}
      <div className="bg-gradient-to-r from-indigo-50 via-white to-rose-50/40 rounded-2xl border-2 border-indigo-200 shadow-sm p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-black text-indigo-950 flex items-center gap-2">
              <span>🧪</span> Simulador Instantáneo de Inversión (Prueba de Estrés de Caja)
            </h3>
            <p className="text-xs text-slate-600">
              Pruebe cualquier inversión de <strong>$X</strong> en el <strong>Mes y Año</strong> que desee para verificar al instante si el efectivo en bancos alcanza sin afectar la operación.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-indigo-300 text-xs font-black text-indigo-800 cursor-pointer shadow-2xs">
            <input
              type="checkbox"
              checked={simEnabled}
              onChange={(e) => setSimEnabled(e.target.checked)}
              className="w-4 h-4 accent-indigo-600"
            />
            {simEnabled ? 'Simulación ACTIVA en el Flujo' : 'Activar Simulación en Vivo'}
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end text-xs">
          <div className="lg:col-span-2">
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Proyecto / Inversión a Evaluar</label>
            <input
              type="text"
              value={simConcept}
              onChange={(e) => { setSimConcept(e.target.value); if (!simEnabled) setSimEnabled(true); }}
              placeholder="Ej. Nueva Sucursal, Maquinaria, Flota..."
              className="w-full px-3 py-2 border border-indigo-200 rounded-lg bg-white font-semibold"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Monto Inversión ($ USD)</label>
            <input
              type="number"
              step="1000"
              min="0"
              value={simAmount}
              onChange={(e) => { setSimAmount(e.target.value); if (!simEnabled) setSimEnabled(true); }}
              className="w-full px-3 py-2 border border-indigo-200 rounded-lg bg-white font-mono font-black text-rose-700"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Mes y Año (Calendario)</label>
            <input
              type="month"
              min={`${startYear}-01`}
              max={`${startYear + years - 1}-12`}
              value={simMonth}
              onChange={(e) => { setSimMonth(e.target.value); if (!simEnabled) setSimEnabled(true); }}
              className="w-full px-3 py-2 border border-indigo-200 rounded-lg bg-white font-semibold"
            />
          </div>
          <div>
            <button
              type="button"
              disabled={submitting || !simEnabled || (parseFloat(simAmount) || 0) <= 0}
              onClick={handleCommitSimulatedInvestment}
              className="w-full px-3 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 cursor-pointer shadow-xs"
            >
              💾 Guardar en Flujo Oficial
            </button>
          </div>
        </div>

        {simOutOfHorizon && (
          <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800 font-semibold">
            ⚠️ El mes seleccionado ({formatYm(simMonth)}) está fuera del horizonte actual ({startYear}–{startYear + years - 1}). Amplíe el <strong>Horizonte de Proyección</strong> arriba para visualizarlo.
          </div>
        )}

        {simApplied && (
          <div className={`p-3.5 rounded-xl border grid grid-cols-1 md:grid-cols-4 gap-3 items-center text-xs ${
            simMeta.postSimMinBalance < 0
              ? 'bg-rose-50 border-rose-300'
              : simMeta.postSimMinBalance < minCashBuffer
              ? 'bg-amber-50 border-amber-300'
              : 'bg-emerald-50 border-emerald-300'
          }`}>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-500">Saldo Bancos ANTES ({formatYm(simMeta.ym)})</div>
              <div className="text-base font-black text-slate-900">{fmtMoney(simMeta.beforeSimBalance)}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-500">Saldo Bancos DESPUÉS ({formatYm(simMeta.ym)})</div>
              <div className={`text-base font-black ${(simMeta.afterSimBalance || 0) < 0 ? 'text-rose-700' : 'text-slate-900'}`}>
                {fmtMoney(simMeta.afterSimBalance)}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-500">Mínimo Posterior ({formatYm(simMeta.postSimMinMonth)})</div>
              <div className={`text-base font-black ${simMeta.postSimMinBalance < 0 ? 'text-rose-700' : simMeta.postSimMinBalance < minCashBuffer ? 'text-amber-700' : 'text-emerald-700'}`}>
                {fmtMoney(simMeta.postSimMinBalance)}
              </div>
            </div>
            <div className="text-right">
              {simMeta.postSimMinBalance < 0 ? (
                <span className="inline-block px-3 py-1.5 rounded-lg bg-rose-600 text-white font-black text-xs">
                  🔴 NO ALCANZA (Faltan {fmtMoney(Math.abs(simMeta.postSimMinBalance))})
                </span>
              ) : simMeta.postSimMinBalance < minCashBuffer ? (
                <span className="inline-block px-3 py-1.5 rounded-lg bg-amber-500 text-white font-black text-xs">
                  ⚠️ ALCANZA BAJO COLCHÓN
                </span>
              ) : (
                <span className="inline-block px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-black text-xs">
                  ✅ SÍ ALCANZA EL EFECTIVO
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 5. GRÁFICA VISUAL DE EVOLUCIÓN DE SALDO EN BANCOS */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
              🏦 Evolución Mensual del Saldo Final en Bancos — Año {selectedYearTab === 'MULTI' ? startYear : selectedYearTab}
            </h3>
            <p className="text-[11px] text-slate-500">
              Verde: sobre colchón ({fmtMoney(minCashBuffer)}) · Ámbar: bajo colchón · Rojo: déficit de caja (efectivo insuficiente).
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" /> Óptimo</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-amber-400 inline-block" /> Bajo Colchón</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-rose-600 inline-block" /> Déficit</span>
          </div>
        </div>
        <div className="overflow-x-auto pb-1">
          <div className="min-w-[520px]">
            <div className="grid grid-cols-12 gap-1.5 items-end h-40 pt-4 border-b border-slate-200">
          {chartMonths.map((m, idx) => {
            const pct = Math.min(100, Math.max(8, Math.round((Math.abs(m.closingBalance) / maxChartAbs) * 100)));
            const barCls = m.status === 'DEFICIT'
              ? 'bg-rose-600'
              : m.status === 'LOW_BUFFER'
              ? 'bg-amber-400'
              : 'bg-emerald-500';
            const hasInv = m.totalInvestments > 0;
            return (
              <div key={m.ym} className="flex flex-col items-center justify-end h-full group" title={`${formatYm(m.ym)}: Saldo Final ${fmtMoney(m.closingBalance)} (Inversiones: ${fmtMoney(m.totalInvestments)})`}>
                <div className={`text-[9px] font-mono font-bold mb-1 ${m.status === 'DEFICIT' ? 'text-rose-700' : 'text-slate-600'}`}>
                  {fmtCompact(m.closingBalance)}
                </div>
                {hasInv && (
                  <span className="text-[9px] mb-0.5" title={`Inversión CAPEX: ${fmtMoney(m.totalInvestments)}`}>💎</span>
                )}
                <div className={`w-full max-w-[34px] rounded-t-md transition-all ${barCls}`} style={{ height: `${pct}%` }} />
              </div>
            );
          })}
          </div>
          <div className="grid grid-cols-12 gap-1.5 mt-1.5 text-center text-[10px] font-bold text-slate-500">
            {MONTHS_SHORT.map((lbl) => (
              <div key={lbl}>{lbl}</div>
            ))}
          </div>
          </div>
        </div>
      </div>

      {/* 6. MATRIZ EJECUTIVA DEL FLUJO DE EFECTIVO PROYECTADO (ESTILO GRANDES EMPRESAS) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
          <div className="flex flex-wrap items-center gap-1.5">
            {annual.map((a) => (
              <button
                key={a.year}
                type="button"
                onClick={() => setSelectedYearTab(a.year)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-colors cursor-pointer ${
                  selectedYearTab === a.year
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                📅 Año {a.year} {a.deficitMonthsCount > 0 ? '🔴' : ''}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedYearTab('MULTI')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-colors cursor-pointer ${
                selectedYearTab === 'MULTI'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-indigo-50 text-indigo-800 border border-indigo-200 hover:bg-indigo-100'
              }`}
            >
              📊 Resumen Multi-Año ({years} {years === 1 ? 'año' : 'años'})
            </button>
          </div>
          <span className="text-[11px] text-slate-500 font-semibold">
            Clic en cualquier encabezado de sección para expandir o contraer detalle
          </span>
        </div>

        {selectedYearTab === 'MULTI' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900 text-white text-[11px] uppercase font-bold">
                  <th className="py-3 px-4 min-w-[260px]">Rubro del Flujo de Efectivo Corporativo</th>
                  {annual.map((a) => (
                    <th key={a.year} className="py-3 px-4 text-right">Año {a.year}</th>
                  ))}
                  <th className="py-3 px-4 text-right bg-indigo-700">Total {years} Años</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono">
                <tr className="bg-slate-100 font-black">
                  <td className="py-2.5 px-4 font-sans text-slate-900">SALDO INICIAL EN BANCOS</td>
                  {annual.map((a) => <td key={a.year} className="py-2.5 px-4 text-right">{fmtMoney(a.openingBalance)}</td>)}
                  <td className="py-2.5 px-4 text-right bg-slate-200">{fmtMoney(verdict.openingBankBalance)}</td>
                </tr>
                <tr className="bg-emerald-50/40">
                  <td className="py-2.5 px-4 font-sans font-bold text-emerald-900">(+) Total Entradas de Efectivo &amp; Financiamiento</td>
                  {annual.map((a) => <td key={a.year} className="py-2.5 px-4 text-right text-emerald-800 font-bold">{fmtMoney(a.totalInflows)}</td>)}
                  <td className="py-2.5 px-4 text-right font-black text-emerald-900 bg-emerald-50">{fmtMoney(annual.reduce((s, a) => s + a.totalInflows, 0))}</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-sans font-semibold text-amber-900">(-) Costos Directos, Compras &amp; Producción</td>
                  {annual.map((a) => <td key={a.year} className="py-2.5 px-4 text-right">{fmtMoney(a.totalCosts)}</td>)}
                  <td className="py-2.5 px-4 text-right font-bold bg-slate-50">{fmtMoney(annual.reduce((s, a) => s + a.totalCosts, 0))}</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-sans font-semibold text-blue-900">(-) Gastos Operativos, Nómina [14] &amp; Presup. [27]</td>
                  {annual.map((a) => <td key={a.year} className="py-2.5 px-4 text-right">{fmtMoney(a.totalOpex)}</td>)}
                  <td className="py-2.5 px-4 text-right font-bold bg-slate-50">{fmtMoney(annual.reduce((s, a) => s + a.totalOpex, 0))}</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-sans font-semibold text-purple-900">(-) Pasivos, CxP [9], Impuestos &amp; Deuda</td>
                  {annual.map((a) => <td key={a.year} className="py-2.5 px-4 text-right">{fmtMoney(a.totalLiabilities)}</td>)}
                  <td className="py-2.5 px-4 text-right font-bold bg-slate-50">{fmtMoney(annual.reduce((s, a) => s + a.totalLiabilities, 0))}</td>
                </tr>
                <tr className="bg-slate-50 font-black">
                  <td className="py-2.5 px-4 font-sans text-slate-900">(=) FLUJO DE CAJA OPERATIVO NETO</td>
                  {annual.map((a) => (
                    <td key={a.year} className={`py-2.5 px-4 text-right ${a.operatingCashFlow >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {fmtMoney(a.operatingCashFlow)}
                    </td>
                  ))}
                  <td className="py-2.5 px-4 text-right bg-slate-100">{fmtMoney(totalOperatingHorizon)}</td>
                </tr>
                <tr className="bg-rose-50/40">
                  <td className="py-2.5 px-4 font-sans font-bold text-rose-900">(-) Inversiones de Capital (CAPEX)</td>
                  {annual.map((a) => <td key={a.year} className="py-2.5 px-4 text-right text-rose-700 font-bold">{fmtMoney(a.totalInvestments)}</td>)}
                  <td className="py-2.5 px-4 text-right font-black text-rose-800 bg-rose-50">{fmtMoney(totalInvestmentsHorizon)}</td>
                </tr>
                <tr className="bg-slate-900 text-white font-black">
                  <td className="py-3 px-4 font-sans">(=) SALDO FINAL PROYECTADO EN BANCOS</td>
                  {annual.map((a) => (
                    <td key={a.year} className={`py-3 px-4 text-right ${a.closingBalance < 0 ? 'text-rose-300' : 'text-emerald-300'}`}>
                      {fmtMoney(a.closingBalance)}
                    </td>
                  ))}
                  <td className={`py-3 px-4 text-right bg-indigo-700 ${verdict.endingBankBalance < 0 ? 'text-rose-200' : 'text-white'}`}>
                    {fmtMoney(verdict.endingBankBalance)}
                  </td>
                </tr>
                <tr className="bg-slate-50">
                  <td className="py-2 px-4 font-sans text-[11px] font-bold text-slate-600">Punto Mínimo en Bancos durante el Año</td>
                  {annual.map((a) => (
                    <td key={a.year} className={`py-2 px-4 text-right text-[11px] font-bold ${a.minClosingBalance < 0 ? 'text-rose-700 bg-rose-50' : a.minClosingBalance < minCashBuffer ? 'text-amber-700 bg-amber-50' : 'text-emerald-700'}`}>
                      {fmtMoney(a.minClosingBalance)}
                    </td>
                  ))}
                  <td className={`py-2 px-4 text-right text-[11px] font-black ${!verdict.isViable ? 'text-rose-700 bg-rose-100' : 'text-emerald-700 bg-emerald-50'}`}>
                    {fmtMoney(verdict.minClosingBalance)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900 text-white text-[10px] uppercase font-bold">
                  <th className="py-3 px-3 sticky left-0 bg-slate-900 z-20 w-[280px] min-w-[280px] max-w-[280px] shadow-[2px_0_5px_-2px_rgba(0,0,0,0.3)]">
                    Rubro / Flujo Año {selectedYearTab}
                  </th>
                  {activeYearMonths.map((m, idx) => (
                    <th key={m.ym} className={`py-3 px-2.5 text-right whitespace-nowrap ${simApplied && m.ym === simMeta.ym ? 'bg-rose-700 text-white' : ''}`}>
                      {MONTHS_SHORT[idx]} {selectedYearTab.slice(2)}
                    </th>
                  ))}
                  <th className="py-3 px-3 text-right bg-indigo-700 whitespace-nowrap">Total {selectedYearTab}</th>
                </tr>
              </thead>
              <tbody>
                {/* SALDO INICIAL EN BANCOS */}
                <tr className="bg-slate-100 font-black border-b border-slate-300">
                  <td className="py-2.5 px-3 sticky left-0 bg-slate-100 z-10 w-[280px] min-w-[280px] max-w-[280px] shadow-[2px_0_5px_-2px_rgba(0,0,0,0.12)] text-slate-900">
                    🏦 SALDO INICIAL EN BANCOS
                  </td>
                  {activeYearMonths.map((m) => (
                    <td key={m.ym} className="py-2.5 px-2.5 text-right font-mono text-[11px] whitespace-nowrap text-slate-800">
                      {fmtMoney(m.openingBalance)}
                    </td>
                  ))}
                  <td className="py-2.5 px-3 text-right font-mono text-xs bg-slate-200 whitespace-nowrap">
                    {fmtMoney(activeYearMonths[0]?.openingBalance || 0)}
                  </td>
                </tr>

                {/* 1. ENTRADAS (+ FINANCIAMIENTO) */}
                {renderSectionGroup('INGRESOS', ['FINANCIAMIENTO'])}

                {/* 2. COSTOS DIRECTOS */}
                {renderSectionGroup('COSTOS')}

                {/* 3. GASTOS OPERATIVOS, NÓMINA Y PRESUPUESTOS */}
                {renderSectionGroup('GASTOS')}

                {/* 4. PASIVOS, PROVEEDORES E IMPUESTOS */}
                {renderSectionGroup('PASIVOS')}

                {/* FLUJO OPERATIVO NETO */}
                <tr className="bg-slate-100 border-t-2 border-slate-300 font-black">
                  <td className="py-2 px-3 sticky left-0 bg-slate-100 z-10 w-[280px] min-w-[280px] max-w-[280px] shadow-[2px_0_5px_-2px_rgba(0,0,0,0.12)] text-slate-900">
                    (=) FLUJO DE CAJA OPERATIVO NETO
                  </td>
                  {activeYearMonths.map((m) => (
                    <td key={m.ym} className={`py-2 px-2.5 text-right font-mono text-[11px] whitespace-nowrap ${m.operatingCashFlow >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {fmtMoney(m.operatingCashFlow)}
                    </td>
                  ))}
                  <td className="py-2 px-3 text-right font-mono text-xs bg-slate-200 whitespace-nowrap">
                    {fmtMoney(activeYearMonths.reduce((s, m) => s + m.operatingCashFlow, 0))}
                  </td>
                </tr>

                {/* 5. INVERSIONES CAPEX */}
                {renderSectionGroup('INVERSIONES')}

                {/* FLUJO NETO DEL MES */}
                <tr className="bg-indigo-50/70 border-t border-indigo-200 font-black">
                  <td className="py-2 px-3 sticky left-0 bg-indigo-50 z-10 w-[280px] min-w-[280px] max-w-[280px] shadow-[2px_0_5px_-2px_rgba(0,0,0,0.12)] text-indigo-950">
                    (=) FLUJO NETO DEL MES
                  </td>
                  {activeYearMonths.map((m) => (
                    <td key={m.ym} className={`py-2 px-2.5 text-right font-mono text-[11px] whitespace-nowrap ${m.netCashFlow >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {fmtMoney(m.netCashFlow)}
                    </td>
                  ))}
                  <td className="py-2 px-3 text-right font-mono text-xs bg-indigo-100 text-indigo-950 whitespace-nowrap">
                    {fmtMoney(activeYearMonths.reduce((s, m) => s + m.netCashFlow, 0))}
                  </td>
                </tr>

                {/* SALDO FINAL EN BANCOS */}
                <tr className="bg-slate-900 text-white font-black border-t-2 border-slate-700">
                  <td className="py-3 px-3 sticky left-0 bg-slate-900 z-10 w-[280px] min-w-[280px] max-w-[280px] shadow-[2px_0_5px_-2px_rgba(0,0,0,0.3)]">
                    💰 SALDO FINAL EN BANCOS
                  </td>
                  {activeYearMonths.map((m) => (
                    <td
                      key={m.ym}
                      className={`py-3 px-2.5 text-right font-mono text-[11px] whitespace-nowrap ${
                        m.status === 'DEFICIT'
                          ? 'bg-rose-600 text-white'
                          : m.status === 'LOW_BUFFER'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-emerald-300'
                      }`}
                    >
                      <div>{fmtMoney(m.closingBalance)}</div>
                      {m.status === 'DEFICIT' && <div className="text-[9px] font-sans font-black">DÉFICIT</div>}
                    </td>
                  ))}
                  <td className="py-3 px-3 text-right font-mono text-xs bg-indigo-600 text-white whitespace-nowrap">
                    {fmtMoney(activeYearMonths[activeYearMonths.length - 1]?.closingBalance || 0)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 7. PARTIDAS PROYECTADAS E INVERSIONES CAPEX CONFIGURADAS (CONTROL DE ESCENARIOS) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-black text-slate-900">
              🗂️ Partidas Proyectadas, Pasivos e Inversiones CAPEX ({projection.items.length})
            </h3>
            <p className="text-xs text-slate-500">
              Active o desactive cualquier partida o inversión con un clic para comparar escenarios de caja sin borrarla.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => openNewItemModal('INVERSIONES')}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 cursor-pointer"
            >
              💎 + Inversión
            </button>
            <button
              type="button"
              onClick={() => openNewItemModal('PASIVOS')}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 cursor-pointer"
            >
              + Pasivo / Préstamo
            </button>
            <button
              type="button"
              onClick={() => openNewItemModal('COSTOS')}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 cursor-pointer"
            >
              + Costo / Gasto
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase text-slate-500 font-bold">
                <th className="py-2.5 px-3">Activo</th>
                <th className="py-2.5 px-3">Sección</th>
                <th className="py-2.5 px-3">Concepto &amp; Departamento</th>
                <th className="py-2.5 px-3">Calendario &amp; Frecuencia</th>
                <th className="py-2.5 px-3 text-right">Monto Base</th>
                <th className="py-2.5 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {projection.items.map((item) => {
                const meta = SECTION_META[item.section] || SECTION_META.GASTOS;
                return (
                  <tr key={item.itemCode} className={!item.active ? 'opacity-50 bg-slate-50' : 'hover:bg-slate-50/70'}>
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => handleToggleItemActive(item)}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black border cursor-pointer ${
                          item.active
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                            : 'bg-slate-200 text-slate-600 border-slate-300'
                        }`}
                      >
                        {item.active ? '● ON' : '○ OFF'}
                      </button>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeCls}`}>
                        {meta.short}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-slate-900">
                        <span className="font-mono text-[10px] text-indigo-600 mr-1.5">{item.itemCode}</span>
                        {item.concept}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {item.category} · 🏢 {item.department || 'Dirección General'}
                        {item.notes ? ` · ${item.notes}` : ''}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="font-bold text-slate-800">
                        📅 {formatYm(item.startMonth)}
                        {item.endMonth ? ` ➔ ${formatYm(item.endMonth)}` : ''}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {item.frequency} {item.annualGrowthPct ? `· +${item.annualGrowthPct}% anual` : ''}
                      </div>
                    </td>
                    <td className={`py-2.5 px-3 text-right font-mono font-black whitespace-nowrap ${
                      item.section === 'INGRESOS' || item.section === 'FINANCIAMIENTO' ? 'text-emerald-700' : 'text-rose-700'
                    }`}>
                      {item.section === 'INGRESOS' || item.section === 'FINANCIAMIENTO' ? '+' : '-'}{fmtMoney(item.amount)}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditItemModal(item)}
                          className="px-2 py-1 rounded bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-[11px] cursor-pointer"
                        >
                          ✏️
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item)}
                          className="px-2 py-1 rounded bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 font-bold text-[11px] cursor-pointer"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL AGREGAR / EDITAR PARTIDA DE FLUJO DE EFECTIVO */}
      {itemModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[92vh] overflow-y-auto p-6">
            <div className="flex justify-between items-start pb-3 border-b border-slate-200 mb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  {editingItem ? `Editar Partida ${editingItem.itemCode}` : 'Nueva Partida en Flujo de Efectivo Proyectado'}
                </h3>
                <p className="text-xs text-slate-500">
                  Registre ingresos, costos, gastos, pasivos, préstamos o inversiones CAPEX con mes y año exactos.
                </p>
              </div>
              <button type="button" onClick={() => setItemModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>
            <form onSubmit={handleSaveItem} className="space-y-3.5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Tipo / Rubro Financiero *</label>
                  <select
                    value={itemForm.section}
                    onChange={(e) => {
                      const sec = e.target.value;
                      const meta = SECTION_META[sec] || SECTION_META.GASTOS;
                      setItemForm({
                        ...itemForm,
                        section: sec,
                        category: meta.categories[0] || sec,
                        frequency: sec === 'INVERSIONES' || sec === 'FINANCIAMIENTO' ? 'Único' : itemForm.frequency
                      });
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-bold"
                  >
                    <option value="INGRESOS">(+) Ingresos / Ventas Proyectadas</option>
                    <option value="FINANCIAMIENTO">(+) Financiamiento / Préstamo / Capital</option>
                    <option value="COSTOS">(-) Costos Directos / Compras (COGS)</option>
                    <option value="GASTOS">(-) Gastos Operativos / Administrativos</option>
                    <option value="PASIVOS">(-) Pasivos / Impuestos / Cuota Deuda</option>
                    <option value="INVERSIONES">(-) Inversión de Capital (CAPEX)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Categoría *</label>
                  <input
                    list="cf-categories-list"
                    required
                    value={itemForm.category}
                    onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                  <datalist id="cf-categories-list">
                    {(SECTION_META[itemForm.section]?.categories || []).map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Concepto / Descripción *</label>
                <input
                  required
                  value={itemForm.concept}
                  onChange={(e) => setItemForm({ ...itemForm, concept: e.target.value })}
                  placeholder="Ej. Compra Maquinaria Planta 2, Cuota Préstamo Banco Agrícola, Ventas E-Commerce..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Monto ($ USD) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={itemForm.amount}
                    onChange={(e) => setItemForm({ ...itemForm, amount: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Frecuencia</label>
                  <select
                    value={itemForm.frequency}
                    onChange={(e) => setItemForm({ ...itemForm, frequency: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold"
                  >
                    <option value="Único">Único (una sola vez)</option>
                    <option value="Mensual">Mensual</option>
                    <option value="Trimestral">Trimestral</option>
                    <option value="Semestral">Semestral</option>
                    <option value="Anual">Anual</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Crecimiento Anual (%)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={itemForm.annualGrowthPct}
                    onChange={(e) => setItemForm({ ...itemForm, annualGrowthPct: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Mes y Año de Inicio (Calendario) *</label>
                  <input
                    type="month"
                    required
                    value={itemForm.startMonth}
                    onChange={(e) => setItemForm({ ...itemForm, startMonth: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Mes y Año Fin (Opcional si recurrente)</label>
                  <input
                    type="month"
                    disabled={itemForm.frequency === 'Único'}
                    value={itemForm.frequency === 'Único' ? '' : itemForm.endMonth}
                    onChange={(e) => setItemForm({ ...itemForm, endMonth: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Departamento</label>
                  <select
                    value={itemForm.department}
                    onChange={(e) => setItemForm({ ...itemForm, department: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {(projection.departments || ['Dirección General']).map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Cuenta Bancaria (Referencia)</label>
                  <select
                    value={itemForm.bankCode}
                    onChange={(e) => setItemForm({ ...itemForm, bankCode: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="">Tesorería Consolidada (Todos los Bancos)</option>
                    {(accounts || []).map((a) => (
                      <option key={a.bankCode} value={a.bankCode}>{a.bankCode} - {a.bankName}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Notas / Supuestos Financieros</label>
                <textarea
                  rows={2}
                  value={itemForm.notes}
                  onChange={(e) => setItemForm({ ...itemForm, notes: e.target.value })}
                  placeholder="Supuestos de cobro, condiciones del proveedor o retorno esperado..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setItemModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs">
                  Cancelar
                </button>
                <button disabled={submitting} type="submit" className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs disabled:opacity-50">
                  {submitting ? 'Guardando...' : 'Guardar en Flujo Proyectado'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
