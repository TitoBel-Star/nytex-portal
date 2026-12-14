// Heuristic Miner Algorithm for Process Mining (Pure JavaScript)
import {
  FALLBACK_E2E_CSV,
  FALLBACK_CRM_CSV,
  FALLBACK_O2C_CSV,
  FALLBACK_P2P_CSV,
  FALLBACK_WMS_CSV,
  FALLBACK_R2R_CSV,
  FALLBACK_H2R_CSV,
  BUSINESS_CYCLES,
  CYCLE_MAP,
  CANONICAL_LOCATIONS,
  EMPLOYEE_DIRECTORY,
  computeDateBounds
} from './processDatasets.js';

export {
  FALLBACK_E2E_CSV,
  FALLBACK_CRM_CSV,
  FALLBACK_O2C_CSV,
  FALLBACK_P2P_CSV,
  FALLBACK_WMS_CSV,
  FALLBACK_R2R_CSV,
  FALLBACK_H2R_CSV,
  BUSINESS_CYCLES,
  CYCLE_MAP,
  CANONICAL_LOCATIONS,
  EMPLOYEE_DIRECTORY,
  computeDateBounds
};

export const FALLBACK_ERP_CSV = FALLBACK_O2C_CSV;

// RFC-4180 compliant CSV line splitter (handles commas and escaped quotes inside quoted fields)
function splitCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseCSV(csvData) {
  if (!csvData || typeof csvData !== 'string') return [];
  const cleaned = csvData.replace(/^\uFEFF/, '');
  const lines = cleaned.split(/\r?\n/).filter(l => l.trim().length > 0);
  if (lines.length < 2) return [];
  const headers = splitCSVLine(lines[0]).map(h => h.replace(/^["']|["']$/g, '').trim());
  return lines.slice(1).map(line => {
    const values = splitCSVLine(line).map(v => v.replace(/^["']|["']$/g, '').trim());
    const row = {};
    headers.forEach((h, i) => { row[h] = values[i] !== undefined ? values[i] : ''; });
    return row;
  }).filter(r => Object.values(r).some(v => v));
}

export function parseEventDate(rawTimestamp) {
  if (!rawTimestamp) return new Date(NaN);
  const str = String(rawTimestamp).trim();
  // Convert 'YYYY-MM-DD HH:MM:SS' into ISO-like local string for reliable parsing
  const normalized = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/.test(str)
    ? str.replace(/\s+/, 'T')
    : str;
  return new Date(normalized);
}

export function runHeuristicMiner(
  csvData,
  caseIdColumn = 'case_id',
  activityColumn = 'activity',
  timestampColumn = 'timestamp',
  dependencyThreshold = 0.5,
  loopTwoThreshold = 0.5
) {
  const rows = parseCSV(csvData);
  if (!rows.length) {
    return {
      nodes: [],
      edges: [],
      edgeTimeSums: {},
      edgeTimeCounts: {},
      stats: {
        total_cases: 0,
        total_events: 0,
        avg_events_per_case: 0,
        activity_count: 0
      }
    };
  }

  const events = rows
    .filter(r => r[caseIdColumn] && r[activityColumn] && r[timestampColumn])
    .map(r => ({
      case_id: r[caseIdColumn],
      activity: r[activityColumn],
      timestamp: parseEventDate(r[timestampColumn]),
      location: r.location || '',
      role: r.role || '',
      resource: r.resource || 'N/A',
      amount: parseFloat(r.amount) || 0,
      lost_reason: r.lost_reason || ''
    }))
    .filter(e => !isNaN(e.timestamp.getTime()));

  if (!events.length) {
    throw new Error('No se encontraron eventos válidos en las columnas indicadas.');
  }

  const cases = new Map();
  events.forEach(ev => {
    if (!cases.has(ev.case_id)) cases.set(ev.case_id, []);
    cases.get(ev.case_id).push(ev);
  });
  cases.forEach(evts => evts.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime()));

  const actFreq = new Map();
  const startActs = new Map();
  const endActs = new Map();
  const dfg = new Map();

  cases.forEach(evts => {
    if (!evts.length) return;
    startActs.set(evts[0].activity, (startActs.get(evts[0].activity) || 0) + 1);
    endActs.set(evts[evts.length - 1].activity, (endActs.get(evts[evts.length - 1].activity) || 0) + 1);
    evts.forEach((ev, i) => {
      actFreq.set(ev.activity, (actFreq.get(ev.activity) || 0) + 1);
      if (i < evts.length - 1) {
        const k = `${ev.activity}->${evts[i + 1].activity}`;
        dfg.set(k, (dfg.get(k) || 0) + 1);
      }
    });
  });

  const activities = Array.from(actFreq.keys());
  const depMatrix = new Map();
  activities.forEach(a => activities.forEach(b => {
    const ab = dfg.get(`${a}->${b}`) || 0;
    const ba = dfg.get(`${b}->${a}`) || 0;
    depMatrix.set(`${a}->${b}`, a === b ? ab / (ab + 1) : (ab - ba) / (ab + ba + 1));
  }));

  const nodes = activities.map(act => ({
    id: act,
    label: act,
    frequency: actFreq.get(act) || 0,
    is_start: startActs.has(act),
    is_end: endActs.has(act)
  }));

  const edges = [];
  const edgeSet = new Set();

  activities.forEach(a => {
    activities.forEach(b => {
      if (a === b) return;
      const dep = depMatrix.get(`${a}->${b}`) || 0;
      const freq = dfg.get(`${a}->${b}`) || 0;
      if (dep >= dependencyThreshold && freq > 0 && !edgeSet.has(`${a}->${b}`)) {
        edges.push({
          id: `${a}->${b}`,
          source: a,
          target: b,
          frequency: freq,
          dependency: Math.round(dep * 10000) / 10000,
          type: 'normal'
        });
        edgeSet.add(`${a}->${b}`);
      }
      const ab = dfg.get(`${a}->${b}`) || 0;
      const ba = dfg.get(`${b}->${a}`) || 0;
      if (ab > 0 && ba > 0 && (ab + ba) / (ab + ba + 1) >= loopTwoThreshold && !edgeSet.has(`${b}->${a}`)) {
        const dep2 = depMatrix.get(`${b}->${a}`) || 0;
        edges.push({
          id: `${b}->${a}`,
          source: b,
          target: a,
          frequency: ba,
          dependency: Math.round(dep2 * 10000) / 10000,
          type: 'loop_length_two'
        });
        edgeSet.add(`${b}->${a}`);
      }
    });
  });

  // Fallback: if high dependency threshold hid all edges for small filtered subsets, show direct-follows edges
  if (edges.length === 0 && activities.length > 1) {
    dfg.forEach((freq, k) => {
      const [source, target] = k.split('->');
      if (source !== target && freq > 0 && !edgeSet.has(k)) {
        edges.push({
          id: k,
          source,
          target,
          frequency: freq,
          dependency: Math.round((depMatrix.get(k) || 0) * 10000) / 10000,
          type: 'normal'
        });
        edgeSet.add(k);
      }
    });
  }

  // Calculate transition average times
  const edgeTimeSums = {};
  const edgeTimeCounts = {};
  cases.forEach(evts => {
    for (let i = 0; i < evts.length - 1; i++) {
      const k = `${evts[i].activity}->${evts[i + 1].activity}`;
      const t1 = evts[i].timestamp.getTime();
      const t2 = evts[i + 1].timestamp.getTime();
      if (!isNaN(t1) && !isNaN(t2) && t2 >= t1) {
        edgeTimeSums[k] = (edgeTimeSums[k] || 0) + (t2 - t1);
        edgeTimeCounts[k] = (edgeTimeCounts[k] || 0) + 1;
      }
    }
  });

  return {
    nodes,
    edges,
    edgeTimeSums,
    edgeTimeCounts,
    stats: {
      total_cases: cases.size,
      total_events: events.length,
      avg_events_per_case: cases.size > 0 ? Math.round((events.length / cases.size) * 100) / 100 : 0,
      activity_count: activities.length
    }
  };
}
