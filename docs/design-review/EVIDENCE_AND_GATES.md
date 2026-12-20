# RReverie — presentable programme: evidence audit and gates

Date: 2026-12-20. Baseline: `main` at `6ce9000`. Companion to `SPEC_CANDIDATE.md` and `../PRESENTABLE_PLAN.md`.

## 1. Baseline audit (what the code on `main` actually does)

Verified by inspection 2026-12-20, plus the re-runs in §2.

- **Prototype app** (`prototype/index.html`, ~102 KB single file, no dependencies): named pure modules — `radial-core` (6 motif shapes, ≤16 layers, C_n/D_n orbits, y-up design mapping), `mandala-renderer` (SVG, full-layer render + single-motif sketch), `rreverie-lens` (inverse fold/map, nearest sampling, premultiplied sRGB helpers, PNG header checks: ≤8 MiB, ≤2048², APNG refused), `lens-raster` (≤1024² RGBA raster), `temporal-core` (phase/rate/paused event tracks, ≤128 events, edit-at-`t` replaces the future), `segment-core` (ASCII-whitespace word/phrase3/sentence units with UTF-16 *and* UTF-8 spans; other scripts plain-only), `timed-reader-core` (dwell formula, deadline ticking), `composition-core` (word-anchor → target associations, ≤128, neutral fallback with reasons), `rreverie-core`, `project-core` (`rreverie.project/2`, strict validation, `project/1` migration), `preset-core` (`rreverie.preset/1` + pure `candidate()` application). The unnamed DOM controller wires four workspaces, local PNG import, offscreen MP4/WebM frame sampling (≤32 MiB, muted element `currentTime` seeks, honest "approximate seek, not verified PTS"), SVG/PNG export, and the presentation policy.
- **Display today (correction to earlier audit wording):** full static snapshots *are* displayable on explicit request — all-layer mandala SVG, ≤384 px kaleidoscope canvas — unassessed, and cleared on any edit/render. Animated clocks and media sampling run diagnostics only ("no animated imagery", "no video displayed or audio played"); composition preview is numeric-only over a neutral background; the mandala workspace's main preview is a restrained single-motif sketch. There is no audio code anywhere (searched: no audio elements/APIs in prototype, lab, or damage-tint).
- **Reference lab** (`experiments/lab/`): 18 pure modules (geometry, instances/clocks, exact rational timing, strict UTF-8 text source, fake clock, logical reader, cue/policy mocks, harness), 44 G03 artifacts (all UNASSESSED), 43 recorded result runs. Bounded PASS verdicts on record: E01 G01–G02 (385 checks), E04 logical (957 checks). No renderer-for-humans, no E02/E03/E05/E06 formal completion.
- **Damage-tint** (`prototype/damage-tint/`): standalone headless page + checks/capture reports; marker/lane scene, 1000 ms tint envelope, reduced-motion respected; screening inconclusive, preview withheld. Not integrated with the app or lab.
- **Research corpus:** 32 studies (T01–T32), gates, decision matrix, T29 specification (270 check IDs). Documentary only; Phase G conditional (CR01 open).

## 2. Re-runs performed for this audit (2026-12-20, Windows, Node v24.15.0)

| Check | Result |
|---|---|
| `node --test prototype/test-lens.cjs` | **11/11 PASS** (lens oracles, crop/alpha, PNG adapter) |
| `node --test experiments/lab/tests/{e01,e04,g03,g03c,harness,mutations}.test.mjs` | **162/162 PASS** (harness wrote fresh `results/2026-12-20T05-17-*` dirs; removed afterwards, tree verified clean — they were this audit's by-product, not evidence) |
| `node prototype/damage-tint/check.mjs` (headless Chrome) | **5/5 PASS**, screening INCONCLUSIVE as designed |
| `prototype/test-browser.py` | **NOT RUN** — Playwright unavailable here and the script hardcodes `/usr/bin/chromium` (Linux). Its recorded Debian/Chromium-144 pass stands as historical evidence only. Phase 3 replaces this gap with a dependency-free DevTools check. |
| Windows double-click `file://` launch | **NOT RUN** by script; recorded historical status is unverified. Phase 6 must verify. |

## 3. Discrepancies found (inputs to SPEC candidate decisions)

1. **Orbit order differs.** Lab: rotations then reflections. Prototype: interleaved per-j. Same geometry set, different paint order/derived IDs. → SPEC §3.1 (lab order canonical).
2. **Offset units differ in emphasis.** Lab anchors are UTF-8 byte spans; prototype authored anchors are UTF-16 offsets (with byte spans carried per-unit). → SPEC §3.3 (pin project/2 semantics; bytes as bridge).
3. **Three partial implementations, duplicated logic.** Prototype geometry/text cores overlap lab evaluators with no cross-checks between them. → Phase 2 equivalence tests.
4. **No operation contract.** GUI mutations are direct controller edits; agent parity rests on project/preset *files* plus the C03 packet (independent acceptance open). → SPEC §4.
5. **Renderer is snapshot-only and self-erasing**; clocks/media are diagnostics-only; composition has no composite preview. → SPEC §5–6.
6. **Test portability:** the only browser test is Linux-hardcoded. → Phase 3 DevTools check.

## 4. Gates

- **Gate A — done (2026-12-20).** Owner decisions recorded in `../PRESENTABLE_PLAN.md` §2 (display without licensed checker + acknowledgement warning; sound late/optional with spec-notes fallback; single-file delivery; private/unlicensed).
- **Gate B — SPEC approval (this packet).** Owner approves: scope/non-goals (§1–2), canonical semantics (§3: orbit order, offset pinning, timing, temporal-track pinning), operation contract scope (§4), display/acknowledgement policy (§5). Requested in plain English; anything rejected here gets amended before Phase 2 code.
- **Gate C — visual acceptance (after Phase 3).** Owner opens the app and judges the actual mandala/kaleidoscope/reader-over-media display (artistic quality is the owner's call; scripted checks cannot substitute).
- **Gate D — presentable acceptance (after Phase 6).** Owner walkthrough of the one-page user guide path (author → display → save/reopen → export package → re-import). On approval: merge phase branches to `main` in order, push, update README/STATUS branch records. On rejection: branches remain pushed and unmerged; nothing is force-merged.

## 5. Risks carried knowingly

- Acknowledged, unassessed display (§5 of SPEC) is the owner's single-user research-prototype decision — not a safety property other users may rely on, and the UI/docs must keep saying so.
- The controller is one long-lived DOM script in a single file; Phase 2/3 edits are surgical and test-guarded, but GUI-behaviour regressions are the main risk — mitigated by the Phase 3 browser check arriving *with* the renderer changes, and node-test modules staying untouched in behaviour unless a SPEC decision says otherwise.
- Video seek is approximate (browser `currentTime`), retained honestly; no PTS-accurate claim is made in v1.
- CR01 remains open; this programme's evidence is strong but not an exhaustive independent audit, and says so.

## 6. Phase 2 addendum (2026-12-20, branch `presentable/core`)

Implemented and verified: canonical lab orbit order in the prototype (`Radial.orbit`); `prototype/test-equivalence.mjs` — orbit matrices/order vs lab for n=1..12, design probes, TF01 segmentation + dwell equivalence vs exact rational schedules, two pinned divergences (§3 of SPEC candidate) — **6/6 PASS**; `operations-core` module (24 kinds, atomic batches, stale-revision refusal, structured diagnostics) with GUI operations-file path — `prototype/test-operations.cjs` **9/9 PASS**; lens tests **11/11 PASS**; lab suites re-run **162/162 PASS** (fresh harness result dirs from the re-run removed afterwards; no lab files changed in Phase 2). Net prototype-test count now 26/26. Phase 3 (renderer) is next; Gate C follows it.

## 7. Phase 3 + package addendum (2026-12-20, branch `presentable/renderer`)

Implemented: acknowledgement-gated live stage (§5–6 of SPEC candidate) with all four workspace previews, session-only acknowledgement, muted video display only during timed reading, reduced-motion clock blocking; `package-core` + Save/Open package (HB0, §4). Verification: node battery **29/29 PASS** (lens 11/11, equivalence 6/6, operations 9/9, package 3/3 — the package tests found and fixed a real bug: `PackageCore.parse` dropped `exportedAt`, which the restore dialog needs); headless browser check `prototype/test-browser-check.mjs` **10/10 PASS** on Windows Chrome via DevTools, navigating the actual `file://` URL: stage hidden before acknowledgement, mandala SVG (12 paths), kaleidoscope canvas (464 sampled distinct colours), timed reader unit mirroring onto the stage, composition cue visual + text overlay, Escape neutral, Save-package download captured and re-parsed in page, reduced-motion static-stage-allowed/motion-blocked, no page errors, zero non-file requests. **NOT RUN** in this harness: the video display path (needs a synthetic video fixture — candidate Phase 6 work), the package-open restore path in browser, and plain double-click launch without flags (the harness launches `file://` with `--allow-file-access-from-files`). Gate C (owner visual acceptance) is pending on this branch.

## 8. Phase 4 + Phase 6 addendum (2026-12-20, branches `presentable/sound`, `presentable/finish`)

Phase 4 (merged `6aa384d`): local audio mirrored to timed-reading transport — attach MP3/WAV/OGG ≤32 MiB (session-only), volume/mute, plays only with timed Play, pauses on Pause/Stop-all/finish/page-hide, never autoplays or loops; no drift-correction or sample-accuracy claims. Browser check extended: in-memory WAV fixture, trusted DevTools mouse events in the click helper (element.click() is not a user gesture; audio.play() was blocked without them) — **11 PASS / 1 WARN**. The WARN: the video display path — MediaRecorder in headless Chrome 159 produces frameless WebM (652 B) even with compositor pumping via screenshot-driven BeginFrames; no reliable synthetic video fixture without the damage-tint BeginFrame pipeline, so video display stays implemented-but-NOT-RUN in the harness (disclosed at Gate C). E05/E03 reference labs deferred per the Gate A exit ramp. Phase 6: user guide + README truth-first rewrite + agent interface docs; STATUS updated; full battery re-run. Gate D (owner walkthrough) pending; merge after approval.
