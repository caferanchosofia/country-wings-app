// Estadísticas por empleado (quién capturó qué, cuántas correcciones hizo y su exactitud)
// Se acumulan por semana (week.editStats + week.correctionsLog) y viajan en el snapshot MQTT.

import { isNum } from './inventoryMath';

const DAY_KEYS = ['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom'];
const COUNT_FIELDS = new Set([...DAY_KEYS, 'finalManual']);

export const COUNTER_KEYS = [
  'edits',
  'counts',
  'initialSets',
  'entradas',
  'perdidas',
  'ventas',
  'corrections',
  'discrepancies',
];

export function emptyUserStats() {
  return {
    edits: 0, // total de celdas capturadas
    counts: 0, // conteos de día (lun..dom) e Inv. Final
    initialSets: 0, // veces que fijó Inv. Inicial
    entradas: 0,
    perdidas: 0,
    ventas: 0,
    corrections: 0, // veces que cambió o borró un valor ya capturado
    discrepancies: 0, // correcciones donde el número cambió de valor
    lastAt: 0,
    lastField: '',
    daysTouched: {},
  };
}

function classifyEdit(field) {
  if (field === 'inicial') return 'initialSets';
  if (field === 'entradas') return 'entradas';
  if (field === 'perdida') return 'perdidas';
  if (field === 'ventaManual') return 'ventas';
  if (COUNT_FIELDS.has(field)) return 'counts';
  return null;
}

// Aplica una captura al acumulado de la semana.
// Devuelve { stats, logEntry } — logEntry solo cuando fue corrección (cambió o borró un valor).
export function applyEditToStats(
  prevStats,
  { actor, field, prevValue, newValue, productId, productName }
) {
  const bucket = classifyEdit(field);
  if (!bucket || !actor) return { stats: prevStats || {}, logEntry: null };

  const stats = { ...(prevStats || {}) };
  const u = { ...emptyUserStats(), ...(stats[actor] || {}) };
  const wasNum = isNum(prevValue);
  const newIsNum = isNum(newValue);
  const changed = wasNum && newIsNum && Number(newValue) !== Number(prevValue);
  const cleared = wasNum && !newIsNum;

  u.edits += 1;
  u[bucket] += 1;
  u.lastAt = Date.now();
  u.lastField = field;
  if (DAY_KEYS.includes(field)) {
    u.daysTouched = { ...(u.daysTouched || {}), [field]: true };
  }
  if (changed || cleared) {
    u.corrections += 1;
    if (changed) u.discrepancies += 1;
  }
  stats[actor] = u;

  let logEntry = null;
  if (changed || cleared) {
    logEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      productId: productId || '',
      productName: productName || productId || '',
      field,
      old: prevValue,
      new: newIsNum ? Number(newValue) : '',
      by: actor,
      ts: Date.now(),
      kind: changed ? 'cambio' : 'borrado',
    };
  }
  return { stats, logEntry };
}

// Fusión tolerante a doble captura en varios dispositivos (toma el máximo por usuario)
export function mergeEditStats(a, b) {
  const A = a || {};
  const B = b || {};
  const aEmpty = Object.keys(A).length === 0;
  const bEmpty = Object.keys(B).length === 0;
  if (aEmpty && bEmpty) return {};
  if (aEmpty) return { ...B };
  if (bEmpty) return { ...A };

  const out = {};
  const names = new Set([...Object.keys(A), ...Object.keys(B)]);
  for (const n of names) {
    const ua = A[n];
    const ub = B[n];
    if (!ua) {
      out[n] = { ...emptyUserStats(), ...ub };
      continue;
    }
    if (!ub) {
      out[n] = { ...emptyUserStats(), ...ua };
      continue;
    }
    const m = { ...emptyUserStats(), ...ua };
    for (const k of COUNTER_KEYS) {
      m[k] = Math.max(ua[k] || 0, ub[k] || 0);
    }
    m.lastAt = Math.max(ua.lastAt || 0, ub.lastAt || 0);
    m.lastField = (ua.lastAt || 0) >= (ub.lastAt || 0) ? ua.lastField || '' : ub.lastField || '';
    m.daysTouched = { ...(ua.daysTouched || {}), ...(ub.daysTouched || {}) };
    out[n] = m;
  }
  return out;
}

export function mergeCorrectionsLogs(a, b, cap = 80) {
  const seen = new Set();
  const out = [];
  for (const e of [...(a || []), ...(b || [])]) {
    if (!e || !e.id || seen.has(e.id)) continue;
    seen.add(e.id);
    out.push(e);
  }
  out.sort((x, y) => (y.ts || 0) - (x.ts || 0));
  return out.slice(0, cap);
}

// Exactitud = % de capturas que no necesitaron corrección
export function accuracyPercent(u) {
  if (!u || !u.edits) return 100;
  return Math.max(0, Math.min(100, Math.round((1 - (u.corrections || 0) / u.edits) * 100)));
}
