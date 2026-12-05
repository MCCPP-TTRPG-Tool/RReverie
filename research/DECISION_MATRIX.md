# RReverie — decision matrix (T30)
2026-12-05 | Candidate decision support, not architecture approval | All experiments NOT RUN.

## Basis and scoring
[Founding Pass II](../docs/FOUNDING_PASS_II.md), [T23](studies/T23-combined-presentation-consolidation/README.md), [T22](studies/T22-runtime-delivery/README.md), [T27](studies/T27-rodaycia-presentation-briefs/README.md), [T28](studies/T28-evidence-license-reuse-audit/README.md), [T29](../experiments/SPECIFICATION.md). Scores are prospective representational fit, not observed performance. 0 fails defined use; 1 weak; 2 adequate; 3 strong; U unknown. A separate tools; B independent tools with optional small compositor; C comprehensive graph/timeline workshop; D offline media authoring plus independent reader. Assume C retains independent launch paths where possible; D retains editable offline source projects. No architecture receives credit for untested hard gates.

| Criterion | A | B | C | D | Reason and discriminator |
|---|---:|---:|---:|---:|---:|---|
| Original visual authoring | 3 | 3 | 3 | 3 | E01/E02; D can author offline but not live |
| Independent reader | 3 | 3 | 2 | 3 | E04; C needs dedicated semantic surface |
| Mixed still/clip and text | 2 | 3 | 3 | 3 | E04/E06; fixed background needs little infrastructure |
| Source-position illustration | 1 | 3 | 2 | 1 | E04/E06; explicit reader anchors, not fixed timeline |
| Live authorized image treatment | 2 | 3 | 3 | 0 | E02/E06; D cannot process arbitrary live frames |
| Independent clock/track control | 2 | 3 | 2 | 2 | E05/E06; D requires separate media and reader |
| Fixed narrative/ornament | 2 | 3 | 3 | 3 | T27; ordinary montage is credible rival |
| Human/agent authoring effort | U | U | U | U | E06 AU fixtures; measure edits/setup/review |
| Logical reproducibility | 2 | 3 | 2 | 2 | E01–06; D needs retained recipe; C more dependencies |
| Accessibility and host isolation | U | U | U | U | Hard gates below; actual evidence absent |
| Portability/performance | U | U | U | U | T22 workloads; no benchmark |
| Implementation/maintenance cost | U | U | U | U | Count actual code, dependencies, duplicated rules, failure paths |
| Reuse/license viability | U | U | U | U | T28; no selected dependency or license |

Confidence: high in scope limitations (offline cannot respond to arbitrary live inputs; source must remain accessible); moderate in conceptual fit, low in comparative effort, no runtime confidence. C may score higher with deliberately independent transports and authoring surfaces; its graph is not itself evidence of either benefit or failure. A can gain source links through a small adapter, at which point the relevant part resembles B. D can coexist with any model as an export route.

### Sensitivity (illustrative, not a selection algorithm)
On the eight numeric rows in order, equal-weight subtotals A=17, B=24, C=20, D=17 (maximum 24). Unknown cost and hard gates excluded, not zero. Fixed-content subset rows 1,2,3,7: A=10 B=12 C=11 D=12; B and D tie before cost. Live/source-linked subset rows 4,5,6: A=5 B=9 C=7 D=3. Thus B has desk fit advantage for dynamic combinations but no demonstrated net benefit; D is competitive for fixed work, A for independent utility. No weighting of unknown actual cost is justified. Compare incremental benefit against measured cost before adding any shared facility. T31 sensitivity: treating the speculative reproducibility row as U for all yields A15/B21/C18/D15 of 21. These are descriptive desk-fit scores, not evidence that B is more reliable, economical or feasible. See [critical review](studies/T31-critical-review/README.md).

## Hard gates (nontradeable)
Original source exact/recoverable, semantic reading and essential information independent of effects; player stop/off/static/neutral control and assessment invalidation; host authority, permitted knowledge, cancel/revoke, bounded ownership and failure isolation. T02, T26, T29 govern. All runtime gates UNVERIFIED, even for D. Any relevant failure blocks expansion; offline does not establish accessibility. Mock pass is not actual host isolation or physical display safety.

## Counterarguments and falsifiers
| Shape | Retain when | Reject or expand when |
|---|---|---|
| A | Independent launches meet author/player needs and little coordination is repeated | E06 demonstrates recurrent duplicated timing/source association logic or manual assembly errors; compare narrow B adapter |
| B | Small ordered layer/cue player solves at least one useful mixed scenario without compromising independent launches | No incremental utility over A/D, or common player forces reading/host clocks together: remove or split; graph only after representational bottleneck |
| C | Repeated actual compositions require branching/shared intermediate results or routing that bounded layer stacks cannot express economically | Representative cases expressible by ordered layers/cues; graph validation/authoring burden buys no demonstrated utility |
| D | Fixed still/loop/montage meets needs with independently available text and controls | Required live source or interactive state cannot be represented; retain fixed exports, use scoped live adapter for that case |

## Capability priorities (not a product backlog)
Initial experimental requirements: original asymmetric motifs, radial transforms and independent layer phase (E01); source-preserving plain/manual/word/phrase reader and anchor navigation (E04); exact sampling and still/mock provider (E02); known timestamped signals and explicit time domains (E05); bounded one-channel feedback (E03, independent commission); small independent-track cue/layer and mock host comparison (E06). Every commission remains subject to T29 traceability; sequencing does not delete criteria.
Likely next only with evidence: reviewed static SVG/PNG outputs, semantic reader UI, small validated parameter inspector, actual local still/clip with explicit source capability; portable local package and measured offline launch.
Optional: authored echoes vs history, recorded control import, approved offline export, narrow source-position cue adapter, approved artistic variants.
Deferred: full graph/timeline, reaction-diffusion/particles, advanced focal-letter algorithms, live audio extraction, GPU/native/Wasm, actual game/studio adapters, arbitrary media formats, reusable universal schema, actual human trials until review.
Reject present scope: forced timed reading, effects controlling game consequences, hidden character knowledge, unbounded feedback/queue, arbitrary executable presets, unauthorized imports, medical or safety/efficacy claims.

## Reuse and delivery decisions
T28 sections 4–5 are incorporated as the controlling full 22 external and 12 internal dispositions, not superseded by a second conflicting inventory. KEEP documentary principles and pinned interfaces; REIMPLEMENT small original mathematical/reference operations independently (not legal clearance); ADAPT Paper/Two, Three/Pixi, FastNoiseLite, Meyda, lil-gui, raylib, FFmpeg only at specific measured bottlenecks and after rights/approval. DEFER full creative frameworks, timeline exchange, actual adapters, audio/codec dependencies; REJECT copying uncleared examples, proprietary features or external assets. Internal tools supply approved files/traces eventually, never mandatory dependencies. T28 exact notice, patent, provenance and dependency blockers retained.
Reference Node 22+ standard library is T29 laboratory convention, not selected production language. DOM semantic text plus SVG/CPU reference optional after authorization; GPU only for workload demonstrated unmet by simpler backend, compare numeric oracle and actual resource/device loss. Native/Wasm only for documented host or measured shared-core benefit. P1 offline HTML and P2 local bundle compare actual setup, portability and output; P5 offline artifact retained. No framework chosen by selecting A–D.

## Cost evidence and conditional milestones
See [T30 report](studies/T30-architecture-priorities/README.md). Measure actual changed source/test files separately, added dependencies, setup steps, duplicated validation/clock rules, authored fields and edits for same fixture, actual time if recorded, trace reproducibility, resource use and failure recovery. Compare same fixture and scope; do not treat LOC alone as cost. No numeric estimates of runtime or effort. Preserve simplest rival and failure evidence.
