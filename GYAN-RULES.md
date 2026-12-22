# Rules for updating the Gyan reports in this repo

Read this before changing anything under `tech/`, `nontech/` or `learn/`.

## Fixed addresses (never change them)

| Page | Path | Live link |
|---|---|---|
| Tech report | `tech/index.html` (+ `tech/img/`) | https://latestnews6769.github.io/News/tech/ |
| Non-tech report | `nontech/index.html` (+ `nontech/img/`, `nontech/maps.js`) | https://latestnews6769.github.io/News/nontech/ |
| Home (goal, streak, continue, backup) | `learn/index.html` | https://latestnews6769.github.io/News/learn/ |
| Detailed progress | `learn/progress.html` (+ `learn/gyan.js`) | https://latestnews6769.github.io/News/learn/progress.html |

- A new edition **overwrites** `tech/index.html` / `nontech/index.html` in place. Never create a new folder with a new name for an edition.
- The old folders `37085277-…/` and `d1229708-…/` only redirect to the fixed paths. Keep them.
- Tech subjects (System Design, Python, C#, Design Patterns, Machine Learning, DSA, Kafka, Cassandra, Docker, Claude) go to `tech/`.
  Non-tech subjects (History, Geography, Countries, Science, English, GK, Current affairs, Today in History, Stotras, Bhaktamar, Puranas, Dharam) go to `nontech/`.
- The weekly Hindi newspaper (`index.html`, `reports.html`, `gyan.html`, `archive/`, `pdf/`) is separate. Its sync must never delete or change `tech/`, `nontech/`, `learn/` or the two redirect folders.

## Build each new edition from the current page

Use the current `tech/index.html` / `nontech/index.html` as the template. Change only the content (panes, articles, front-page index, summary/revise data). Keep every script and style block, in particular these marked blocks just before `</body>` — copy them byte for byte:

`<!--HOMEBTN-->` (🏠 icon in the top bar → learn/), `<!--GYANSYNC-->` (in <head>: GitHub progress sync), `<!--QCHECK-->` (quick check at the end of each topic), `<!--PGUPDN-->` (page up / page down buttons), `<!--SDALL-->` (tech only: "System Design · all topics" page, pane `sdall`), `<!--ALLTOPICS-->` ("All topics" page, pane `allt`, in both reports), `<!--ACTIVITY-->` (reading time per day, daily goal + streak chip), `<!--SIDEDOCK-->` (the grouped side tools), `<!--RPFLOAT-->` (both reports: highlights & comments panel as a floating window), `<!--IDXTICK-->` (both reports: green read ticks in the front-page index and ☰ menu), plus the `/*RSTAT*/` timer and % read pills, the highlighter, collapse, full forms, English toggle, top bar, ☰ menu, solo topic view and right-hand panel.

Content rules the reader asked for:
- No category/kicker line above topic titles in the tech report (`<div class="kicker">…</div>` is not used in tech articles).
- Headings in English only where they were changed: "Glossary" (not "Glossary · शब्दावली").
- Keep article ids and each read tick's `data-pdf` stable for carried-over topics, so ticks, highlights, reading time and quick-check scores stay attached.
- Every article: `<article class="wrap story …" id="…">` with a `<header>` holding the `<h2>` (with `<span class="sdn">N.M</span>`) and the read tick `<label class="rd" data-pdf="…">`.
- In `tech/`, the pane `sdall` stays first in the Tech group (`GROUPS`, `PN`, `NAME`, `PNAME` maps) and the front-page index keeps its "System Design — all N topics →" link (update N).

## Saved progress (browser storage, same site)

`tg-read-v1` ticks · `tg-time-v1` seconds per topic · `tg-day-v1` reading per day · `tg-done-v1` tick day + report · `tg-qc-v1` quick-check scores · `tg-goal-v1` daily goal · `tg-hl-v1` highlights · `tg-dock-v1` side tools · `tg-rp-geo-v1` highlights panel place and size. Never rename these keys.

## Long guides load on demand (LAZYBODY)
- Python and the C# sections (csb, cv2, cv3, csa, cv5, cv6, csl, csd, cst, csy, csm, csp, csh) keep each guide's text in `tech/g/<section>.json` (article id → body HTML).
- In the page the article has `<div class="body" data-lazy="<section>"></div>` and `data-words="N"` on the `<article>` (used for reading-time estimates).
- The `<!--LAZYBODY-->` style + script (marked `/*LAZYBODY*/`) loads a body when it comes near the screen and fires a `tg-lazy` event; quick checks and highlights listen for it. Copy it byte-for-byte into future editions.
- Article ids must stay unique across the whole page (the C# “Comparers” guide is `csl01` because `cl01` is Claude & AI).

## Source links are icons
- In each article's `.src` line, the PDF link is `<a class="ico" title="PDF" …>📄</a>` and the folder link is `<a class="ico" title="Folder" …>📁</a>` — no "Open original PDF ↗" / "Open folder ↗" text. Style block marked `/*SRCICO*/`.

## Search (GSEARCH)
- `<!--GSEARCH-->` block (style + script marked `/*GSEARCH*/`, source in `tools/search_block.html`) sits just before `</body>` in tech, nontech and learn/index.html. Copy it byte-for-byte.
- The index is `/search.json`, built by `python3 tools/build_search.py` from both reports (including the lazy `tech/g/*.json` bodies). **Re-run it after every edition** and commit `search.json` together with the pages.
- Search is phonetic: Hindi/Sanskrit words are found from English letters (the `PHONETIC` part of the block). The All topics search box uses it too, through `window.tgPhon`.

## Per-paragraph English (`<!--ENGPARA-->`)
- History and Geography only. The script adds a small "English ▼ / ▲" button to every paragraph, list item, table, figure and box that has a `.en` part, so one paragraph's English can be opened and minimised. The chapter-wide `.entg` button still works. Keep the block byte-for-byte, after `ENGTOGGLE`.
- Every new History/Geography paragraph needs its own `<span class="en" lang="en">` straight after the `<p>`.
- NCERT chapters are written in our own words from both the Hindi and the English book; never paste the book's text.

## English is a fixed list (EWSTATIC)
- The English section (`nontech/`, pane `ew`) is complete: 250 words in 50 sets of 5 (5.1–5.50). **Do not add, drop or renumber words in a new edition**, and do not mark sets "New" or "Carried over". Copy the whole pane as it is, ticked or not, unless the reader asks for a change.
- Sets 5.1–5.14 keep their old ids (`ew-d1`…`ew-d7`, `ew-2-1`…`ew-2-7`); 5.15–5.50 are `ew-s15`…`ew-s50` with `data-pdf="ew-set:ew-sNN"`. Never change these.
- The `<!--EWSTATIC-->` block at the top of the pane holds the extra tag colours, the study plan and the A–Z list.

## Countries: detailed format (`/*CTYDG*/`)
- Nepal (`cty-np`) is the model for a detailed country page: fact tiles, maps, then 20 numbered parts (how to study, identity, geography, history, people, society, government, politics, economy, trade and routes, culture, India ties, side by side with India, world, today, extra, mix-ups, revise, exam practice, sources).
- **Two languages**: Hindi by default, with the `.cylang` हिंदी / English switch. Headings above the switch (section, country name) stay in English. Each language is a full `<div class="body" data-cl="hi|en">` with the same parts in the same order, and the `/*CTYLANG*/` script goes right after `</article>`. The English map box takes `data-lang="en"`; add the country's labels to `EN` in `nontech/maps.js`.
- The `/*CTYDG*/` style block just before the `cty-np` article holds the diagram classes (`cyflow` flow, `cytl` timeline, `cyblk` blocks, `cybar` bars, `cycomp` neighbours, `cygov` government, `cybal` balance). Copy it byte-for-byte and reuse it for other countries.
- Check leaders, elections, money figures and other recent facts on the web and list the pages in the sources part.

## Puranas text
- `pb9`–`pb28` (Padma Purana Bhasha, parva 21–123) keep their text in `nontech/g/<article id>.json` and load through `LAZYBODY` when opened. Keep those files next to the page.
- Only publish a Purana's text when the translator and date show it is out of copyright (Pt. Daulatram, 18th century, is).
