// D05 bounded mutation experiments: deliberate source violations applied to
// ISOLATED TEMPORARY COPIES (never the committed evaluators). Each mutation
// must be detected by the committed oracles; the probe script re-derives the
// correct behavior with independent expected values.
export const MUTATIONS = [
  {
    id: 'MT01', kind: 'source-mutation', target: 'coords.mjs',
    expectedDetectionCase: 'G01-coord-aspect-map / G01-coord-odd-center-probe (Y-up convention)',
    note: 'reverse coordinate Y direction',
    edits: [{
      find: 'return [(px - cx * W) / S, (cy * H - py) / S];',
      replace: 'return [(px - cx * W) / S, (py - cy * H) / S];',
    }],
  },
  {
    id: 'MT02', kind: 'source-mutation', target: 'coords.mjs',
    expectedDetectionCase: 'G01-coord-aspect-map (common aspect scale)',
    note: 'independent per-axis scaling replaces the common aspect scale (approximated by W/2, H/2 mapping)',
    edits: [{
      find: 'return [cx * W + S * qx, cy * H - S * qy];',
      replace: 'return [cx * W + (W / 2) * qx, cy * H - (H / 2) * qy];',
    }],
  },
  {
    id: 'MT03', kind: 'source-mutation', target: 'orbit.mjs',
    expectedDetectionCase: 'G01-orbit-first-vertices (rotation direction)',
    note: 'reverse rotation direction',
    edits: [{
      find: 'return [[c, -s], [s, c]];',
      replace: 'return [[c, s], [-s, c]];',
    }],
  },
  {
    id: 'MT04', kind: 'source-mutation', target: 'orbit.mjs',
    expectedDetectionCase: 'G01-orbit-first-vertices (reflected first vertex) + determinants',
    note: 'replace reflected matrices with ordinary rotations',
    edits: [{
      find: "out.push({ id: `${group}${n}-f${j}`, kind: 'reflection', j, matrix: mat2mul(rotation(phi + j * P), REFLECT_F) });",
      replace: "out.push({ id: `${group}${n}-f${j}`, kind: 'reflection', j, matrix: rotation(phi + j * P) });",
    }],
  },
  {
    id: 'MT05', kind: 'source-mutation', target: 'orbit.mjs',
    expectedDetectionCase: 'D03-nonzero-phase / orbit phase application',
    note: 'ignore the orbit phase argument',
    edits: [{
      find: "out.push({ id: `${group}${n}-r${j}`, kind: 'rotation', j, matrix: rotation(phi + j * P) });",
      replace: "out.push({ id: `${group}${n}-r${j}`, kind: 'rotation', j, matrix: rotation(j * P) });",
    }],
  },
  {
    id: 'MT06', kind: 'source-mutation', target: 'instances.mjs',
    expectedDetectionCase: 'G02-shared-motif-clocks (pause behavior)',
    note: 'remove pause behavior (pause becomes a no-op)',
    edits: [{
      find: "if (ev.op === 'pause') paused = true;",
      replace: "if (ev.op === 'pause') paused = false;",
    }],
  },
  {
    id: 'MT07', kind: 'source-mutation', target: 'instances.mjs',
    expectedDetectionCase: 'G02-rate-edit-live (rate re-basing)',
    note: 'apply rate changes retroactively from t=0',
    edits: [{
      find: 'let rate = this.rate0DegPerSec;',
      replace: 'let rate = (this.schedule.filter((e) => e.op === \'rate\').pop() ?? { value: this.rate0DegPerSec }).value;',
    }],
  },
  {
    id: 'MT08', kind: 'source-mutation', target: 'instances.mjs',
    expectedDetectionCase: 'B02-unique-occurrence-ids (duplicate identifier rejection)',
    note: 'bypass duplicate-ID rejection',
    edits: [{
      find: "if (this.occurrences.some((x) => x.id === o.id)) fail('id', `duplicate occurrence id '${o.id}'`);",
      replace: "if (false) fail('id', `duplicate occurrence id '${o.id}'`);",
    }],
  },
  {
    id: 'MT09', kind: 'source-mutation', target: 'instances.mjs',
    expectedDetectionCase: 'B01-motif-immutability (deep freeze)',
    note: 'permit mutation of saved motif vertices (freeze removed at both levels)',
    edits: [
      { find: 'const validated = deepFreeze(validateDefinition(def));', replace: 'const validated = validateDefinition(def);' },
      { find: 'this.motifs.set(key, deepFreeze({ motifId, revision, def: validated }));', replace: 'this.motifs.set(key, { motifId, revision, def: validated });' },
    ],
  },
  {
    id: 'MT10', kind: 'source-mutation', target: 'fixtureIdentity.mjs',
    expectedDetectionCase: 'C04 fixture identity (sha256 mismatch refusal)',
    note: 'bypass fixture hash mismatch refusal',
    edits: [{
      find: 'if (entry.sha256 !== sha) {',
      replace: 'if (false) {',
    }],
  },
  {
    id: 'MT11', kind: 'source-mutation', target: 'instances.mjs',
    expectedDetectionCase: 'B03-authored-symmetry-state / B08-evaluated-save-reload (rotation order survives serialization)',
    note: 'lose symmetry (instance) order during serialization',
    edits: [{
      find: 'symmetryN: o.symmetryN === undefined ? null : o.symmetryN,\n          instanceOrder: o.instanceOrder,\n          phase0Deg: o.phase0Deg, rate0DegPerSec: o.rate0DegPerSec, scale: o.scale,',
      replace: 'symmetryN: o.symmetryN === undefined ? null : o.symmetryN,\n          phase0Deg: o.phase0Deg, rate0DegPerSec: o.rate0DegPerSec, scale: o.scale,',
    }],
  },
];
