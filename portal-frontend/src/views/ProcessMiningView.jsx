import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import CelonisProcessExplorer from '../components/CelonisProcessExplorer';
import {
  BUSINESS_CYCLES,
  CYCLE_MAP,
  CANONICAL_LOCATIONS,
  computeDateBounds,
  parseCSV,
  parseEventDate,
  runHeuristicMiner
} from '../services/heuristicMiner';

const DEFAULT_CYCLE_ID = 'e2e';
const DEFAULT_CYCLE = CYCLE_MAP[DEFAULT_CYCLE_ID];
const DEFAULT_BOUNDS = computeDateBounds(DEFAULT_CYCLE.csv, parseCSV, 'timestamp');

// Generic conformance rules when user uploads a custom CSV
const CUSTOM_DEVIATIONS = [
  {
    key: 'hasReason',
    icon: '⚠️',
    color: 'amber',
    label: 'Casos con Observación / Desvío',
    desc: 'Eventos que registran una causa de pérdida o incidencia.',
    match: (events) => events.some(e => (e.lostReason || '').trim().length > 0)
  },
  {
    key: 'repeatedActivity',
    icon: '🔄',
    color: 'purple',
    label: 'Re-trabajo (Actividad Repetida)',
    desc: 'Misma actividad ejecutada más de una vez en el mismo caso.',
    match: (events) => {
      const seen = new Set();
      for (const e of events) {
        if (seen.has(e.activity)) return true;
        seen.add(e.activity);
      }
      return false;
    }
  }
];

function escapeCsvVal(val) {
  return `"${String(val ?? '').replace(/"/g, '""')}"`;
}

export default function ProcessMiningView() {
  const navigate = useNavigate();

  // Per-cycle CSV store (allows live simulated cases to persist per cycle)
  const [cycleCsvMap, setCycleCsvMap] = useState(() => {
    const initial = {};
    BUSINESS_CYCLES.forEach(c => { initial[c.id] = c.csv; });
    return initial;
  });

  // Active cycle: 'e2e' | 'crm' | 'o2c' | 'p2p' | 'wms' | 'r2r' | 'h2r' | 'custom'
  const [datasetType, setDatasetType] = useState(DEFAULT_CYCLE_ID);
  const [csvContent, setCsvContent] = useState(DEFAULT_CYCLE.csv);
  const [customFileName, setCustomFileName] = useState('');

  // Column mapping (collapsible, mainly for custom CSVs)
  const [showColumnMapping, setShowColumnMapping] = useState(false);
  const [colCase, setColCase] = useState('case_id');
  const [colActivity, setColActivity] = useState('activity');
  const [colTimestamp, setColTimestamp] = useState('timestamp');
  const [colLocation, setColLocation] = useState('location');
  const [colRole, setColRole] = useState('role');
  const [colResource, setColResource] = useState('resource');

  // 3 Chained Filters: Ubicación/Sede -> Tipo de Rol (Puesto) -> Usuario/Empleado
  const [selectedLocation, setSelectedLocation] = useState('ALL');
  const [selectedRole, setSelectedRole] = useState('ALL');
  const [selectedUser, setSelectedUser] = useState('ALL');

  // Date & Miner Threshold Filters (initialized synchronously with default cycle!)
  const [startDate, setStartDate] = useState(DEFAULT_BOUNDS.startDate);
  const [endDate, setEndDate] = useState(DEFAULT_BOUNDS.endDate);
  const [depThreshold, setDepThreshold] = useState(0.50);
  const [loopThreshold, setLoopThreshold] = useState(0.50);

  // Mining & UI state
  const [loading, setLoading] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [emptyFilterNotice, setEmptyFilterNotice] = useState(false);

  // Mined data state
  const [minedResult, setMinedResult] = useState(null);
  const [parsedCases, setParsedCases] = useState({});
  const [activeFilterTitle, setActiveFilterTitle] = useState('Todos los casos');
  const [activeMatchingCaseIds, setActiveMatchingCaseIds] = useState(new Set());
  const [activeDeviationFilter, setActiveDeviationFilter] = useState(null);
  const [highlightedCaseId, setHighlightedCaseId] = useState(null);

  // File input ref
  const fileInputRef = useRef(null);

  const activeCycleMeta = CYCLE_MAP[datasetType] || null;

  // 1. Parse raw rows of current CSV once (memoized)
  const rawRows = useMemo(() => {
    return parseCSV(csvContent);
  }, [csvContent]);

  const totalDatasetCases = useMemo(() => {
    const s = new Set();
    rawRows.forEach(r => { if (r[colCase]) s.add(r[colCase]); });
    return s.size;
  }, [rawRows, colCase]);

  // 2. Chained Filter Options:
  //    Level 1: Ubicación / Sede (Todas + Oficinas Centrales, Bodega Central, Sucursales + any custom)
  const availableLocations = useMemo(() => {
    const locSet = new Set(CANONICAL_LOCATIONS);
    rawRows.forEach(r => {
      const loc = (r[colLocation] || '').trim();
      if (loc) locSet.add(loc);
    });
    const canonicalOrdered = CANONICAL_LOCATIONS.filter(l => locSet.has(l));
    const extras = Array.from(locSet).filter(l => !CANONICAL_LOCATIONS.includes(l)).sort();
    return [...canonicalOrdered, ...extras];
  }, [rawRows, colLocation]);

  //    Level 2: Tipo de Rol (Puesto) — automatically filtered by selectedLocation
  const availableRoles = useMemo(() => {
    const roleSet = new Set();
    rawRows.forEach(r => {
      const loc = (r[colLocation] || '').trim();
      const role = (r[colRole] || '').trim();
      if (!role) return;
      if (selectedLocation !== 'ALL' && loc !== selectedLocation) return;
      roleSet.add(role);
    });
    return Array.from(roleSet).sort((a, b) => a.localeCompare(b, 'es'));
  }, [rawRows, colLocation, colRole, selectedLocation]);

  //    Level 3: Usuario / Empleado — automatically filtered by selectedLocation AND selectedRole
  const availableUsers = useMemo(() => {
    const userSet = new Set();
    rawRows.forEach(r => {
      const loc = (r[colLocation] || '').trim();
      const role = (r[colRole] || '').trim();
      const usr = (r[colResource] || '').trim();
      if (!usr) return;
      if (selectedLocation !== 'ALL' && loc !== selectedLocation) return;
      if (selectedRole !== 'ALL' && role !== selectedRole) return;
      userSet.add(usr);
    });
    return Array.from(userSet).sort((a, b) => a.localeCompare(b, 'es'));
  }, [rawRows, colLocation, colRole, colResource, selectedLocation, selectedRole]);

  // Handlers for chained filters (reset child filters cleanly if no longer valid)
  const handleLocationChange = (newLocation) => {
    setSelectedLocation(newLocation);
    // Check if current selectedRole still exists in newLocation
    if (selectedRole !== 'ALL') {
      const stillValidRole = rawRows.some(r => {
        const loc = (r[colLocation] || '').trim();
        const role = (r[colRole] || '').trim();
        return (newLocation === 'ALL' || loc === newLocation) && role === selectedRole;
      });
      if (!stillValidRole) {
        setSelectedRole('ALL');
        setSelectedUser('ALL');
        return;
      }
    }
    if (selectedUser !== 'ALL') {
      const stillValidUser = rawRows.some(r => {
        const loc = (r[colLocation] || '').trim();
        const role = (r[colRole] || '').trim();
        const usr = (r[colResource] || '').trim();
        return (
          (newLocation === 'ALL' || loc === newLocation) &&
          (selectedRole === 'ALL' || role === selectedRole) &&
          usr === selectedUser
        );
      });
      if (!stillValidUser) setSelectedUser('ALL');
    }
  };

  const handleRoleChange = (newRole) => {
    setSelectedRole(newRole);
    if (selectedUser !== 'ALL') {
      const stillValidUser = rawRows.some(r => {
        const loc = (r[colLocation] || '').trim();
        const role = (r[colRole] || '').trim();
        const usr = (r[colResource] || '').trim();
        return (
          (selectedLocation === 'ALL' || loc === selectedLocation) &&
          (newRole === 'ALL' || role === newRole) &&
          usr === selectedUser
        );
      });
      if (!stillValidUser) setSelectedUser('ALL');
    }
  };

  const handleResetFilters = () => {
    const bounds = computeDateBounds(csvContent, parseCSV, colTimestamp);
    setSelectedLocation('ALL');
    setSelectedRole('ALL');
    setSelectedUser('ALL');
    setStartDate(bounds.startDate);
    setEndDate(bounds.endDate);
    setActiveDeviationFilter(null);
    setFeedback(null);
  };

  // 3. Synchronous Dataset Switch (prevents stale date bounds / "CSV vacío o sin datos válidos")
  const handleSelectDataset = (cycleId) => {
    const targetCsv = cycleCsvMap[cycleId] || CYCLE_MAP[cycleId]?.csv || '';
    const bounds = computeDateBounds(targetCsv, parseCSV, 'timestamp');

    setDatasetType(cycleId);
    setCsvContent(targetCsv);
    setColCase('case_id');
    setColActivity('activity');
    setColTimestamp('timestamp');
    setColLocation('location');
    setColRole('role');
    setColResource('resource');
    setSelectedLocation('ALL');
    setSelectedRole('ALL');
    setSelectedUser('ALL');
    setStartDate(bounds.startDate);
    setEndDate(bounds.endDate);
    setActiveDeviationFilter(null);
    setFeedback(null);
    setShowColumnMapping(false);
  };

  // 4. Parse cases map from filtered rows
  const buildCasesMap = useCallback((rows) => {
    const map = {};
    rows.forEach(r => {
      const caseId = r[colCase];
      const activity = r[colActivity];
      const timestamp = r[colTimestamp];
      const location = r[colLocation] || 'Sin asignar';
      const role = r[colRole] || 'Sin rol';
      const resource = r[colResource] || 'N/A';
      const amount = parseFloat(r.amount) || 0;
      const lostReason = r.lost_reason || '';

      if (caseId && activity && timestamp) {
        if (!map[caseId]) map[caseId] = [];
        map[caseId].push({
          caseId,
          activity,
          timestamp,
          location,
          role,
          resource,
          amount,
          lostReason
        });
      }
    });

    Object.keys(map).forEach(cId => {
      map[cId].sort((a, b) => parseEventDate(a.timestamp) - parseEventDate(b.timestamp));
    });

    return map;
  }, [colCase, colActivity, colTimestamp, colLocation, colRole, colResource]);

  // 5. Execute Process Discovery (Heuristic Miner) & Update Parsed Cases
  const executeProcessMining = useCallback(() => {
    if (!csvContent) return;

    setLoading(true);
    try {
      const rows = parseCSV(csvContent);
      if (rows.length === 0) {
        setEmptyFilterNotice(true);
        setParsedCases({});
        setMinedResult(null);
        setActiveMatchingCaseIds(new Set());
        return;
      }

      const startLimit = startDate ? new Date(startDate + 'T00:00:00') : null;
      const endLimit = endDate ? new Date(endDate + 'T23:59:59') : null;

      // 1) Filter by date range
      let filteredRows = rows.filter(r => {
        if (!r[colTimestamp]) return true;
        const d = parseEventDate(r[colTimestamp]);
        if (isNaN(d.getTime())) return true;
        if (startLimit && d < startLimit) return false;
        if (endLimit && d > endLimit) return false;
        return true;
      });

      // 2) Filter by Chained Criteria (Ubicación/Sede + Tipo de Rol + Usuario/Empleado) at Case Level
      const hasOrgFilter =
        selectedLocation !== 'ALL' ||
        selectedRole !== 'ALL' ||
        selectedUser !== 'ALL';

      if (hasOrgFilter) {
        const matchingCases = new Set();
        filteredRows.forEach(r => {
          const loc = (r[colLocation] || '').trim();
          const role = (r[colRole] || '').trim();
          const usr = (r[colResource] || '').trim();

          const matchLoc = selectedLocation === 'ALL' || loc === selectedLocation;
          const matchRole = selectedRole === 'ALL' || role === selectedRole;
          const matchUsr = selectedUser === 'ALL' || usr === selectedUser;

          if (matchLoc && matchRole && matchUsr && r[colCase]) {
            matchingCases.add(r[colCase]);
          }
        });
        filteredRows = filteredRows.filter(r => matchingCases.has(r[colCase]));
      }

      // Handle empty filter match gracefully (never throw "CSV vacío o sin datos válidos")
      if (filteredRows.length === 0) {
        setEmptyFilterNotice(true);
        setParsedCases({});
        setMinedResult({
          nodes: [],
          edges: [],
          edgeTimeSums: {},
          edgeTimeCounts: {},
          stats: { total_cases: 0, total_events: 0, avg_events_per_case: 0, activity_count: 0 }
        });
        setActiveMatchingCaseIds(new Set());
        setActiveFilterTitle('Sin casos para los filtros actuales');
        setActiveDeviationFilter(null);
        setHighlightedCaseId(null);
        return;
      }

      setEmptyFilterNotice(false);

      // Rebuild filtered CSV safely for Heuristic Miner
      const headers = Object.keys(rows[0] || {});
      const filteredCsv = [
        headers.join(','),
        ...filteredRows.map(r => headers.map(h => escapeCsvVal(r[h] || '')).join(','))
      ].join('\n');

      const result = runHeuristicMiner(
        filteredCsv,
        colCase,
        colActivity,
        colTimestamp,
        depThreshold,
        loopThreshold
      );

      const casesMap = buildCasesMap(filteredRows);
      setParsedCases(casesMap);
      setMinedResult(result);

      const allCaseIds = new Set(Object.keys(casesMap));
      setActiveMatchingCaseIds(allCaseIds);

      const filterSummaryParts = [];
      if (selectedLocation !== 'ALL') filterSummaryParts.push(`Sede: ${selectedLocation}`);
      if (selectedRole !== 'ALL') filterSummaryParts.push(`Rol: ${selectedRole}`);
      if (selectedUser !== 'ALL') filterSummaryParts.push(`Empleado: ${selectedUser}`);
      setActiveFilterTitle(
        filterSummaryParts.length > 0
          ? `Casos filtrados (${filterSummaryParts.join(' · ')})`
          : 'Todos los casos'
      );
      setActiveDeviationFilter(null);
      setHighlightedCaseId(null);
      setFeedback(prev => (prev?.type === 'error' ? null : prev));
    } catch (err) {
      console.error('Error in Heuristic Miner:', err);
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  }, [
    csvContent,
    colCase,
    colActivity,
    colTimestamp,
    colLocation,
    colRole,
    colResource,
    startDate,
    endDate,
    selectedLocation,
    selectedRole,
    selectedUser,
    depThreshold,
    loopThreshold,
    buildCasesMap
  ]);

  // Automatically re-mine whenever dataset or any filter parameter changes cleanly
  useEffect(() => {
    executeProcessMining();
  }, [executeProcessMining]);

  const handleExplorerMatchingCases = useCallback((matchingSet, title) => {
    setActiveMatchingCaseIds(matchingSet);
    if (title) setActiveFilterTitle(title);
  }, []);

  // 7. Dynamic Conformance Checking Metrics per Business Cycle
  const activeDeviationDefs = useMemo(() => {
    return activeCycleMeta?.deviations || CUSTOM_DEVIATIONS;
  }, [activeCycleMeta]);

  const conformanceAnalysis = useMemo(() => {
    const allIds = Object.keys(parsedCases);
    let happyCount = 0;

    const devCases = {};
    activeDeviationDefs.forEach(def => {
      devCases[def.key] = new Set();
    });

    allIds.forEach(cId => {
      const events = parsedCases[cId] || [];
      let caseHasDeviation = false;

      activeDeviationDefs.forEach(def => {
        if (def.match(events)) {
          devCases[def.key].add(cId);
          caseHasDeviation = true;
        }
      });

      if (!caseHasDeviation) happyCount++;
    });

    const total = allIds.length;
    const rate = total > 0 ? Math.round((happyCount / total) * 1000) / 10 : 0;
    const totalDeviations = Object.values(devCases).reduce((sum, s) => sum + s.size, 0);

    return { rate, totalDeviations, devCases };
  }, [parsedCases, activeDeviationDefs]);

  // Handle Conformance Deviation Filter Click
  const handleFilterDeviation = (devKey) => {
    if (activeDeviationFilter === devKey) {
      setActiveDeviationFilter(null);
      setActiveMatchingCaseIds(new Set(Object.keys(parsedCases)));
      setActiveFilterTitle('Todos los casos');
    } else {
      const def = activeDeviationDefs.find(d => d.key === devKey);
      setActiveDeviationFilter(devKey);
      const matching = conformanceAnalysis.devCases[devKey] || new Set();
      setActiveMatchingCaseIds(matching);
      setActiveFilterTitle(`Casos con desvío: ${def ? def.label : devKey}`);
    }
  };

  const externalDeviationCaseIds = useMemo(() => {
    if (!activeDeviationFilter) return null;
    return conformanceAnalysis.devCases[activeDeviationFilter] || new Set();
  }, [activeDeviationFilter, conformanceAnalysis]);

  // 8. Drill-Down Table Cases List
  const casesInTable = useMemo(() => {
    const ids = Array.from(activeMatchingCaseIds);
    return ids.map(cId => {
      const events = parsedCases[cId] || [];
      const latest = events[events.length - 1] || {};
      // Prefer displaying the event matching the active chained filters so the user sees exact match
      const matchedEvent =
        events.find(e => {
          const matchLoc = selectedLocation === 'ALL' || e.location === selectedLocation;
          const matchRole = selectedRole === 'ALL' || e.role === selectedRole;
          const matchUsr = selectedUser === 'ALL' || e.resource === selectedUser;
          return matchLoc && matchRole && matchUsr;
        }) || events[0] || {};
      const lostEv = events.find(e => (e.lostReason || '').trim().length > 0);
      return {
        caseId: cId,
        lastActivity: latest.activity || 'N/A',
        location: matchedEvent.location || 'Sin asignar',
        role: matchedEvent.role || 'Sin rol',
        resource: matchedEvent.resource || 'N/A',
        amount: latest.amount || 0,
        lostReason: lostEv ? lostEv.lostReason : '-',
        timestamp: latest.timestamp || 'N/A'
      };
    }).sort((a, b) => a.caseId.localeCompare(b.caseId));
  }, [activeMatchingCaseIds, parsedCases, selectedLocation, selectedRole, selectedUser]);

  // 9. Export to Excel (CSV with UTF-8 BOM)
  const handleExportExcel = () => {
    if (!casesInTable || casesInTable.length === 0) {
      setFeedback({ type: 'error', message: 'No hay casos en la tabla para exportar.' });
      return;
    }

    let csv = '\uFEFF';
    csv += 'ID Caso,Actividad,Ubicacion / Sede,Tipo de Rol (Puesto),Usuario / Empleado,Monto,Causa Desvio / Observacion,Fecha y Hora\n';

    casesInTable.forEach(c => {
      const events = parsedCases[c.caseId] || [];
      events.forEach(ev => {
        csv += [
          escapeCsvVal(c.caseId),
          escapeCsvVal(ev.activity),
          escapeCsvVal(ev.location),
          escapeCsvVal(ev.role),
          escapeCsvVal(ev.resource),
          escapeCsvVal(ev.amount || 0),
          escapeCsvVal(ev.lostReason || ''),
          escapeCsvVal(ev.timestamp)
        ].join(',') + '\n';
      });
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mineria_${datasetType}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // 10. Custom CSV File Upload Handler (synchronous date bounds reset!)
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCustomFileName(file.name);
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = String(evt.target.result || '');
      const parsed = parseCSV(text);
      if (parsed.length === 0) {
        setFeedback({ type: 'error', message: `El archivo "${file.name}" no contiene filas válidas de eventos.` });
        return;
      }
      const headers = Object.keys(parsed[0]);
      const tsCol = headers.includes('timestamp') ? 'timestamp' : (headers.find(h => h.toLowerCase().includes('time') || h.toLowerCase().includes('fecha')) || 'timestamp');
      const bounds = computeDateBounds(text, parseCSV, tsCol);

      setDatasetType('custom');
      setColTimestamp(tsCol);
      setCsvContent(text);
      setStartDate(bounds.startDate);
      setEndDate(bounds.endDate);
      setSelectedLocation('ALL');
      setSelectedRole('ALL');
      setSelectedUser('ALL');
      setActiveDeviationFilter(null);
      setShowColumnMapping(true);
      setFeedback({ type: 'success', message: `Archivo ${file.name} cargado correctamente (${parsed.length} eventos).` });
    };
    reader.readAsText(file);
    // Reset input so re-uploading the same file triggers onChange
    e.target.value = '';
  };

  // 11. Simulate Live Case on ERP for the active cycle
  const handleSimulateCase = async () => {
    const targetCycle = datasetType === 'custom' ? 'o2c' : datasetType;
    try {
      setSimulating(true);
      const res = await fetch('/api/process/mining/simulate-case', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cycle: targetCycle })
      });
      const json = await res.json();
      if (res.ok && json.events && json.events.length > 0) {
        const newCsvLines = json.events.map(ev => {
          const ts = ev.timestamp ? ev.timestamp.replace('T', ' ').slice(0, 19) : new Date().toISOString().replace('T', ' ').slice(0, 19);
          return [
            escapeCsvVal(ev.caseId || json.caseId),
            escapeCsvVal(ev.activity),
            escapeCsvVal(ts),
            escapeCsvVal(ev.location || 'Oficinas Centrales'),
            escapeCsvVal(ev.role || 'Coordinador Logístico'),
            escapeCsvVal(ev.resource || 'Roberto Flores'),
            escapeCsvVal(ev.amount || 24500),
            escapeCsvVal(ev.lostReason || (ev.isBottleneck ? 'Cuello de botella detectado en ejecución en vivo' : ''))
          ].join(',');
        });

        const baseCsv = cycleCsvMap[targetCycle] || CYCLE_MAP[targetCycle]?.csv || '';
        const updatedCsv = `${baseCsv.trimEnd()}\n${newCsvLines.join('\n')}`;
        const updatedBounds = computeDateBounds(updatedCsv, parseCSV, 'timestamp');

        setCycleCsvMap(prev => ({ ...prev, [targetCycle]: updatedCsv }));
        setDatasetType(targetCycle);
        setCsvContent(updatedCsv);
        setStartDate(updatedBounds.startDate);
        setEndDate(updatedBounds.endDate);
        setSelectedLocation('ALL');
        setSelectedRole('ALL');
        setSelectedUser('ALL');
        setFeedback({ type: 'success', message: json.message });
      } else {
        setFeedback({ type: 'error', message: json.error || 'No se pudo simular el caso.' });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSimulating(false);
    }
  };

  const hasActiveOrgFilter =
    selectedLocation !== 'ALL' || selectedRole !== 'ALL' || selectedUser !== 'ALL';

  const getDeviationCardClasses = (color, isActive) => {
    if (color === 'amber') {
      return isActive
        ? 'bg-amber-900/30 border-amber-500 ring-1 ring-amber-500'
        : 'bg-[#0b1329] border-slate-800 hover:border-slate-700';
    }
    if (color === 'purple') {
      return isActive
        ? 'bg-purple-900/30 border-purple-500 ring-1 ring-purple-500'
        : 'bg-[#0b1329] border-slate-800 hover:border-slate-700';
    }
    return isActive
      ? 'bg-rose-900/30 border-rose-500 ring-1 ring-rose-500'
      : 'bg-[#0b1329] border-slate-800 hover:border-slate-700';
  };

  const getDeviationTextClasses = (color) => {
    if (color === 'amber') return { title: 'text-amber-400', badge: 'bg-amber-950 text-amber-300 border-amber-800' };
    if (color === 'purple') return { title: 'text-purple-400', badge: 'bg-purple-950 text-purple-300 border-purple-800' };
    return { title: 'text-rose-400', badge: 'bg-rose-950 text-rose-300 border-rose-800' };
  };

  return (
    <div className="h-full flex flex-col bg-[#0b1329] text-slate-100 overflow-hidden w-full font-sans">
      {/* Top Header */}
      <div className="flex flex-col border-b border-slate-800 px-6 py-3.5 bg-[#0f172a] sticky top-0 z-20 shrink-0 shadow-md">
        <div className="flex justify-between items-center gap-3 flex-wrap">
          <div className="flex items-center text-sm md:text-base text-slate-300">
            <span className="cursor-pointer hover:text-cyan-400 text-sky-400 font-semibold" onClick={() => navigate('/portal')}>
              Portal
            </span>
            <span className="mx-2 text-slate-600">/</span>
            <span className="font-bold text-white flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-xs bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 font-bold rounded-full">
                [16] Process Mining
              </span>
              Minería de Procesos, Descubrimiento & Conformance Checking
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => navigate('/app/processsuite')}
              className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all"
            >
              [15] Process Suite
            </button>
            <button
              onClick={() => navigate('/app/circuito-procesos')}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold shadow-sm transition-all"
            >
              Monitor Gobernanza ➔
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-auto p-5 md:p-6 space-y-5">
        {/* Top Control Bar: Business Cycles Selector & Live Simulation */}
        <div className="bg-[#111c38] p-4 rounded-xl border border-slate-800 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Ciclos de Negocio (Datasets de Proceso):
              </span>
              <span className="text-[11px] bg-slate-800/90 text-cyan-300 border border-slate-700 px-2 py-0.5 rounded-full font-semibold">
                {BUSINESS_CYCLES.length} ciclos integrados
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border ${
                  datasetType === 'custom'
                    ? 'bg-cyan-600 text-white border-cyan-400 shadow-md'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <span>📁</span> {customFileName ? customFileName : 'Subir CSV'}
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".csv"
                className="hidden"
              />

              <button
                disabled={simulating}
                onClick={handleSimulateCase}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
              >
                <span>⚡</span> {simulating ? 'Simulando...' : 'Simular Caso en Vivo'}
              </button>
            </div>
          </div>

          {/* 7 Business Cycle Pills */}
          <div className="flex flex-wrap gap-2">
            {BUSINESS_CYCLES.map(cycle => {
              const isActive = datasetType === cycle.id;
              return (
                <button
                  key={cycle.id}
                  onClick={() => handleSelectDataset(cycle.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border ${
                    isActive
                      ? cycle.id === 'e2e'
                        ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white border-blue-400 shadow-md shadow-blue-600/30'
                        : 'bg-blue-600 text-white border-blue-400 shadow-md shadow-blue-600/30'
                      : 'bg-slate-800/80 text-slate-300 border-slate-700/80 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  <span>{cycle.icon}</span>
                  <span>{cycle.name}</span>
                </button>
              );
            })}
          </div>

          {activeCycleMeta && (
            <div className="text-xs text-slate-400 bg-[#0b1329]/70 border border-slate-800/90 rounded-lg px-3 py-2 flex items-center gap-2">
              <span className="text-cyan-400 font-bold">{activeCycleMeta.icon} {activeCycleMeta.name}:</span>
              <span>{activeCycleMeta.description}</span>
            </div>
          )}
        </div>

        {feedback && (
          <div
            className={`p-3.5 rounded-xl text-xs font-bold flex justify-between items-center shadow-sm ${
              feedback.type === 'error'
                ? 'bg-rose-950/70 text-rose-300 border border-rose-800'
                : 'bg-emerald-950/70 text-emerald-300 border border-emerald-800'
            }`}
          >
            <span>{feedback.type === 'error' ? '❌' : '✓'} {feedback.message}</span>
            <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white font-bold ml-4">✕</button>
          </div>
        )}

        {/* 3 KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#111c38] border border-slate-800 rounded-xl p-4 text-center shadow-sm">
            <div className="text-3xl font-black font-mono text-white mb-1">
              {minedResult?.stats?.total_cases || 0}
            </div>
            <div className="text-[11px] font-bold tracking-wider uppercase text-slate-400">
              CASOS ANALIZADOS ({minedResult?.stats?.total_events || 0} EVENTOS)
            </div>
          </div>

          <div className="bg-[#111c38] border border-emerald-900/50 rounded-xl p-4 text-center shadow-sm">
            <div className="text-3xl font-black font-mono text-emerald-400 mb-1">
              {conformanceAnalysis.rate}%
            </div>
            <div className="text-[11px] font-bold tracking-wider uppercase text-emerald-300">
              CONFORMIDAD (HAPPY PATH)
            </div>
          </div>

          <div className="bg-[#111c38] border border-rose-900/50 rounded-xl p-4 text-center shadow-sm">
            <div className="text-3xl font-black font-mono text-rose-400 mb-1">
              {conformanceAnalysis.totalDeviations}
            </div>
            <div className="text-[11px] font-bold tracking-wider uppercase text-rose-300">
              DESVIACIONES CRÍTICAS DETECTADAS
            </div>
          </div>
        </div>

        {/* GRAPH & SIDEBAR MAIN AREA */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Controls Sidebar */}
          <aside className="lg:col-span-3 bg-[#0f172a] rounded-xl border border-slate-800 p-4 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <span>⚙️</span> Parámetros del Minero
              </h4>
              {hasActiveOrgFilter && (
                <button
                  onClick={handleResetFilters}
                  className="text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold"
                >
                  Limpiar filtros
                </button>
              )}
            </div>

            {/* 3 CHAINED ORGANIZATIONAL FILTERS */}
            <div className="space-y-3 bg-[#0b1329]/70 border border-slate-800/80 rounded-xl p-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <span>🔗</span> Filtros Organizacionales Encadenados
              </div>

              {/* Filter 1: Ubicación / Sede */}
              <div className="space-y-1">
                <label htmlFor="pm-filter-location" className="text-xs text-slate-300 block font-semibold">
                  1. Ubicación / Sede
                </label>
                <select
                  id="pm-filter-location"
                  value={selectedLocation}
                  onChange={(e) => handleLocationChange(e.target.value)}
                  className="w-full bg-[#0f172a] border border-slate-700 text-slate-100 text-xs rounded-lg px-3 py-2 outline-none focus:border-cyan-500"
                >
                  <option value="ALL">Todas las sedes</option>
                  {availableLocations.map(loc => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>

              {/* Filter 2: Tipo de Rol (Puesto) */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label htmlFor="pm-filter-role" className="text-xs text-slate-300 font-semibold">
                    2. Tipo de Rol (Puesto)
                  </label>
                  <span className="text-[10px] font-mono text-slate-400">
                    {availableRoles.length} roles
                  </span>
                </div>
                <select
                  id="pm-filter-role"
                  value={selectedRole}
                  onChange={(e) => handleRoleChange(e.target.value)}
                  className="w-full bg-[#0f172a] border border-slate-700 text-slate-100 text-xs rounded-lg px-3 py-2 outline-none focus:border-cyan-500"
                >
                  <option value="ALL">Todos los roles (puestos)</option>
                  {availableRoles.map(role => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>

              {/* Filter 3: Usuario / Empleado */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label htmlFor="pm-filter-user" className="text-xs text-slate-300 font-semibold">
                    3. Usuario / Empleado
                  </label>
                  <span className="text-[10px] font-mono text-cyan-400">
                    {availableUsers.length} {availableUsers.length === 1 ? 'empleado' : 'empleados'}
                  </span>
                </div>
                <select
                  id="pm-filter-user"
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                  className="w-full bg-[#0f172a] border border-slate-700 text-slate-100 text-xs rounded-lg px-3 py-2 outline-none focus:border-cyan-500"
                >
                  <option value="ALL">Todos los usuarios / empleados</option>
                  {availableUsers.map(usr => (
                    <option key={usr} value={usr}>{usr}</option>
                  ))}
                </select>
                {selectedRole !== 'ALL' && (
                  <p className="text-[10px] text-slate-400 pt-0.5">
                    Mostrando personal con puesto <strong className="text-slate-200">{selectedRole}</strong>
                    {selectedLocation !== 'ALL' ? ` en ${selectedLocation}` : ''}.
                  </p>
                )}
              </div>
            </div>

            {/* Date Range */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[11px] text-slate-400 block font-medium">Fecha Desde</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-[#0b1329] border border-slate-700 text-slate-200 text-xs rounded-lg px-2 py-1.5 outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-400 block font-medium">Fecha Hasta</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-[#0b1329] border border-slate-700 text-slate-200 text-xs rounded-lg px-2 py-1.5 outline-none focus:border-cyan-500 font-mono"
                />
              </div>
            </div>

            <hr className="border-slate-800 my-2" />

            {/* Dependency Threshold Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs text-slate-300 font-medium">Umbral de Dependencia</label>
                <span className="text-xs font-mono font-bold bg-cyan-950 text-cyan-400 border border-cyan-800 px-2 py-0.5 rounded">
                  {depThreshold.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={depThreshold}
                onChange={(e) => setDepThreshold(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Loop L2 Threshold Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs text-slate-300 font-medium">Umbral Bucles L2</label>
                <span className="text-xs font-mono font-bold bg-cyan-950 text-cyan-400 border border-cyan-800 px-2 py-0.5 rounded">
                  {loopThreshold.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={loopThreshold}
                onChange={(e) => setLoopThreshold(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Optional Advanced CSV Mapping Toggle */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowColumnMapping(v => !v)}
                className="text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-1 font-medium"
              >
                <span>{showColumnMapping ? '▾' : '▸'}</span> Mapeo avanzado de columnas CSV
              </button>
              {showColumnMapping && (
                <div className="mt-2 grid grid-cols-2 gap-2 bg-[#0b1329] p-2.5 rounded-lg border border-slate-800">
                  <div>
                    <label className="text-[10px] text-slate-400 block">Col. Sede</label>
                    <input
                      type="text"
                      value={colLocation}
                      onChange={(e) => setColLocation(e.target.value)}
                      className="w-full bg-[#0f172a] border border-slate-700 text-slate-200 text-[11px] rounded px-2 py-1 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block">Col. Rol</label>
                    <input
                      type="text"
                      value={colRole}
                      onChange={(e) => setColRole(e.target.value)}
                      className="w-full bg-[#0f172a] border border-slate-700 text-slate-200 text-[11px] rounded px-2 py-1 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block">Col. Empleado</label>
                    <input
                      type="text"
                      value={colResource}
                      onChange={(e) => setColResource(e.target.value)}
                      className="w-full bg-[#0f172a] border border-slate-700 text-slate-200 text-[11px] rounded px-2 py-1 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block">Col. Fecha</label>
                    <input
                      type="text"
                      value={colTimestamp}
                      onChange={(e) => setColTimestamp(e.target.value)}
                      className="w-full bg-[#0f172a] border border-slate-700 text-slate-200 text-[11px] rounded px-2 py-1 font-mono"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Run Button */}
            <button
              onClick={executeProcessMining}
              disabled={loading}
              className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-black py-2.5 px-4 rounded-xl text-xs shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center gap-2 mt-2"
            >
              <span>▶</span> {loading ? 'Minando Proceso...' : 'Descubrir Proceso'}
            </button>
          </aside>

          {/* Celonis-Style Process Explorer Panel */}
          <div className="lg:col-span-9">
            <CelonisProcessExplorer
              datasetKey={`${datasetType}_${customFileName}`}
              parsedCases={parsedCases}
              totalDatasetCases={totalDatasetCases}
              activeCycleMeta={activeCycleMeta}
              activeDeviationDefs={activeDeviationDefs}
              depThreshold={depThreshold}
              externalCaseIds={externalDeviationCaseIds}
              activeDeviationFilter={activeDeviationFilter}
              onClearExternalDeviation={() => handleFilterDeviation(activeDeviationFilter)}
              onMatchingCasesChange={handleExplorerMatchingCases}
              highlightedCaseId={highlightedCaseId}
              onClearHighlightCase={() => setHighlightedCaseId(null)}
              loading={loading}
              emptyFilterNotice={emptyFilterNotice}
              onResetAllFilters={handleResetFilters}
            />
          </div>
        </div>

        {/* BOTTOM LAYOUT: CONFORMANCE CHECKING & CASE DRILL-DOWN TABLE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
          {/* Conformance Checking Panel (Left) */}
          <div className="lg:col-span-4 bg-[#0f172a] rounded-xl border border-slate-800 p-5 space-y-4 shadow-sm">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <span className="text-emerald-400">✓</span> Conformidad de Proceso
            </h3>

            {/* Score Card */}
            <div className="bg-[#0b1329] border border-slate-800 rounded-xl p-4 flex justify-between items-center">
              <div>
                <span className="text-[11px] text-slate-400 uppercase tracking-wider font-bold block">
                  Calidad del Proceso
                </span>
                <h4 className="text-sm font-bold text-slate-200">
                  {conformanceAnalysis.rate >= 80
                    ? 'Cumplimiento Alto'
                    : conformanceAnalysis.rate >= 50
                    ? 'Cumplimiento Medio'
                    : 'Cumplimiento Bajo'}
                </h4>
              </div>
              <div
                className={`text-2xl font-black font-mono px-3 py-1 rounded-lg ${
                  conformanceAnalysis.rate >= 80
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                    : conformanceAnalysis.rate >= 50
                    ? 'bg-amber-950 text-amber-400 border border-amber-800'
                    : 'bg-rose-950 text-rose-400 border border-rose-800'
                }`}
              >
                {conformanceAnalysis.rate}%
              </div>
            </div>

            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider pt-1">
              Desviaciones y Alertas Detectadas:
            </div>

            {/* Dynamic Deviations List */}
            <div className="space-y-2">
              {activeDeviationDefs.map(def => {
                const count = conformanceAnalysis.devCases[def.key]?.size || 0;
                const isActive = activeDeviationFilter === def.key;
                const colors = getDeviationTextClasses(def.color);
                return (
                  <div
                    key={def.key}
                    onClick={() => handleFilterDeviation(def.key)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all flex justify-between items-center gap-2 ${getDeviationCardClasses(def.color, isActive)}`}
                  >
                    <div>
                      <div className={`text-xs font-bold flex items-center gap-1.5 ${colors.title}`}>
                        <span>{def.icon}</span> {def.label}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{def.desc}</div>
                    </div>
                    <div className={`text-xs font-mono font-bold px-2 py-0.5 rounded border shrink-0 ${colors.badge}`}>
                      {count}
                    </div>
                  </div>
                );
              })}
            </div>

            {activeDeviationFilter && (
              <button
                onClick={() => handleFilterDeviation(activeDeviationFilter)}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold py-2 rounded-lg border border-slate-700 transition-all flex items-center justify-center gap-1"
              >
                <span>✕</span> Quitar filtro de desviación
              </button>
            )}
          </div>

          {/* Drill-down Cases Detail Table (Right) */}
          <div className="lg:col-span-8 bg-[#0f172a] rounded-xl border border-slate-800 p-5 space-y-4 shadow-sm flex flex-col">
            <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-blue-400 text-base">📑</span>
                <h3 className="text-sm font-bold text-white">
                  {activeFilterTitle}
                </h3>
                <span className="bg-blue-950 text-blue-300 border border-blue-800 text-xs px-2.5 py-0.5 rounded-full font-mono font-bold">
                  {casesInTable.length} casos
                </span>
              </div>

              <button
                onClick={handleExportExcel}
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
              >
                <i className="fa-solid fa-file-excel"></i> Exportar Excel
              </button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto flex-1 max-h-[400px]">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#0b1329] border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="py-2.5 px-3">Caso (ID)</th>
                    <th className="py-2.5 px-3">Última Actividad</th>
                    <th className="py-2.5 px-3">Sede</th>
                    <th className="py-2.5 px-3">Rol (Puesto)</th>
                    <th className="py-2.5 px-3">Usuario / Empleado</th>
                    <th className="py-2.5 px-3 text-right">Monto ($)</th>
                    <th className="py-2.5 px-3">Causa Desvío / Obs</th>
                    <th className="py-2.5 px-3 text-right">Fecha Registro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {casesInTable.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-8 text-slate-500">
                        No hay casos que coincidan con la selección o filtro actual.
                      </td>
                    </tr>
                  ) : (
                    casesInTable.map(c => (
                      <tr
                        key={c.caseId}
                        onClick={() => setHighlightedCaseId(prev => (prev === c.caseId ? null : c.caseId))}
                        title="Clic para trazar este caso en el Mapa de Procesos Celonis"
                        className={`cursor-pointer transition-colors ${
                          highlightedCaseId === c.caseId ? 'bg-pink-950/40 ring-1 ring-pink-500/50' : 'hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="py-2.5 px-3 font-mono font-bold text-cyan-400 whitespace-nowrap">
                          {c.caseId}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="bg-indigo-950/70 text-indigo-300 border border-indigo-800/60 px-2 py-0.5 rounded text-[11px] font-semibold">
                            {c.lastActivity}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-300 whitespace-nowrap">
                          <span className="bg-slate-800/80 text-slate-200 border border-slate-700 px-2 py-0.5 rounded text-[11px]">
                            {c.location}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-sky-300 whitespace-nowrap font-semibold">
                          {c.role}
                        </td>
                        <td className="py-2.5 px-3 text-slate-200 whitespace-nowrap">
                          {c.resource}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-400 whitespace-nowrap">
                          {c.amount > 0 ? `$${c.amount.toLocaleString()}` : '-'}
                        </td>
                        <td className="py-2.5 px-3 text-rose-400 text-[11px] max-w-[200px]">
                          {c.lostReason}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-400 font-mono text-[11px] whitespace-nowrap">
                          {c.timestamp}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
