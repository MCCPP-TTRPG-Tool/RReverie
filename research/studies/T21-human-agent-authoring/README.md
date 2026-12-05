# T21 — Human and agent authoring

2026-12-05 | Phase D | COMPLETE (bounded source/documentation and design research) | [Roadmap](../../ROADMAP.md)

## 1. Question and scope

How can a human adjust a mandala, reader, image lens or combined vignette, and an agent perform an equivalent operation, without each maintaining a different project representation? Required output: discovery, presets, previews, diagnostics, undo and variant workflows using shared authored data, candidate manifest/trace formats and explicit units/ranges. R05/R06, S13; carry forward T12, T17–T20. No implementation, interface built, schema ratified, dependencies, tests, image output or agent tool access created. T24/T25 will inspect internal studio projects separately; no assertion of compatibility with Pose Studio, CommonGround or other repositories here.

## 2. Evidence and design implications

Retrieved 2026-12-05. Selected documentation and one pinned source study. No software run.

| Reference | Observed precedent | What not to infer |
| --- | --- | --- |
| [lil-gui 0.21.0](https://lil-gui.georgealways.com/) | Property controllers, change/finish-change callbacks, save/load and monitoring | GUI state is not necessarily a stable authored interchange contract |
| [Tweakpane bindings](https://tweakpane.github.io/docs/input-bindings/) | Number, enum and other typed controls | Not a validation/authorization system |
| [Tweakpane state import/export](https://tweakpane.github.io/docs/misc/), [v4 migration](https://tweakpane.github.io/docs/migration/v4/) | UI state persistence and API evolution (preset replaced by blade state) | Do not bind project identity to widget layout or library version |
| [JSON Schema 2020-12 validation](https://json-schema.org/draft/2020-12/json-schema-validation), [annotations](https://json-schema.org/understanding-json-schema/reference/annotations) | Structural constraints, descriptive metadata, default/readOnly annotations | Annotations don't insert defaults or enforce authorization by themselves; semantic references and resource limits need application validation |
| [RFC 6902 JSON Patch](https://www.rfc-editor.org/rfc/rfc6902.html) | Ordered operations and test preconditions | HTTP PATCH atomicity is not automatically provided by an in-process patch library; array positions fragile after reorder |
| [Godot 4.4 UndoRedo](https://docs.godotengine.org/en/4.4/classes/class_undoredo.html), [EditorUndoRedoManager](https://docs.godotengine.org/en/4.4/classes/class_editorundoredomanager.html) | Action grouping, do/undo operations, editor-specific scene histories | Undoing authored edits is not rewinding rendered feedback or external events |
| [T06](../T06-generative-geometry/README.md), [T18](../T18-composition-software/README.md) | Pinned Paper.js symbols, Natron identity/version/connections, Synfig value links and local time | Existing evidence, no new audit of these systems |

### Pinned source: lil-gui

[georgealways/lil-gui fbd4c363c5c1b158525b111d2716e37e4e10d9b8](https://github.com/georgealways/lil-gui/tree/fbd4c363c5c1b158525b111d2716e37e4e10d9b8), main snapshot; package.json version 0.21.0, ESM/UMD entry points; [LICENSE.md](https://github.com/georgealways/lil-gui/blob/fbd4c363c5c1b158525b111d2716e37e4e10d9b8/LICENSE.md) MIT notice. Build/test and full dependency notices not audited.
- [src/GUI.js L281–364](https://github.com/georgealways/lil-gui/blob/fbd4c363c5c1b158525b111d2716e37e4e10d9b8/src/GUI.js#L281-L364): load looks up controller _name and folder _title; save serializes controllers and folders by these names and rejects duplicates. This is a useful quick snapshot of GUI state, but renaming a displayed controller/folder can affect persisted keys. No versioned composition manifest or transactional validation follows from this.
- [src/Controller.js L143–203,395–434](https://github.com/georgealways/lil-gui/blob/fbd4c363c5c1b158525b111d2716e37e4e10d9b8/src/Controller.js): setValue assigns bound object property and invokes change behavior; load calls setValue and finish-change; reset restores initial value. Distinct change and finish-change paths are useful for slider preview vs committed edit, but do not themselves guarantee a multi-field atomic transaction or independent preview. Wrap UI behind validated edit boundary rather than bind directly to authoritative playback state.
- [src/Controller.js L351–385](https://github.com/georgealways/lil-gui/blob/fbd4c363c5c1b158525b111d2716e37e4e10d9b8/src/Controller.js#L351-L385): optional listen path watches saved values and updates display; useful for monitoring resolved values. Readout is distinct from writable input.

Lesson: small parameter panels are a credible laboratory UI, but UI persistence and callbacks must not become the authoritative project format or runtime permission model. No dependency adopted. Tweakpane/Godot studied through docs only; no licensing/reuse conclusion.

## 3. Separate five kinds of state

| Record | Authority | Persistence and edit behavior |
| --- | --- | --- |
| Capability catalog | Versioned implementation contract | Enumerate supported operators, parameter metadata, requirements, units, ranges, defaults and limitations |
| Authored project/preset | Human or agent edit under owner direction | Durable source references, definitions, instances, bindings, cue intent, explicit defaults/revisions |
| Working variant | Proposed transaction against base revision | Can be rejected, discarded, compared or committed; not active approved playback |
| Evaluated snapshot/trace | Evaluator and observation adapters | Read-only requested/resolved/effective values, timestamps, source/frame and failures; not source of edits |
| Runtime checkpoint | Optional historical state | Version/backend-bound buffers, steps, filters/RNG, transport anchors and queues; not automatically part of preset or undo |

Player restrictions and host authority are external to artistic authoring. An author may choose requested intensity, never grant permission to override player restrictions, force capture, change gameplay facts or clear assessment failures. Edit permission separate from preview permission and deployment/activation approval. A saved preset does not implicitly authorize playback; output-changing changes invalidate relevant T02 assessment. Do not serialize ephemeral GPU handles, live device credentials, private absolute paths, internal callbacks or unrelated machine state.

## 4. Parameter discovery and validation

Illustrative catalog entries for experiment profiles only. Ranges are engineering fixture ranges, not production or safety limits. Version each operator and profile. Distinguish hard validity bounds, recommended slider span and policy-limited effective value; slider step is not a mandatory numerical quantization unless contract says so.

| Parameter ID | Type / unit | Proposed fixture constraints/default | Dependencies and behavior |
| --- | --- | --- | --- |
| radial.order | integer / rotations | 1..12 / 6 | C_n/D_n modes distinct; degenerate 1/2 explicit |
| radial.mode | enum | none, rotational, reflected / none | Mode is not inferred from order |
| radial.center | vec2 / normalized output coords | [0,1]^2 / [.5,.5] | Aspect normalization T05 |
| layer.phase | real / radians | finite, canonical wrap [0,2pi) / 0 | UI degrees explicit conversion |
| layer.angularVelocity | real / rad/s | fixture -pi/6..pi/6 / 0 | signed; phase integrated, not rate*absolute time after edit |
| lens.zoom | positive real / ratio | .25..4 / 1 | inverse sample convention T07 |
| layer.opacity | real / coverage | 0..1 / 1 | premultiplied reference T08 |
| history.halfLife | real / seconds | 0..4 / 0 | 0 bypass; changes reset/replay policy; history optional |
| reader.nominalWpm | positive real / words/min | fixture 120,240,360; test default 240 | independent of display unit count; manual mode no nominal rate |
| reader.groupSize | integer / lexical words | 1..3 / 1 | sentence boundary policy; preserve source anchor |
| cue.hold | real / seconds | 0..10 / explicit value | zero-duration event vs interval distinct |
| binding.input | scalar / normalized | 0..1, no universal fallback | producer units/validity and age explicit |

Catalog descriptor: parameter ID, operation ID/version, data type, unit, domain/bounds, default and default version, enum labels, display unit/precision, editable/derived, conditional applicability, effects on validation, layout, clock or history, policy constraints and description. Provide discover/query by stable ID or purpose. Human inspector generated from same metadata as agent-readable catalog or explicitly synchronized; specialized controls (e.g. center picker) remain adapters. Unknown parameter or incompatible unit must be refused with valid alternatives. Resolve omitted default deterministically against pinned version; for export persist resolved defaults or complete pinned contract, not mutable current defaults. Validate structural shape first, then references, type/unit compatibility, finite values, conditional constraints, resource limits and review status. Do not silently clamp invalid author edits; if explicit normalization/clamp requested, return changed value and reason. Policy suppression is an effective runtime decision, not a hidden authored edit.

## 5. Candidate project representation

Three rival authoring paths: A full declarative manifest replace (small, inspectable, easy offline diff; conflicts need base revision); B typed identity-addressed edits over manifest (explicit intent, reversible, safer reorder; additional edit contract); C direct mutable UI/graph state with serializer (fast exploratory setup, risk hidden values and UI coupling). Compare A and B first, keep C as small disposable laboratory rival. No server, collaboration CRDT, plugin registry, graph editor or language model inside RReverie required.

Example below is illustrative JSON data, not a validated or executable schema. It represents a single original motif and two independent occurrences; source payload and hash are symbolic references to an original test fixture, not actual files. Parameter names/units as above.

```json
{
  "format": "rreverie-study@0",
  "revision": "r0",
  "catalog": "study-catalog@0",
  "sources": {
    "motif": {"kind": "geometry", "revision": "fixture-v1", "ref": "fixtures/asymmetric-motif"}
  },
  "presets": {
    "rosette": {"operator": "radial@study0", "params": {"radial.order": 6, "radial.mode": "reflected"}}
  },
  "instances": {
    "ring-a": {"source": "motif", "preset": "rosette", "overrides": {"layer.phase": 0, "layer.angularVelocity": 0.10471975511965977, "layer.opacity": 1}},
    "ring-b": {"source": "motif", "preset": "rosette", "overrides": {"layer.phase": 0.5235987755982988, "layer.angularVelocity": -0.06981317007977318, "layer.opacity": 0.4}}
  },
  "layerOrder": ["ring-a", "ring-b"],
  "transport": {"master": "composition", "startSeconds": 0},
  "policyRequest": {"preview": "static", "optionalArt": true},
  "assessment": "UNASSESSED"
}
```

In full candidate manifest add immutable asset hash/revision, preset revision and inheritance rules, optional text source/span profile/intent, media trim/timebase, cue and binding IDs, seed/version, permitted fallbacks, required vs optional tracks and provenance. Resolve reference versions when committing; symbolic reference example is not ready to execute. Stable IDs as object keys and explicit order lists are a rival to positional arrays; validate uniqueness and order coverage, no unknown target. Never interpret string values as scripts or automatically download references. Path resolution limited to approved asset root; reject traversal and unsupported active content. Use structural validation without uncontrolled remote schema dereferencing. Version format and operator separately; unknown newer versions rejected or read-only inspection, migration creates new revision with explicit diff and loss report. Exact source bytes remain independent of JSON serialization (T15). A canonical serialized hash needs specified serialization; alternatively compare parsed canonical authored fields and separate raw-file hash. Do not imply byte-identical JSON from unordered object keys.

## 6. Shared edit and preview workflow

Candidate operation request:
```json
{
  "baseRevision": "r0",
  "transactionId": "trial-01",
  "mode": "preview",
  "operations": [
    {"op": "setParameter", "instance": "ring-b", "parameter": "layer.angularVelocity", "unit": "deg/s", "value": -6},
    {"op": "setParameter", "instance": "ring-b", "parameter": "layer.opacity", "value": 0.6}
  ],
  "reference": {"compositionSeconds": 2, "historyPolicy": "reset-and-replay"}
}
```

Here deg/s is a declared UI/agent adapter unit; convert to rad/s exactly once. Dimensionless opacity unit implicit only because catalog declares it. Proposed operation set: setParameter, add/remove/reorder occurrence, assignSource, setBinding, setCue, forkPreset, replacePresetReference. Inspect, validate, preview, commit and discard are distinct lifecycle actions; undo/redo apply to committed authored changes, not host actions. Operations address stable identities. JSON Patch alternative with revision test acceptable if adapted to application transaction semantics. No implicit execution privileges.

1. Discover supported catalog and current revision; select source and instance, inspect authored/resolved/effective values.
2. Construct working edit against explicit base. Continuous slider movement coalesces into one draft; agent batch uses same semantic operation. Validate whole transaction, collect targeted diagnostics with instance/parameter IDs, expected units/ranges and reason.
3. Preview on isolated variant and local time/state. Default neutral/static inspection; if history required reset/replay bounded or report unavailable, never borrow active playback buffers. Compare fixed reference times, source revision, seed, backend and restrictions; no unreviewed animation displayed.
4. Return before/after diff, normalized values, affected references, invalidated assessment, required resources, actual snapshot/trace or reason preview unavailable. Preview never commits.
5. Explicit commit checks baseRevision still current; atomic authored update only if all operations valid. Stale base produces conflict with current revision; no silent overwriting another edit. Authoring commit creates revision, not automatic deployment.
6. Discard restores prior authored description unchanged. Undo creates a new revision whose authored content equals prior version (or use immutable version selection); redo explicit, new divergent edit invalidates redo branch unless retained as named variant. Undo never replays audio one-shots or rewinds actual gameplay; historical render state resets/reconstructs under declared policy.

### Equivalent human and agent examples

| Fixture | Human interaction | Agent equivalent | Oracle |
| --- | --- | --- | --- |
| AU01 radial two rings | Select B, set speed -6 deg/s and opacity .6, preview at 2s, compare then commit | Request above | A remains 12deg, B 18deg and .6; base B 22deg/.4; discard restores base |
| AU02 image lens | Select original chart, change center and zoom, preview with bypass | setParameter on same instance, assignSource if needed | Same T07 UV oracle and source revision; no source file changed |
| AU03 reader | Switch word to phrase, change rate, inspect current position | edit grouping/rate and explicit transport operation distinct from authored edit | T17 source anchor unchanged, containing unit replay declared; no source text mutation |
| AU04 illustrated passage | Link cup illustration to sentence 2, test 120/360 WPM and seek | setCue with T15 span/revision and T16 interval kind | Anchor 20 cup at both rates; no retroactive knock; cue change separate from source |
| AU05 shared modulation | Bind one scalar to ring rate and opacity, monitor input .25 | setBinding with unit/range and map | 6deg/s and .4; disabling modulation resolves fallback, not changing saved input |
| AU06 feedback variant | Compare half-life and reset preview, switch back | draft edit plus explicit reference/initial-state policy | no hidden previous active history; unavailable seek explicit |
| AU07 shared preset | Fork B only, edit fork, reorder instances, undo | forkPreset/setParameter/reorder/undo | A and original master unchanged; same stable identity, deterministic order; active pinned instance unaffected |
| AU08 invalid/conflicting edit | Enter invalid order and valid opacity together; concurrent edit changes revision | atomic batch invalid or stale base | no partial change; useful diagnostic; no mutation of approved playback |

AU01 phase arithmetic assumes initial phase 30deg and uninterrupted reference composition time, not a live transport rate change. At live edit a phase-continuous rebase would instead preserve phase at boundary per T19. UI and agent equivalence means identical authored intent, normalized values, revision and logical evaluation under same fixture, not identical mouse gestures or measured runtime.

## 7. Candidate trace format

Trace is evidence, not a new source of truth. Separate authored edit result, logical evaluation snapshot, resource/lifecycle events and actual presentation measurements; include only necessary provenance (no raw private text/media/audio capture by default). A human inspector can summarize the same data an agent receives. Example prospective resolved result, not executed:

```json
{
  "kind": "preview-resolution",
  "transactionId": "trial-01",
  "baseRevision": "r0",
  "variant": "trial-01",
  "status": "ILLUSTRATIVE_NOT_EXECUTED",
  "reference": {"compositionSeconds": 2},
  "instance": "ring-b",
  "parameters": {
    "layer.angularVelocity": {"requested": -6, "requestedUnit": "deg/s", "resolved": -0.10471975511965977, "unit": "rad/s"},
    "layer.opacity": {"requested": 0.6, "resolved": 0.6, "effective": 0.6}
  },
  "expectedPhaseRadians": 0.3141592653589793,
  "committed": false,
  "assessment": "UNASSESSED",
  "presentation": "NOT_RENDERED"
}
```

Actual trace must include evaluator/catalog/project/source versions and hashes as relevant, intent and instance/generation, clock origins and planned/actual time, raw source/binding inputs and validity, resolved/effective values and reasons, history init/step/seek disposition, applied restrictions/fallbacks, diagnostics and outcome. Use exact units; log undefined with explicit status, not JSON NaN. Actual render timestamp, frame/PTS and measured timing separate from expected analytic output. Log source spans not full source text where unnecessary, retain actual source under authorized reference. Bounded trace: sample high-rate data under declared sampling policy, never drop mandatory cancellation/error/transaction outcomes silently. If trace is truncated, mark missing range; no false claim of full replay. Reproduction needs initial state and timestamped inputs, not merely last snapshot. Export artifacts include manifest/reference times and assessment state. No generic telemetry platform required.

## 8. Proposed acceptance checks (not run)

| ID | Case | Expected evidence |
| --- | --- | --- |
| AU-T01 | Discover catalog via UI and agent | same stable IDs, type/unit/default/version/applicability; no unsupported control silently exposed |
| AU-T02 | Valid/invalid values, deg/s conversion, missing default | correct conversion and finite constraints; defaults pinned, useful refusal, no silent clamp |
| AU-T03 | AU01 equivalent edit on same base | same normalized authored diff and analytic phase/opacity, no unrelated changes |
| AU-T04 | Atomic batch, stale revision, invalid ref | no partial commit; explicit conflict/error |
| AU-T05 | Drag preview, agent preview, discard | base and active playback unchanged; assessment not inherited as approval |
| AU-T06 | Shared definition, fork, rename/reorder | stable IDs and pinned revisions, independent occurrence state |
| AU-T07 | Undo/redo/divergent edit | authored prior content recovered, revision history explicit, no external event replay |
| AU-T08 | Reader mode and source-linked cue edit | original text and anchor preserved; state/event/intent explicit |
| AU-T09 | Binding and effective policy | raw/resolved/effective values and validity visible; player cap wins |
| AU-T10 | History preview, reset/replay and stop | isolation, bounded work, stale callbacks discarded; unsupported explicit |
| AU-T11 | Save/reload S13, unknown version and migration | exact references/order/declared defaults; no silent migration or fidelity claim |
| AU-T12 | Literal/untrusted asset and edit inputs | no arbitrary execution/network/path escape; validate refs and limits |
| AU-T13 | Trace and diagnostic inspection | distinguish expected from measured, bounded trace and missing evidence, same logical result on replay where supported |
| AU-T14 | Compare A/B/C on eight workflows | record actions, authored concept count, setup and failures, actual usability separate; no invented benchmarks |

These checks extend D-T03/04/10/11/12, TT-T16, AM-T13, E04 TF08 and S13. T23/T29 consolidate; not new tasks. Apply T02 player and assessment constraints before any actual preview.

## 9. Closure

Strong evidence: small UI controls, state persistence, versioned metadata and reversible actions have established precedents; UI labels and state are insufficient for durable logical identity. Moderate hypothesis: a small versioned declarative manifest plus identity-addressed edit/preview/commit boundary and read-only trace can serve both humans and agents without a full graphical editor or agent-specific runtime. No requirement that all future studio tools share this schema. One pinned source study, seven reference groups, three authoring rivals, eight workflow briefs and fourteen candidate checks. No parser, transaction engine, GUI, migration, security, accessibility or reproduction test executed; no actual internal project compatibility, dependency clearance or schema approval. Parameter ranges, format examples, operations and undo/preview policy are proposals, not owner decisions. Next **T22 — Runtime and delivery alternatives**.
