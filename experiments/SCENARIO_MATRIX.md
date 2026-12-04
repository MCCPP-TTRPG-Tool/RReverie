# Scenario matrix — founding fixtures

2026-12-04 | Candidate scenarios only; none executed.

Purpose: compare instruments and project shapes without requiring an integrated engine. The fixtures are synthetic or owner-cleared; no asset files are included. Proposed durations, rates and budgets are test inputs, not production targets. See [Pass II](../docs/FOUNDING_PASS_II.md) and the [experiment queue](README.md).

| ID | Fixture and action | Observable success | Failure signal |
| --- | --- | --- | --- |
| S01 / E01 | Static asymmetric motif; compare rotational and reflected symmetry; vary center and sector count | Intentional repeats and seams; frame can be revisited | Unexplained seams, inverted settings, hidden randomness |
| S02 / E01 | Three rings with independent phase; stop middle ring | Only intended ring stops; others advance | One global phase forces all layers to stop |
| S03 / E02 | Asymmetric synthetic chart on square, wide and tall surfaces; switch from still to short clip | Documented aspect/crop behavior; source types remain distinguishable | Stretching, invalid samples or broken media switch |
| S04 / E03 | Bounded feedback sequence; restart, seek and interrupt | Repeatable reset; seek exact or explicitly unsupported | Old history leaks into reset; purported seek produces unrelated state |
| S05 / E04 | Original 120-word passage, punctuation, long words; compare 120/240/360 nominal WPM and phrase mode | All text traceable to source spans; elapsed time and actual rate logged | Silent omission, duplicated tokens in reading mode, incorrect progress |
| S06 / E04 | Pause midway, step back, change WPM, switch to conventional text, resume | Position preserved within declared granularity; pause does not consume words | Passage skipped or lost; controls force restart |
| S07 / E04, E06 | Same passage over blank, still image, restrained pattern and clip | Independent text/visual settings; contrast and human readability recorded separately | Motion cannot be disabled or text becomes unreadable |
| S08 / E05 | Known periodic input and cue schedule; run with unequal render-step sequences | Cue timing measured; discrepancies bounded by declared tolerance | Cumulative drift or lost cues not reported |
| S09 / E06 | Mock load completes early, on time or late; lore unfinished | Exit promptly on host event; text accessible afterward | Animation or reader blocks loading completion |
| S10 / E06 | Authored dream with two image sources, optional text and sound | Disable each track; interrupt and resume only as policy allows | Missing source or disabled track prevents completion |
| S11 / E06 | Mock live frame, host condition parameters; effect overlaps with second effect | Host can stop effect; essential HUD independent; user cap respected | Stuck effect, HUD distortion or unbounded composition |
| S12 / E06 | Missing asset, invalid reference, unsupported media, unavailable render surface | Explicit diagnostic and appropriate fallback; original text remains available | Crash, silent substitution, blocked host |
| S13 / cross-cutting | Save and reload a variant; render reference times under same configuration | Parameters and logical cue order restored; differences explained | Hidden state or changed defaults prevent reproduction |
| S14 / cross-cutting | Static/reduced motion mode during every applicable scenario | Meaning and game consequences preserved; user settings take precedence | Essential content or gameplay state depends on effect intensity |

## Comparison procedure

Begin with the smallest applicable instrument. For a combined case, compare independent tools with a minimal compositor/player before adding a graph. Record implementation effort, dependencies, required abstractions, setup friction, time to create a variant, reproducibility, performance and failure recovery. Offline exported media is a rival for fixed sequences, not a solution for every live effect.

For text trials, ask the owner to evaluate ease of use, comfort and comprehension with voluntary reading; do not infer a medical or psychometric result from one participant or one passage. For visual trials, do not deliberately produce hazardous flashing for a human observer. Evaluate output-level risks in a controlled manner and record unresolved safety limits.

## Evidence trace proposal

A test report should include fixture ID, source and license, composition or preset version, resolved parameters and units, clock mode, requested and actual cue times, media state, fallback/interrupt events, environment, seed if used, screenshots and/or trace, human observations where appropriate, and verdict. This is a report checklist, not a binding serialization contract.

Record PASS, FAIL, or INCONCLUSIVE with the reason. No scenario is currently approved or run. The owner may select, replace, or ignore these candidates in the first assignment.
