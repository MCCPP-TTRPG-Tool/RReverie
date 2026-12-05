# T29 — Acceptance and scenario traceability

2026-12-05 | All cases NOT RUN / NOT AUTHORIZED
Companion to [complete specification](SPECIFICATION.md). Original criteria remain in linked reports; each earlier cluster/check has one primary disposition here. Reference = required within commissioned logical scope; conditional = require explicit support/authorization, actual evidence and stated review; deferred = excluded with reason, preserve original requirement if later selected. Mixed rows distinguish retained reference from optional extension. Do not mark a conditional actual branch PASS using a mock; no skipped mandatory check treated as success. E01:G01 etc refer to experiment cases, not T02 guardrail or T28 risk IDs. All numbers are expected oracles, no runtime observations.

## Scenario ledger (initial state)

| Scenario | Executable reference route after commission | Required additional evidence for actual claim | Status |
| --- | --- | --- | --- |
| S01 | E01:G01/G02, exact transforms and geometry | approved static/actual visual seam/aspect inspection if display claimed | NOT RUN |
| S02 | E01:G02 three rings and local pause; AU07 | independent actual controls if UI claimed | NOT RUN |
| S03 | E02:L01–03 still and timestamped mock | actual local clip/M01 and decode/seek if claiming full still-to-video scenario | NOT RUN |
| S04 | E03:H01/H02 recurrence, reset/seek/stop | actual history render/device behavior if claimed | NOT RUN |
| S05 | E04:TF01/02/04 exact source/count/rates | actual selected reader display/layout timing separately | NOT RUN |
| S06 | E04:TF03/07/08 pause/back/rate/full-text anchor | actual semantic reader and controls for user-facing claim | NOT RUN |
| S07 | E04:TF06/E06:CF01/03 independent background mock | actual reviewed neutral/still/pattern/clip comparisons, contrast, accessibility; unassessed branches incomplete | NOT RUN |
| S08 | E05:AF01–05 unequal schedules and known cues | actual AV/device alignment only if claimed; AF06 optional | NOT RUN |
| S09 | E06:CF05/HF01 mock early/on-time/late | actual host latency separately conditional | NOT RUN |
| S10 | E06:CF04/HF02 two sources and independent tracks | actual approved media/display and transcript if claimed | NOT RUN |
| S11 | E06:CF06/HF03/04/05/08/10 mock overlap and invariant host | actual scene-only provider, ownership and final review conditional | NOT RUN |
| S12 | E06:HF06/07/12 + TF07/L02/H02 invalid/failure | actual device/media/crash recovery if claimed; mock not sandbox proof | NOT RUN |
| S13 | E01:G02, E04:TF08, E05:AF04, E06:AU01/07/08 save/reload | actual output/export/inspectability and review-state evidence if claimed | NOT RUN |
| S14 | E06:HF11 and T02 automated policy across applicable cases | actual accessible alternatives, final composite review/AT; no universal safety claim | NOT RUN |

All 14 founding scenarios dispositioned. S07/S14 are cross-cutting and cannot be fully accepted as human-facing scenarios solely by state tests. E03 or actual video not a prerequisite for plain reader. Never infer an actual game integration from mock S11.

## Mapping verification

T29 extracted IDs from existing consolidated source tables and internal/accessibility check rows, checked each expected count, one destination per source row and uniqueness of all 270 IDs. This verifies documentary mapping only, not test correctness, completeness of detailed prior criteria or actual execution. T12/T17/T23 already checked their earlier source-to-cluster mappings; this pass retains those original ID sets.

| Catalog | Rows | Unique IDs |
| --- | ---: | ---: |
| C | 20 | 88 |
| TC | 18 | 52 |
| DC | 20 | 71 |
| IW | 10 | 10 |
| IA | 12 | 12 |
| HI | 12 | 12 |
| RB | 10 | 10 |
| A | 15 | 15 |
| Total | 117 | 270 |

## C — [T12-visual-synthesis-consolidation](../research/studies/T12-visual-synthesis-consolidation/README.md)

| Source cluster / check | Original IDs | Destination and disposition |
| --- | --- | --- |
| C01 coordinates/aspect | Q-T01,G-T05,K-T01,M-T02 | Reference E01:G01/E02:L01; actual backing scale conditional. |
| C02 symmetry/fold/center | Q-T02,Q-T03,Q-T04,G-T01,K-T02,K-T04 | Reference E01:G01/E02:L01; actual seams conditional, analytic symmetry not pixel parity. |
| C03 shape/mask construction | Q-T05,Q-T06,Q-T08 | Reference E01:G02/E02:L03; wedge/star/rose optional, exact fill rule if selected. |
| C04 local phases/direct timing | Q-T07,G-T03,X-T11 | Reference E01:G02/E02:L03; local timing and stateless order. |
| C05 motif identity/editability | Q-T10,G-T02,G-T04,G-T08,Y-T01 | Reference E01:G02/E06:AU01/07; keyed variation conditional, actual editor separate. |
| C06 planar repeat | Q-T09 | Deferred planar lattice; T05 Q-T09 retained if use requires. |
| C07 lens/source transforms | K-T03,K-T05,K-T06,X-T01,X-T02 | Reference E02:L01/L03; optional warp order if retained. |
| C08 fields/warps | X-T03,X-T04,Y-T02,Y-T03,Y-T04 | Conditional fields/warps/noise, E02:L03 neutral baseline; T08/T09 retained if commissioned. |
| C09 coverage/color/alpha | X-T05,X-T06,X-T07,X-T08,M-T03 | Reference E02:L01/L03; actual raster/color probe §8. |
| C10 fragments/transition | X-T09,X-T10,K-T11 | Reference cut/fade E02:L03/E06:CF04; fragment/warped transitions optional. |
| C11 advanced techniques | X-T13,Y-T05,Y-T06,Y-T07,Y-T08,Y-T09,Y-T10,Y-T11,H-T11 | Deferred advanced morph/filters/procedural generators/multi-history; no demonstrated need; retain original checks. |
| C12 source and timestamp | K-T07,M-T01,M-T04,M-T05,M-T06 | Reference E02:L01/L02; actual SVG/media M01 conditional, mock not clip proof. |
| C13 resource lifecycle | K-T08,K-T09,M-T07,M-T08 | Reference E02:L02/E06:HF04/05/08; actual decoder/graphics lifetime conditional. |
| C14 invalid input/limits | Q-T11,K-T12,X-T12,Y-T12,H-T13,M-T09 | Reference E01:G02/E02:L01/E03:H02/HF06; apply only supported operators. |
| C15 export/interchange | G-T06,M-T10,M-T11,M-T12 | Conditional actual still/SVG/sequence/export E01:G03/E02:M01, logical reference plan §3/7; codec separate. |
| C16 feedback math/buffers | H-T01,H-T02,H-T03,H-T04,H-T05,H-T06 | Reference E03:H01; actual graphics conditional. |
| C17 state transport | H-T07,H-T08,H-T09,H-T10,Y-T13 | Reference E03:H02/HF04/05/12; checkpoint/actual loop conditional. |
| C18 control inputs | H-T12 | Reference E05:AF01/02/05; no live capture prerequisite. |
| C19 replay/provenance | Q-T12,M-T14 | Reference E01:G02/E06:AU07/TF08; actual source/export hash if selected. |
| C20 presentation/utility | G-T07,K-T10,X-T14,Y-T14,H-T14,M-T13 | Reference rival comparison §4/E01:G03/E03:H03/E06; actual reviewed visual utility conditional. |

## TC — [T17-text-consolidation](../research/studies/T17-text-consolidation/README.md)

| Source cluster / check | Original IDs | Destination and disposition |
| --- | --- | --- |
| TC01 source integrity | U-T01,U-T02,L-T01,L-T03 | Reference E04:TF01/02 lossless partition and hash. |
| TC02 addressing and segmentation | L-T02,L-T04,L-T05 | Reference E04:TF01/02 exact declared profile; no universal count. |
| TC03 locale/grapheme | L-T06,L-T07,L-T09 | Reference source integrity and fallback TF02; timed multilingual and conformance conditional. |
| TC04 typography | R-T07,U-T03,L-T08,L-T10,L-T11,N-T04 | Reference TF02 fallback; actual layout TF06 conditional; focal alignment deferred under T28. |
| TC05 nominal and planned timing | R-T01,R-T02,R-T03,R-T04,U-T04 | Reference E04:TF01 arithmetic and explicit holds; weighted optional algorithm deferred beyond explicit coefficients. |
| TC06 transport and regression | R-T05,R-T06,U-T06,L-T12 | Reference TF03 pause/rewind/replay/anchor. |
| TC07 timing delays/visibility | R-T08,U-T05,N-T08 | Reference TF04 fake clock; actual visible timing §8 conditional. |
| TC08 end and failure | R-T11,U-T07,N-T12 | Reference TF07/TF03; bounded failure/end. |
| TC09 bookmarks/revisions | U-T08 | Reference TF03/TF07; incompatible revision refusal. |
| TC10 exposure and coverage | U-T12,N-T02 | Reference TF01/03 logical coverage; measured visibility and reveal conditional. |
| TC11 semantic and import | U-T09,U-T10,L-T13 | Reference plain literal TF02/06; actual semantic UI conditional, structured import deferred. |
| TC12 evaluator/UI equivalence | U-T11,L-T14,N-T14 | Reference TF08 logical trace, actual UI equivalence conditional. |
| TC13 intent and reveal | N-T01,N-T03 | Reference TF05 separate intents and replacement; accumulation/reveal extension conditional. |
| TC14 source/time associations | N-T05,N-T06,N-T07 | Reference TF05 and E06:CF03/04; source vs time state/cue. |
| TC15 narration/equivalence | N-T09,N-T10 | Reference TF05 narration mock and equivalent transcript; actual sync conditional. |
| TC16 background/accessibility | R-T10,N-T13 | Reference independent setting TF06/E06; actual backgrounds and accessibility conditional, T02. |
| TC17 host interruption | R-T09,N-T11 | Reference TF07/HF01/05/10; actual host conditional. |
| TC18 voluntary comparison | R-T12 | Conditional voluntary TF09 only after review; no efficacy claim. |

## DC — [T23-combined-presentation-consolidation](../research/studies/T23-combined-presentation-consolidation/README.md)

| Source cluster / check | Original IDs | Destination and disposition |
| --- | --- | --- |
| DC01 | D-T01 RT-T01 | Reference standalone E01/E04 and CF01; actual independent launch conditional. |
| DC02 | D-T02 RT-T05 | Reference E01:G01/G02 E02:L03; actual rendering PF01 conditional. |
| DC03 | D-T03 AU-T06 | Reference E01:G02 E06:AU07. |
| DC04 | AU-T01 AU-T02 | Reference §3 and AU01/08 validation; actual inspector conditional. |
| DC05 | D-T04 AM-T06 AU-T09 | Reference E05:AF01/04 E06:CF06/AU05; policy separate. |
| DC06 | D-T05 TT-T01 TT-T02 TT-T03 | Reference §3/AF01/AF05 and HF10, phase/local mappings. |
| DC07 | D-T06 TT-T04 AU-T08 RT-T08 | Reference TF03–06/CF03; actual UI conditional. |
| DC08 | TT-T05 TT-T06 TT-T11 AM-T02 | Reference §3, AF02 and CF04 seek/loop/event. |
| DC09 | D-T07 | Deferred full graph; if selected require cycle rejection as T18. |
| DC10 | TT-T07 TT-T08 TT-T09 RT-T07 | Reference E03:H01/H02 and E05:AF05. |
| DC11 | TT-T10 RT-T06 | Reference E02:L02; actual clip M01 conditional. |
| DC12 | AM-T01 AM-T07 AM-T09 RT-T09 | Reference AF01/04/05, signal timing. |
| DC13 | AM-T03 AM-T04 AM-T05 AM-T11 | Reference AF03 numerical; AF06 actual FFT/analysis/detection conditional. |
| DC14 | TT-T14 AM-T08 AM-T10 | Reference AF04/05 age and synthetic drift. |
| DC15 | D-T08 TT-T12 TT-T13 TT-T15 AM-T12 RT-T12 | Reference HF01–12, CF05/06; actual host conditional. |
| DC16 | D-T10 AU-T03 AU-T04 AU-T05 AU-T07 AU-T10 | Reference AU01/07/08 and G02; history preview conditional on E03. |
| DC17 | D-T11 TT-T16 AM-T13 AU-T11 AU-T13 RT-T13 | Reference §3/4 TF08 AF04 AU07; actual file/export conditional. |
| DC18 | AU-T12 RT-T04 RT-T11 | Reference HF06/12/§3; real device loss conditional. |
| DC19 | RT-T02 RT-T03 RT-T14 | Conditional actual environment P1/P2, native/Wasm only if justified; no packaging PASS from reference. |
| DC20 | D-T09 D-T12 AM-T14 AU-T14 RT-T10 RT-T15 | Reference §4 compare representational fit and logical cost; actual runtime/authoring/artistic comparisons conditional. |

## IW — [T24-internal-visual-world-inventory](../research/studies/T24-internal-visual-world-inventory/README.md)

| Source cluster / check | Original IDs | Destination and disposition |
| --- | --- | --- |
| IW-T01 | IW-T01 | Reference TF01/TF05 original/revision; conditional actual approved Rodaycia source RB02. |
| IW-T02 | IW-T02 | Reference HF09 scope; conditional actual canon/audience determination. |
| IW-T03 | IW-T03 | Conditional selected moment export, source ID and explicit derivative; HF09 reference rejects raw hidden data. |
| IW-T04 | IW-T04 | Conditional approved RGen crop and kind/fallback; no portrait asset in core. |
| IW-T05 | IW-T05 | Deferred actual RFace package/adapter; approved still conditional; HF06 missing provider. |
| IW-T06 | IW-T06 | Conditional approved scoped RMap export; HF09 scope mock. |
| IW-T07 | IW-T07 | Reference L02/HF08 frame mock; actual scene-only provider or still conditional. |
| IW-T08 | IW-T08 | Reference HF10 canonical trace; actual RTraverse replay conditional. |
| IW-T09 | IW-T09 | Reference AU07 source hash/revision; actual ArtKit approved handoff conditional. |
| IW-T10 | IW-T10 | Reference HF04/06/09 neutral/refusal; no real integration. |

## IA — [T25-internal-audio-studio-inventory](../research/studies/T25-internal-audio-studio-inventory/README.md)

| Source cluster / check | Original IDs | Destination and disposition |
| --- | --- | --- |
| IA-T01 | IA-T01 | Conditional actual RSynth manifest/import; reference AF02 known frame/rate mapping (12000/48000=.25s), no live queue. |
| IA-T02 | IA-T02 | Conditional actual approved WAV/hash/conversion, AF03 arithmetic only. |
| IA-T03 | IA-T03 | Reference HF06 denied/missing; actual RFoley candidate/rights conditional, no provider requests. |
| IA-T04 | IA-T04 | Reference AF02 piecewise beat mapping; actual approved score conditional. |
| IA-T05 | IA-T05 | Conditional actual compiled event artifact absent, order and identities; AF02 mock. |
| IA-T06 | IA-T06 | Conditional actual Resonance approved media/score and gain provenance. |
| IA-T07 | IA-T07 | Reference AF05/HF05/12 mapped audio clock mock; actual audio latency conditional. |
| IA-T08 | IA-T08 | Conditional approved Soundstage export; AF04 mock timestamped controls. |
| IA-T09 | IA-T09 | Reference HF09 permitted scalar only; actual environmental observation conditional, no hidden propagation. |
| IA-T10 | IA-T10 | Reference AF01–05 vs conditional AF06; compare burden, no live required. |
| IA-T11 | IA-T11 | Reference HF10/AU07; delivery conditional §2/8, native not chosen. |
| IA-T12 | IA-T12 | Reference HF06/HF11 optional off and equivalent essential info; actual audio conditional. |

## HI — [T26-host-integration-failure-containment](../research/studies/T26-host-integration-failure-containment/README.md)

| Source cluster / check | Original IDs | Destination and disposition |
| --- | --- | --- |
| HI-T01 host invariance and input | HI-T01 | Reference HF10 exact host trace and input. |
| HI-T02 content scope and refusal | HI-T02 | Reference HF09/HF06. |
| HI-T03 revocation/history | HI-T03 | Reference HF04/H02. |
| HI-T04 loading interruption | HI-T04 | Reference HF01/CF05. |
| HI-T05 independent dream/reader | HI-T05 | Reference HF02/CF04. |
| HI-T06 overlap/all-off | HI-T06 | Reference HF03/CF06. |
| HI-T07 cancellation and epoch | HI-T07 | Reference HF05. |
| HI-T08 frame ownership | HI-T08 | Reference HF08; actual lease/fence conditional. |
| HI-T09 invalid and failure fallback | HI-T09 | Reference HF06. |
| HI-T10 bounded queue and deadlines | HI-T10 | Reference HF07/HF12, actual deadline measurement conditional. |
| HI-T11 UI and accessible alternatives | HI-T11 | Reference HF11 and TF06 policy; actual accessibility conditional. |
| HI-T12 diagnostic evidence and recovery | HI-T12 | Reference HF12/§4; actual backend recovery conditional. |

## RB — [T27-rodaycia-presentation-briefs](../research/studies/T27-rodaycia-presentation-briefs/README.md)

| Source cluster / check | Original IDs | Destination and disposition |
| --- | --- | --- |
| RB-T01 | RB-T01 | Conditional RB01 approved source and cultural review; synthetic E01 original motif no canon claim. |
| RB-T02 | RB-T02 | Reference CF05/HF01; artistic RB01 conditional. |
| RB-T03 | RB-T03 | Reference TF01/05 source integrity; actual RB02 returned-text anchor bytes/hash revalidate conditional. |
| RB-T04 | RB-T04 | Reference TF06/CF03/HF11; actual reviewed image/audio conditional. |
| RB-T05 | RB-T05 | Reference CF04/HF02, actual RB03 creative evaluation conditional. |
| RB-T06 | RB-T06 | Reference HF10 host invariance; actual fictional condition treatment conditional. |
| RB-T07 | RB-T07 | Reference HF03/CF06 proxy; RB04/05 actual distinction/review conditional. |
| RB-T08 | RB-T08 | Reference HF04/08/09. |
| RB-T09 | RB-T09 | Reference HF11/TF06 policy; actual equivalent UI/accessibility conditional. |
| RB-T10 | RB-T10 | Reference §4 A/B/D comparison; live HB2 and artistic review conditional. |

## A — [T02-accessibility](../research/studies/T02-accessibility/README.md)

| Source cluster / check | Original IDs | Destination and disposition |
| --- | --- | --- |
| A-T01 | A-T01 | Reference policy HF11/HF06; actual launch/import inspection conditional. |
| A-T02 | A-T02 | Reference HF11 persisted policy; actual system preference/launch conditional. |
| A-T03 | A-T03 | Reference G02/TF06/CF06/HF11; actual accessible controls conditional. |
| A-T04 | A-T04 | Conditional actual full output temporal screening, unassessed suppressed; no human motion default. |
| A-T05 | A-T05 | Conditional actual spatial review incl static; neutral baseline enforced. |
| A-T06 | A-T06 | Conditional actual contrast TF06/§8 (4.5:1 target), reference independent backplate. |
| A-T07 | A-T07 | Reference TF02 preservation/fallback; actual layout TF06 conditional. |
| A-T08 | A-T08 | Reference TF01–04/CF05. |
| A-T09 | A-T09 | Conditional actual keyboard/AT/semantic UI TF06; mock cannot certify. |
| A-T10 | A-T10 | Reference HF01/02/05, actual physical latency conditional. |
| A-T11 | A-T11 | Reference HF03/11 and exact HUD sentinel; actual composite conditional. |
| A-T12 | A-T12 | Reference HF06/11, no unauthorized fallback. |
| A-T13 | A-T13 | Reference AU07/HF04/TF08 invalidation/trace, actual review conditional. |
| A-T14 | A-T14 | Conditional TF09 after review/authorization; no person as hazard detector. |
| A-T15 | A-T15 | Reference TF05/CF04/HF11 equivalent essential info; actual captions/audio conditional. |

T30 selects bounded milestones; T31 may correct discrepancies, not silently delete original criteria. Every run result must cite original ID/cluster and actual test case, record skipped and inconclusive branches separately. No tests executed.
