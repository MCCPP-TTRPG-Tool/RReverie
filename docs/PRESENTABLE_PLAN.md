# RReverie — presentable programme plan

Date: 2026-12-20. Status: **approved by owner at Gate A** (see §2). Branch: `presentable/spec`. Baseline: `main` at `6ce9000`.

## 1. What "presentable" means here

A single offline HTML file (`prototype/index.html`) that a person can open on Windows, which actually shows a mandala, kaleidoscopes a local still image or video, timed-reads text over a plain surface / still / video, saves and reopens work, and exports a self-contained package. It is a research prototype throughout: **not safety certified, not production software, no accessibility or photosensitivity claim is made anywhere in the product.**

Explicitly out of scope for this programme (named now, not discovered later):

- Licensed photosensitivity certification (e.g. HardingFPA). No such purchase is authorized; see Gate A decision 1.
- Live audio analysis or synthesis. Sound, if included, is local-file playback only (Phase 4, with a spec-notes exit ramp).
- Code changes in any other repository (Rodaycia integration is a later, separate commission; this programme delivers a file boundary only).
- Licensing/publishing decisions, new dependencies, external assets, network services, mobile/native apps.

No history is rewritten, no evidence is deleted, and `main` stays clean and mergeable at every phase boundary.

## 2. Gate A decisions (owner, 2026-12-20)

1. **Display without licensed checker.** The owner has no epilepsy; rapid flashing in a dark room is annoying to them, not harmful. Testing is by the owner alone. Approved display model: static-first, restrained patterns, motion only on explicit user action with caps and a stop control, an acknowledgement warning a human must accept before full/moving display is enabled, and persistent "not safety certified" labelling. The acknowledgement is a warning, not a certification, and these docs must never generalize the owner's personal tolerance into a safety claim for anyone else.
2. **Sound late and optional.** Sound is wanted eventually but sequenced after the visual/text core. It sits at the tail end (Phase 4). If its scope proves too much during that phase, the approved fallback is to stop, write specification notes for a future session (pre-drafted in `design-review/SPEC_CANDIDATE.md` §9), and finish presentable without it.
3. **Delivery shape:** single-file, offline, no-install HTML app. Yes.
4. **Licensing:** repository stays private and unlicensed; no licence file is added. Yes.

## 3. Spine

- `prototype/index.html` is the product shell (already: four workspaces, project/preset JSON, PNG/video import, SVG/PNG export, presentation policy).
- `experiments/lab/` remains the reference test suite and semantic yardstick. The app's geometry/lens/text cores must match lab evaluators on shared fixtures (Phase 2 cross-checks); where they currently differ, the SPEC candidate pins one canonical semantics.
- `prototype/damage-tint/` remains standalone evidence. Its tint envelope may be reused as an optional effect only if it drops in cleanly behind the same controls; it is not welded in by default.

## 4. Phases and gates

| Phase | Branch | Deliverable | Verification before proceeding |
|---|---|---|---|
| 0 | — | Gate A decisions (this file) | Done 2026-12-20 |
| 1 | `presentable/spec` | Design review + SPEC candidate + evidence/gates record | **Gate B**: owner approves scope/canonical-semantics choices in plain English |
| 2 | `presentable/core` | One logic core: prototype↔lab fixture equivalence, canonical orbit order, offset semantics pinned, revision-checked operation layer used by GUI and agent files alike | Lab suites + prototype node tests + new equivalence/agent-parity tests green |
| 3 | `presentable/renderer` | Persistent visible renderer: live mandala/kaleidoscope preview (static by default, acknowledged opt-in motion with caps/stop), reader over plain/still/video with backplate, real composition preview | New dependency-free headless-browser checks (Chrome DevTools, as in damage-tint) + existing suites; **Gate C**: owner visually accepts |
| 4 | `presentable/sound` | Local audio file playback synced to transport; E05 modulation + E03 history reference labs first, UI second — **or** spec-notes fallback per Gate A decision 2 | Lab tests for E03/E05 numerics; browser checks for sync/mute; owner may defer at Gate C/D |
| 5 | (in phases 2–3) | HB0 export package: project JSON with embedded media (size-capped) + rendered PNG/SVG + text manifest | Round-trip: exported package re-imports to identical authored state |
| 6 | `presentable/finish` | Hardening: Windows file-launch verified, full battery re-run, README/user guide/agent guide rewritten to match reality | **Gate D**: owner acceptance walkthrough; then merge branch(es) to `main`, push, record in README/STATUS |

## 5. Autonomy protocol

The executing agent works phase by phase on the branches above, commits small and pushes as it goes. It stops and asks the owner — in lay terms: what happened, what it means, options, recommendation, default if owner says "your call" — only at Gates B, C, D, and at hard stops: a test failure contradicting a SPEC oracle, anything destructive, anything needing money, a licence, a dependency, an external asset, or another repository. Historical evidence and original experiment criteria are never silently relaxed; discrepancies are recorded and escalated.

## 6. Acceptance honesty

Phase completion claims use the project's existing vocabulary — PASS / FAIL / INCONCLUSIVE / NOT RUN / DEFERRED — scoped exactly (logical vs rendered vs human-viewed). Formal acceptance remains 0/6 experiments and 0/14 scenarios unless a phase genuinely closes criteria against the original T29 fixtures; this programme does not relabel bounded passes as full acceptance. CR01 (review-depth gap) remains open and is not closed by this programme.
