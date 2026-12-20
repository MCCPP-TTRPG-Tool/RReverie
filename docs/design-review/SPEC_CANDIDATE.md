# RReverie — SPEC candidate for presentable v1

Date: 2026-12-20. Status: **approved at Gate B by the owner (2026-12-20)**, implemented in Phase 2 on branch `presentable/core` (see `../PRESENTABLE_PLAN.md`). Baseline: `main` at `6ce9000`, branch `presentable/spec`. This candidate narrows Pre-SPEC 0.1 (`../PRE_SPEC.md`) to one presentable scope; it does not supersede the original T29 experiment criteria, and conflicts are recorded below rather than silently resolved.

## 1. Product definition

RReverie presentable v1 is one offline, dependency-free HTML file (`prototype/index.html`, opened directly, no server) with four workspaces — mandala, kaleidoscope, reader, composition — that:

1. authors layered radial motifs and renders them visibly (static-first, acknowledged opt-in motion);
2. transforms a local still image (or sampled video frame) through a radial lens, visibly and exportably;
3. presents text conventionally, manually, or timed (words/phrases/sentences), including over a still or playing video behind a legibility backplate;
4. associates text anchors with visual states and previews the composite;
5. saves authored work as `rreverie.project/2` JSON (existing format, retained), presets as `rreverie.preset/1`, and exports an HB0 package (project + embedded media within caps + rendered PNG/SVG + manifest) that another program may consume later.

Non-goals for v1: audio analysis/synthesis (Phase 4 playback only, or deferred per §9), feedback/history imagery and modulation UI beyond their reference labs, in-game host integration, network/sharing, accounts, mobile/native builds, any safety/accessibility certification, any claim about reading comprehension or clinical effect.

## 2. Capability dispositions (Pre-SPEC CP01–CP20)

| IDs | Disposition |
|---|---|
| CP01–07 initial independent instruments | **Accept** — radial ornament, still lens, plain/manual/paced reader, editable document, static export; video staged per CP02 |
| CP02 moving-image input | **Accept staged** — offscreen sampling exists today; visible video + reader-over-video in Phase 3, approximate-seek honesty retained |
| CP08, CP11, CP14 conditional compositor | **Accept minimal** — existing source-position cue associations only; no general timeline/graph |
| CP09–10 reference labs | **Accept as labs** — E05 modulation and E03 history numerics in Phase 4 (or §9 notes fallback) |
| CP16 host boundary | **HB0 only** — file export package; HB1/HB2 deferred to separate commissions |
| CP12, CP13, CP15, CP17, CP18 | **Defer** — field suite, advanced geometry, library infrastructure, live analysis, full graph, specialized backends |
| CP19–20 policy/provenance/bounds | **Accept throughout** |

## 3. Canonical semantics (decisions for Gate B)

1. **Orbit instance order — lab wins.** Canonical D_n order is all rotations `j=0..n-1`, then all reflections `j=0..n-1` (lab `orbit.mjs`, frozen 2026-12-07). The prototype `Radial.orbit` currently interleaves rotation/reflection per `j` (paint order and derived instance IDs differ; the geometry *set* is identical). Phase 2 changes the prototype to the canonical order and updates/adds regression tests recording the reason. Authored layer parameters are unaffected.
2. **Design coordinates** are y-up, normalized, `designToPixel(p) = [cx·w + s·x, cy·h − s·y]`, `s = min(w,h)/2` — the two codebases already agree in form; Phase 2 pins this with shared probe fixtures (lab G01 probes ↔ prototype `Radial.designToPixel`/`Lens.pixelToDesign`).
3. **Text offsets — project/2 semantics pinned, not migrated.** Authored anchors are `{revision, offset}` with `offset` a UTF-16 code-unit index into the source string (prototype `Segments` `start/end`; every unit also carries exact UTF-8 `byteStart/byteEnd`). Changing authored anchors to byte offsets would break existing saved files and cue associations; instead the byte spans are the documented equivalence bridge to the lab's strict-UTF-8 spans. Accepted limitation: segmentation/timed modes support the ASCII-whitespace profile only; other scripts get honest plain-text-only fallback (existing `plain-only` profile), no guessed word boundaries.
4. **Segmentation units** are words, 3-word phrases (`phrase3`, aligned from each sentence start), and sentences — prototype and lab already share this definition (lab TF01: 120 words → 120/42/6 units). Phase 2 verified full equivalence on TF01 (unit texts, word ranges, byte spans, and per-unit/total dwell vs the lab's exact rational schedules at 120/240/360 wpm with 0/500/1000 ms holds; `prototype/test-equivalence.mjs`). Two pinned divergences outside the all-lexical ASCII profile, documented rather than silently unified: (a) sentence *boundaries* — lab uses authored sentence spans, prototype uses a punctuation heuristic (e.g. "Dr." splits); (b) non-ASCII/punctuation-only tokens — prototype falls back to plain-only with no counted words, lab lexical-filters counted words. Equivalence is claimed only where the profiles overlap (TF01/TF05 class inputs).
5. **Timing.** Canonical dwell per unit = `wordCount × 60000 / rateWpm + sentenceEndHold` (prototype `TimedReader.dwell`; rate 60–600 wpm, hold 0–1000 ms). The lab's exact rational schedules remain the reference for *totals* on fixtures; browser timers are float-millisecond with documented tolerance. No comprehension claim attaches to any timing.
6. **Temporal tracks** keep current semantics: an event list `{at, phase, rate, paused}` (≤128 events, 0–3600 s, rate ±360°/s); editing at time `t` carries the evaluated state at `t` and replaces events at/after `t`. This destructiveness is documented and pinned by tests rather than redesigned in v1; changing it would be a schema migration, out of scope here.

## 4. Document and operation contract

- Formats retained: `rreverie.project/2` (16 MiB cap, strict key sets, existing `project/1` migration), `rreverie.preset/1` (256 KiB). Media bytes are **not** embedded in project files today (relink on load); the Phase 5 package wrapper `rreverie.package/1` embeds media as data URLs under the same caps (PNG ≤8 MiB/2048², video ≤32 MiB) plus a manifest `{project, assets{label,kind,width,height,sha256}, artifacts, exportedAt}`. SHA-256 manifesting uses SubtleCrypto where available, with a documented non-crypto fallback label if not — never a silent fake hash.
- New pure module (Phase 2): `Operations.apply(project, operations)` — each operation names its kind and, for text-affecting kinds, the expected text `revision`; the whole batch is validated/applied on a clone and committed only if every operation succeeds (structured per-operation diagnostics `{index, kind, code, message}`); stale revisions are refused, never silently rebased. Kinds cover every GUI-reachable authored mutation (text apply, reader settings, layer add/edit/remove/move, layer/lens clock edits, lens params/probe/crop, cue put/remove/clear, preset candidate). The GUI gains an "open operations file" path using the same function; existing button handlers keep working, and an equivalence test (scripted operations == GUI-reachable state) is the parity evidence. Undo/redo beyond this is out of scope for v1 (documented limitation, as in Pre-SPEC).

## 5. Display policy (Gate A decision 1, binding)

- **Not safety certified.** This text, or equivalent, appears in the app and docs: research prototype, not assessed for photosensitivity/accessibility, no safety claim.
- **Acknowledgement gate.** On each load, full-pattern live preview and any motion stay disabled until the user accepts a plain warning (patterns may be uncomfortable; stop controls; reduced-motion respected). Single-motif sketch, numeric diagnostics, plain text, and exports of unassessed artifacts remain available before acknowledgement, exactly as today. Acknowledgement is session state only — never written into authored files.
- **Motion rules** (heuristics, not certification): static by default; motion only via explicit Play; governed by the existing authored clocks plus a session-only display speed limit (default conservative); system reduced-motion or in-app Static policy forces static; Esc/Stop-all → neutral; hiding the page pauses/hides (existing behaviour, extended to live preview); timed reader always pausable and one click from plain text.
- **Current-behaviour correction recorded:** the app *can* already display a full static snapshot on explicit request (`author-render`: all-layer mandala SVG, ≤384 px kaleidoscope canvas, unassessed, cleared on edit). Phase 3 promotes that snapshot path to a persistent live preview and adds acknowledged animation; it does not claim the snapshot was impossible.

## 6. Renderer requirements (Phase 3)

- Mandala: live SVG preview re-rendered on committed edits (replacing snapshot-cleared-on-render), animation advances the existing clocks; layer scope/caps unchanged (≤16 layers, count 1–12).
- Kaleidoscope: live canvas preview using the existing `LensRaster` path (preview cap 512 px on the long side for frame cost, export remains ≤1024 px), still or sampled-video source; animated lens phase via its clock.
- Reader: timed unit display composable over (a) plain surface, (b) current still/lens snapshot, (c) playing local video element (muted unless Phase 4 audio), always behind an opaque backplate at the reader's session typography; conventional full text always available; media never autoplays, never loops by default.
- Composition: preview shows the resolved visual state *with* the current text unit overlaid (backplate), replacing today's neutral-visual placeholder; seeking restores state from anchor+time without replaying historical events, per existing `Composition.resolve` semantics.
- All new display paths keep the existing refusals (invalid params, missing/stale media, obsolete anchors → neutral + reason, never a guessed substitution).

## 7. Verification contract

- Existing suites stay green: lab (`e01/e04/g03/g03c/harness/mutations`), prototype `test-lens.cjs` (11), damage-tint headless check.
- Phase 2 adds: prototype↔lab equivalence tests (orbit matrices/order, design probes, TF01/TF05 segmentation and dwell totals), operation-contract tests (batch atomicity, stale refusal, GUI-equivalence matrix), migration round-trips.
- Phase 3 adds a dependency-free headless-Chrome browser check (DevTools protocol over Node stdlib, as damage-tint does; executable path configurable, Windows default): loads the file, acknowledges the warning, exercises each workspace's live preview (canvas/SVG pixel/content assertions), reader-over-still and reader-over-video (synthetic local video fixture generated in-memory), stop/reduced-motion paths, no page errors, no network requests. The Linux/Playwright `test-browser.py` is kept as historical evidence, unmodified.
- Verdict vocabulary and scoping follow `../PRESENTABLE_PLAN.md` §6. Human-viewed acceptance is Gate C (owner), never inferred from scripted checks.

## 8. Experiment mapping (honest)

E01: lab G01–G03 bounded PASS stands; Phase 2 adds prototype equivalence — still not full formal E01 acceptance. E02: L01–L03 probes + Phase 3 still/video display (approximate seek) — M01 actual-media formal criteria remain open. E03/E05: Phase 4 labs or §9 deferral. E04: lab logical PASS stands; Phase 3 adds scripted graphical-display evidence — TF09/human branch remains NOT RUN. E06: composition preview + operations are partial/mock-scope evidence; host criteria remain NOT RUN. Scenarios S01–S14: no new full PASS is claimed by this programme.

## 9. Sound — spec notes (Phase 4 scope, or fallback deliverable)

If Phase 4 proceeds: local `<audio>` element for a user-chosen file; transport actions (play/pause/seek/stop) mirror to audio with a documented start offset; sync is action-level only (no drift-correction or sample-accuracy claim, no `playbackRate` trickery beyond 1.0 in v1); volume/mute are session preferences; audio never autoplays; reduced-motion policy does not pretend to govern sound, but Stop-all always stops it. Modulation (E05 lab): typed signals (constant, sine LFO with Hz/amplitude bounds, attack/decay envelope), explicit unit/range/clock mapping into the existing ±360°/s and display-speed caps, stale/overload refusals — numerics in lab first. History (E03 lab): one bounded fixed-step channel, whole-step atomic update, reset/replay-or-refuse-seek, hard bounds. **Exit ramp (Gate A decision 2):** if synchronizing audio requires rewriting the setTimeout-based transports, stop, deliver these notes as the Phase 4 output, and finish presentable without sound. Either outcome is a successful phase; silently shipping fragile sync is not.
