// E01 G02 reference: occurrences (rings), per-instance clocks, catalog
// save/reload, and the minimal resolved-geometry evaluation interface.
// R1 changes: deep motif immutability (B01), unique occurrence IDs and a
// 16-occurrence bound (B02), authored symmetry state incl. symmetryN and
// instanceOrder (B03), snapshot interval restriction (A05), atomic reorder
// (B06), minimal pure evaluation evaluateComposition (B04), and serialization
// schemaVersion 2 with explicit refusal of earlier incomplete documents.
import { validateDefinition, regularPolygonVertices } from './primitives.mjs';
import { orbit } from './orbit.mjs';
import { validateSymmetryCount } from './orbit.mjs';

export const OPERATORS = ['none', 'orbit-C', 'orbit-D']; // known operator catalog
export const INSTANCE_ORDERS = ['rotations-then-reflections', 'reflections-then-rotations'];
export const MAX_OCCURRENCES = 16; // SPEC section 3 bound: 16 layer occurrences
export const SCHEMA_VERSION = 2;   // R1 B03: rotation order + symmetryN added

// G03-C F2: explicit supported identifier convention. Occurrence and motif IDs
// are interpolated into SVG delivery attributes; only conservative identifier
// characters are supported, and malformed identifiers are refused at the
// authored-state boundary (so no unintended element, attribute or executable
// content can reach the delivery adapter through an identifier).
export const IDENTIFIER_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;

export function validateIdentifier(value, field) {
  if (typeof value !== 'string' || !IDENTIFIER_PATTERN.test(value)) {
    fail(field, `identifier must match ${IDENTIFIER_PATTERN.toString()} (1-64 chars of letters, digits, '.', '_' '-'), got ${JSON.stringify(value)}`);
  }
  return value;
}

function fail(field, msg) {
  const e = new Error(`field '${field}': ${msg}`);
  e.field = field;
  throw e;
}

/** Deep-freeze helper for the immutable motif revision contract (R1 B01). */
export function deepFreeze(value, seen = new WeakSet()) {
  if (value !== null && typeof value === 'object' && !seen.has(value)) {
    seen.add(value);
    for (const key of Object.getOwnPropertyNames(value)) {
      deepFreeze(value[key], seen);
    }
    Object.freeze(value);
  }
  return value;
}

/** One ring occurrence: unique id, shared motif reference, explicit controls. */
export class Occurrence {
  constructor({
    id, motifId, motifRevision, operator = 'orbit-C',
    symmetryN,             // R1 B03: required for orbit-C/orbit-D, forbidden for none
    instanceOrder = 'rotations-then-reflections', // R1 B03: authored stamp order
    phase0Deg, rateDegPerSec, scale = 1, layerOrder, schedule = [],
  }) {
    if (typeof id !== 'string' || id.length === 0) fail('id', 'occurrence id must be a non-empty string');
    validateIdentifier(id, 'id'); // G03-C F2: supported identifier convention (SVG delivery attribute safety)
    if (typeof motifId !== 'string' || motifId.length === 0) fail('motifId', 'must reference a catalog motif');
    validateIdentifier(motifId, 'motifId'); // G03-C F2
    if (!Number.isInteger(motifRevision) || motifRevision < 1) fail('motifRevision', `must be a positive integer, got ${JSON.stringify(motifRevision)}`);
    if (!OPERATORS.includes(operator)) fail('operator', `unknown operator ${JSON.stringify(operator)}`);
    if ((operator === 'orbit-C' || operator === 'orbit-D')) {
      if (!Number.isInteger(symmetryN)) fail('symmetryN', `orbit operators require an integer symmetry count, got ${JSON.stringify(symmetryN)}`);
      validateSymmetryCount(symmetryN);
    } else if (symmetryN !== undefined) {
      fail('symmetryN', `operator 'none' takes no symmetry count (got ${JSON.stringify(symmetryN)})`);
    }
    if (!INSTANCE_ORDERS.includes(instanceOrder)) fail('instanceOrder', `unknown instance order ${JSON.stringify(instanceOrder)}`);
    if (!Number.isFinite(phase0Deg)) fail('phase0Deg', `expected a finite number, got ${JSON.stringify(phase0Deg)}`);
    if (!Number.isFinite(rateDegPerSec)) fail('rateDegPerSec', `expected a finite number, got ${JSON.stringify(rateDegPerSec)}`);
    if (!Number.isFinite(scale) || scale <= 0) fail('scale', `must be a finite number > 0, got ${JSON.stringify(scale)}`);
    if (!Number.isInteger(layerOrder)) fail('layerOrder', `expected an integer, got ${JSON.stringify(layerOrder)}`);
    this.id = id; this.motifId = motifId; this.motifRevision = motifRevision;
    this.operator = operator;
    this.symmetryN = symmetryN;
    this.instanceOrder = instanceOrder;
    this.phase0Deg = phase0Deg; this.rate0DegPerSec = rateDegPerSec;
    this.scale = scale; this.layerOrder = layerOrder;
    // schedule: ordered authored events {t, op, value?} with op in pause|resume|rate.
    this.schedule = schedule.map((ev, i) => {
      if (!Number.isFinite(ev.t) || ev.t < 0) fail(`schedule[${i}].t`, `expected a finite time >= 0, got ${JSON.stringify(ev.t)}`);
      if (!['pause', 'resume', 'rate'].includes(ev.op)) fail(`schedule[${i}].op`, `unknown event op ${JSON.stringify(ev.op)}`);
      if (ev.op === 'rate' && !Number.isFinite(ev.value)) fail(`schedule[${i}].value`, 'rate edit needs a finite rate');
      return Object.freeze({ t: ev.t, op: ev.op, value: ev.value });
    });
    this.schedule.sort((a, b) => a.t - b.t); // stable order by scheduled time
    Object.freeze(this.schedule);
    deepFreeze(this);
  }

  /** Walk the schedule up to time t, returning the running state. */
  #stateAt(t) {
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
    const nextEventT = this.schedule.find((ev) => ev.t > t)?.t ?? Infinity;
    return { phase, rate, cursor, paused, nextEventT };
  }

  /**
   * Phase (degrees) at time t, computed from the event schedule only.
   * Idempotent queries: calling twice at the same t returns the same value.
   */
  phaseAt(t) {
    if (!Number.isFinite(t) || t < 0) fail('t', `expected a finite time >= 0, got ${JSON.stringify(t)}`);
    const s = this.#stateAt(t);
    return s.paused ? s.phase : s.phase + s.rate * (t - s.cursor);
  }

  /**
   * Snapshot for elapsed-time rebased evaluation. Valid ONLY inside its
   * uninterrupted interval [localT, nextEventT) (R1 A05): the snapshot cannot
   * account for later scheduled events. nextEventT is Infinity when no event
   * follows.
   */
  snapshotAt(t) {
    if (!Number.isFinite(t) || t < 0) fail('t', `expected a finite time >= 0, got ${JSON.stringify(t)}`);
    const s = this.#stateAt(t);
    const phase = s.paused ? s.phase : s.phase + s.rate * (t - s.cursor);
    return Object.freeze({
      occurrenceId: this.id,
      phaseDeg: phase,
      rateDegPerSec: s.rate,
      paused: s.paused,
      cursor: s.cursor,
      localT: t,
      nextEventT: s.nextEventT,
    });
  }

  /**
   * Evaluate from a snapshot taken at localT, elapsed dt later (rebased form).
   * R1 A05: refuses to advance across a scheduled event boundary; a stale
   * snapshot must not silently claim to represent the full schedule. Use
   * phaseAt(t) for full-schedule evaluation.
   */
  static fromSnapshot(snap, dt) {
    if (!snap || typeof snap !== 'object' || !Number.isFinite(snap.phaseDeg) || !Number.isFinite(snap.rateDegPerSec) || typeof snap.paused !== 'boolean' || !Number.isFinite(snap.localT)) {
      fail('snapshot', 'expected a snapshot produced by snapshotAt (phaseDeg, rateDegPerSec, paused, localT)');
    }
    if (!Number.isFinite(dt) || dt < 0) fail('dt', `expected a finite elapsed >= 0, got ${JSON.stringify(dt)}`);
    const target = snap.localT + dt;
    if (target > snap.nextEventT) {
      fail('snapshot-interval', `advancing ${dt}s from localT=${snap.localT} crosses the next scheduled event at t=${snap.nextEventT}; snapshot advancement is restricted to its uninterrupted interval — use phaseAt(${target}) for full-schedule evaluation`);
    }
    return snap.paused ? snap.phaseDeg : snap.phaseDeg + snap.rateDegPerSec * dt;
  }
}

/**
 * R1-C C04 — supported access and mutation routes (documented contract).
 *
 * SUPPORTED routes (all invariant-enforcing):
 * - Catalog.put / Catalog.get            — validated, immutable per revision.
 * - Composition constructor / add        — validates motif reference, unique
 *   occurrence id and the 16-occurrence bound before commit.
 * - Composition.reorder                  — atomic swap, validates ids.
 * - Composition.serialize / deserialize  — schema-checked (v2 only).
 * - evaluateComposition                  — pure read.
 *
 * UNSUPPORTED (explicitly out of contract): direct mutation of the publicly
 * exposed backing collections (`catalog.motifs`, `composition.occurrences`
 * and their entries). These are readable for inspection and agent tooling,
 * but writing them directly BYPASSES validation, identity and bound checks.
 * The laboratory is a trusted environment; hostile-code hardening is out of
 * scope. All invariant claims in the evidence apply to supported routes only.
 */

/** Motif catalog: definitions are immutable per revision; edits fork a new revision. */
export class Catalog {
  constructor() { this.motifs = new Map(); }
  put(motifId, revision, def) {
    validateIdentifier(motifId, 'motifId'); // G03-C F2: catalog keys feed delivery attributes too
    const validated = deepFreeze(validateDefinition(def));
    const key = `${motifId}@${revision}`;
    if (this.motifs.has(key)) fail('motif', `${key} already exists; definitions are immutable per revision`);
    this.motifs.set(key, deepFreeze({ motifId, revision, def: validated }));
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
    // R1 B02: unique occurrence identifiers before commit
    if (this.occurrences.some((x) => x.id === o.id)) fail('id', `duplicate occurrence id '${o.id}'`);
    // R1 B02: controlling occurrence-count bound
    if (this.occurrences.length >= MAX_OCCURRENCES) fail('occurrences', `composition already holds ${MAX_OCCURRENCES} occurrences (controlling bound); refuse rather than partially commit`);
    this.occurrences.push(o);
    return o;
  }
  /**
   * R1 B06: atomic reorder — swap the layer orders of two existing occurrences.
   * No partial change on failure; unaffected occurrences untouched.
   */
  reorder(idA, idB) {
    const a = this.occurrences.find((o) => o.id === idA);
    const b = this.occurrences.find((o) => o.id === idB);
    if (!a) fail('layerOrder', `unknown occurrence id '${idA}'`);
    if (!b) fail('layerOrder', `unknown occurrence id '${idB}'`);
    if (a === b) fail('layerOrder', 'cannot reorder an occurrence with itself');
    const tmp = a.layerOrder;
    const rebuilt = new Occurrence({ ...a, rateDegPerSec: a.rate0DegPerSec, layerOrder: b.layerOrder });
    const rebuiltB = new Occurrence({ ...b, rateDegPerSec: b.rate0DegPerSec, layerOrder: tmp });
    this.occurrences = this.occurrences.map((o) => (o === a ? rebuilt : o === b ? rebuiltB : o));
    return [a.id, b.id];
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
          symmetryN: o.symmetryN === undefined ? null : o.symmetryN,
          instanceOrder: o.instanceOrder,
          phase0Deg: o.phase0Deg, rate0DegPerSec: o.rate0DegPerSec, scale: o.scale,
          schedule: o.schedule.map((e) => [e.t, e.op, e.value === undefined ? null : e.value]),
        })),
      motifs: [...this.catalog.motifs.entries()].sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([k, v]) => [k, v.def]),
    };
  }
  serialize() { return JSON.stringify({ schemaVersion: SCHEMA_VERSION, ...this.logicalProjection() }, null, 2); }
}

export function deserialize(jsonText, { expectSchemaVersion = SCHEMA_VERSION } = {}) {
  let doc;
  try { doc = JSON.parse(jsonText); } catch (err) { fail('json', `unreadable document: ${err.message}`); }
  if (doc.schemaVersion !== expectSchemaVersion) {
    fail('schemaVersion', `wrong revision: expected ${expectSchemaVersion}, got ${JSON.stringify(doc.schemaVersion)}; schema ${SCHEMA_VERSION} adds symmetryN/instanceOrder — earlier documents are refused (explicit migration required, no silent reinterpretation)`);
  }
  const catalog = new Catalog();
  for (const [key, def] of doc.motifs) {
    const at = key.lastIndexOf('@');
    catalog.put(key.slice(0, at), Number(key.slice(at + 1)), def);
  }
  const occurrences = doc.occurrences.map((o) => new Occurrence({
    id: o.id, motifId: o.motifId, motifRevision: o.motifRevision, operator: o.operator,
    symmetryN: o.symmetryN === null ? undefined : o.symmetryN,
    instanceOrder: o.instanceOrder,
    phase0Deg: o.phase0Deg, rateDegPerSec: o.rate0DegPerSec, scale: o.scale,
    layerOrder: doc.layerOrder.indexOf(o.id), schedule: o.schedule.map(([t, op, value]) => ({ t, op, ...(op === 'rate' ? { value } : {}) })),
  }));
  return new Composition(catalog, occurrences);
}

/**
 * R1-C C05 — supported composition geometry (explicit contract).
 * evaluateComposition resolves vertex-explicit primitives:
 *   - 'polygon'         (authored vertex list) — supported;
 *   - 'regular-polygon' (deterministic vertex derivation, R1-C) — supported.
 * Implicit-field primitives ('disk', 'annulus', 'rosette') have no authored
 * vertex list; composing them is REFUSED with a field diagnostic rather than
 * an unexpected TypeError. General primitive composition, a geometry engine
 * or a rendering abstraction remain out of scope.
 */
export function resolveCompositionGeometry(motifDef, occurrenceId) {
  if (motifDef.kind === 'polygon') return motifDef.vertices;
  if (motifDef.kind === 'regular-polygon') return regularPolygonVertices(motifDef);
  const e = new Error(`field 'composition-geometry': motif for occurrence '${occurrenceId}' has kind '${motifDef.kind}' with no authored vertex list; composition geometry supports 'polygon' and 'regular-polygon' primitives in this commission (implicit-field primitives like '${motifDef.kind}' are refused rather than assumed polygonal)`);
  e.field = 'composition-geometry';
  throw e;
}

/**
 * R1 B04: minimal pure resolved-geometry evaluation. Connects authored
 * compositions to the mathematical orbit functions without a renderer.
 * Authored data stays authoritative; the return value is a reproducible
 * derivative. Ordered by layer order.
 *
 * 'none' operator (declared bypass convention, R1 B05): the untransformed
 * motif is resolved — authored phase is retained in the resolved state for
 * inspection but does NOT rotate the geometry (spec E01 G03: "None mode uses
 * untransformed motif"; E02: "bypass skips mapping"). Authored scale DOES
 * apply under every operator, including 'none' (it is an instance-placement
 * parameter, not a symmetry parameter).
 */
export function evaluateComposition(composition, time) {
  if (!Number.isFinite(time) || time < 0) fail('time', `expected a finite time >= 0, got ${JSON.stringify(time)}`);
  const ordered = [...composition.occurrences].sort((a, b) => a.layerOrder - b.layerOrder);
  return {
    time,
    layerOrder: ordered.map((o) => o.id),
    occurrences: ordered.map((o) => {
      const motif = composition.catalog.get(o.motifId, o.motifRevision);
      const motifVertices = resolveCompositionGeometry(motif.def, o.id); // R1-C C05: explicit supported-geometry contract
      const phaseDeg = o.phaseAt(time);
      let instances;
      if (o.operator === 'none') {
        instances = [{ id: `${o.id}-none`, kind: 'none', matrix: [[1, 0], [0, 1]] }];
      } else {
        const group = o.operator === 'orbit-C' ? 'C' : 'D';
        const groupRad = phaseDeg * (Math.PI / 180);
        const stamps = orbit(o.symmetryN, groupRad, group);
        if (o.instanceOrder === 'reflections-then-rotations') {
          stamps.sort((x, y) => (x.kind === y.kind ? x.j - y.j : x.kind === 'reflection' ? -1 : 1));
        }
        instances = stamps.map((s) => ({ id: `${o.id}-${s.id}`, kind: s.kind, j: s.j, matrix: s.matrix }));
      }
      const geometry = instances.map((inst) => ({
        id: inst.id,
        vertices: motifVertices.map((v) => [
          o.scale * (inst.matrix[0][0] * v[0] + inst.matrix[0][1] * v[1]),
          o.scale * (inst.matrix[1][0] * v[0] + inst.matrix[1][1] * v[1]),
        ]),
      }));
      return {
        id: o.id, layerOrder: o.layerOrder, motifId: o.motifId, motifRevision: o.motifRevision,
        operator: o.operator, symmetryN: o.symmetryN === undefined ? null : o.symmetryN, instanceOrder: o.instanceOrder,
        phaseDeg, scale: o.scale,
        matrices: instances.map((i) => ({ id: i.id, kind: i.kind, j: i.j ?? null, matrix: i.matrix })),
        geometry,
      };
    }),
  };
}
