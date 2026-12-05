# T26 — Host integration and failure containment

2026-12-05 | Phase E | COMPLETE (candidate contract and documentary review) | [Roadmap](../../ROADMAP.md)

## 1. Question, authority and evidence

How can a consuming game use optional RReverie presentation without giving it authority over world state, knowledge, input, rendering resources or game progression? R09–R11, S09–S12/S14. This is a mock-host pre-spec, not an implemented interface, ABI, integration commission or security certification. T27 supplies artistic briefs and T29 finalizes executable tests. No game code or other repository changed; no tests run.

Carry forward [T02](../T02-accessibility/README.md), [T11](../T11-media-input-output/README.md), [T19](../T19-timing-transport/README.md), [T23](../T23-combined-presentation-consolidation/README.md), [T24](../T24-internal-visual-world-inventory/README.md), [T25](../T25-internal-audio-studio-inventory/README.md) and [E06](../../../experiments/E06_COMPOSITION_DRAFT.md). T26 adds explicit host obligations and precise mock failure oracles rather than another renderer investigation.

| Evidence read again at prior pinned revisions | Observed / governing implication | Limit |
| --- | --- | --- |
| [RGen Studio Foundations v0.8.1](https://github.com/MCCPP-TTRPG-Tool/RGen/blob/cc346d33f83dba93f909cd4120bc7c3018c166af/Provisional%20Studio%20Foundations/Studio_Foundations_Decisions_v0.8.1.md#L247), CS203, CS208 D4/D7/D10/D11 | One simulation clock; deterministic world/replay, variable presentation; shared knowledge; per-tool protocols; presentation reads, not writes | Recorded creator rulings, not existing implementation of a shared host |
| [RTraverse lab/ui/main.js](https://github.com/MCCPP-TTRPG-Tool/RTraverse/blob/3f956d20bf71ddf7c85cc35c413556e6e5b9eb59/lab/ui/main.js#L92-L133) | Host frame updates LAB.tick or replay.step, independently updates log/truth/status | No explicit presentation extension boundary |
| [RTraverse lab/spike3d.js](https://github.com/MCCPP-TTRPG-Tool/RTraverse/blob/3f956d20bf71ddf7c85cc35c413556e6e5b9eb59/lab/spike3d.js#L1512-L1541), [S.state at L1786](https://github.com/MCCPP-TTRPG-Tool/RTraverse/blob/3f956d20bf71ddf7c85cc35c413556e6e5b9eb59/lab/spike3d.js#L1786) | Existing scene render and diagnostic access to world, scene, renderer, memory and traces | Diagnostic state is explicitly unsuitable as a restricted effect payload; no scene-only lease or production host interface established |
| [RTraverse runfile.js L10–42](https://github.com/MCCPP-TTRPG-Tool/RTraverse/blob/3f956d20bf71ddf7c85cc35c413556e6e5b9eb59/lab/world/runfile.js#L10-L42) | Replay world tick/input/tune and final hash, version check | Does not certify pixels or actual visual timing |
| [RMap contextPack.ts](https://github.com/MCCPP-TTRPG-Tool/RMap/blob/d3609e6d049ff201d8be696b787572a9b550c4dc/src/export/contextPack.ts#L42-L48) | Scoped exports and explicit includeHidden/includeOffCanvas options; omissions | Authoring scope is not player knowledge authorization |
| T24–T25 | Approved file handoff candidates, RFace texture-space source, Soundstage designed wind values, RSynth strike and RMIDI schedules | No actual live adapter, rights or performance proof |

No external research needed for this internal contract synthesis. All integration claims tied to the pinned sources or labeled proposals. No automatic access to any source repo, local files, debug world or device. An authorization failure cannot be fixed by making RReverie inspect more world state.

## 2. Rival integration boundaries

| ID | Boundary | Strength | Cost and limitation |
| --- | --- | --- | --- |
| HB0 | No RReverie runtime; host plays approved still/clip, independent conventional reader | Least coupling; fixed media remains credible | Cannot transform arbitrary live scene |
| HB1 | Host sends bounded presentation request, approved assets/spans/controls; independent overlay/player | Loading, books, authored vignettes; no renderer access | Event/stop and knowledge scopes need definition |
| HB2 | HB1 + authorized scene-only frame lease and owned effect output | Actual live image treatment; HUD remains separate | Renderer/context synchronization, allocation, lifetime, deadlines, final composite review |
| HB3 | Shared editor/runtime graph or raw diagnostic/world access | Powerful experimentation in isolated dev tools | Unrestricted data access and gameplay coupling unacceptable for player presentation; do not use as integration contract |

Compare HB0/HB1 first; HB2 conditional on demonstrated live-effect utility and actual host adapter evidence. HB3 raw world access is rejected for player-facing integration, not a rejection of separately authorized development tools. No mandate for a shared process, thread model, RPC service, external engine or native renderer.

## 3. Authority split

| Responsibility | Host | RReverie | Player |
| --- | --- | --- | --- |
| Simulation time, mechanics, injury/intoxication, loading completion | Owns truth and changes | Read explicitly supplied presentation request only | Ordinary host input |
| Knowledge/perception and scene visibility | Resolves allowed material | Treat supplied content as scoped, never infer hidden facts | Normal authorized access |
| Essential status/HUD/input/exit | Provides and keeps operative independently | No obscuring, intercepting or modifying | Can dismiss optional presentation |
| Artwork and cues | Authorizes selected revision/variant and resources | Evaluate optional tracks; report diagnostics | Select permitted reading/motion/sound preferences |
| Composition, reader and media transports | Supplies lifecycle and clock mapping if needed | Local progression, independent pause/seek; not world ticks | Control reader and optional effects |
| Resources and final display | Owns scene, chooses accepted frame or bypass | Owns only declared temporary/effect resources | Restrictions override requested decoration |

Player restriction and host cancellation are separate hard constraints: neither can be overridden by authoring request. Player choice does not cancel a gameplay condition; host condition does not force a decorative effect. If host needs actual attention/selective listening, use separate explicit simulation input under D11, not reading cursor, gaze proxy, animation or audio inference. Completion/failed/declined presentation status is not a gameplay command. A game may deliberately implement a host-owned pause for a menu; the presentation may not extend it or change simulation rate by implication.

## 4. Candidate data boundary (illustrative, not a schema)

Separate session/epoch, allowed content scope, request instance, visual source lease, authorized controls, presentation policy and result. Stable logical IDs and revisions; use exact opaque handles only within an adapter, no serialized pointers. Separate authored project file from runtime command.

| Record | Minimum fields / meaning |
| --- | --- |
| Host session | sessionId, epoch, host clock origin/timebase if supplied, capabilities, policy revision |
| Presentation request | instanceId, generation, command sequence, compositionId/revision, use/intent, host tick reference if relevant, authorized content scope ID/revision, optional tracks, expiry or until explicit stop, fallback ID |
| Source reference | logical source/version/hash where file-backed; permitted span/region/variant, allowed audience/use, explicit provenance and assessment state |
| Control sample/event | authorized producer ID/version, scalar/enum/event kind, unit, timestamp/timebase, availability, validity, occurrence/sequence, bounded mapping; no raw cognition |
| Frame lease | session/epoch/instance/generation, frameId, source scope revision, PTS/timebase, physical extent/format/color/alpha/orientation, resource owner and opaque lease token, readiness, expiry/consumption fence where applicable |
| Result | accepted/rejected/pending/active/degraded/stopped/completed, reason, scope/generation, optional resolved frame or fallback, trace reference; no gameplay mutation |

A conceptual request for S11 (no actual live source or reviewed effect):

```json
{
  "sessionId": "mock-host",
  "epoch": 1,
  "instanceId": "X",
  "generation": 1,
  "sequence": 10,
  "composition": {"id": "fixture-lens", "revision": "study0"},
  "intent": "fictional-condition-decoration",
  "scope": {"id": "visible-scene-only", "revision": 3},
  "source": {"provider": "synthetic-scene", "kind": "mock-frame"},
  "controls": [{"id": "contribution", "unit": "normalized-proxy", "value": 0.8}],
  "policyRequest": {"optional": true, "assessment": "UNASSESSED"},
  "fallback": "host-unmodified-scene"
}
```

Assessment is resolved by trusted policy, not self-certified by request. This request cannot authorize visible movement merely by supplying a value. Numeric-only evaluation is acceptable under experiment; visible default bypass. Never expose actual injury diagnosis, medical predictions, intoxicant-to-symptom tables, hidden entities or whole scene object references. Unknown format/op/scope/unit -> explicit refusal. Use allowlisted source IDs resolved by host, not arbitrary path, remote URL, script, unrestricted global lookup or shader from request. Bound lengths, counts, values, sizes and dependency depth; validate before activation. Future production validation and isolation threat model needed; mock input filtering is not a security sandbox.

## 5. Knowledge restriction and revocation

T24 distinguishes canon/source status from audience authority. Supply already selected player-visible content. Do not fetch full RGen moments, Rodaycia people ledger, RTraverse S.state, RMap hidden objects or Soundstage route/other listeners merely to derive a cue. An approved story may still be unavailable to a given player. A hash establishes identity, not permission. Scope revision changes on revoke, scene/observer change or source access change; invalidate prior outstanding requests/frames, cached derived imagery, history, trace export and active cues where access no longer holds. Do not carry prior hidden imagery forward through feedback. On reauthorization create new generation and validate actual source/review state. Loading lore anchor may be retained only if still authorized; otherwise retain opaque progress reference or discard, no later access bypass. Reader full-text alternative applies to authorized document, not unrestricted archive.

Mock epistemic oracle: two worlds share exactly the same permitted source payload and control sequence; hidden records differ, e.g. hiddenA vs hiddenB. For same evaluator/seed, visible outputs and presentation-facing traces should be equivalent under the declared comparator. Instrument fake provider logs all accesses; expected no hidden-field read, not merely no visible leak. Diagnostics intended for development may be separate authorized channel, not exposed to players. No guarantee of general noninterference or timing side-channel security from this finite fixture. Do not place hidden sentinels in allowed payload in real host.

## 6. Host lifecycle and priority

Candidate commands start, update authorized controls, replace authorized source/scope, stop(instance), stopAll(session/epoch), queryStatus. Host can revoke at any time; no await media, animation tail, reader completion, export or GPU disposal to permit host progression. Request receipt and accepted logical operation distinct from actual output. Explicit terminal reasons completed/stopped/rejected/failed/superseded/revoked; optional track unavailable may yield degraded/bypass while instance remains active. No automatic restart on recover. Reject duplicate IDs with contradictory payload, stale generation, wrong epoch or out-of-order obsolete update; idempotent duplicate stop. Stop valid current scope even if ordinary data queue is full (out-of-band invalidation or reserved control capacity). Epoch change invalidates old work globally; instance replacement advances generation. Bounded work and command queue; backpressure/drop policy for optional frame updates only, report counts. Never drop termination or mandatory authorization changes silently.

Logical priority at same boundary: host stop/revocation/epoch reset and player off/restrictions -> validate current authorized source/scope and capabilities -> apply ordered updates/seek/reset -> evaluate optional eligible cues -> accept result only if epoch/generation/scope/permission still current -> host presents chosen valid output or bypass. Treat final selection as a host obligation; already queued physical GPU/audio/display operations may persist until next safe presentation opportunity. Logical no-late-commit is not zero physical latency. If result missing/late, host presents unmodified permitted scene or neutral equivalent rather than wait. No indefinite freeze-frame as fallback unless separately permitted and reviewed (e.g. no obsolete scene after scope change).

At least distinguish requested stop time, receipt time, logical invalidation, last accepted result/cue, first observed bypass, audible residual end (if tested), outstanding resource release time. Clock domains correlated before subtracting. Physical stop target must be measured and use-case-specific, not invented from logical rule. Reuse T19 candidate render-opportunity criterion for normal foreground cases; T29 sets actual budget. Fault isolation requires more than try/catch: synchronous hang, GPU device loss or exhausted shared process may affect host. Host must bound work, avoid untrusted in-process execution, and consider separate worker/process or pre-rendered fallback if isolation cannot be demonstrated. No claim a mock can contain OOM/native crash or prove game responsiveness.

## 7. Frame path and resource ownership

Host renders only authorized scene into selected input or exports approved still/clip. RReverie receives a read-only borrowed lease or owned validated copy; evaluates to a separate optional output. Host selects output before adding essential UI. No capture of final composited screen, debug overlay or arbitrary memory. No in-place mutation of source texture. Essential HUD and controls remain outside history, displacement, masks and color effects, with contrast/readability independent of decoration. Final combined review includes HUD interaction, transitions, overlaps and fallback. A host using separate scene pass and HUD is a proposed requirement, not current RTraverse fact.

| Resource | Owner | Rule |
| --- | --- | --- |
| Scene target/borrowed texture | Host | consumer never destroys or writes; release lease exactly once; host may recycle only when contract/fence permits |
| Decoded owned copy, history buffers, shader resources | RReverie | bounded allocation; release owned resources exactly once after safe completion; no cross-instance state |
| Optional output | declared owner, host lease if presented | do not reuse until consumption completed; invalidate acceptance on cancellation |
| Audio source | owner of explicit optional track | stop only owned nodes/leases; never stop global host audio clock/context or mute unrelated sound |
| Reader source and essential UI | host/authorized reader | unaffected by graphics/resource failure; no unauthorized caching |
| Shared graphics context | host or lab runtime | consumer cannot reset/destroy host context; loss requires recreate supported resources or bypass |

Metadata must match actual format/color/alpha and extent; no cross-context texture sharing assumed. Resize/device change invalidates incompatible history. Prior-frame output allowed only under explicit bounded same-scope policy; no stale output after revocation. Queues use bounded latest eligible frame or explicit recorded frame selection; no unlimited decode/upload. Resource ledger tracks create/borrow/accept/release/retire, outstanding references and completion token; reconcile at end. Release may be deferred until GPU/fence completes; report retained resource, do not claim freed prematurely. Failure cleanup can occur after host bypass.

## 8. Overlapping conditions and effect arbitration

Host is sole authority for fictional condition presence and consequences. Requests contain an authored treatment ID and optional normalized control proxy; no inference from health, movement, real drugs or user symptoms. Avoid making a visual effect indispensable for a gameplay warning; host equivalent accessible status persists with all effects off.

Rivals: priority budget, proportional budget, exclusive highest-priority reviewed preset, no effect. Reuse CF06 X=.8,Y=.7, diagnostic total contribution cap=.6. Priority X before Y => .6,0; disable X => 0,.6; proportional => .32,.28; cap0 => 0,0. Priority ties stable explicit order or refuse ambiguous policy. These are allocation proxies, not compositing equations, clinical severity or safety limits. Actual final blend T08; no assumption two screened layers are screened together. If the combined variant is unassessed, choose an already permitted alternative or bypass, including static pattern review. Revocation, missing track or player preference may change composite assessment. T02 governs. No intentionally strobing presets or automatic beat/condition flashes.

## 9. Mock host fixtures for E06 (not run)

Mock host maintains canonical counter/tick, authorized source references, status/HUD sentinel, conditions and input log. Mock evaluator only sees limited payload. Independent fake clocks and deterministic scheduler with controllable completion order; renderer/device/decoder errors injected as statuses, not actual native faults. Compare baseline host alone (HB0) against HB1/HB2 with same ordered inputs/tick schedule. Canonical world trace and final hash must match under reference comparator. Include ordinary host input during pending presentation and immediately after bypass. Real-time performance separate: equal scripted ticks do not prove same wall-time progression.

| Fixture | Procedure and expected oracle |
| --- | --- |
| HF01 loading S09 | START t0, COMPLETE separately .4/2/7s (CF05); reader paused or media pending in branches; same-boundary cue at COMPLETE suppressed; no host delay dependency, authorized unfinished text accessible |
| HF02 dream S10 | CF04 8s, seek 6.5 restores state not historical knock; stop at 3s, mute/off individually; source/transcript remains authorized; no effect changes host |
| HF03 overlap S11 | CF06 X/Y allocations above, stop one/all, policy cap0, unassessed composite bypass; status/HUD and world trace exact |
| HF04 scope revocation | epoch1 scope3 request A, pending frame F1, revoke -> scope4, F1 arrives; reject, release lease/copy as owned, clear prior history, no visible output from old scope; fresh authorized F2 only |
| HF05 cancel/replace race | start X g1; seek or replace to g2; cancel X g2 at t=.5; completion g1 and g2 arrive out of order at .6/.7; neither commits; duplicate stop no effect; new session epoch2 accepts only its own results |
| HF06 missing and failure S12 | missing/unsupported/corrupt asset, invalid param/span, resource cap, decode failure, context/device loss, callback error; each gives bounded diagnostic and bypass, full authorized text/input available, no auto-resume |
| HF07 queue and overload | proposed lab queue cap3, frame updates 1..5 before consumption; retain newest eligible by declared latest-only policy, report dropped/superseded; stop received while full invalidates before next accept; don't drop required event or stop. Actual chosen cap/timing T29 |
| HF08 ownership | borrowed source B, owned copy C, owned history H1/H2, output O; stop with O pending consumption; B returned once never destroyed, C/H/O freed only after no use; late callbacks cannot reattach; final ledger balanced or explicitly outstanding |
| HF09 knowledge separation | paired worlds hidden records differ but authorized source identical; no hidden provider access, same permitted output/trace; try prohibited source ref, reject without fallback reading hidden data |
| HF10 host replay | same seed/inputs/ticks and authorized events with presentation off/on/failing; canonical host trace and final hash match, no UI input swallowed, optional visual trace may differ; no pixel-determinism claim |
| HF11 alternatives S14 | persisted restrictions preflight, independent text/motion/effects/sound off and emergency bypass; equivalent authorized essential status, readable full text, no required timing; actual accessibility review separate |
| HF12 recovery/deadline | late result, resize/change format, failed backend, explicit new validated start; old generation never accepted; host presents permitted bypass at each unavailable opportunity; record logical and actual deadlines separately if runtime exists |

HF07 queue example applies only optional frames in same valid generation: at capacity3 and five monotonically increasing frame offers retain 3,4,5 (if FIFO latest-three buffer); if newest-only consumption, select 5 and mark 3/4 skipped when consumed. Rival single-slot latest-only retains 5 directly. Declare one and log exact counts. Required state/event/cancel handling separate; no catch-up sound burst after seek. All times and allocations are engineering fixtures. No actual animation or audible output necessary for mock.

## 10. Trace and pass/fail

Trace minimum: session/epoch/instance/generation, source scope/revision and allowed source ID (not entire content), command sequence/occurrence, host tick/timebase, receipt/logical/accept/bypass/release timestamps with domains, requested/effective policy, source readiness/PTS/lease ownership, decision and reason, optional cue disposition, queue/backlog, world trace/hash from host comparison only, assessment and actual environment. Separate expected oracle, observed mock and actual backend evidence. Sensitive diagnostics restricted and bounded; no hidden world snapshot, source text dump or raw audio capture. Trace errors never block host progression; report incomplete evidence honestly.

PASS mock scope if same scripted host trace/hash, no unauthorized reads, no accepted stale result, correct event/interval/order and priority, no borrowed destruction, bounded refusal and equivalent essential content; exact discrete IDs and declared numeric fixture tolerance from E06. FAIL if any unauthorized access/exposure, world mutation, host completion waits on optional work, late acceptance, essential status loss, unhandled release/ownership or policy bypass. INCONCLUSIVE if actual platform/host support, physical latency, device resource cleanup or accessibility not measured. Do not equate successful mock with process isolation, safe output or production adapter. T29 chooses concrete mock API and implementation test instructions, not T26.

| Check ID | Primary traceability |
| --- | --- |
| HI-T01 host invariance and input | HF10; DC15; CS203/D4/D11 |
| HI-T02 content scope and refusal | HF09; IW-T01–03/06/10 |
| HI-T03 revocation/history | HF04; DC10/11/15 |
| HI-T04 loading interruption | HF01; S09 |
| HI-T05 independent dream/reader | HF02; S10 |
| HI-T06 overlap/all-off | HF03; S11 |
| HI-T07 cancellation and epoch | HF05; TT-T15/RT-T12 |
| HI-T08 frame ownership | HF08; IW-T07 |
| HI-T09 invalid and failure fallback | HF06; S12 |
| HI-T10 bounded queue and deadlines | HF07/HF12; DC10/18 |
| HI-T11 UI and accessible alternatives | HF11; S14/T02 |
| HI-T12 diagnostic evidence and recovery | HF12; DC17/18; IA-T07/11/12 |

T29 consolidates these with existing checks, not 12 new campaign milestones. No tests run.

## 11. Closure

Four boundary rivals, candidate request/result/frame/authorization contracts, twelve mock fixture groups and twelve cross-reference checks. Strong internal evidence for recorded host authority rules and existing diagnostic/render/replay paths; no verified production scene-only frame provider or host lifecycle interface. HB0/HB1 are lower-coupling candidates; HB2 is conditional, not adopted. No actual runtime fault isolation, physical stop latency, graphics ownership, source/rights approval, security or accessibility verified. Correct prior E06 phrasing: T26 defines mock boundary only; real live integration remains unsupported/unverified until a separately authorized actual adapter experiment, not automatically supported after this study. No code or source project changes. Next **T27 — Rodaycia-specific presentation briefs**, then Phase E gate.
