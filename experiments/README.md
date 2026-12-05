# Experimental program

All experiments are candidates, not implemented, scheduled or approved. Prefer tiny independent, inspectable labs over a monolithic demo. Use synthetic or explicitly cleared media fixtures.

| ID | Trial | Minimum fixture | Evidence / acceptance question |
| --- | --- | --- | --- |
| E01 | Radial synthesis | Layered geometric pattern with variable symmetry and rotation | Does the pattern preserve intended symmetry at multiple segment counts, aspect ratios and time samples? Can a still frame be recreated? |
| E02 | Image kaleidoscope | Asymmetric test chart, still image, optional short clip | Are mirror seams, aspect correction, crop, center and source sampling predictable? Can the same transform accept distinct source types? |
| E03 | Visual feedback | Simple shape with bounded persistence and transform | Can it reset, replay and avoid unbounded growth? What happens at different frame rates and after seek? |
| E04 | Text sequencer | Short original paragraph, punctuation, long words, optional multilingual fixtures | Does the sequence reconstruct the original, pause/resume/rewind correctly, and offer conventional reading? Compare word and phrase presentation. |
| E05 | Modulation | Known periodic control signal and optional audio fixture | Can cue timing be measured, reproduced and synchronized independent of rendering rate? |
| E06 | Composition | Short authored dream or loading sequence combining stills, a pattern, text and optional sound | Can each track be disabled without breaking the other tracks? Can reduced-motion/static mode preserve meaning? |

See [scenario matrix](SCENARIO_MATRIX.md) for 14 candidate fixtures, observable outcomes and failure conditions. The matrix supplements rather than replaces E01–E06. [E04 text sequencer draft](E04_TEXT_SEQUENCER_DRAFT.md) now specifies the source passage and TF01–TF09 comparisons for S05–S07; no execution authorized. [E05 modulation draft](E05_MODULATION_DRAFT.md) specifies AF01–AF06 and S08; [E06 composition draft](E06_COMPOSITION_DRAFT.md) specifies combined S07/S09–S14 comparisons. All drafts remain not run and not authorized. [T29 complete experimental specification](SPECIFICATION.md) now controls common fixtures, planned commands, tolerances and execution boundaries, with [E01–E03 visual specification](E01_E03_VISUAL_SPEC.md) and [traceability](TRACEABILITY.md) covering all 14 scenarios and 270 candidate check IDs. Earlier drafts are incorporated with T29 refinements. No actual runnable tests or fixture files exist yet; no execution authorized.

## Common experiment record

Record hypothesis, fixture source/license, parameter values, seed, software versions, target backend, clock/step size, steps to reproduce, expected outcome, observed outcome, screenshots or short clips, timings, limitations, and verdict (pass/fail/inconclusive). Human subjective observations and automated checks are distinct evidence.

Tests should include non-square outputs, missing assets, invalid inputs, pause/seek, large or tiny values, deterministic reset where applicable, and disabled effects. A failure is useful research. Do not declare performance or photosensitivity compliance from a single visual check.

## Candidate laboratory direction

A dependency-light local browser lab (Canvas for straightforward drawing, WebGL where needed) may provide a quick comparison surface. Keep an explicit clock and isolated text/visual tracks. A no-build prototype is attractive but unselected; alternatives can be evaluated before implementation. A production editor, node graph, game adapter and export pipeline are out of scope for the founding pass.
