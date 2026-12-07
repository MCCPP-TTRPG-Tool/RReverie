// E01 G02 reference: occurrences (rings), per-instance clocks, catalog
// save/reload. All evaluation is a pure function of the declared event
// schedule; repeated queries cannot advance state.
import { validateDefinition } from './primitives.mjs';

export const OPERATORS = ['none', 'orbit-C', 'orbit-D']; // known operator catalog

function fail(field, msg) {
  const e = new Error(`field '${field}': ${msg}`);
  e.field = field;
  throw e;
}

/** One ring occurrence: unique id, shared motif reference, explicit controls. */
export class Occurrence {
  constructor({ id, motifId, motifRevision, operator = 'orbit-C', phase0Deg, rateDegPerSec, scale = 1, layerOrder, schedule = [] }) {
    if (typeof id !== 'string' || id.length === 0) fail('id', 'occurrence id must be a non-empty string');
    if (typeof motifId !== 'string' || motifId.length === 0) fail('motifId', 'must reference a catalog motif');
    if (!Number.isInteger(motifRevision) || motifRevision < 1) fail('motifRevision', `must be a positive integer, got ${JSON.stringify(motifRevision)}`);
    if (!OPERATORS.includes(operator)) fail('operator', `unknown operator ${JSON.stringify(operator)}`);
    if (!Number.isFinite(phase0Deg)) fail('phase0Deg', `expected a finite number, got ${JSON.stringify(phase0Deg)}`);
    if (!Number.isFinite(rateDegPerSec)) fail('rateDegPerSec', `expected a finite number, got ${JSON.stringify(rateDegPerSec)}`);
    if (!Number.isFinite(scale) || scale <= 0) fail('scale', `must be a finite number > 0, got ${JSON.stringify(scale)}`);
    if (!Number.isInteger(layerOrder)) fail('layerOrder', `expected an integer, got ${JSON.stringify(layerOrder)}`);
    this.id = id; this.motifId = motifId; this.motifRevision = motifRevision;
    this.operator = operator;
    this.phase0Deg = phase0Deg; this.rate0DegPerSec = rateDegPerSec;
    this.scale = scale; this.layerOrder = layerOrder;
    // schedule: ordered authored events {t, op, value?} with op in pause|resume|rate.
    this.schedule = schedule.map((ev, i) => {
      if (!Number.isFinite(ev.t) || ev.t < 0) fail(`schedule[${i}].t`, `expected a finite time >= 0, got ${JSON.stringify(ev.t)}`);
      if (!['pause', 'resume', 'rate'].includes(ev.op)) fail(`schedule[${i}].op`, `unknown event op ${JSON.stringify(ev.op)}`);
      if (ev.op === 'rate' && !Number.isFinite(ev.value)) fail(`schedule[${i}].value`, 'rate edit needs a finite rate');
      return { t: ev.t, op: ev.op, value: ev.value };
    });
    this.schedule.sort((a, b) => a.t - b.t); // stable order by scheduled time
  }

  /**
   * Phase (degrees) at time t, computed from the event schedule only.
   * Idempotent queries: calling twice at the same t returns the same value.
   */
  phaseAt(t) {
    if (!Number.isFinite(t) || t < 0) fail('t', `expected a finite time >= 0, got ${JSON.stringify(t)}`);
    let phase = this.phase0Deg;
    let rate = this.rate0DegPerSec;
    let cursor = 0;
    let paused = false;
    for (const ev of this.schedule) {
      if (ev.t > t) break;
      if (!paused) phase += rate * (ev.t - cursor);
      cursor = ev.t;
      if (ev.op === 'pause') paused = true;        // pause while paused: no-op
      else if (ev.op === 'resume') paused = false; // resume while running: no-op
      else rate = ev.value;                        // rate edit re-bases future integration
    }
    if (!paused) phase += rate * (t - cursor);
    return phase;
  }

  /** Snapshot for elapsed-time rebased evaluation: {phaseDeg, rateDegPerSec, paused, cursor, localT}. */
  snapshotAt(t) {
    let phase = this.phase0Deg;
    let rate = this.rate0DegPerSec;
    let cursor = 0;
    let paused = false;
    for (const ev of this.schedule) {
      if (ev.t > t) break;
      if (!paused) phase += rate * (ev.t - cursor);
      cursor = ev.t;
      if (ev.op === 'pause') paused = true;
      else if (ev.op === 'resume') paused = false;
      else rate = ev.value;
    }
    if (!paused) phase += rate * (t - cursor);
    return { phaseDeg: phase, rateDegPerSec: rate, paused, cursor, localT: t };
  }

  /** Evaluate from a snapshot taken at localT, elapsed dt later (rebased form). */
  static fromSnapshot(snap, dt) {
    if (!Number.isFinite(dt) || dt < 0) fail('dt', `expected a finite elapsed >= 0, got ${JSON.stringify(dt)}`);
    return snap.paused ? snap.phaseDeg : snap.phaseDeg + snap.rateDegPerSec * dt;
  }
}

/** Motif catalog: definitions are immutable per revision; edits fork a new revision. */
export class Catalog {
  constructor() { this.motifs = new Map(); }
  put(motifId, revision, def) {
    const validated = validateDefinition(def);
    const key = `${motifId}@${revision}`;
    if (this.motifs.has(key)) fail('motif', `${key} already exists; definitions are immutable per revision`);
    this.motifs.set(key, { motifId, revision, def: validated });
    return this.motifs.get(key);
  }
  get(motifId, revision) {
    const entry = this.motifs.get(`${motifId}@${revision}`);
    if (!entry) fail('motifRevision', `unknown motif reference ${motifId}@${revision}`);
    return entry;
  }
}

/** Composed document: catalog + occurrences, save/reload with revision checks. */
export class Composition {
  constructor(catalog, occurrences = []) {
    this.catalog = catalog;
    this.occurrences = [];
    for (const o of occurrences) this.add(o);
  }
  add(o) {
    this.catalog.get(o.motifId, o.motifRevision); // resolves or rejects
    this.occurrences.push(o);
    return o;
  }
  layerOrder() {
    return [...this.occurrences].sort((a, b) => a.layerOrder - b.layerOrder).map((o) => o.id);
  }
  /** Logical projection: ordered logical fields only (no JSON key order). */
  logicalProjection() {
    return {
      layerOrder: this.layerOrder(),
      occurrences: [...this.occurrences]
        .sort((a, b) => a.layerOrder - b.layerOrder)
        .map((o) => ({
          id: o.id, motifId: o.motifId, motifRevision: o.motifRevision, operator: o.operator,
          phase0Deg: o.phase0Deg, rate0DegPerSec: o.rate0DegPerSec, scale: o.scale,
          schedule: o.schedule.map((e) => [e.t, e.op, e.value === undefined ? null : e.value]),
        })),
      motifs: [...this.catalog.motifs.entries()].sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([k, v]) => [k, v.def]),
    };
  }
  serialize() { return JSON.stringify({ schemaVersion: 1, ...this.logicalProjection() }, null, 2); }
}

export function deserialize(jsonText, { expectSchemaVersion = 1 } = {}) {
  let doc;
  try { doc = JSON.parse(jsonText); } catch (err) { fail('json', `unreadable document: ${err.message}`); }
  if (doc.schemaVersion !== expectSchemaVersion) fail('schemaVersion', `wrong revision: expected ${expectSchemaVersion}, got ${JSON.stringify(doc.schemaVersion)}`);
  const catalog = new Catalog();
  for (const [key, def] of doc.motifs) {
    const at = key.lastIndexOf('@');
    catalog.put(key.slice(0, at), Number(key.slice(at + 1)), def);
  }
  const occurrences = doc.occurrences.map((o) => new Occurrence({
    id: o.id, motifId: o.motifId, motifRevision: o.motifRevision, operator: o.operator,
    phase0Deg: o.phase0Deg, rateDegPerSec: o.rate0DegPerSec, scale: o.scale,
    layerOrder: doc.layerOrder.indexOf(o.id), schedule: o.schedule.map(([t, op, value]) => ({ t, op, ...(op === 'rate' ? { value } : {}) })),
  }));
  return new Composition(catalog, occurrences);
}
