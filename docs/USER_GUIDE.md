# RReverie user guide

One page, four things: **look, transform, read, save**. This is a research prototype — **not safety certified**, no accessibility or comprehension claims. Everything runs offline in one file; nothing is uploaded.

## Open it

Double-click `prototype/index.html` (any modern browser; tested in Chrome on Windows). No install, no server.

## The warning (once per visit)

Live patterns stay off until you click **"I understand — enable live display this session"**. This resets every visit and is never saved into your files. Before acknowledging you can still: sketch a single motif, read plain text, see numeric diagnostics, and export files.

## Four workspaces

1. **Mandala — author radial art.** Add up to 16 layers; each has a shape (triangle, petal, polygon, disk, annulus, rosette), repeats 1–12, mirrored or cyclic symmetry, colours, size/centre. "Apply layer parameters" commits. The big stage shows the *full* pattern; motion only runs while the visual clock runs (Run/Pause buttons in "Presentation transport"), and **Stop all** or **Esc** stops and hides everything. "Export full SVG" downloads the artwork for offline use.
2. **Kaleidoscope — transform an image.** Load a local PNG (≤8 MiB) or use the built-in reference chart; tune symmetry, repeats, phase, zoom, source/output centres. The stage shows the transformed picture; "Export static PNG" downloads it.
3. **Reader — read text your way.** Paste a passage, **Apply text**. Conventional = normal text. Manual = step through words/phrases/sentences yourself. Timed = press **Play**; words advance at your words-per-minute with an optional hold at sentence ends. Pause/Restart anytime; the full text is always one click away.
4. **Composition — link text to visuals.** Move to a word, choose a visual target (a mandala layer or the image lens), "Associate at anchor". When timed reading reaches that word, the stage shows the linked visual with the current text on a readable backplate.

## Sound (optional, session-only)

Attach an MP3/WAV/OGG (≤32 MiB) in "Audio (local file)". It plays **only while timed reading plays** — never autoplays, never loops; Pause/Stop stop it. Volume and mute are session preferences.

## Save your work

- **Save project / Open project** — authored parameters and text as JSON; media files are referenced, not embedded (relink after loading).
- **Save package** — one self-contained `rreverie.package/1` JSON: the project, your media embedded where available, the rendered artwork, and a manifest. Another program could consume this later. **Open package** restores it fully.
- **Open operations file** — an optional JSON batch of edits (`rreverie.operations/1`), applied all-or-nothing; intended for scripted/agent editing but usable by anyone. Ask your assistant for an example file, or see the agent guide.
- Imported media (images/video/audio) stay in the page session; reloading loses them unless embedded in a package.

## What this is NOT

- Not safety certified: patterns have not been assessed for photosensitivity or accessibility. Stop if uncomfortable.
- No reading-comprehension or clinical claim of any kind.
- Not production software; the maths behind it is separately test-verified, the display is an unassessed research preview.
