# RReverie

**Research-stage instrument for procedural visuals, timed text, and subjective audiovisual presentation.**

RReverie originates in Rodaycia: animated mandalas and kaleidoscopes for loading screens, dreams, altered perception and character experiences, and a speed-reading facility that can work independently or over still and moving imagery.

The broader working hypothesis is that these capabilities can share an authoring environment without becoming inseparable. The tool should eventually be useful to both humans and agentic LLMs, and potentially to other games.

## Starting points

- [Founding brief](docs/FOUNDING_BRIEF.md) — intent, application space, and boundaries.
- [Founding Pass II](docs/FOUNDING_PASS_II.md) — critical design-space review and rival project shapes.
- [Scenario matrix](experiments/SCENARIO_MATRIX.md) — concrete candidate acceptance fixtures.
- [Research roadmap](research/ROADMAP.md) — 32 ordered studies, phase gates and final review.
- [Research progress](research/PROGRESS.md) — task-by-task completion ledger.
- [Research charter](research/README.md) — evidence requirements, investigation queue, and review procedure.
- [Experimental program](experiments/README.md) — candidate trials, fixtures, and acceptance evidence.
- [Project status](STATUS.md) — current state and open decisions.
- [Agent guidance](AGENTS.md) — working conventions.

## Status

Research campaign closed — **CONDITIONAL**. T01–T32 closed; six documentary gates PASS and [Phase G conditional](research/gates/PHASE_G.md) due to carried review-depth gap. Start with [final review](research/FINAL_REVIEW.md) and [implementation handoff](research/IMPLEMENTATION_HANDOFF.md). No automatic next task. See [decision matrix](research/DECISION_MATRIX.md) and [Phase F gate](research/gates/PHASE_F.md). See [Phase A gate](research/gates/PHASE_A.md), [Phase B gate](research/gates/PHASE_B.md), [Phase C gate](research/gates/PHASE_C.md), [Phase D gate](research/gates/PHASE_D.md) and [Phase E gate](research/gates/PHASE_E.md). At research closure no application, dependencies, production engine, licensed external assets or validated runtime existed; the later exploratory prototype and reference laboratory are now on `main` (see [Branches](#branches)) and are not a production engine or validated runtime. The [T29 experimental specification](experiments/SPECIFICATION.md) is a candidate commission for future authorization, not implemented tests or a production design. The roadmap records the completed research sequence; future execution requires a separately authorized bounded commission and M0 preflight.

RReverie remains standalone until evidence justifies an integration or consolidation. Rodaycia is the first intended consumer, not a required dependency.

The project must support static and conventional reading alternatives, pause/skip, reduced motion and independently controlled visual intensity. No prototype may claim medical fidelity or photosensitivity safety without appropriate evidence.

## Branches

`main` holds the closed T01–T32 research campaign described above. On 2026-12-12, at the owner's request ("merge the other unmerged branches too"), the two later work lines were merged into `main` with `--no-ff` merges; the branches themselves are kept. Merging does not decide which line continues; that remains an open owner decision, and neither line's own status (conditional finish, reference scope only, formal acceptance 0/6 experiments and 0/14 scenarios) changes. On 2026-12-20, `codex/damage-tint-headless` was likewise merged into `main` with a `--no-ff` merge at the owner's request; the branch is kept, and its status (checks pass, licensed screening pending, live preview withheld) is unchanged.

- `prototype/exploratory` (merged; 124 commits, last commit 2026-12-06): the owner-authorized exploratory application campaign. `prototype/index.html` is a single offline HTML application built over milestones A01–A08 and B01–B09, with tests (`prototype/test-lens.cjs`, `prototype/test-browser.py`), per-milestone evidence in `prototype/evidence/` (B07–D06), `docs/PRE_SPEC.md` and `docs/CODEX_HANDOFF.md`. Its own status: conditional finish, 29/29 preparation milestones, not production readiness; formal acceptance 0/6 experiments and 0/14 scenarios.
- `review/e04-reference-r1` (merged; 8 commits, last commit 2026-12-08): the owner-commissioned reference test laboratory `experiments/lab/` (Node standard-library tests, no dependencies). It holds the M0 preflight, E01 G01–G03 visual reference evaluators with a restricted SVG adapter and generated artifacts (all UNASSESSED for pattern screening), and the E04 timed-text reference instrument with its R1 remediation. Its history includes the earlier review branches `review/e01-g01g02`, `review/e01-g01g02-r1`, `review/e01-g03`, `review/e01-g03-c` and `review/e04-reference`; `review/e04-reference-r1-draft` keeps a failed R1 draft outside it (commit `db7aab3`, marked "Not for merge" and superseded by the R1 remediation); it is not merged.
- `codex/damage-tint-headless` (merged; 3 commits, last commit 2026-12-10): the bounded headless damage-tint commission based on exploratory commit `a092c8829e0b1dbe78d44e3fb41f63918b4401c3`. It holds the standalone prototype in `prototype/damage-tint/` with its browser-check and 60 Hz frame-capture reports, and records the headless RTraverse follow-up in [STATUS](STATUS.md). Its own status: software checks pass; licensed temporal and spatial screening remains pending and the live preview remains withheld.
