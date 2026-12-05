# T18 — Composition software

2026-12-04 | Phase D | COMPLETE (bounded documentary/source research) | [Roadmap](../../ROADMAP.md)

## 1. Question

What should connect the independently useful visual and text instruments? Compare layer stacks, operator graphs, parameter dependencies, timelines, cue lists and offline interchange using TouchDesigner, Magic Music Visuals, Natron, Synfig, Hydra and OpenTimelineIO (OTIO). Carry forward T12 visual minimum, T17 text minimum and founding shapes A–D. T18 does not select the final application shape, file format, editor, renderer or clock policy. T19/T20 study transport and modulation, T21 authoring, T22 runtime, T23 synthesis. No external software run, project files imported, code copied, dependencies adopted, rendered output or experiments.

## 2. Evidence inventory

Retrieved 2026-12-04. Selected public documentation and exact source snapshots. Product documentation supports advertised workflow, not verified internal algorithms or runtime performance. Pins identify snapshots, not necessarily released builds.

| Tool | Evidence | Licensing/dependency boundary |
| --- | --- | --- |
| TouchDesigner | Official operator, component, cooking, parameter and player docs | Proprietary licensed product; Non-Commercial has paid-work restrictions; separate TouchPlayer playback product. No redistribution, embedded runtime or SDK rights established. |
| Magic Music Visuals | Official user guide and features/purchase pages | Activated commercial product; edition restrictions documented; guide and current product pages may describe different releases. Complete EULA and redistribution terms not obtained; no dependency proposed. |
| Natron | [3afd289](https://github.com/NatronGitHub/Natron/tree/3afd2890df8d4b935195ce2738788430d3687247), selected headers plus architecture/graph docs | GPL v2 root LICENSE.txt and inspected source notices; Qt, OpenFX and Boost serialization evidence in docs/headers. Full build, plugin licenses and dependency inventory unaudited. |
| Synfig | [ab42d3c](https://github.com/synfig/synfig/tree/ab42d3c5c11800844b9bff31b1e13b74032616eb), selected core paths plus wiki | GPL v3 root LICENSE and GPL file headers; ETL handles and sigc signals in inspected headers. No complete build/dependency or bundled asset audit. |
| Hydra | [9d29a9f](https://github.com/hydra-synth/hydra-synth/tree/9d29a9f4fd8f9081b9759943f38db36f05b9a88f), carry forward pinned T07/T08/T10 observations | AGPL v3 root license; regl/meyda/raf-loop from T10 manifest. Reference only; no new implementation audit. |
| OpenTimelineIO | [802d79b](https://github.com/AcademySoftwareFoundation/OpenTimelineIO/tree/802d79bf2d924c846d37e131fca35e8b2d0b270e), selected core headers and format documentation | Apache 2.0 LICENSE.txt; C++ data model, Imath types in header, Python adapters documented. No complete dependency/adapter audit. Not a rendering engine. |

Do not confuse study of a workflow with permission to redistribute its implementation, project presets, plugins or external media. All reuse decisions deferred to T28/T30.

## 3. Six precedents and the transferable concepts

### 3.1 TouchDesigner — different data domains, reusable instruments

Official Operator Family docs distinguish image/texture (TOP), numerical channels (CHOP), structured text/table (DAT), geometry and nested components (COMP), among other families. The product now documents seven families; no requirement to reproduce the entire taxonomy. Operators evaluate when inputs, parameters, time or commands require it (Terminology docs). This is a demand/dependency-oriented precedent, not a proof of exact scheduling for every node.

Time COMP documents component-local time. Custom Parameters and Clone describe exposing component-level controls and replicating a component structure from a master; current values and parameter modes are not all propagated by custom parameter cloning. Perform Mode and TouchPlayer distinguish configured output from editing. These observations map to:
- authored reusable effect definition versus instance controls;
- separate image data, scalar control data and text data;
- local time mapping rather than mandatory global timeline;
- public control surface, with internal implementation hidden unless inspection requested;
- editor/preview vs player separation.

Example RReverie instrument: radial lens with exposed center, repeat count, source zoom, phase and bypass. The author need not wire polar arithmetic for every use. Preserve stable parameter identity, units, allowed range and effective value; changing a shared definition and overriding one instance must be distinct operations. Component nesting is not a requirement for a general plugin framework or Python execution. No TouchDesigner license acquired; authoring/output/embedding rights not inferred from its free noncommercial edition.

### 3.2 Magic Music Visuals — scene definition versus performance order

Official guide, particularly Input Sources, Playlist and Global Parameters:
- Logical source names decouple module bindings from particular devices/files.
- Scenes are modular compositions; playlist entries refer to scenes and can reference one scene repeatedly. Editing tab and active presentation need not follow each other. A scene definition and its occurrence in a performance are therefore distinct.
- Scene changes can be manual, automatically advanced or externally controlled; guide describes transitions and file playback-linked playlist position. It explicitly distinguishes live auto-advance precision from offline export timing. Vendor claims not benchmarked.
- Global controls can feed multiple module parameters across scenes; source links and modifiers separate input selection from a parameter's mapping.
- Guide lists MIDI/OSC under an edition restriction; current purchase/features pages may have different edition/version names. Do not promise exact current licensing feature matrix.

RReverie analogue: one authored courtyard motif or dream vignette can be referenced by multiple cue occurrences. A loading presentation can play a loop until a host event rather than require a preknown duration. A preview may edit a variant while the host uses a pinned approved revision. Logical signal bindings allow synthetic test input in place of actual audio. No automatic hardware capture or need for MIDI/OSC/network in minimum. Playlist alone does not solve source-position reading, and scene activation does not imply all internal historical state can seek.

### 3.3 Natron — graph topology, effect behavior and output

Official Main Concepts/Working with nodes docs explain Merge inputs, node insertion/bypass, grouped subgraphs, curve editor and writer output. Maintainer architecture doc distinguishes a durable Node (identity, connections) from replaceable EffectInstance behavior and GUI from headless renderer. Documentation versions differ from inspected source pin; don't claim perfect version equivalence.

Pinned evidence:
- [Engine/NodeGroup.h L170–192,321–402](https://github.com/NatronGitHub/Natron/blob/3afd2890df8d4b935195ce2738788430d3687247/Engine/NodeGroup.h): NodeCollection connectNodes/disconnectNodes support explicit input ports, optional rewiring; NodeGroup derives OutputEffectInstance and NodeCollection, exposes inputs/outputs and mask/optional input metadata.
- [Engine/NodeSerialization.h L273–365](https://github.com/NatronGitHub/Natron/blob/3afd2890df8d4b935195ce2738788430d3687247/Engine/NodeSerialization.h#L273-L365): fields include _nodeLabel, _nodeScriptName, _pluginID, _pluginMajorVersion, _pluginMinorVersion, _knobsValues, _inputs, _children; save keys include Plugin_label, Plugin_script_name, Plugin_id, Plugin_major_version, Plugin_minor_version, KnobsCount, Inputs_map, MasterNode and Children. Boost archive persistence and version constants are explicit. This is evidence of separated graph identity/version/parameter/wiring, not an endorsement of archive format or executable Python modules. No serialization round-trip tested.
- Root [LICENSE.txt](https://github.com/NatronGitHub/Natron/blob/3afd2890df8d4b935195ce2738788430d3687247/LICENSE.txt) GPL v2; plugin and library notices not audited.

Transferable principle: node/instance identity persists independently of implementation behavior and preview cache. Explicitly named inputs distinguish source, mask and background rather than infer from drawing order. A graph is advantageous for shared intermediates, branching, multiple outputs or explicit routing, not necessary for a simple linear lens+mask chain. Keep authored descriptions separate from compiled/evaluated render plan and rendered media. A writer/export target is not a live host presentation. Use T08 source-over conventions rather than assume exact Natron parity. Do not embed Natron or adopt OpenFX just for a radial lens.

### 3.4 Synfig — layers and parameter graphs can coexist

Official Layer, Group Layer, Waypoint and ValueNode docs describe ordered layers, groups with transforms/time offsets, animated property values and exported typed values linked across layers. Unlike a pure image-routing graph, dependencies may concern a radius or color rather than an entire frame.

Pinned evidence:
- [synfig-core/src/synfig/layers/layer_pastecanvas.h L56–73,149–156](https://github.com/synfig/synfig/blob/ab42d3c5c11800844b9bff31b1e13b74032616eb/synfig-core/src/synfig/layers/layer_pastecanvas.h) defines Layer_PasteCanvas, param_transformation, param_time_dilation, param_time_offset.
- [layer_pastecanvas.cpp L308–318](https://github.com/synfig/synfig/blob/ab42d3c5c11800844b9bff31b1e13b74032616eb/synfig-core/src/synfig/layers/layer_pastecanvas.cpp#L308-L318) forwards context time and sets subcanvas time to time*time_dilation + time_offset. This is a concrete local time mapping. No claim about all rendering paths, animated dilation, seeking or zero-divisor handling.
- [valuenode.h L187–231](https://github.com/synfig/synfig/blob/ab42d3c5c11800844b9bff31b1e13b74032616eb/synfig-core/src/synfig/valuenode.h#L187-L231): ValueNode abstraction includes evaluation at time t, identity/type and clone; LinkableValueNode declared later.
- [valuenodes/valuenode_animated.h L43–75](https://github.com/synfig/synfig/blob/ab42d3c5c11800844b9bff31b1e13b74032616eb/synfig-core/src/synfig/valuenodes/valuenode_animated.h): animated node extends ValueNode and animated interface with typed creation, clone and interpolation access. Exact interpolation implementation not audited.
- Root [LICENSE](https://github.com/synfig/synfig/blob/ab42d3c5c11800844b9bff31b1e13b74032616eb/LICENSE) GPL v3.

Transferable principle: a layer stack with a limited parameter-binding graph could express linked ornament phase, shared palette and common control amount without exposing an arbitrary image-processing graph. Independently editable waypoints and linked values are distinct from visual draw order. Compare shared reference vs instance override vs detached fork. Local mapping can be explicit function of parent time; independent layer pause needs rebase, not an inferred global clock freeze. No Synfig file import or editor adoption proposed.

### 3.5 Hydra — compact compositional expression, optional persistent channels

Reuse pinned T10 source observations rather than repeat audit: generator-factory typeLookup separates source, coordinate, color, combination and coordinate-combination operations; glsl-source constructs shader chains; output has two framebuffer surfaces; tick schedules sources and outputs. Hydra shows a compact ordered expression can compose visual effects without requiring a graphical node editor. An authored chain can map to a generated evaluation plan, but an arbitrary JS script is not a safe interchange format for RReverie. Cross-output scheduling remains unverified; T10 candidate common prior-step reads and explicit history edges remain separate hypotheses. Keep AGPL reference-only until reuse review. Do not conflate spatial operator chain with timeline or historical state.

### 3.6 OpenTimelineIO — editorial interchange, not an engine

OTIO documentation distinguishes time placement, nested tracks/stacks, clips, gaps, transitions, markers and external media references. It does not define all effect behavior or embed video/audio. Adapter feature support varies. A timeline format is not necessarily a renderer, scheduler or exact round-trip of every application-specific effect.

Pinned evidence:
- [src/opentimelineio/timeline.h L39–80,119–120](https://github.com/AcademySoftwareFoundation/OpenTimelineIO/blob/802d79bf2d924c846d37e131fca35e8b2d0b270e/src/opentimelineio/timeline.h): Timeline owns _tracks Stack, optional _global_start_time; duration delegates to tracks; audio_tracks/video_tracks queries.
- [clip.h L42–80,105–106](https://github.com/AcademySoftwareFoundation/OpenTimelineIO/blob/802d79bf2d924c846d37e131fca35e8b2d0b270e/src/opentimelineio/clip.h): Clip constructor takes media_reference, source_range, metadata, effects and markers; retains multiple media references and active key. This supports separating source selection/range from composition placement.
- [track.h](https://github.com/AcademySoftwareFoundation/OpenTimelineIO/blob/802d79bf2d924c846d37e131fca35e8b2d0b270e/src/opentimelineio/track.h): Track derives Composition and declares kind/schema and range_of_all_children. No full adapter, transition/range or serialization algorithm audited.
- Root [LICENSE.txt](https://github.com/AcademySoftwareFoundation/OpenTimelineIO/blob/802d79bf2d924c846d37e131fca35e8b2d0b270e/LICENSE.txt) Apache 2.0.

Transferable principle: keep source media range, presentation placement and metadata distinct. A fixed RReverie dream could eventually export an editorial interchange representation if needed; source-position cues, independent reader progression, host termination and history state may not map losslessly. No OTIO adoption or interchange requirement now.

## 4. The key distinction: composition is not one kind of relationship

| Relation | Question answered | Minimal representation |
| --- | --- | --- |
| Spatial composition | Which visible contribution is above another? | Ordered layers and masks |
| Image processing | Which output feeds which transform? | Ordered operator stack; graph only for branching |
| Parameter dependency | What drives a value? | Named scalar/field binding and typed mapping |
| Temporal placement | When is an item active? | Explicit interval/cue, optional local time mapping |
| Source association | Which original text/asset range is represented? | Versioned source span/range |
| Occurrence | Where is a reused definition instantiated? | Instance ID, reference and overrides |
| History dependency | Which prior state is consumed? | Explicit delayed edge or owned single history buffer |
| Presentation authority | Who may stop, disable or substitute? | Host/player policy outside artistic relationships |

A timeline is primarily a temporal authoring view; a node graph represents data dependencies; layer order specifies composition. They are not mutually exclusive product architectures. Conversely, a general graph does not automatically solve transport, text semantics, accessibility or authoring. A useful timeline can be derived from a simple cue list; a layer inspector can show parameters of a preset without implementing drag-and-drop graphs.

## 5. Competing composition models

These are authoring representations, not founding project shapes A–D. Shapes compared formally in T23/T30. Qualitative cost estimates only, not observed usability.

| Model | Representation | Strength | Cost/limitation | Compare when |
| --- | --- | --- | --- | --- |
| CM1 independent reader + still/loop | Source, optional background ref and player settings | Minimal authoring; essential original use | Limited choreography or live transforms | Standalone reader, loading loop |
| CM2 ordered layer/operator stack | Each layer has source, ordered treatment, mask, z-order, controls | Inspectable transforms, simple editing and bypass | Shared intermediate branching may duplicate work | Radial rings, image lens, still/text overlay |
| CM3 source-linked cue list | State intervals and explicit one-shots tied to source spans/events | Reader-driven illustration independent of WPM | Multiple overlapping temporal tracks less convenient | Illustrated book, event-driven loading |
| CM4 small layered cue sheet | Track occurrences, local intervals, layer/scene references, bounded parameter curves | Supports fixed narrative, independent track toggles, precise authored comparisons | More scheduling, overlap/seek policy, authoring complexity | Short dream, narrated story, combined E06 |
| CM5 full graph + timeline | Named ports, image/field/control routing, nested subgraphs and timeline | Shared intermediates, complex routing, many outputs | Cycle validation, scheduling, resource ownership, editor/serialization overhead | Only if repeated concrete cases cannot fit CM2–4 |
| CM6 offline editorial/render pipeline | Fixed clip/still or timeline interchange plus ordinary playback | Reduces live rendering requirements; portable finished material | Cannot respond to arbitrary live input or reader timing inside baked clip | Fixed cinematic, reusable ornament asset |

Working hypothesis: CM1 is sufficient for some original uses; combine CM2 and CM3/CM4 selectively for combined cases. Do not force every scene to be a graph or every book to use timecode. CM6 remains a real rival; CM5 must earn its cost. No production selection. Independent tools can export the same referenced artifacts without sharing a runtime.

## 6. Candidate common description and evaluation boundary (not schema)

Illustrative data relationships:
- Source definition: immutable original/source revision, kind and provenance; T11 frame adapter or T15 source span.
- Treatment preset: stable ID/version, bounded operators/parameter vocabulary and typed inputs.
- Instance: unique occurrence ID, pinned source/preset revisions, local overrides, layer/track role, time mapping and lifecycle.
- Layer: ordered visible contribution, mask/composite/bypass and fallback; independent semantic text/caption/HUD plane outside visual history.
- Control binding: named producer + input range/units, bounded map, destination parameter ID and combination/override rule, no arbitrary executable expressions.
- Cue: interval state or discrete action, source-position/time/media/host/manual trigger and replay semantics per T16.
- Presentation policy: player restrictions, host authority, assessment status, neutral fallback and essential equivalents.
- Evaluated snapshot: actual resolved parameters, active occurrences, source frames/spans, time/step, effective policy, errors and output/trace; not the authored record or historical checkpoint.

Compare named references vs copied values. If user renames a label, identity unchanged. If shared definition changes, distinguish editing working master from using pinned version and explicit fork; do not silently mutate approved compositions. If two instances share a motif, they may still differ in phase, local clock and opacity. If two destinations share a control, each resolves through its own map. Parameter linkage is not image layering and must not depend on array ordering. Explicitly reject missing target, unsupported type/unit, ambiguous multiple drivers, invalid references and same-step cycles if binding graph exists. Use bounded acyclic mappings or simple scalar sources first. History only via explicit prior-step relation (T10); no unmarked feedback through parameter expressions. No arbitrary scripts, network fetch or automatically executed import. Authoring/UI/validation detailed in T21.

Evaluation proposal: validate authored references and effective policy -> resolve time/source and active occurrences -> evaluate direct visual/text/controls separately -> optional history update -> ordered composition -> essential text/captions/HUD and player controls -> output/trace. This is a conceptual sequence, not mandatory pass order. Reader presentation is not a texture required to enter image processing. Failure in optional track suppresses that track/uses authorized fallback, not blocks reader or host. Preview vs playback may be different variants and independent state; changes do not overwrite an active host instance. Bind assessment to actual variant/output; T02 governs.

## 7. Worked comparative fixtures (original, not run)

Use original synthetic stills/motifs and text, no media files generated. Durations/test values illustrative only.

| ID | Brief | Smallest model | What would justify more |
| --- | --- | --- | --- |
| CF01 | Reader with optional still | CM1 | If illustrations must change with source, CM3; no graph |
| CF02 | Three independent radial rings | CM2 | Shared field used by multiple consumers might justify a parameter binding, not image graph |
| CF03 | Illustrated courtyard passage TF05 | CM3 | At source anchor 20 show cup regardless of WPM; if fixed narration and concurrent captions needed, CM4 |
| CF04 | Eight-second dream with two stills, optional fragments and sound | CM4 or CM6 | Live user/host-dependent adaptation may justify CM4 over baked clip; branching only if repeated need |
| CF05 | Loading ornament of unknown duration | CM1/CM2 + host stop | CM3 host event association; timeline duration never blocks load |
| CF06 | Mock live frame lens with optional historical effect | CM2 and bounded T10 history | Shared live intermediate with separate transformed outputs may justify small explicit branch; no assumed game integration |
| CF07 | Reused scene and shared control | CM2/CM4 | If reuse/edit burden excessive, explicit definition/instance and parameter linkage; not automatic full graph |

CF07 numeric diagnostic: preset motif rev1, instances A and B have local phase offsets 0 and 30 degrees. Named dimensionless control s=.25, phase rate mapping A=4+8s deg/s=6, B=-4 deg/s constant. At t=2, phases (12,22) deg. B opacity independently maps .2+.8s=.4. Rename s display label without changing logical ID: values remain. Disable A leaves B unchanged; modify A offset only must not edit master or B. Pause B after t=2 and resume at t=5 under T05 convention; B phase remains 22 during pause, then decreases to 14 at t=7. Explicit local time mapping, not inferred from layer order. Example local clip: parent interval [2,6), source trim begins at 10s, rate .5; source time=10+.5*(parentTime-2); parent t=4 -> source 11s; t=6 interval ended. No assumption seek is supported by actual decoder. Reference values hand-derived.

Authoring comparison: represent CF03/CF04 in cue list, layered sheet and conceptual full graph/timeline. Count required authored concepts, references, actions to change illustration/cue, inspection steps to resolve an output, dependencies and unsupported operations. No benchmark values invented. Separate UI effort from evaluation cost. A single graph view does not prove human usability, nor a short manifest agent usability. If CM1–4 express fixtures and edits with explicit authority/trace, defer CM5; if recurring use cases require shared intermediates or arbitrary routing that cannot be represented without duplication/errors, investigate smallest additional relation before whole graph. If fixed clip works equally well with host interruption and accessible source, retain CM6 as rival.

## 8. Candidate comparison checks (not run)

| ID | Check | Expected evidence |
| --- | --- | --- |
| D-T01 | Same still/reader independently and combined | No compulsory renderer or compositor for plain reading; no text dependency for motif |
| D-T02 | Ordered layers and operators, mask/bypass | Explicit draw order and transform order; T08 alpha reference; no invisible rewiring |
| D-T03 | Reuse definition in two occurrences, local override/fork | Stable identity/version, independent state, pinned playback unaffected by unrelated edit |
| D-T04 | Shared scalar control and typed binding CF07 | Values 6/-4 deg/s and opacity .4; labels do not affect identity; no ambiguous drivers |
| D-T05 | Local time/trim/pause | CF07 source and phase oracles; independent local mappings; no implicit global freeze |
| D-T06 | Source-position vs timed cue | TF05 association correct at different reading rates; interval vs event policy explicit |
| D-T07 | Optional graph branch/cycle | If retained, deterministic typed dependencies and common prior-step history; reject same-step cycles; no unnecessary graph requirement |
| D-T08 | Disable/missing track and host stop | Original text/HUD and host authority preserved; explicit diagnostic, neutral fallback, no hidden dependency |
| D-T09 | Authored cue sheet vs offline playback | Fixed scene order/timing comparable; unsupported live behavior explicitly reported; no false interchange fidelity |
| D-T10 | Edit/preview versus active playback | No leakage from uncommitted variant, reset/pinned version and assessment invalidation explicit |
| D-T11 | Save/reload and human/agent inspection | Same references/resolved values/cue order; unsupported operator/version diagnosed; no arbitrary code |
| D-T12 | Compare representations for CF01–CF07 | Record authoring effort/dependency/resource/utility separately; no invented scores or safety/comprehension inference |

D-T checks support E05/E06 and T21/T23/T29, not additional milestones. Apply T02 G01–G12/A-T checks to actual composite and all relevant variants. No unscreened human animation. T19 owns definitive transport tolerance, T20 signal mapping, T21 trace/schema and T22 performance plan. All comparisons not run.

## 9. Source manifest

Official pages consulted through selected excerpts or targeted opens, 2026-12-04:
- https://docs.derivative.ca/Operator_Family ; https://docs.derivative.ca/Terminology ; https://docs.derivative.ca/Time_COMP ; https://docs.derivative.ca/Custom_Parameters ; https://docs.derivative.ca/Clone ; https://derivative.ca/UserGuide/TouchPlayer ; https://derivative.ca/UserGuide/Licensing
- https://files.magicmusicvisuals.com/UsersGuide/Magic_UsersGuide.html (Input Sources, Playlist, Global Parameters); https://magicmusicvisuals.com/features ; https://magicmusicvisuals.com/purchase
- https://natron.readthedocs.io/en/rb-2.5/guide/getstarted-about-mainconcepts.html ; https://natron.readthedocs.io/en/rb-2.6/maintainers/overview.html ; https://natron.readthedocs.io/en/v2.4.2/guide/getstarted-environment-nodes.html ; https://natron.readthedocs.io/en/v2.4.2/devel/groups.html
- https://wiki.synfig.org/ValueNodes ; https://wiki.synfig.org/Layers ; https://www.wiki.synfig.org/Paste_Canvas ; https://www.wiki.synfig.org/Waypoints
- https://opentimelineio.readthedocs.io/en/latest/tutorials/otio-timeline-structure.html ; https://opentimelineio.readthedocs.io/en/latest/tutorials/time-ranges.html ; https://opentimelineio.readthedocs.io/en/v0.18.1/tutorials/feature-matrix.html
- Pinned Natron, Synfig, OTIO sources and licenses in section 3; Hydra [T10](../T10-temporal-feedback/README.md) retained (not new audit).

## 10. Closure

Strong documentary/source findings: image routing, temporal placement, parameter binding, source association and occurrence identity are distinct relationships; layer stacks can coexist with typed parameter links; reusable definitions need not imply shared runtime state; authoring/preview and playback can be separate; editorial interchange does not define actual effect execution. Moderate hypothesis: optional layered stacks + source/time/event cue lists cover most initial RReverie uses without a full editor graph, with standalone/plain and offline playback retained. Unestablished: actual authoring friction, performance, host compatibility, media interchange fidelity and accessibility. Three newly pinned code studies plus Hydra evidence carried forward; TouchDesigner/Magic documentation only, no full vendor terms, complete dependency audit or product execution. Six models, seven comparative fixtures, twelve candidate checks. No final architecture or implementation authorized. Next **T19 — Timing and transport**.
