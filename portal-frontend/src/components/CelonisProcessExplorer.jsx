import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { parseEventDate } from '../services/heuristicMiner';

const PM_START_ID = '__PROCESS_START__';
const PM_END_ID = '__PROCESS_END__';

const KPI_OPTIONS = [
  { id: 'case_freq', label: 'Case Frequency', sub: 'Frecuencia de casos', group: 'freq', icon: 'bar' },
  { id: 'activity_freq', label: 'Activity Frequency', sub: 'Total ejecuciones (incl. retrabajo)', group: 'freq', icon: 'bars' },
  { id: 'throughput_median', label: 'Throughput Time (Median)', sub: 'Tiempo de ciclo mediana', group: 'time', icon: 'clock' },
  { id: 'throughput_avg', label: 'Throughput Time (AVG)', sub: 'Tiempo de ciclo promedio', group: 'time', icon: 'clock' },
  { id: 'throughput_trimmed', label: 'Throughput Time (Trimmed)', sub: 'Media recortada (sin atípicos)', group: 'time', icon: 'clock' }
];

function fmtCompact(n) {
  const v = Number(n || 0);
  if (Math.abs(v) >= 1e9) return `${(v / 1e9).toFixed(2)}B`;
  if (Math.abs(v) >= 1e6) return `${(v / 1e6).toFixed(2)}M`;
  if (Math.abs(v) >= 1e4) return `${(v / 1e3).toFixed(1)}k`;
  return Math.round(v).toLocaleString('es-ES');
}

function fmtCurrency(n) {
  const v = Number(n || 0);
  if (Math.abs(v) >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
  if (Math.abs(v) >= 1e6) return `$${(v / 1e6).toFixed(2)}M`;
  if (Math.abs(v) >= 1e3) return `$${(v / 1e3).toFixed(1)}k`;
  return `$${Math.round(v).toLocaleString('es-ES')}`;
}

function fmtDuration(ms, shortForm = false) {
  if (!ms || !Number.isFinite(ms) || ms <= 0) return shortForm ? '0h' : '0 h';
  const mins = ms / 60000;
  if (mins < 60) return shortForm ? `${Math.round(mins)}m` : `${Math.round(mins)} min`;
  const hrs = ms / 3600000;
  if (hrs < 24) return shortForm ? `${hrs.toFixed(1)}h` : `${hrs.toFixed(1)} h`;
  const days = ms / 86400000;
  return shortForm ? `${days.toFixed(1)}d` : `${days.toFixed(1)} días`;
}

function computeStats(values) {
  if (!values || values.length === 0) return { avg: 0, median: 0, trimmed: 0, max: 0 };
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const avg = sorted.reduce((acc, v) => acc + v, 0) / n;
  const mid = Math.floor(n / 2);
  const median = n % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  const cut = Math.floor(n * 0.1);
  const slice = n >= 5 ? sorted.slice(cut, n - cut) : sorted;
  const trimmed = slice.reduce((acc, v) => acc + v, 0) / slice.length;
  return { avg, median, trimmed, max: sorted[n - 1] };
}

function RingGauge({ pct, centerText, subText, size = 56, color = '#0099cc' }) {
  const r = size / 2 - 5;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
  const dash = (clamped / 100) * circ;
  return (
    <div className="flex flex-col items-center text-center gap-0.5">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth="4.5" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="4.5"
          strokeDasharray={`${dash.toFixed(1)} ${circ.toFixed(1)}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <text
          x={size / 2}
          y={size / 2 + 4}
          textAnchor="middle"
          fontSize={size < 50 ? '11' : '12.5'}
          fontWeight="800"
          fill="#0f172a"
        >
          {centerText}
        </text>
      </svg>
      {subText && <span className="text-[10.5px] font-semibold text-slate-500 leading-tight">{subText}</span>}
    </div>
  );
}

function HexIcon({ type, active }) {
  const strokeColor = active ? '#ffffff' : '#475569';
  if (type === 'clock') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 1.5" />
        <path d="M10 2h4" />
      </svg>
    );
  }
  if (type === 'eye') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="6" y1="20" x2="6" y2="12" />
      <line x1="12" y1="20" x2="12" y2="6" />
      <line x1="18" y1="20" x2="18" y2="10" />
    </svg>
  );
}

function HexButton({ active, title, iconType, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className="relative w-11 h-12 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
      style={{ filter: 'drop-shadow(0 2px 5px rgba(15, 23, 42, 0.16))' }}
    >
      <svg viewBox="0 0 44 48" className="absolute inset-0 w-full h-full">
        <polygon
          points="22,2 41,13 41,35 22,46 3,35 3,13"
          fill={active ? '#0099cc' : '#ffffff'}
          stroke={active ? '#0284c7' : '#cbd5e1'}
          strokeWidth="1.6"
        />
      </svg>
      <span className="relative z-10 pointer-events-none">
        <HexIcon type={iconType} active={active} />
      </span>
    </button>
  );
}

export default function CelonisProcessExplorer({
  datasetKey,
  parsedCases,
  totalDatasetCases,
  activeCycleMeta,
  activeDeviationDefs,
  depThreshold = 0.5,
  externalCaseIds = null,
  activeDeviationFilter = null,
  onClearExternalDeviation,
  onMatchingCasesChange,
  highlightedCaseId = null,
  onClearHighlightCase,
  loading = false,
  emptyFilterNotice = false,
  onResetAllFilters
}) {
  // Celonis Process Explorer state
  const [sheetTab, setSheetTab] = useState('process'); // 'process' | 'overview'
  const [kpiMode, setKpiMode] = useState('case_freq');
  const [variantSort, setVariantSort] = useState('common');
  const [selectedVariantCount, setSelectedVariantCount] = useState(3);
  const [visibleVariantRows, setVisibleVariantRows] = useState(9);
  const [isolatedVariantRank, setIsolatedVariantRank] = useState(null);
  const [filters, setFilters] = useState([]);
  const [openMenu, setOpenMenu] = useState(null); // null | 'kpi' | 'layers'
  const [showConformanceLayer, setShowConformanceLayer] = useState(false);
  const [showReworkLoops, setShowReworkLoops] = useState(true);
  const [showStartEnd, setShowStartEnd] = useState(true);
  const [applyDepThreshold, setApplyDepThreshold] = useState(false);
  const [edgeLabelMode, setEdgeLabelMode] = useState('auto'); // 'auto' | 'always' | 'never'
  const [nodePopover, setNodePopover] = useState(null); // null | { activity, selectedRule }
  const [edgeTooltip, setEdgeTooltip] = useState(null); // null | { x, y, data }

  // Viewport transform (pan/zoom)
  const [vp, setVp] = useState({ x: 0, y: 0, scale: 1 });
  const svgRef = useRef(null);
  const canvasPaneRef = useRef(null);
  const varListRef = useRef(null);
  const lastFitSigRef = useRef('');

  // Reset local Celonis filters cleanly when switching business cycle
  useEffect(() => {
    setFilters([]);
    setIsolatedVariantRank(null);
    setNodePopover(null);
    setOpenMenu(null);
    setSelectedVariantCount(3);
    setVisibleVariantRows(9);
    lastFitSigRef.current = '';
  }, [datasetKey]);

  // 1. Transform parsedCases into rich case objects
  const baseCases = useMemo(() => {
    const list = [];
    Object.entries(parsedCases || {}).forEach(([caseId, events]) => {
      if (!events || events.length === 0) return;
      if (externalCaseIds && !externalCaseIds.has(caseId)) return;

      const sorted = [...events].sort((a, b) => parseEventDate(a.timestamp) - parseEventDate(b.timestamp));
      const activities = sorted.map(e => e.activity);
      const tStart = parseEventDate(sorted[0].timestamp).getTime() || 0;
      const tEnd = parseEventDate(sorted[sorted.length - 1].timestamp).getTime() || tStart;
      const durationMs = Math.max(0, tEnd - tStart);
      const amount = Math.max(...sorted.map(e => Number(e.amount || 0)), 0);

      // Deviation evaluation using the cycle's real conformance rules
      const matchedDeviations = [];
      (activeDeviationDefs || []).forEach(def => {
        try {
          if (def.match(sorted)) matchedDeviations.push(def.label);
        } catch {
          // ignore rule error
        }
      });

      const actCounts = {};
      let reworkCount = 0;
      activities.forEach(a => {
        actCounts[a] = (actCounts[a] || 0) + 1;
        if (actCounts[a] > 1) reworkCount++;
      });

      const dateStr = String(sorted[0].timestamp || '').slice(0, 10) || 'Sin fecha';
      list.push({
        id: caseId,
        events: sorted,
        activities,
        variantKey: activities.join('||'),
        durationMs,
        amount,
        dateStr,
        location: sorted[0].location || 'Sin asignar',
        role: sorted[0].role || 'Sin rol',
        resource: sorted[0].resource || 'N/A',
        reworkCount,
        deviations: matchedDeviations,
        isDeviated: matchedDeviations.length > 0
      });
    });
    return list;
  }, [parsedCases, externalCaseIds, activeDeviationDefs]);

  // 2. Apply interactive Celonis filter chips (activity With/Without/Starting/Ending, edge, variants)
  const filteredCases = useMemo(() => {
    return baseCases.filter(c => {
      for (const f of filters) {
        if (f.type === 'activity_with' && !c.activities.includes(f.value)) return false;
        if (f.type === 'activity_without' && c.activities.includes(f.value)) return false;
        if (f.type === 'activity_start' && c.activities[0] !== f.value) return false;
        if (f.type === 'activity_end' && c.activities[c.activities.length - 1] !== f.value) return false;
        if (f.type === 'edge_with') {
          const [s, t] = f.value.split('->');
          let ok = false;
          if (s === PM_START_ID && c.activities[0] === t) ok = true;
          else if (t === PM_END_ID && c.activities[c.activities.length - 1] === s) ok = true;
          else {
            for (let i = 0; i < c.activities.length - 1; i++) {
              if (c.activities[i] === s && c.activities[i + 1] === t) { ok = true; break; }
            }
          }
          if (!ok) return false;
        }
        if (f.type === 'variants' && !f.value.includes(c.variantKey)) return false;
      }
      return true;
    });
  }, [baseCases, filters]);

  // Sync filtered/isolated cases back up to ProcessMiningView's Drill-Down Table & Excel Export
  const hadLocalFilterRef = useRef(false);

  // 3. Build Variant Explorer, Graph Model, Popover Stats & Overview Charts
  const model = useMemo(() => {
    const varMap = new Map();
    filteredCases.forEach(c => {
      if (!varMap.has(c.variantKey)) {
        varMap.set(c.variantKey, {
          key: c.variantKey,
          activities: c.activities,
          cases: [],
          totalAmount: 0,
          totalDurationMs: 0,
          deviatedCount: 0
        });
      }
      const v = varMap.get(c.variantKey);
      v.cases.push(c);
      v.totalAmount += c.amount;
      v.totalDurationMs += c.durationMs;
      if (c.isDeviated) v.deviatedCount++;
    });

    const variants = Array.from(varMap.values()).map(v => ({
      ...v,
      count: v.cases.length,
      pct: filteredCases.length > 0 ? (v.cases.length / filteredCases.length) * 100 : 0,
      avgDurationMs: v.cases.length > 0 ? v.totalDurationMs / v.cases.length : 0,
      isConforming: v.deviatedCount === 0
    }));

    if (variantSort === 'slowest') {
      variants.sort((a, b) => b.avgDurationMs - a.avgDurationMs || b.count - a.count);
    } else if (variantSort === 'fastest') {
      variants.sort((a, b) => a.avgDurationMs - b.avgDurationMs || b.count - a.count);
    } else if (variantSort === 'value') {
      variants.sort((a, b) => b.totalAmount - a.totalAmount || b.count - a.count);
    } else if (variantSort === 'deviations') {
      variants.sort((a, b) => (b.deviatedCount > 0 ? 1 : 0) - (a.deviatedCount > 0 ? 1 : 0) || b.count - a.count);
    } else {
      variants.sort((a, b) => b.count - a.count);
    }
    variants.forEach((v, i) => { v.rank = i + 1; });

    const totalVariants = variants.length;
    const effectiveSelectedCount = totalVariants === 0 ? 0 : Math.min(Math.max(1, selectedVariantCount), totalVariants);
    const effectiveIsolated = isolatedVariantRank !== null && isolatedVariantRank >= 1 && isolatedVariantRank <= totalVariants
      ? isolatedVariantRank
      : null;

    let displayedVariants = [];
    if (highlightedCaseId) {
      const hc = filteredCases.find(c => c.id === highlightedCaseId);
      if (hc) displayedVariants = [{ key: hc.variantKey, activities: hc.activities, cases: [hc], count: 1 }];
    }
    if (displayedVariants.length === 0) {
      displayedVariants = effectiveIsolated !== null
        ? [variants[effectiveIsolated - 1]]
        : variants.slice(0, effectiveSelectedCount);
    }

    const displayedCases = [];
    displayedVariants.forEach(v => displayedCases.push(...v.cases));
    const coveredCasesCount = displayedCases.length;
    const coveredPct = filteredCases.length > 0 ? Math.round((coveredCasesCount / filteredCases.length) * 100) : 0;

    // Happy Path Spine = Most frequent conforming variant (or most common variant overall)
    const freqSorted = [...variants].sort((a, b) => {
      if (a.isConforming !== b.isConforming) return a.isConforming ? -1 : 1;
      return b.count - a.count;
    });
    const spineVar = freqSorted[0] || variants[0];
    const spineActivities = spineVar ? Array.from(new Set(spineVar.activities)) : [];
    const spineEdgeSet = new Set();
    if (spineVar && spineVar.activities.length > 0) {
      const sa = spineVar.activities;
      spineEdgeSet.add(`${PM_START_ID}->${sa[0]}`);
      for (let i = 0; i < sa.length - 1; i++) spineEdgeSet.add(`${sa[i]}->${sa[i + 1]}`);
      spineEdgeSet.add(`${sa[sa.length - 1]}->${PM_END_ID}`);
    }

    // Popover stats across ALL filteredCases
    const popoverStats = {};
    filteredCases.forEach(c => {
      const seen = new Set();
      const actCounts = {};
      c.events.forEach((ev, idx) => {
        const a = ev.activity;
        if (!popoverStats[a]) {
          popoverStats[a] = {
            activity: a,
            withCases: 0,
            activityFreq: 0,
            startCases: 0,
            endCases: 0,
            reworkCases: 0,
            incoming: {},
            outgoing: {}
          };
        }
        const st = popoverStats[a];
        st.activityFreq++;
        actCounts[a] = (actCounts[a] || 0) + 1;
        if (!seen.has(a)) {
          seen.add(a);
          st.withCases++;
        }
        const prev = idx === 0 ? PM_START_ID : c.events[idx - 1].activity;
        const next = idx === c.events.length - 1 ? PM_END_ID : c.events[idx + 1].activity;
        st.incoming[prev] = (st.incoming[prev] || 0) + 1;
        st.outgoing[next] = (st.outgoing[next] || 0) + 1;
      });
      if (c.activities.length > 0) {
        popoverStats[c.activities[0]].startCases++;
        popoverStats[c.activities[c.activities.length - 1]].endCases++;
      }
      Object.entries(actCounts).forEach(([a, cnt]) => {
        if (cnt > 1 && popoverStats[a]) popoverStats[a].reworkCases++;
      });
    });

    // Graph nodes & edges on displayedCases
    const nodeMap = {};
    const edgeMap = {};

    const ensureNode = (id, isPseudo) => {
      if (!nodeMap[id]) {
        nodeMap[id] = {
          id,
          label: id === PM_START_ID ? 'Process Start' : id === PM_END_ID ? 'Process End' : id,
          isPseudo: Boolean(isPseudo),
          caseCount: 0,
          activityCount: 0,
          deviatedCount: 0,
          rankSum: 0,
          rankSamples: 0,
          isSpine: isPseudo || spineActivities.includes(id)
        };
      }
      return nodeMap[id];
    };

    const addEdge = (from, to, dtMs, caseId, isDev) => {
      const k = `${from}->${to}`;
      if (!edgeMap[k]) {
        edgeMap[k] = {
          id: k,
          source: from,
          target: to,
          cases: new Set(),
          activityCount: 0,
          durationsMs: [],
          deviatedCount: 0,
          isSpine: spineEdgeSet.has(k),
          isSelfLoop: from === to
        };
      }
      const e = edgeMap[k];
      e.cases.add(caseId);
      e.activityCount++;
      if (Number.isFinite(dtMs) && dtMs >= 0) e.durationsMs.push(dtMs);
      if (isDev) e.deviatedCount++;
    };

    if (displayedCases.length > 0 && showStartEnd) {
      ensureNode(PM_START_ID, true);
      ensureNode(PM_END_ID, true);
    }

    displayedCases.forEach(c => {
      const seen = new Set();
      if (showStartEnd && c.events.length > 0) {
        nodeMap[PM_START_ID].caseCount++;
        nodeMap[PM_START_ID].activityCount++;
        nodeMap[PM_END_ID].caseCount++;
        nodeMap[PM_END_ID].activityCount++;
      }
      c.events.forEach((ev, idx) => {
        const n = ensureNode(ev.activity, false);
        n.activityCount++;
        if (c.isDeviated && !n.isSpine) n.deviatedCount++;
        n.rankSum += idx / Math.max(1, c.events.length - 1);
        n.rankSamples++;
        if (!seen.has(ev.activity)) {
          seen.add(ev.activity);
          n.caseCount++;
        }
        if (idx === 0 && showStartEnd) {
          addEdge(PM_START_ID, ev.activity, 0, c.id, c.isDeviated);
        }
        if (idx < c.events.length - 1) {
          const nxt = c.events[idx + 1];
          const dt = parseEventDate(nxt.timestamp).getTime() - parseEventDate(ev.timestamp).getTime();
          addEdge(ev.activity, nxt.activity, Math.max(0, dt || 0), c.id, c.isDeviated || Boolean(nxt.lostReason));
        }
        if (idx === c.events.length - 1 && showStartEnd) {
          addEdge(ev.activity, PM_END_ID, 0, c.id, c.isDeviated);
        }
      });
    });

    const allEdges = Object.values(edgeMap).map(e => {
      const fAB = e.activityCount;
      const rev = edgeMap[`${e.target}->${e.source}`];
      const fBA = rev ? rev.activityCount : 0;
      const depScore = e.isSelfLoop ? fAB / (fAB + 1) : (fAB - fBA) / (fAB + fBA + 1);
      const stats = computeStats(e.durationsMs);
      return {
        ...e,
        caseCount: e.cases.size,
        depScore,
        avgMs: stats.avg,
        medianMs: stats.median,
        trimmedMs: stats.trimmed,
        maxMs: stats.max,
        isNonConforming: !e.isSpine || e.isSelfLoop || (e.deviatedCount > 0 && e.deviatedCount >= e.activityCount * 0.5)
      };
    });

    const edges = allEdges.filter(e => {
      if (!showReworkLoops && e.isSelfLoop) return false;
      if (applyDepThreshold && !e.isSpine && e.source !== PM_START_ID && e.target !== PM_END_ID) {
        return e.depScore >= depThreshold;
      }
      return true;
    });

    const nodes = Object.values(nodeMap);

    // Overview aggregations
    const byDateMap = {};
    const byLocMap = {};
    const byRoleMap = {};
    filteredCases.forEach(c => {
      const bucket = c.dateStr.slice(0, 7) || c.dateStr;
      if (!byDateMap[c.dateStr]) byDateMap[c.dateStr] = { label: c.dateStr.slice(5), full: c.dateStr, cases: 0, value: 0, bucket };
      byDateMap[c.dateStr].cases++;
      byDateMap[c.dateStr].value += c.amount;

      if (!byLocMap[c.location]) byLocMap[c.location] = { location: c.location, cases: 0, value: 0 };
      byLocMap[c.location].cases++;
      byLocMap[c.location].value += c.amount;

      // Attribute to primary role/resource of case
      const rKey = `${c.role} · ${c.resource}`;
      if (!byRoleMap[rKey]) byRoleMap[rKey] = { role: c.role, resource: c.resource, cases: 0, value: 0, totalDur: 0 };
      byRoleMap[rKey].cases++;
      byRoleMap[rKey].value += c.amount;
      byRoleMap[rKey].totalDur += c.durationMs;
    });

    const overviewTimeline = Object.values(byDateMap).sort((a, b) => a.full.localeCompare(b.full)).slice(-10);
    const overviewLocations = Object.values(byLocMap).sort((a, b) => b.value - a.value || b.cases - a.cases);
    const overviewTeam = Object.values(byRoleMap)
      .map(r => ({ ...r, avgDurMs: r.cases > 0 ? r.totalDur / r.cases : 0 }))
      .sort((a, b) => b.value - a.value || b.cases - a.cases)
      .slice(0, 7);

    const totalNetValue = filteredCases.reduce((acc, c) => acc + c.amount, 0);
    const durStats = computeStats(filteredCases.map(c => c.durationMs));
    const conformingCount = filteredCases.filter(c => !c.isDeviated).length;
    const conformancePct = filteredCases.length > 0 ? Number(((conformingCount / filteredCases.length) * 100).toFixed(1)) : 100;

    return {
      variants,
      totalVariants,
      effectiveSelectedCount,
      effectiveIsolated,
      coveredCasesCount,
      coveredPct,
      displayedCases,
      spineActivities,
      nodes,
      edges,
      popoverStats,
      totalNetValue,
      avgDurationMs: durStats.avg,
      conformancePct,
      overviewTimeline,
      overviewLocations,
      overviewTeam
    };
  }, [
    filteredCases,
    variantSort,
    selectedVariantCount,
    isolatedVariantRank,
    highlightedCaseId,
    showStartEnd,
    showReworkLoops,
    applyDepThreshold,
    depThreshold
  ]);

  useEffect(() => {
    if (!onMatchingCasesChange) return;
    const hasLocal = filters.length > 0 || model.effectiveIsolated !== null || Boolean(highlightedCaseId);
    if (!hasLocal) {
      if (hadLocalFilterRef.current) {
        hadLocalFilterRef.current = false;
        onMatchingCasesChange(new Set(baseCases.map(c => c.id)), 'Todos los casos');
      }
      return;
    }
    hadLocalFilterRef.current = true;
    let activeList = filteredCases;
    let label = filters.map(f => f.label).join(' · ');

    if (highlightedCaseId) {
      const hc = filteredCases.find(c => c.id === highlightedCaseId);
      if (hc) {
        activeList = [hc];
        label = `Trazando Caso: ${hc.id}`;
      }
    } else if (model.effectiveIsolated !== null) {
      const v = model.variants[model.effectiveIsolated - 1];
      if (v) {
        activeList = v.cases;
        label = `Variante #${v.rank} aislada (${v.count} casos)`;
      }
    }
    onMatchingCasesChange(new Set(activeList.map(c => c.id)), label || 'Casos filtrados en Mapa Celonis');
  }, [baseCases, filteredCases, filters, model.effectiveIsolated, model.variants, highlightedCaseId, onMatchingCasesChange]);

  // 4. Compute Celonis Topological Vertical Spine Layout + Smooth Curves
  const layout = useMemo(() => {
    const { nodes, edges, spineActivities } = model;
    if (nodes.length === 0) {
      return { nodeItems: [], edgeItems: [], bounds: { minX: 0, minY: 0, maxX: 800, maxY: 500 }, isSpaghetti: false };
    }

    const SPINE_X = 430;
    const STEP_Y = 82;
    const TOP_Y = 48;
    const pos = {};

    if (showStartEnd && nodes.some(n => n.id === PM_START_ID)) {
      pos[PM_START_ID] = { x: SPINE_X, y: TOP_Y, lane: 0 };
    }

    const activeSpine = spineActivities.filter(id => nodes.some(n => n.id === id));
    const baseStartIdx = showStartEnd ? 1 : 0;
    activeSpine.forEach((id, i) => {
      pos[id] = { x: SPINE_X, y: TOP_Y + (baseStartIdx + i) * STEP_Y, lane: 0 };
    });

    const endRowIdx = baseStartIdx + Math.max(1, activeSpine.length);
    if (showStartEnd && nodes.some(n => n.id === PM_END_ID)) {
      pos[PM_END_ID] = { x: SPINE_X, y: TOP_Y + endRowIdx * STEP_Y, lane: 0 };
    }

    // Place non-spine nodes in collision-free left/right lanes
    const nonSpine = nodes.filter(n => !n.isPseudo && !pos[n.id]).sort((a, b) => b.caseCount - a.caseCount);
    const leftCols = [150, -75];
    const rightCols = [715, 935];
    const laneOccupiedY = { L0: [], L1: [], R0: [], R1: [] };

    nonSpine.forEach((n, idx) => {
      const ySamples = [];
      edges.forEach(e => {
        if (e.target === n.id && pos[e.source]) ySamples.push(pos[e.source].y + STEP_Y * 0.55);
        if (e.source === n.id && pos[e.target]) ySamples.push(pos[e.target].y - STEP_Y * 0.55);
      });
      let idealY = ySamples.length > 0
        ? ySamples.reduce((a, b) => a + b, 0) / ySamples.length
        : TOP_Y + (baseStartIdx + (n.rankSamples > 0 ? (n.rankSum / n.rankSamples) * Math.max(1, activeSpine.length - 1) : idx * 0.8)) * STEP_Y;
      idealY = Math.max(TOP_Y + 42, Math.min(TOP_Y + (endRowIdx - 0.35) * STEP_Y, idealY));

      const prefOrder = idx % 3 === 2 ? ['R0', 'L0', 'L1', 'R1'] : ['L0', 'L1', 'R0', 'R1'];
      let chosenKey = prefOrder[0];
      let chosenY = idealY;
      let placed = false;

      for (const lk of prefOrder) {
        if (!laneOccupiedY[lk].some(ey => Math.abs(ey - idealY) < 66)) {
          chosenKey = lk;
          chosenY = idealY;
          placed = true;
          break;
        }
      }
      if (!placed) {
        chosenKey = prefOrder[idx % prefOrder.length];
        let candidateY = idealY;
        let guard = 0;
        while (laneOccupiedY[chosenKey].some(ey => Math.abs(ey - candidateY) < 66) && guard < 20) {
          candidateY += (guard % 2 === 0 ? 1 : -1) * 38 * Math.ceil((guard + 1) / 2);
          guard++;
        }
        chosenY = Math.max(TOP_Y + 34, candidateY);
      }

      laneOccupiedY[chosenKey].push(chosenY);
      const xCoord = chosenKey === 'L0' ? leftCols[0] : chosenKey === 'L1' ? leftCols[1] : chosenKey === 'R0' ? rightCols[0] : rightCols[1];
      pos[n.id] = { x: xCoord, y: chosenY, lane: chosenKey.startsWith('L') ? -1 : 1 };
    });

    const maxNodeCases = Math.max(1, ...nodes.filter(n => !n.isPseudo).map(n => n.caseCount));
    const nodeInfoMap = {};
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    const growBounds = (x, y) => {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    };

    const nodeItems = nodes.map(n => {
      const p = pos[n.id] || { x: SPINE_X, y: TOP_Y, lane: 0 };
      const dotR = n.isPseudo ? 9 : 8 + Math.round((n.caseCount / maxNodeCases) * 4);
      const dispLabel = n.label.length > 29 ? `${n.label.slice(0, 28)}…` : n.label;
      const pillW = n.isPseudo ? 112 : Math.min(202, Math.max(118, dispLabel.length * 6.3 + 22));
      const pillH = n.isPseudo ? 28 : 34;
      const item = { ...n, dispLabel, x: p.x, y: p.y, lane: p.lane, dotR, pillW, pillH };
      nodeInfoMap[n.id] = item;
      growBounds(item.x - item.dotR - 18, item.y - 24);
      growBounds(item.x + item.dotR + 10 + item.pillW, item.y + 24);
      return item;
    });

    const activeKpi = KPI_OPTIONS.find(k => k.id === kpiMode) || KPI_OPTIONS[0];
    const getVal = (e) => {
      if (kpiMode === 'activity_freq') return e.activityCount;
      if (kpiMode === 'throughput_avg') return e.avgMs;
      if (kpiMode === 'throughput_median') return e.medianMs;
      if (kpiMode === 'throughput_trimmed') return e.trimmedMs;
      return e.caseCount;
    };
    const getLabel = (e) => {
      if (kpiMode === 'activity_freq') return fmtCompact(e.activityCount);
      if (kpiMode === 'throughput_avg') return e.source === PM_START_ID || e.target === PM_END_ID ? '' : fmtDuration(e.avgMs, false);
      if (kpiMode === 'throughput_median') return e.source === PM_START_ID || e.target === PM_END_ID ? '' : fmtDuration(e.medianMs, false);
      if (kpiMode === 'throughput_trimmed') return e.source === PM_START_ID || e.target === PM_END_ID ? '' : fmtDuration(e.trimmedMs, false);
      return fmtCompact(e.caseCount);
    };

    const maxEdgeVal = Math.max(1, ...edges.map(getVal));
    const isSpaghetti = edges.length > 20;
    const showLabels = edgeLabelMode === 'always' || (edgeLabelMode === 'auto' && !isSpaghetti);

    let rightSkipCounter = 0;
    let leftBackCounter = 0;
    const sortedEdges = [...edges].sort((a, b) => (a.isSpine === b.isSpine ? a.caseCount - b.caseCount : a.isSpine ? -1 : 1));

    const edgeItems = sortedEdges.map(e => {
      const src = nodeInfoMap[e.source];
      const tgt = nodeInfoMap[e.target];
      if (!src || !tgt) return null;

      const val = getVal(e);
      const norm = Math.min(1, Math.max(0, val / maxEdgeVal));
      const strokeW = Number((1.7 + norm * 4.3).toFixed(2));

      let strokeColor = '#38bdf8';
      let markerId = 'cel-arrow-cyan-soft';
      if (showConformanceLayer) {
        if (e.isNonConforming) {
          strokeColor = '#e11d48';
          markerId = 'cel-arrow-crimson';
        } else {
          strokeColor = '#0ea5e9';
          markerId = 'cel-arrow-cyan';
        }
      } else if (activeKpi.group === 'time') {
        strokeColor = norm > 0.62 ? '#581c87' : '#7c3aed';
        markerId = 'cel-arrow-purple';
      } else if (!e.isSpine || e.isSelfLoop || (model.effectiveIsolated !== null && model.effectiveIsolated > 1)) {
        strokeColor = '#c23b8a';
        markerId = 'cel-arrow-magenta';
      }

      let dPath = '';
      let labelX = (src.x + tgt.x) / 2;
      let labelY = (src.y + tgt.y) / 2;
      const padSrc = src.dotR + 2;
      const padTgt = tgt.dotR + 5;

      if (e.isSelfLoop) {
        const sx = src.x - src.dotR;
        const sy = src.y - 3;
        const ex = src.x - src.dotR - 2;
        const ey = src.y + 5;
        const span = 58;
        dPath = `M ${sx} ${sy} C ${sx - span} ${sy - 34}, ${sx - span} ${ey + 34}, ${ex} ${ey}`;
        labelX = sx - span + 4;
        labelY = src.y;
        growBounds(sx - span - 22, src.y - 26);
      } else if (Math.abs(src.x - tgt.x) < 4) {
        const dy = tgt.y - src.y;
        if (dy > 0 && dy <= STEP_Y + 12) {
          dPath = `M ${src.x} ${src.y + padSrc} L ${tgt.x} ${tgt.y - padTgt}`;
          labelX = src.x - 30;
          labelY = (src.y + tgt.y) / 2;
        } else if (dy > STEP_Y + 12) {
          rightSkipCounter++;
          const spanFactor = Math.min(3, Math.round(dy / STEP_Y) - 1);
          const srcRight = src.x + src.dotR + 7 + src.pillW + 2;
          const tgtRight = tgt.x + tgt.dotR + 7 + tgt.pillW + 5;
          const rx = Math.max(srcRight, tgtRight) + 34 + spanFactor * 24 + (rightSkipCounter % 3) * 16;
          const rCorner = 24;
          dPath = `M ${srcRight.toFixed(1)} ${src.y} C ${rx.toFixed(1)} ${src.y}, ${rx.toFixed(1)} ${src.y + rCorner}, ${rx.toFixed(1)} ${(src.y + dy * 0.5).toFixed(1)} C ${rx.toFixed(1)} ${tgt.y - rCorner}, ${rx.toFixed(1)} ${tgt.y}, ${tgtRight.toFixed(1)} ${tgt.y}`;
          labelX = rx + 2;
          labelY = (src.y + tgt.y) / 2;
          growBounds(rx + 36, labelY);
        } else {
          leftBackCounter++;
          const lx = src.x - 86 - (leftBackCounter % 3) * 28;
          dPath = `M ${src.x - padSrc} ${src.y} C ${lx} ${src.y}, ${lx} ${tgt.y}, ${tgt.x - padTgt} ${tgt.y}`;
          labelX = lx - 4;
          labelY = (src.y + tgt.y) / 2;
          growBounds(lx - 30, labelY);
        }
      } else {
        let sx, sy, ex, ey;
        if (src.x > tgt.x) {
          sx = src.x - padSrc;
          sy = src.y;
          ex = tgt.x + tgt.dotR + 7 + tgt.pillW + 5;
          ey = tgt.y;
        } else {
          sx = src.x + src.dotR + 7 + src.pillW + 2;
          sy = src.y;
          ex = tgt.x - padTgt;
          ey = tgt.y;
        }
        const dx = ex - sx;
        const dy = ey - sy;
        const cx1 = sx + dx * 0.45;
        const cy1 = sy + dy * 0.1;
        const cx2 = ex - dx * 0.45;
        const cy2 = ey - dy * 0.1;
        dPath = `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`;
        labelX = 0.125 * sx + 0.375 * cx1 + 0.375 * cx2 + 0.125 * ex;
        labelY = 0.125 * sy + 0.375 * cy1 + 0.375 * cy2 + 0.125 * ey;
      }

      const labelText = showLabels ? getLabel(e) : '';
      return {
        ...e,
        dPath,
        strokeW,
        strokeColor,
        markerId,
        labelX,
        labelY,
        labelText,
        dashed: showConformanceLayer && e.isNonConforming,
        opacity: isSpaghetti && !e.isSpine ? 0.68 : 0.92
      };
    }).filter(Boolean);

    const bounds = {
      minX: Number.isFinite(minX) ? minX - 24 : 0,
      minY: Number.isFinite(minY) ? minY - 24 : 0,
      maxX: Number.isFinite(maxX) ? maxX + 24 : 800,
      maxY: Number.isFinite(maxY) ? maxY + 24 : 520
    };

    return { nodeItems, edgeItems, bounds, isSpaghetti };
  }, [model, kpiMode, showStartEnd, showConformanceLayer, edgeLabelMode]);

  // Auto-fit helper
  const fitCanvas = useCallback(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const vw = Math.max(300, rect.width || 680);
    const vh = Math.max(260, rect.height || 530);
    const { minX, minY, maxX, maxY } = layout.bounds;
    const bw = Math.max(180, maxX - minX);
    const bh = Math.max(180, maxY - minY);
    const pad = 28;
    const scale = Math.min(1.18, Math.max(0.35, Math.min((vw - pad * 2) / bw, (vh - pad * 2) / bh)));
    const x = (vw - bw * scale) / 2 - minX * scale;
    const y = (vh - bh * scale) / 2 - minY * scale;
    setVp({ x, y, scale });
  }, [layout.bounds]);

  // Auto-fit when graph structure or tab changes
  useEffect(() => {
    const sig = `${datasetKey}|${sheetTab}|${model.nodes.length}|${model.edges.length}|${model.effectiveSelectedCount}|${model.effectiveIsolated}|${highlightedCaseId || ''}`;
    if (sig !== lastFitSigRef.current) {
      lastFitSigRef.current = sig;
      const t = setTimeout(fitCanvas, 30);
      return () => clearTimeout(t);
    }
  }, [datasetKey, sheetTab, model.nodes.length, model.edges.length, model.effectiveSelectedCount, model.effectiveIsolated, highlightedCaseId, fitCanvas]);

  // Mouse-wheel zoom centered on cursor
  const handleWheel = (ev) => {
    ev.preventDefault();
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const mx = ev.clientX - rect.left;
    const my = ev.clientY - rect.top;
    const factor = ev.deltaY < 0 ? 1.12 : 0.89;
    setVp(prev => {
      const nextScale = Math.min(2.4, Math.max(0.32, prev.scale * factor));
      const nx = mx - ((mx - prev.x) / prev.scale) * nextScale;
      const ny = my - ((my - prev.y) / prev.scale) * nextScale;
      return { x: nx, y: ny, scale: nextScale };
    });
  };

  // Drag pan on SVG background
  const handleCanvasMouseDown = (ev) => {
    if (ev.target.closest('[data-pm-interactive="true"]')) return;
    const startX = ev.clientX;
    const startY = ev.clientY;
    const origX = vp.x;
    const origY = vp.y;

    const onMove = (mEv) => {
      setVp(prev => ({ ...prev, x: origX + (mEv.clientX - startX), y: origY + (mEv.clientY - startY) }));
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  };

  // Draggable Variant Explorer blue handle (exact Celonis interaction!)
  const handleVariantHandleMouseDown = (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    const onMove = (mEv) => {
      const container = varListRef.current;
      if (!container) return;
      const rows = container.querySelectorAll('[data-var-rank]');
      let targetRank = model.effectiveSelectedCount;
      rows.forEach(r => {
        const box = r.getBoundingClientRect();
        if (mEv.clientY >= box.top) {
          const rk = parseInt(r.getAttribute('data-var-rank'), 10);
          if (rk) targetRank = rk;
        }
      });
      setIsolatedVariantRank(null);
      setSelectedVariantCount(targetRank);
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  };

  // Interactive filter actions
  const applyNodeFilter = () => {
    if (!nodePopover) return;
    const { activity, selectedRule } = nodePopover;
    const map = {
      with: { type: 'activity_with', label: `Pasa por: ${activity}` },
      without: { type: 'activity_without', label: `NO pasa por: ${activity}` },
      start: { type: 'activity_start', label: `Inicia con: ${activity}` },
      end: { type: 'activity_end', label: `Termina con: ${activity}` }
    };
    const cfg = map[selectedRule] || map.with;
    setFilters(prev => [...prev, { id: `act_${Date.now()}`, type: cfg.type, value: activity, label: cfg.label }]);
    setNodePopover(null);
    setIsolatedVariantRank(null);
  };

  const handleEdgeClick = (eItem) => {
    const srcLbl = eItem.source === PM_START_ID ? 'Process Start' : eItem.source;
    const tgtLbl = eItem.target === PM_END_ID ? 'Process End' : eItem.target;
    const exists = filters.some(f => f.type === 'edge_with' && f.value === eItem.id);
    if (!exists) {
      setFilters(prev => [...prev, { id: `edge_${Date.now()}`, type: 'edge_with', value: eItem.id, label: `Fluye: ${srcLbl} ➔ ${tgtLbl}` }]);
      setIsolatedVariantRank(null);
    }
  };

  const handleLockVariantFilter = () => {
    if (model.variants.length === 0) return;
    let keys, label;
    if (model.effectiveIsolated !== null) {
      const v = model.variants[model.effectiveIsolated - 1];
      keys = [v.key];
      label = `Solo Variante #${v.rank}`;
    } else {
      const slice = model.variants.slice(0, model.effectiveSelectedCount);
      keys = slice.map(v => v.key);
      label = slice.length === 1 ? 'Solo Variante #1 (Happy Path)' : `Variantes #1–#${slice.length}`;
    }
    setFilters(prev => [...prev.filter(f => f.type !== 'variants'), { id: `var_${Date.now()}`, type: 'variants', value: keys, label }]);
    setIsolatedVariantRank(null);
    setSelectedVariantCount(Math.min(keys.length, 3));
  };

  const clearLocalFilters = () => {
    setFilters([]);
    setIsolatedVariantRank(null);
    setNodePopover(null);
    if (onClearHighlightCase) onClearHighlightCase();
    if (onClearExternalDeviation) onClearExternalDeviation();
    if (onMatchingCasesChange) {
      onMatchingCasesChange(new Set(Object.keys(parsedCases || {})), 'Todos los casos');
    }
  };

  // Selection ribbon percentage
  const denomTotal = Math.max(1, totalDatasetCases || baseCases.length);
  const selectedPct = Math.min(100, Math.round((filteredCases.length / denomTotal) * 100));
  const activeKpiMeta = KPI_OPTIONS.find(k => k.id === kpiMode) || KPI_OPTIONS[0];
  const hasAnyChip = filters.length > 0 || Boolean(activeDeviationFilter) || Boolean(highlightedCaseId);

  // Variant Explorer calculations
  const visibleCount = Math.min(model.variants.length, visibleVariantRows);
  const visibleVars = model.variants.slice(0, visibleCount);
  const othersVars = model.variants.slice(visibleCount);
  const othersPct = othersVars.reduce((acc, v) => acc + v.pct, 0);
  const maxVarPct = Math.max(10, ...model.variants.map(v => v.pct));
  const axisMax = Math.ceil(maxVarPct / 10) * 10;
  const axisMid = Math.round(axisMax / 2);
  const varRingPct = model.totalVariants > 0
    ? ((model.effectiveIsolated !== null ? 1 : model.effectiveSelectedCount) / model.totalVariants) * 100
    : 0;

  // Popover stats for selected node
  const activePopoverStats = nodePopover ? model.popoverStats[nodePopover.activity] : null;

  // Render SVG Process Canvas
  const renderCanvasPane = (compact = false) => {
    const heightPx = compact ? 420 : 540;
    return (
      <div
        ref={compact ? undefined : canvasPaneRef}
        className="relative bg-white overflow-hidden select-none"
        style={{
          minHeight: `${heightPx}px`,
          backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.22) 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}
        onClick={() => {
          if (openMenu) setOpenMenu(null);
          if (nodePopover) setNodePopover(null);
        }}
      >
        {/* Top-Left Stacked Hexagonal Floating Controls (Exact Celonis UI) */}
        <div className="absolute top-3.5 left-3.5 flex flex-col gap-2.5 z-20" onClick={(e) => e.stopPropagation()}>
          <div className="relative">
            <HexButton
              active={openMenu === 'kpi'}
              title={`Cambiar métrica KPI (${activeKpiMeta.label})`}
              iconType={activeKpiMeta.icon}
              onClick={() => setOpenMenu(prev => (prev === 'kpi' ? null : 'kpi'))}
            />
            {openMenu === 'kpi' && (
              <div className="absolute top-0 w-64 bg-white border border-slate-200 rounded-xl shadow-2xl p-1.5 z-40 text-left" style={{ left: '52px' }}>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2.5 pt-1.5 pb-1">
                  Métrica de Conexiones (KPI)
                </div>
                {KPI_OPTIONS.map(opt => {
                  const isAct = kpiMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => { setKpiMode(opt.id); setOpenMenu(null); }}
                      className={`w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 text-left transition-colors ${
                        isAct
                          ? 'bg-[#0099cc] text-white font-bold'
                          : 'text-slate-700 hover:bg-sky-50 hover:text-sky-700 font-medium'
                      }`}
                    >
                      <HexIcon type={opt.icon} active={isAct} />
                      <div className="flex flex-col leading-tight">
                        <span className="text-xs">{opt.label}</span>
                        <span className={`text-[10px] ${isAct ? 'text-sky-100' : 'text-slate-400'}`}>{opt.sub}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="relative">
            <HexButton
              active={openMenu === 'layers' || showConformanceLayer}
              title="Capas de visualización y Conformidad"
              iconType="eye"
              onClick={() => setOpenMenu(prev => (prev === 'layers' ? null : 'layers'))}
            />
            {openMenu === 'layers' && (
              <div className="absolute top-0 w-64 bg-white border border-slate-200 rounded-xl shadow-2xl p-3 z-40 text-left space-y-2 text-slate-700" style={{ left: '52px' }}>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Capas del Mapa (Celonis)
                </div>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showConformanceLayer}
                    onChange={(e) => setShowConformanceLayer(e.target.checked)}
                    className="accent-[#0099cc]"
                  />
                  <span>Capa Conformidad (As-Is vs To-Be)</span>
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showReworkLoops}
                    onChange={(e) => setShowReworkLoops(e.target.checked)}
                    className="accent-[#0099cc]"
                  />
                  <span>Mostrar bucles de retrabajo</span>
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showStartEnd}
                    onChange={(e) => setShowStartEnd(e.target.checked)}
                    className="accent-[#0099cc]"
                  />
                  <span>Mostrar Process Start / End</span>
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyDepThreshold}
                    onChange={(e) => setApplyDepThreshold(e.target.checked)}
                    className="accent-[#0099cc]"
                  />
                  <span>Aplicar Umbral D(a→b) ≥ {depThreshold.toFixed(2)}</span>
                </label>
                <div className="pt-1.5 border-t border-slate-100">
                  <div className="text-[10.5px] font-semibold text-slate-500 mb-1">Etiquetas en aristas</div>
                  <select
                    value={edgeLabelMode}
                    onChange={(e) => setEdgeLabelMode(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-lg px-2 py-1 text-slate-700 bg-slate-50"
                  >
                    <option value="auto">Automático (oculta en Spaghetti)</option>
                    <option value="always">Mostrar siempre</option>
                    <option value="never">Ocultar (solo hover)</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Top-Center Isolation / Case Trace Banner */}
        {model.effectiveIsolated !== null && (
          <div
            className="absolute top-3.5 left-1/2 -translate-x-1/2 z-20 bg-pink-50 border border-pink-300 text-pink-900 rounded-full px-3.5 py-1 text-xs font-bold flex items-center gap-2.5 shadow-md"
            onClick={(e) => e.stopPropagation()}
          >
            <span>▶ Aislando Variante #{model.effectiveIsolated} ({model.coveredCasesCount} casos · {model.coveredPct}%)</span>
            <button
              type="button"
              onClick={() => setIsolatedVariantRank(null)}
              className="bg-[#c23b8a] hover:bg-pink-700 text-white rounded-full px-2.5 py-0.5 text-[10.5px] font-bold"
            >
              Mostrar todas
            </button>
          </div>
        )}
        {model.effectiveIsolated === null && highlightedCaseId && (
          <div
            className="absolute top-3.5 left-1/2 -translate-x-1/2 z-20 bg-pink-50 border border-pink-300 text-pink-900 rounded-full px-3.5 py-1 text-xs font-bold flex items-center gap-2.5 shadow-md"
            onClick={(e) => e.stopPropagation()}
          >
            <span>🔍 Trazando Caso {highlightedCaseId}</span>
            <button
              type="button"
              onClick={() => onClearHighlightCase && onClearHighlightCase()}
              className="bg-[#c23b8a] hover:bg-pink-700 text-white rounded-full px-2.5 py-0.5 text-[10.5px] font-bold"
            >
              Ver mapa completo
            </button>
          </div>
        )}

        {/* Top-Right Zoom Capsule (- Zoom + Fit) */}
        <div
          className="absolute top-3.5 right-3.5 z-20 inline-flex items-center gap-0.5 bg-white border border-slate-200 rounded-full px-1.5 py-1 shadow-sm text-slate-700"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setVp(prev => ({ ...prev, scale: Math.max(0.32, prev.scale * 0.85) }))}
            title="Alejar"
            className="w-6 h-6 rounded-full hover:bg-slate-100 hover:text-[#0099cc] font-bold text-sm flex items-center justify-center"
          >
            −
          </button>
          <span className="px-2 text-[11px] font-semibold text-slate-500">Zoom</span>
          <button
            type="button"
            onClick={() => setVp(prev => ({ ...prev, scale: Math.min(2.4, prev.scale * 1.18) }))}
            title="Acercar"
            className="w-6 h-6 rounded-full hover:bg-slate-100 hover:text-[#0099cc] font-bold text-sm flex items-center justify-center"
          >
            +
          </button>
          <button
            type="button"
            onClick={fitCanvas}
            title="Ajustar y centrar"
            className="w-7 h-6 border-l border-slate-200 pl-1 hover:text-[#0099cc] text-xs font-bold flex items-center justify-center"
          >
            ⌖
          </button>
        </div>

        {/* Loading / Empty Overlay */}
        {loading && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center z-30 text-slate-700">
            <div className="w-10 h-10 border-4 border-sky-500/20 border-t-[#0099cc] rounded-full animate-spin mb-2" />
            <p className="text-xs font-bold">Descubriendo flujo de procesos...</p>
          </div>
        )}

        {!loading && (emptyFilterNotice || layout.nodeItems.length === 0) ? (
          <div className="flex flex-col items-center justify-center text-center p-8 text-slate-600" style={{ height: `${heightPx}px` }}>
            <div className="text-3xl mb-2">🔍</div>
            <p className="text-sm font-bold text-slate-800">No hay eventos que coincidan con la combinación de filtros actual</p>
            <p className="text-xs text-slate-500 mt-1 max-w-md">
              Ajusta los filtros organizacionales, el rango de fechas o limpia los filtros activos del mapa.
            </p>
            <div className="flex gap-2 mt-4">
              {filters.length > 0 && (
                <button
                  type="button"
                  onClick={clearLocalFilters}
                  className="bg-[#0099cc] hover:bg-sky-600 text-white px-4 py-2 rounded-lg text-xs font-bold shadow"
                >
                  Limpiar filtros del Mapa
                </button>
              )}
              {onResetAllFilters && (
                <button
                  type="button"
                  onClick={() => { clearLocalFilters(); onResetAllFilters(); }}
                  className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-xs font-bold shadow"
                >
                  Restablecer filtros del ciclo
                </button>
              )}
            </div>
          </div>
        ) : (
          <svg
            ref={compact ? undefined : svgRef}
            className="w-full block cursor-grab active:cursor-grabbing"
            style={{ height: `${heightPx}px` }}
            onWheel={compact ? undefined : handleWheel}
            onMouseDown={compact ? undefined : handleCanvasMouseDown}
          >
            <defs>
              <filter id="cel-react-shadow" x="-15%" y="-20%" width="130%" height="150%">
                <feDropShadow dx="0" dy="1.5" stdDeviation="2" floodColor="#0f172a" floodOpacity="0.1" />
              </filter>
              <marker id="cel-arrow-cyan" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                <path d="M 0 1.2 L 8.5 5 L 0 8.8 z" fill="#0099cc" />
              </marker>
              <marker id="cel-arrow-cyan-soft" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                <path d="M 0 1.2 L 8.5 5 L 0 8.8 z" fill="#38bdf8" />
              </marker>
              <marker id="cel-arrow-magenta" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                <path d="M 0 1.2 L 8.5 5 L 0 8.8 z" fill="#c23b8a" />
              </marker>
              <marker id="cel-arrow-purple" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                <path d="M 0 1.2 L 8.5 5 L 0 8.8 z" fill="#6b21a8" />
              </marker>
              <marker id="cel-arrow-crimson" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                <path d="M 0 1.2 L 8.5 5 L 0 8.8 z" fill="#e11d48" />
              </marker>
            </defs>

            <g transform={`translate(${vp.x.toFixed(1)}, ${vp.y.toFixed(1)}) scale(${vp.scale.toFixed(3)})`}>
              {/* Edges layer */}
              <g>
                {layout.edgeItems.map(e => (
                  <g
                    key={e.id}
                    data-pm-interactive="true"
                    className="cursor-pointer"
                    onClick={(ev) => { ev.stopPropagation(); handleEdgeClick(e); }}
                    onMouseEnter={(ev) => {
                      if (compact || !canvasPaneRef.current) return;
                      const pr = canvasPaneRef.current.getBoundingClientRect();
                      setEdgeTooltip({
                        x: Math.min(pr.width - 260, Math.max(10, ev.clientX - pr.left + 14)),
                        y: Math.min(pr.height - 135, Math.max(10, ev.clientY - pr.top + 14)),
                        data: e
                      });
                    }}
                    onMouseMove={(ev) => {
                      if (compact || !canvasPaneRef.current) return;
                      const pr = canvasPaneRef.current.getBoundingClientRect();
                      setEdgeTooltip(prev => prev ? {
                        ...prev,
                        x: Math.min(pr.width - 260, Math.max(10, ev.clientX - pr.left + 14)),
                        y: Math.min(pr.height - 135, Math.max(10, ev.clientY - pr.top + 14))
                      } : null);
                    }}
                    onMouseLeave={() => setEdgeTooltip(null)}
                  >
                    <path
                      d={e.dPath}
                      fill="none"
                      stroke={e.strokeColor}
                      strokeWidth={e.strokeW}
                      strokeLinecap="round"
                      opacity={e.opacity}
                      strokeDasharray={e.dashed ? '6,4' : undefined}
                      markerEnd={`url(#${e.markerId})`}
                    />
                    <path d={e.dPath} fill="none" stroke="transparent" strokeWidth="14" />
                  </g>
                ))}
              </g>

              {/* Edge labels layer */}
              <g className="pointer-events-none">
                {layout.edgeItems.filter(e => e.labelText).map(e => {
                  const lblW = Math.max(30, e.labelText.length * 6.2 + 12);
                  const borderC = e.strokeColor === '#38bdf8' ? '#cbd5e1' : e.strokeColor;
                  const txtC = e.strokeColor === '#38bdf8' ? '#334155' : e.strokeColor;
                  return (
                    <g key={`lbl_${e.id}`}>
                      <rect
                        x={e.labelX - lblW / 2}
                        y={e.labelY - 9}
                        width={lblW}
                        height={18}
                        rx={9}
                        fill="rgba(255,255,255,0.94)"
                        stroke={borderC}
                        strokeWidth="0.9"
                      />
                      <text
                        x={e.labelX}
                        y={e.labelY + 3.2}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="700"
                        fill={txtC}
                      >
                        {e.labelText}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Celonis Composite Nodes layer */}
              <g>
                {layout.nodeItems.map(n => {
                  const isSel = nodePopover && nodePopover.activity === n.id;
                  const pillX = n.x + n.dotR + 7;
                  const pillY = n.y - n.pillH / 2;

                  if (n.isPseudo) {
                    return (
                      <g key={n.id}>
                        <circle cx={n.x} cy={n.y} r="11" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.5" />
                        <circle cx={n.x} cy={n.y} r="4.5" fill="#0099cc" />
                        <rect x={pillX} y={pillY} width={n.pillW} height={n.pillH} rx="12" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
                        <text x={pillX + 10} y={n.y - 1} fontSize="10.5" fontWeight="700" fill="#1e293b">{n.label}</text>
                        <text x={pillX + 10} y={n.y + 10} fontSize="9" fontWeight="600" fill="#64748b">{fmtCompact(n.caseCount)}</text>
                      </g>
                    );
                  }

                  const isDevNode = showConformanceLayer && (!n.isSpine || n.deviatedCount > 0);
                  const dotFill = isDevNode ? '#e11d48' : (n.isSpine ? '#0099cc' : '#38bdf8');
                  const showHalo = isSel || !n.isSpine || isDevNode;
                  const pillBorder = isSel ? '#0099cc' : (isDevNode ? '#e11d48' : '#cbd5e1');
                  const subText = kpiMode === 'activity_freq'
                    ? `${fmtCompact(n.activityCount)} ejec.`
                    : `${fmtCompact(n.caseCount)} ${n.caseCount === 1 ? 'caso' : 'casos'}`;

                  return (
                    <g
                      key={n.id}
                      data-pm-interactive="true"
                      className="cursor-pointer"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        setOpenMenu(null);
                        if (compact) setSheetTab('process');
                        setNodePopover({ activity: n.id, selectedRule: 'with' });
                      }}
                    >
                      {showHalo && (
                        <circle cx={n.x} cy={n.y} r={n.dotR + 6} fill={dotFill} opacity={isSel ? 0.28 : 0.18} />
                      )}
                      <circle cx={n.x} cy={n.y} r={n.dotR} fill={dotFill} stroke="#ffffff" strokeWidth="2" />
                      <rect
                        x={pillX}
                        y={pillY}
                        width={n.pillW}
                        height={n.pillH}
                        rx="12"
                        fill="#ffffff"
                        stroke={pillBorder}
                        strokeWidth={isSel ? '2' : '1'}
                        filter="url(#cel-react-shadow)"
                      />
                      <text x={pillX + 10} y={n.y - 2} fontSize="10.5" fontWeight="700" fill="#1e293b">{n.dispLabel}</text>
                      <text x={pillX + 10} y={n.y + 11} fontSize="9.5" fontWeight="600" fill="#64748b">{subText}</text>
                    </g>
                  );
                })}
              </g>
            </g>
          </svg>
        )}

        {/* Bottom-Left Variants Stepper Pill */}
        {!compact && model.totalVariants > 0 && (
          <div
            className="absolute bottom-3.5 left-3.5 z-20 inline-flex items-center gap-2 bg-white border border-slate-200 rounded-full px-3 py-1.5 shadow-sm text-xs font-semibold text-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-[#0099cc] font-bold">☍</span>
            <span>Variantes</span>
            <button
              type="button"
              disabled={model.effectiveSelectedCount <= 1}
              onClick={() => {
                setIsolatedVariantRank(null);
                setSelectedVariantCount(prev => Math.max(1, prev - 1));
              }}
              className="w-5 h-5 rounded-full border border-slate-300 bg-slate-50 hover:border-[#0099cc] hover:text-[#0099cc] disabled:opacity-40 flex items-center justify-center font-bold"
            >
              −
            </button>
            <span className="min-w-[20px] text-center font-extrabold text-[#0099cc]">{model.effectiveSelectedCount}</span>
            <button
              type="button"
              disabled={model.effectiveSelectedCount >= model.totalVariants}
              onClick={() => {
                setIsolatedVariantRank(null);
                setSelectedVariantCount(prev => Math.min(model.totalVariants, prev + 1));
              }}
              className="w-5 h-5 rounded-full border border-slate-300 bg-slate-50 hover:border-[#0099cc] hover:text-[#0099cc] disabled:opacity-40 flex items-center justify-center font-bold"
            >
              +
            </button>
            {model.effectiveSelectedCount < model.totalVariants && (
              <button
                type="button"
                onClick={() => {
                  setIsolatedVariantRank(null);
                  setSelectedVariantCount(model.totalVariants);
                  setVisibleVariantRows(Math.max(9, model.totalVariants));
                }}
                className="px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[10px] font-bold text-[#0099cc] hover:bg-sky-100"
              >
                100%
              </button>
            )}
          </div>
        )}

        {/* Bottom-Right Semantic Legend */}
        <div
          className="absolute bottom-3.5 right-3.5 z-10 bg-white/92 backdrop-blur-sm border border-slate-200 rounded-md px-2.5 py-1 text-[10.5px] text-slate-500 flex items-center gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          {showConformanceLayer ? (
            <>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-sky-500 inline-block" /> Conforme</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-600 inline-block" /> Desviación</span>
            </>
          ) : activeKpiMeta.group === 'time' ? (
            <span className="flex items-center gap-1 font-semibold text-purple-800">⏱ {activeKpiMeta.label}</span>
          ) : (
            <>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#0099cc] inline-block" /> Happy Path</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#c23b8a] inline-block" /> Variantes / Desvíos</span>
            </>
          )}
        </div>

        {/* Node Click Inspection & Filter Popover (Exact Celonis Card) */}
        {!compact && nodePopover && activePopoverStats && (() => {
          const total = Math.max(1, filteredCases.length);
          const occPct = Math.round((activePopoverStats.withCases / total) * 100);
          const withoutCases = Math.max(0, filteredCases.length - activePopoverStats.withCases);
          const topIn = Object.entries(activePopoverStats.incoming).sort((a, b) => b[1] - a[1])[0];
          const topOut = Object.entries(activePopoverStats.outgoing).sort((a, b) => b[1] - a[1])[0];
          const topInName = topIn ? (topIn[0] === PM_START_ID ? 'Process Start' : topIn[0]) : 'N/A';
          const topInPct = topIn ? Math.min(100, Math.round((topIn[1] / total) * 100)) : 0;
          const topOutName = topOut ? (topOut[0] === PM_END_ID ? 'Process End' : topOut[0]) : 'N/A';
          const topOutPct = topOut ? Math.min(100, Math.round((topOut[1] / total) * 100)) : 0;
          const rows = [
            { id: 'with', label: 'Con (With)', count: activePopoverStats.withCases, pct: Math.round((activePopoverStats.withCases / total) * 100) },
            { id: 'without', label: 'Sin (Without)', count: withoutCases, pct: Math.round((withoutCases / total) * 100) },
            { id: 'start', label: 'Inicia con (Starting)', count: activePopoverStats.startCases, pct: Math.round((activePopoverStats.startCases / total) * 100) },
            { id: 'end', label: 'Termina con (Ending)', count: activePopoverStats.endCases, pct: Math.round((activePopoverStats.endCases / total) * 100) }
          ];

          return (
            <div
              className="absolute top-14 right-4 w-72 bg-white border border-sky-300 rounded-xl shadow-2xl overflow-hidden z-40 text-slate-800"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-[#0099cc] text-white px-3.5 py-2.5 flex items-center justify-between gap-2">
                <span className="text-xs font-bold truncate" title={nodePopover.activity}>{nodePopover.activity}</span>
                <button
                  type="button"
                  onClick={() => setNodePopover(null)}
                  className="w-5 h-5 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-[11px]"
                >
                  ✕
                </button>
              </div>
              <div className="p-3 space-y-2.5 text-xs">
                <div className="flex items-center gap-3">
                  <RingGauge pct={occPct} centerText={`${occPct}%`} size={46} color="#0099cc" />
                  <div className="leading-snug">
                    <div className="font-bold text-slate-800">Ocurre en el {occPct}% de los casos</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {activePopoverStats.reworkCases > 0
                        ? `Retrabajo en ${activePopoverStats.reworkCases} casos (${activePopoverStats.activityFreq} ejecuciones).`
                        : 'Nunca ocurre más de una vez en un caso.'}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  {rows.map(r => {
                    const sel = nodePopover.selectedRule === r.id;
                    return (
                      <div
                        key={r.id}
                        onClick={() => setNodePopover(prev => ({ ...prev, selectedRule: r.id }))}
                        className={`px-2.5 py-1.5 rounded-lg border cursor-pointer transition-all ${
                          sel ? 'border-[#0099cc] bg-sky-50 ring-1 ring-[#0099cc]' : 'border-slate-200 bg-slate-50 hover:border-sky-300'
                        }`}
                      >
                        <div className="flex justify-between text-[11.5px] font-semibold mb-1">
                          <span>{r.label}</span>
                          <span className="font-extrabold text-[#0099cc]">{fmtCompact(r.count)}</span>
                        </div>
                        <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div className="h-full bg-[#0099cc]" style={{ width: `${r.pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-[11px] space-y-1">
                  <div>
                    <span className="text-[#0099cc] font-bold">➔ {topInPct}%</span> provienen de: <strong>{topInName}</strong>
                  </div>
                  <div>
                    <span className="text-[#c23b8a] font-bold">↴ {topOutPct}%</span> van hacia: <strong>{topOutName}</strong>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setNodePopover(null)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 text-[11.5px] font-semibold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={applyNodeFilter}
                    className="px-3 py-1.5 rounded-lg bg-[#0099cc] hover:bg-sky-600 text-white text-[11.5px] font-bold shadow-sm"
                  >
                    ✓ Mantener selección
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Dark Hover Edge Tooltip */}
        {!compact && edgeTooltip && (
          <div
            className="absolute pointer-events-none z-50 bg-slate-900 text-slate-100 px-3 py-2 rounded-lg shadow-xl text-[11px] leading-relaxed max-w-[260px]"
            style={{ left: `${edgeTooltip.x}px`, top: `${edgeTooltip.y}px` }}
          >
            <div className="font-bold text-sky-400 mb-0.5">
              {edgeTooltip.data.source === PM_START_ID ? 'Process Start' : edgeTooltip.data.source} ➔{' '}
              {edgeTooltip.data.target === PM_END_ID ? 'Process End' : edgeTooltip.data.target}
            </div>
            <div>
              Casos: <strong>{fmtCompact(edgeTooltip.data.caseCount)}</strong> · Transiciones: <strong>{fmtCompact(edgeTooltip.data.activityCount)}</strong>
            </div>
            <div>
              AVG: <strong>{fmtDuration(edgeTooltip.data.avgMs)}</strong> · Mediana: <strong>{fmtDuration(edgeTooltip.data.medianMs)}</strong>
            </div>
            <div>
              Trimmed: <strong>{fmtDuration(edgeTooltip.data.trimmedMs)}</strong> · D(a→b): <strong>{edgeTooltip.data.depScore.toFixed(2)}</strong>
            </div>
            <div className="text-[10px] text-slate-400 mt-1">Clic para filtrar casos con esta transición</div>
          </div>
        )}
      </div>
    );
  };

  // Render Overview Dashboard Tab (Exact Celonis Overview inspiration from 45:45)
  const renderOverviewView = () => {
    const timeline = model.overviewTimeline;
    const maxC = Math.max(1, ...timeline.map(t => t.cases));
    const maxV = Math.max(1, ...timeline.map(t => t.value));
    const chartW = 420, chartH = 148, padL = 28, padR = 14, padT = 14, padB = 24;
    const plotW = chartW - padL - padR;
    const plotH = chartH - padT - padB;
    const step = timeline.length > 0 ? plotW / timeline.length : plotW;
    const barW = Math.min(26, step * 0.5);
    const linePts = timeline.map((t, i) => {
      const cx = padL + i * step + step / 2;
      const cy = padT + plotH - (t.value / maxV) * plotH;
      return `${cx.toFixed(1)},${cy.toFixed(1)}`;
    }).join(' ');

    const locs = model.overviewLocations;
    const totalLoc = Math.max(1, locs.reduce((a, b) => a + (b.value || b.cases), 0));
    const donutColors = ['#0099cc', '#6366f1', '#f59e0b', '#10b981'];
    const donutR = 40, donutCirc = 2 * Math.PI * donutR;
    let accOff = 0;

    const team = model.overviewTeam;
    const maxTeamVal = Math.max(1, ...team.map(t => t.value || t.cases));

    return (
      <div className="grid grid-cols-1 xl:grid-cols-12 bg-slate-50">
        {/* Left: Compact Process Map + Variant Duration Column */}
        <div className="xl:col-span-7 border-b xl:border-b-0 xl:border-r border-slate-200 flex flex-col bg-white">
          {renderCanvasPane(true)}
          <div className="border-t border-slate-200 p-3 max-h-48 overflow-auto">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Duración Promedio por Variante (clic para aislar en mapa)
            </div>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-1 text-left">Variante</th>
                  <th className="py-1 text-right">Casos</th>
                  <th className="py-1 text-right">%</th>
                  <th className="py-1 text-right">Ciclo Prom.</th>
                </tr>
              </thead>
              <tbody>
                {model.variants.slice(0, 8).map(v => (
                  <tr
                    key={v.key}
                    onClick={() => { setSheetTab('process'); setIsolatedVariantRank(v.rank); }}
                    className="border-b border-slate-100 hover:bg-sky-50 cursor-pointer text-slate-700"
                  >
                    <td className="py-1.5 font-bold">
                      #{v.rank} <span className="font-normal text-slate-400">({v.activities.length} pasos)</span>
                    </td>
                    <td className="py-1.5 text-right font-semibold">{v.count}</td>
                    <td className="py-1.5 text-right font-bold text-[#0099cc]">{v.pct.toFixed(0)}%</td>
                    <td className="py-1.5 text-right font-bold text-purple-800">{fmtDuration(v.avgDurationMs, true)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Attribute Charts (Combo, Location Donut, Amber Heatmap Table) */}
        <div className="xl:col-span-5 p-4 space-y-3.5 text-slate-800">
          <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-xs">
            <div className="text-xs font-bold text-slate-700 mb-1.5">Casos y Valor Neto por Fecha</div>
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-36">
              <line x1={padL} y1={padT + plotH} x2={chartW - padR} y2={padT + plotH} stroke="#e2e8f0" strokeWidth="1" />
              {timeline.map((t, i) => {
                const cx = padL + i * step + step / 2;
                const bh = (t.cases / maxC) * plotH;
                return (
                  <g key={t.full}>
                    <rect x={cx - barW / 2} y={padT + plotH - bh} width={barW} height={bh} rx="3" fill="#0099cc" opacity="0.82" />
                    <text x={cx} y={chartH - 6} textAnchor="middle" fontSize="9" fill="#64748b">{t.label}</text>
                  </g>
                );
              })}
              {timeline.length > 1 && <polyline points={linePts} fill="none" stroke="#c23b8a" strokeWidth="2.2" />}
              {timeline.map((t, i) => {
                const cx = padL + i * step + step / 2;
                const cy = padT + plotH - (t.value / maxV) * plotH;
                return <circle key={`pt_${t.full}`} cx={cx} cy={cy} r="3.2" fill="#c23b8a" stroke="#fff" strokeWidth="1" />;
              })}
            </svg>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-xs">
            <div className="text-xs font-bold text-slate-700 mb-2">Distribución por Ubicación / Sede</div>
            <div className="flex items-center gap-4">
              <svg width="104" height="104" viewBox="0 0 104 104" className="shrink-0">
                {locs.map((l, idx) => {
                  const share = (l.value || l.cases) / totalLoc;
                  const seg = share * donutCirc;
                  const off = -accOff;
                  accOff += seg;
                  return (
                    <circle
                      key={l.location}
                      cx="52"
                      cy="52"
                      r={donutR}
                      fill="none"
                      stroke={donutColors[idx % donutColors.length]}
                      strokeWidth="16"
                      strokeDasharray={`${seg.toFixed(1)} ${donutCirc.toFixed(1)}`}
                      strokeDashoffset={off.toFixed(1)}
                      transform="rotate(-90 52 52)"
                    />
                  );
                })}
              </svg>
              <div className="flex-1 space-y-1.5 text-xs">
                {locs.map((l, idx) => (
                  <div key={l.location} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 font-semibold text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-xs inline-block" style={{ backgroundColor: donutColors[idx % donutColors.length] }} />
                      {l.location}
                    </span>
                    <span className="text-slate-500 font-bold">
                      {Math.round(((l.value || l.cases) / totalLoc) * 100)}% ({l.cases})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-xs overflow-x-auto">
            <div className="text-xs font-bold text-slate-700 mb-1.5">Casos y Valor por Puesto / Empleado (Heatmap)</div>
            <table className="w-full text-[11.5px] border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-1 text-left">Empleado / Rol</th>
                  <th className="py-1 text-right">Casos</th>
                  <th className="py-1 text-right">Valor</th>
                </tr>
              </thead>
              <tbody>
                {team.map(r => {
                  const heat = Math.max(0.14, Math.min(0.82, (r.value || r.cases) / maxTeamVal));
                  return (
                    <tr key={`${r.role}_${r.resource}`} className="border-b border-slate-100">
                      <td className="py-1.5 pr-2">
                        <div className="font-bold text-slate-800 leading-tight">{r.resource}</div>
                        <div className="text-[10px] text-slate-400">{r.role}</div>
                      </td>
                      <td className="py-1.5 text-right font-semibold text-slate-600">{r.cases}</td>
                      <td
                        className="py-1.5 px-2 text-right font-bold rounded-xs"
                        style={{ backgroundColor: `rgba(245, 158, 11, ${heat.toFixed(2)})`, color: heat > 0.5 ? '#78350f' : '#1e293b' }}
                      >
                        {r.value > 0 ? fmtCurrency(r.value) : r.cases}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-xl border-2 border-sky-200 shadow-lg overflow-hidden flex flex-col text-slate-800">
      {/* 1. TOP CELONIS SELECTION RIBBON & ACTIVE FILTER CHIPS */}
      <div className="bg-slate-50 px-3.5 py-2 border-b border-slate-200 flex flex-wrap items-center gap-2">
        <div className="inline-flex items-stretch rounded-md overflow-hidden border border-sky-300 bg-sky-50 text-xs font-semibold text-sky-800 shrink-0">
          <div className="px-2.5 py-1 flex items-center gap-1.5">
            <span><strong>{fmtCompact(filteredCases.length)}</strong> de {fmtCompact(denomTotal)} casos seleccionados</span>
          </div>
          <div
            className="bg-[#0099cc] text-white px-3 py-1 font-extrabold text-xs flex items-center"
            style={{ clipPath: 'polygon(8px 0%, 100% 0%, 100% 100%, 0% 100%)', paddingLeft: '14px', marginLeft: '-4px' }}
          >
            {selectedPct}%
          </div>
        </div>

        {activeDeviationFilter && (
          <span className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-300 text-rose-800 rounded-full px-2.5 py-0.5 text-[11px] font-bold">
            <span>Desviación activa</span>
            {onClearExternalDeviation && (
              <button type="button" onClick={onClearExternalDeviation} className="w-4 h-4 rounded-full bg-rose-200 hover:bg-rose-600 hover:text-white flex items-center justify-center text-[10px]">
                ✕
              </button>
            )}
          </span>
        )}

        {filters.map(f => (
          <span
            key={f.id}
            className="inline-flex items-center gap-1.5 bg-sky-50 border border-sky-400 text-sky-900 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
          >
            <span>{f.label}</span>
            <button
              type="button"
              onClick={() => setFilters(prev => prev.filter(x => x.id !== f.id))}
              className="w-4 h-4 rounded-full bg-sky-200 hover:bg-[#0099cc] hover:text-white flex items-center justify-center text-[10px]"
            >
              ✕
            </button>
          </span>
        ))}

        {hasAnyChip && (
          <button
            type="button"
            onClick={clearLocalFilters}
            className="text-[11px] font-bold text-slate-600 hover:text-[#0099cc] bg-white border border-slate-300 rounded-md px-2.5 py-1"
          >
            Limpiar filtros
          </button>
        )}

        {/* Right: Process / Overview Switcher (Exact Celonis Tabs) */}
        <div className="ml-auto inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setSheetTab('process')}
            className={`px-3 py-1 rounded-md transition-colors ${sheetTab === 'process' ? 'bg-[#0099cc] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Process Explorer
          </button>
          <button
            type="button"
            onClick={() => setSheetTab('overview')}
            className={`px-3 py-1 rounded-md transition-colors ${sheetTab === 'overview' ? 'bg-[#0099cc] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Overview
          </button>
        </div>
      </div>

      {/* 2. CELONIS HEADER STRIP WITH OVERSIZED CYAN KPIs */}
      <div className="bg-white px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[#0099cc] font-extrabold text-sm">
              <i className="fa-solid fa-network-wired mr-1" />
              Mapa de Procesos — {activeCycleMeta ? activeCycleMeta.name : 'CSV Personalizado'}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 font-medium mt-0.5">
            {model.nodes.filter(n => !n.isPseudo).length} Actividades · {model.edges.length} Transiciones · {model.totalVariants} Variantes descubiertas
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <div className="flex flex-col">
            <span className="text-[10.5px] font-semibold text-slate-400 uppercase"># Casos</span>
            <span className="text-xl font-black text-[#0099cc] leading-tight">{fmtCompact(filteredCases.length)}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10.5px] font-semibold text-slate-400 uppercase">Valor Neto</span>
            <span className="text-xl font-black text-[#0099cc] leading-tight">{model.totalNetValue > 0 ? fmtCurrency(model.totalNetValue) : '—'}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10.5px] font-semibold text-slate-400 uppercase">Throughput (AVG)</span>
            <span className="text-xl font-black text-purple-800 leading-tight">{fmtDuration(model.avgDurationMs, true)}</span>
          </div>
        </div>
      </div>

      {/* 3. MAIN BODY: PROCESS EXPLORER (CANVAS + VARIANT EXPLORER) OR OVERVIEW */}
      {sheetTab === 'overview' ? renderOverviewView() : (
        <div className="grid grid-cols-1 xl:grid-cols-12">
          {/* Left: Vector Process Explorer Canvas */}
          <div className="xl:col-span-8">
            {renderCanvasPane(false)}
          </div>

          {/* Right: Celonis Variant Explorer Panel */}
          <aside className="xl:col-span-4 border-t xl:border-t-0 xl:border-l border-slate-200 bg-white p-3 flex flex-col justify-between gap-2.5">
            <div className="flex flex-col gap-2 flex-1 min-h-0">
              <select
                value={variantSort}
                onChange={(e) => { setVariantSort(e.target.value); setIsolatedVariantRank(null); }}
                className="w-full h-8 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-300 rounded-md px-2 outline-none focus:border-[#0099cc]"
              >
                <option value="common">Variante más común</option>
                <option value="slowest">Mayor tiempo de ciclo</option>
                <option value="fastest">Menor tiempo de ciclo</option>
                <option value="value">Mayor valor neto</option>
                <option value="deviations">Con desviaciones primero</option>
              </select>

              {/* Percentage axis */}
              <div className="flex justify-between px-8 text-[10px] text-slate-400 border-b border-slate-200 pb-1">
                <span>0%</span>
                <span>{axisMid}%</span>
                <span>{axisMax}%</span>
              </div>

              {/* Variant Bar List with Blue Draggable Selection Box */}
              <div ref={varListRef} className="flex-1 overflow-y-auto max-h-[285px] pr-0.5">
                {visibleVars.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">Sin variantes disponibles</div>
                ) : (
                  visibleVars.map(v => {
                    const rank = v.rank;
                    const inSel = model.effectiveIsolated === null && rank <= model.effectiveSelectedCount;
                    const isFirst = inSel && rank === 1;
                    const isLast = inSel && (rank === model.effectiveSelectedCount || rank === visibleVars.length);
                    const isIso = model.effectiveIsolated === rank;
                    const barW = Math.max(5, Math.min(100, (v.pct / axisMax) * 100));
                    const barColor = isIso ? '#c23b8a' : (inSel ? '#0099cc' : '#bae6fd');

                    return (
                      <React.Fragment key={v.key}>
                        <div
                          data-var-rank={rank}
                          onClick={() => { setIsolatedVariantRank(null); setSelectedVariantCount(rank); }}
                          title={`Variante #${rank}: ${v.count} casos (${v.pct.toFixed(1)}%) · Ciclo prom: ${fmtDuration(v.avgDurationMs, true)} · ${v.activities.join(' ➔ ')}`}
                          className={`grid grid-cols-[28px_1fr_24px] items-center gap-1.5 h-7 px-1 cursor-pointer transition-colors hover:bg-sky-50/70 ${
                            inSel ? 'border-l-2 border-r-2 border-[#0099cc] bg-sky-50/40' : ''
                          } ${isFirst ? 'border-t-2 rounded-t' : ''} ${isLast ? 'border-b-2 rounded-b' : ''} ${
                            isIso ? 'bg-pink-50 rounded' : ''
                          }`}
                        >
                          <span className={`text-[11px] font-bold ${inSel || isIso ? 'text-slate-800' : 'text-slate-400'}`}>
                            #{rank}
                          </span>
                          <div className="flex items-center gap-1.5 min-w-0">
                            <div
                              className="h-2.5 rounded-xs transition-all shrink-0"
                              style={{ width: `${Math.min(72, barW * 0.72).toFixed(1)}%`, backgroundColor: barColor }}
                            />
                            <span className="text-[10px] font-semibold text-slate-500 whitespace-nowrap">
                              {v.pct.toFixed(0)}% · {fmtDuration(v.avgDurationMs, true)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={(ev) => {
                              ev.stopPropagation();
                              setIsolatedVariantRank(prev => (prev === rank ? null : rank));
                            }}
                            title={isIso ? 'Salir de aislamiento' : `Aislar Variante #${rank}`}
                            className={`w-5 h-5 rounded-full border text-[9px] flex items-center justify-center transition-all ${
                              isIso
                                ? 'bg-[#c23b8a] border-[#c23b8a] text-white'
                                : 'bg-white border-slate-300 text-slate-400 hover:border-[#c23b8a] hover:text-[#c23b8a]'
                            }`}
                          >
                            {isIso ? '■' : '▶'}
                          </button>
                        </div>

                        {isLast && model.effectiveIsolated === null && (
                          <div className="flex justify-center -mt-1 mb-1 relative z-10">
                            <div
                              onMouseDown={handleVariantHandleMouseDown}
                              title="Arrastra arriba/abajo para agregar o quitar variantes"
                              className="w-11 h-2 rounded-full bg-[#0099cc] cursor-ns-resize flex items-center justify-center shadow-sm"
                            >
                              <div className="w-4 h-0.5 rounded-full bg-white/85" />
                            </div>
                          </div>
                        )}
                      </React.Fragment>
                    );
                  })
                )}

                {othersVars.length > 0 && (
                  <div
                    onClick={() => {
                      setIsolatedVariantRank(null);
                      setSelectedVariantCount(model.totalVariants);
                      setVisibleVariantRows(Math.max(9, model.totalVariants));
                    }}
                    title={`Clic para expandir todas las ${model.totalVariants} variantes`}
                    className="grid grid-cols-[28px_1fr_24px] items-center gap-1.5 h-7 px-1 cursor-pointer opacity-75 hover:opacity-100 hover:bg-slate-50"
                  >
                    <span className="text-[10px] font-semibold text-slate-400">otros</span>
                    <div className="flex items-center gap-1.5">
                      <div className="h-2.5 rounded-xs bg-slate-300" style={{ width: `${Math.min(72, (othersPct / axisMax) * 72).toFixed(1)}%` }} />
                      <span className="text-[10px] text-slate-500">{othersPct.toFixed(0)}%</span>
                    </div>
                    <span className="text-[9.5px] font-bold text-slate-400 text-center">+{othersVars.length}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Controls: Less | Home | More + Filter CTA + Dual Rings */}
            <div className="space-y-2 pt-1">
              <div className="grid grid-cols-[1fr_36px_1fr] gap-1 bg-slate-100 border border-slate-200 rounded-md p-0.5 text-[11px] font-semibold text-slate-700">
                <button
                  type="button"
                  disabled={visibleVariantRows <= 9}
                  onClick={() => setVisibleVariantRows(prev => Math.max(9, prev - 9))}
                  className="py-1 rounded hover:bg-white hover:text-[#0099cc] disabled:opacity-40"
                >
                  ▴ Menos
                </button>
                <button
                  type="button"
                  title="Restablecer a Happy Path (#1)"
                  onClick={() => {
                    setIsolatedVariantRank(null);
                    setSelectedVariantCount(1);
                    setVisibleVariantRows(9);
                  }}
                  className="py-1 rounded hover:bg-white hover:text-[#0099cc]"
                >
                  ⌂
                </button>
                <button
                  type="button"
                  disabled={visibleCount >= model.totalVariants}
                  onClick={() => setVisibleVariantRows(prev => prev + 9)}
                  className="py-1 rounded hover:bg-white hover:text-[#0099cc] disabled:opacity-40"
                >
                  Más ▾
                </button>
              </div>

              <button
                type="button"
                onClick={handleLockVariantFilter}
                className="w-full bg-[#0099cc] hover:bg-sky-600 text-white rounded-md py-2 text-xs font-bold shadow-xs transition-colors"
              >
                Filtrar {model.effectiveIsolated !== null ? `Variante #${model.effectiveIsolated}` : `Top ${model.effectiveSelectedCount}`}
              </button>

              <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-slate-200">
                <RingGauge
                  pct={varRingPct}
                  centerText={String(model.effectiveIsolated !== null ? 1 : model.effectiveSelectedCount)}
                  subText={`de ${model.totalVariants} variantes`}
                  size={56}
                  color="#0099cc"
                />
                <RingGauge
                  pct={model.coveredPct}
                  centerText={`${model.coveredPct}%`}
                  subText="de casos cubiertos"
                  size={56}
                  color="#0099cc"
                />
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* 4. BOTTOM INTERACTIVE HINT CAPTION */}
      <div className="bg-slate-50 px-4 py-2 border-t border-slate-200 text-[11px] text-slate-500 flex justify-between items-center flex-wrap gap-2">
        <span>💡 Clic en una actividad para abrir el filtro Celonis (Con/Sin/Inicio/Fin) · Clic en una arista para filtrar transición · Usa ▶ para aislar una variante.</span>
        <span className="font-semibold text-slate-600">Arrastra el lienzo o usa la rueda para zoom</span>
      </div>
    </div>
  );
}
