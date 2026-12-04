# T06 — Generative geometry and ornament tools

2026-12-04 | Phase B | COMPLETE (source and documentation research) | [Roadmap](../../ROADMAP.md)

## 1. Question and method

How do existing creative-coding and vector tools represent reusable geometry, transforms, layered drawing, variation and export? Which approaches are worth comparing for E01 without adopting a production renderer? T05 defines mathematical oracles; T03 supplies motif hypotheses; T02 supplies accessibility constraints.

Four projects were inspected at exact Git commits through GitHub (branch snapshots, not necessarily released packages). Official API documentation was separately searched. Source paths and observed symbols are recorded below. No packages installed, code executed, assets imported, performance measured, or dependency selected. A fifth baseline, direct browser SVG/Canvas, is a proposed comparison rather than a fifth audited project.

## 2. Pinned repository inventory

| Project | Revision | Repository license evidence | Dependency implications |
| --- | --- | --- | --- |
| p5.js | [f07abf5](https://github.com/processing/p5.js/tree/f07abf5a2b0a2e4b91fb8c0ef5c907d5371370dc) (main; 2026-12-02) | license.txt is LGPL 2.1; package.json identifies 2.4.0 and LGPL-2.1 | Browser JS library, multiple dependencies in manifest; node export exists in manifest, not tested. Distribution and modification obligations need review; do not assume bundling is unrestricted. |
| Processing 4 | [fed1d3a](https://github.com/processing/processing4/tree/fed1d3adc613ff3a6d690f553dac59bd5a50faaa) (main; 2026-11-30) | LICENSE.md distinguishes GPL v2 project components from LGPL core; core/LICENSE.md is LGPL 2.1; SVG library folder has Apache 2.0 license document | Java runtime/core; different renderers have different dependencies. SVG code imports Apache Batik. Scope of individual component notices and bundled dependencies must be audited separately. |
| Paper.js | [0d1446a](https://github.com/paperjs/paper.js/tree/0d1446a1bb040e3c87533b28bcc384d87663587b) (develop; 2026-11-04) | LICENSE.txt MIT; package.json 0.17.0, MIT | Retained vector scene graph backed by canvas; Node/canvas-related manifest entries, headless environment not verified. |
| Two.js | [edd95a9](https://github.com/jonobr1/two.js/tree/edd95a9d6f1ed62d0147777fc9b2922725cf2323) (main; 2026-09-12) | LICENSE MIT | SVG, Canvas and WebGL rendering alternatives; official repository documentation describes Node Canvas for headless use. Package manifest not retrieved in this pass (tool call limit); transitive dependencies unverified. |

License observations are limited to inspected files, not legal clearance or complete dependency/SBOM review. Record actual release/version and notices before adopting any component. No claim that every repository file shares its top-level license.

## 3. Source findings

### A. Processing 4 — drawing context and shape representation

Pinned files:
- [core/src/processing/core/PGraphics.java](https://github.com/processing/processing4/blob/fed1d3adc613ff3a6d690f553dac59bd5a50faaa/core/src/processing/core/PGraphics.java#L5273-L5312): push() stores both style and matrix; pop() restores both. Base beginDraw/endDraw appear at L875/L892; concrete renderer behavior is not established by the base methods alone.
- [core/src/processing/core/PShape.java](https://github.com/processing/processing4/blob/fed1d3adc613ff3a6d690f553dac59bd5a50faaa/core/src/processing/core/PShape.java#L2156): addChild overloads support retained shape hierarchies; applyMatrix overloads around L3400. This is useful evidence that immediate drawing and reusable geometry can coexist, not that shape instancing is equivalent to Paper symbols.
- [java/libraries/svg/src/processing/svg/PGraphicsSVG.java](https://github.com/processing/processing4/blob/fed1d3adc613ff3a6d690f553dac59bd5a50faaa/java/libraries/svg/src/processing/svg/PGraphicsSVG.java#L78-L130): PGraphicsSVG extends PGraphicsJava2D; beginDraw constructs a DOM/Batik SVG drawing target, resets matrix and pushes it. endDraw pops matrix, handles file or stream output and frame-based filenames. SVG is a separate renderer, not a magical conversion of rendered pixels into editable paths.

Official PGraphics and beginRecord/SVG docs describe separate buffers and drawing recording for SVG/PDF. Candidate lesson: define a reusable drawing operation taking an explicit context, so preview and export can consume the same geometry. Use style/transform scope to avoid leaking one ring's settings into the next. Separate offscreen rendering from authoring layers. A Java dependency is not inherently necessary for RReverie's geometry; compare Processing as a reference and possible desktop lab.

### B. p5.js — approachable procedural drawing and explicit state reset

Pinned files:
- [src/core/transform.js](https://github.com/processing/p5.js/blob/f07abf5a2b0a2e4b91fb8c0ef5c907d5371370dc/src/core/transform.js#L1995): push/pop delegate to renderer (L1995–1996 and L2264–2265); applyMatrix at L214. Docs describe local style/transform scopes.
- [src/core/p5.Graphics.js](https://github.com/processing/p5.js/blob/f07abf5a2b0a2e4b91fb8c0ef5c907d5371370dc/src/core/p5.Graphics.js#L232-L237): reset() resets the matrix and updates the 3D renderer when applicable. It is not equivalent to erasing buffer contents or resetting authored state. Docs distinguish main canvas automatic transform resets from graphics-buffer behavior.
- [src/math/random.js](https://github.com/processing/p5.js/blob/f07abf5a2b0a2e4b91fb8c0ef5c907d5371370dc/src/math/random.js#L10-L32): seeded randomness uses an instance-state linear congruential generator; each call advances state. randomSeed at L75, random uses generator at L279. Same seed and same sequence of calls can reproduce numbers, but inserting another call changes later values; T05's stable per-instance identity requires more than global seeding.

Official API documentation identifies createGraphics as an offscreen drawing buffer, saveCanvas as image export, and instance mode for separate sketches. Do not conflate p5 graphics buffers with independent animation clocks, nor image export with vector export. No SVG authoring/export extension audited. Native Canvas/SVG or a library could supply that separately.

Candidate lesson: approachable immediate-mode drawing is a strong lab hypothesis, but the project must own explicit authored parameters, time and variation identity outside the draw callback. Do not make frameCount or a global random stream the persistent representation.

### C. Paper.js — shared definitions, retained objects and real vector export

Pinned files:
- [src/item/SymbolDefinition.js](https://github.com/paperjs/paper.js/blob/0d1446a1bb040e3c87533b28bcc384d87663587b/src/item/SymbolDefinition.js#L120-L122): place(position) creates SymbolItem referencing the definition.
- [src/item/SymbolItem.js](https://github.com/paperjs/paper.js/blob/0d1446a1bb040e3c87533b28bcc384d87663587b/src/item/SymbolItem.js#L100-L165): setDefinition changes reference; bounds and hit testing delegate to definition item; _draw draws the shared definition without updating its global matrix. embed() is documented as replacing an instance with a transformed copy, allowing a divergent object rather than modifying the shared symbol.
- [src/svg/SvgExport.js](https://github.com/paperjs/paper.js/blob/0d1446a1bb040e3c87533b28bcc384d87663587b/src/svg/SvgExport.js#L257-L276): exportSymbolItem obtains/creates a symbol definition, exports its content, and emits a use element with reference and transform-related attributes. Export therefore can preserve reusable motif relationships in SVG, rather than only flattening copies.

Official docs describe Project, Layer, SymbolDefinition and SymbolItem, SVG export options and hit testing. This is the strongest direct precedent in this pass for motif inheritance (T03 V14) and editable ornament. A shared definition should have an explicit fork/detach operation. Retained geometry offers selection, hit-testing and persistent transforms; it also requires lifecycle management and limits on scene complexity. SVG import/export fidelity, filters, masks, raster content, fonts, and reflection edge cases not tested. A full vector editor is not needed for the first experiment.

### D. Two.js — common scene API across render targets

Pinned files:
- [src/two.js](https://github.com/jonobr1/two.js/blob/edd95a9d6f1ed62d0147777fc9b2922725cf2323/src/two.js#L217): constructs selected renderer; L265 assigns renderer.scene. update() around L570–597 uses performance.now(), calculates timeDelta, resizes if needed, emits update and renders. render() around L605–607 delegates to renderer and advances frame count. Thus a scene API and explicit render call coexist with a real-time update loop; neither guarantees deterministic animation unless authored time is controlled.
- [src/group.js](https://github.com/jonobr1/two.js/blob/edd95a9d6f1ed62d0147777fc9b2922725cf2323/src/group.js): group implementation inspected; child insertion around L842 and parent additions/subtractions around L1380–1394.
- [src/renderers/svg.js](https://github.com/jonobr1/two.js/blob/edd95a9d6f1ed62d0147777fc9b2922725cf2323/src/renderers/svg.js#L1248): renderer entry point updates SVG definitions. Canvas and WebGL paths confirmed present in tree, but not audited in depth.

Official documentation describes SVG, Canvas2D and WebGL renderer options and SVG interpretation/import limitations. Candidate lesson: a renderer-neutral scene representation is plausible without identical output across backends. Compare only actual supported operators; do not promise backend parity, runtime switching, or headless support without testing. A group is not necessarily a shared motif definition or separate clock.

## 4. Comparative capability matrix

E = implementation evidence for representative path; D = official docs; P = project-owned design required; U = unverified. These labels are not quality scores.

| Capability | Processing | p5.js | Paper.js | Two.js | Direct SVG/Canvas baseline |
| --- | --- | --- | --- | --- | --- |
| Scoped transforms | E push/pop | E delegates, D semantics | E per-symbol matrix | E group/scene structure, detailed transforms U | P save/restore or nested groups |
| Reusable motifs | E PShape hierarchy, instancing semantics U | P reusable drawing functions/data | E shared symbol and detach path | E groups, shared definitions U | P SVG defs/use or path cache |
| Independent authoring layers | D PGraphics buffers | D graphics buffers | D Layer | E group hierarchy | P groups or buffers |
| Independent phase / seek | P | P | P | P; E real-time update exists | P |
| Stable instance randomness | P | E seeded stream, keyed variation P | P | P | P |
| Vector still export | E SVG renderer, D recording | U in core, D raster save | E symbol export | D SVG target, serialization fidelity U | P serialize SVG |
| Raster preview | D | D | D | D Canvas/WebGL | P native Canvas |
| Human selection/editing | P | P | D hit testing, E symbol hit delegation | P editor; hit behavior U | P |
| Agent-readable authored format | P | P | P; library scene serialization is not domain contract | P | P |
| Motion and screening policy | P | P | P | P | P |

No tested speed, memory, portability or accessibility winner. API versions on public docs may differ from pinned branch; source evidence takes precedence for exact claims.

## 5. Design comparison: immediate versus retained versus hybrid

Immediate drawing redraws from parameters each evaluation. It is convenient for procedural patterns, direct frame evaluation and mathematical invariants. Individual rendered shapes are not automatically selectable persistent objects. Retained drawing stores objects with transforms and style, which aids selection and reusable definitions but adds mutation, identity and lifecycle concerns.

A hybrid approach would store only the authored motif and layer description and derive renderable instances from it. Either an immediate renderer or a retained library may consume that description. The author does not need to manage every repeated petal as a persistent independent object unless deliberately overriding one. Library objects can be a derived cache, not the sole saved state.

Candidate domain vocabulary (not schema): motif definition ID and revision, shape or path, local anchor, style/palette roles; layer ID, motif reference, arrangement and mask, center/radii, symmetry, orientation, local clock, opacity and order; variation mode, stable seed/ID, resolved per-instance overrides; output settings, review state and provenance. Define explicit shared edit, fork/detach, and layer override semantics. A change to shared geometry propagates only to live references in an authored working version; reviewed/exported versions remain pinned. T05 math remains independent of API coordinate conventions. T19 studies time and T21 authoring contracts in depth.

A useful distinction: a composition layer is a semantic group of related material. It need not allocate its own full-resolution texture; allocate offscreen buffers only for operations requiring isolation or history. Scope styles/transforms explicitly. Treat drawing state, pixel contents, authored state and time state as different reset domains. Text and game state remain external to geometry.

## 6. Static export policy and limits

Compare three outputs: editable motif SVG (vector paths/definitions), a composition snapshot SVG where supported, and raster PNG of a resolved frame. Preserve source manifest and time separately. SVG is not a general representation of arbitrary shader, feedback or video effects; unsupported effects must be explicitly rasterized or rejected, not silently omitted. Distinguish vector export from screenshot and distinguish still export from editable project serialization. Compare a reimport using object/transform invariants and then visual output, not byte equality. No actual export tested. The direct SVG baseline should use original synthetic motifs only; external SVG import/security is T11.

## 7. Proposed comparisons for E01

All eight fixtures below are specifications, not performed trials. Use identical synthetic geometry, T05 conventions and Q-T oracles; no package installation or renderer selection. Apply T02 neutral preview and offscreen analysis, no human exposure to unreviewed patterns.

| ID | Task | Rival comparison / acceptance evidence |
| --- | --- | --- |
| G-T01 | One asymmetric stamp, C6 and D6 | Immediate draw vs retained objects; verify 6/12 transformations, orientation and seam policy against Q-T02/Q-T03. |
| G-T02 | Edit central motif shared by three rings | Shared definition vs regenerated instances; record edited author fields, affected references, fork one instance; no unintended mutations. |
| G-T03 | Change phase independently, pause one ring, seek reference time | Explicit local time in immediate/retained approaches; compare T05 analytic phase tuples, no frame-rate dependence for stateless geometry. |
| G-T04 | Reorder layers, insert an unrelated motif, replay seed | Sequential seeded stream vs stable keyed instance variation; record any changed variants; exact-symmetry mode preserves orbit. |
| G-T05 | Render radial geometry across square/wide/tall outputs | Compare coordinate transforms, clipping and fill rules, screen positions; report aliasing and differences, not claimed parity. |
| G-T06 | Export original vector ornament and raster reference | Compare SVG definition/reference preservation, transforms and bounds with PNG snapshot; unsupported effect explicitly reported. |
| G-T07 | Neutral preview, disable layer/motion, reset, invalid input | Separate transform, pixel, timeline and authored-state resets; stop works and no residual previous imagery unless requested. |
| G-T08 | Human/agent authoring equivalence (technical specification) | Same authored description through UI and agent input; validate stable IDs, units, source provenance, reload and reference time; do not claim UI usability before testing. |

Record number of authored fields, generated items, draw calls or buffers where measurable, setup/dependency burden, edit propagation, export fidelity, time/space cost in selected environment, failure recovery, resolved transforms and visual assessment status. No target throughput or numeric budget assumed here. A simpler approach passes if it covers S01/S02/Q-T01–Q-T12 without unsupported complexity. If direct browser APIs suffice, adoption of a library may be unnecessary; if shared path editing/export are costly, Paper-style retained definitions may justify use. T22/T30 decide runtime architecture later.

## 8. Source manifest

Pinned source paths above are primary implementation evidence, inspected on 2026-12-04 through GitHub. License documents and package manifests reviewed as described in section 2; not all files or dependencies audited. Public documentation accessed separately via web search results (some excerpts only):

- https://p5js.org/reference/ — API inventory.
- https://p5js.org/reference/p5/push/ — scoped transforms/styles.
- https://p5js.org/reference/p5/createGraphics/ — buffers.
- https://p5js.org/reference/p5.Graphics/reset/ — reset behavior.
- https://processing.org/reference/PGraphics — context.
- https://www.processing.org/reference/beginRecord_ — vector recording.
- https://processing.org/reference/libraries/svg/ — SVG library workflow.
- https://paperjs.org/reference/symboldefinition/ — shared definitions.
- https://paperjs.org/reference/symbolitem/ — instances.
- https://paperjs.org/reference/project/ — SVG/project behavior.
- https://paperjs.org/reference/layer/ — layer model.
- https://two.js.org/ — renderer options.
- https://two.js.org/docs — renderer configuration and SVG interpretation.
- https://github.com/jonobr1/two.js — repository documentation including headless example.
- T05 M07 W3C SVG coordinate reference — prior study, not new source audit.

## 9. Findings and closure

High confidence: the inspected implementations distinguish transform scope from persistent authored representation; Paper.js explicitly implements shared geometry references and SVG symbol export; p5 seeded stream is call-order-sensitive; Two.js default update uses elapsed wall-clock measurements; Processing SVG is a distinct drawing target. Moderate design hypothesis: a compact renderer-neutral authored motif/layer description and derived instances can serve both human and agent workflows. Unestablished: renderer parity, whether a library is necessary, performance, full dependency/license compatibility, effect safety and artist preference.

T06 delivers four pinned source comparisons, license evidence with limits, vector/raster and authoring analysis, independent layer/time policy, static export alternatives and eight candidate tests. No experiments run. T07 should examine actual image sampling algorithms and media transformations, not assume these vector abstractions cover them. T12 and T29 consolidate fixtures. Disposition COMPLETE for bounded research. Next: T07 — Image and video kaleidoscope algorithms.
