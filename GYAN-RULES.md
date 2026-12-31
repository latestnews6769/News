# Rules for updating the Gyan reports in this repo

Read this before changing anything under `tech/`, `nontech/`, `spiritual/` or `learn/`.

## Fixed addresses (never change them)

| Page | Path | Live link |
|---|---|---|
| Tech report | `tech/index.html` (+ `tech/img/`) | https://latestnews6769.github.io/News/tech/ |
| Non-tech report | `nontech/index.html` (+ `nontech/img/`, `nontech/maps.js`) | https://latestnews6769.github.io/News/nontech/ |
| Spiritual report | `spiritual/index.html` (+ `spiritual/g/`) | https://latestnews6769.github.io/News/spiritual/ |
| Home (goal, streak, continue, backup) | `learn/index.html` | https://latestnews6769.github.io/News/learn/ |
| Detailed progress | `learn/progress.html` (+ `learn/gyan.js`) | https://latestnews6769.github.io/News/learn/progress.html |

- A new edition **overwrites** `tech/index.html` / `nontech/index.html` in place. Never create a new folder with a new name for an edition.
- The old folders `37085277-…/` and `d1229708-…/` only redirect to the fixed paths. Keep them.
- Tech subjects (System Design, Python, C#, Design Patterns, Machine Learning, DSA, Kafka, Cassandra, Docker, Claude) go to `tech/`.
  Non-tech subjects (History, Geography, Countries, Science, English, GK, Current affairs, Today in History) go to `nontech/`.
  Spiritual subjects (Stotras, Bhaktamar, Puranas, Dharam) go to `spiritual/`, never to `nontech/`.
- The weekly Hindi newspaper (`index.html`, `reports.html`, `gyan.html`, `archive/`, `pdf/`) is separate. Its sync must never delete or change `tech/`, `nontech/`, `spiritual/`, `learn/` or the two redirect folders.

## Build each new edition from the current page

Use the current `tech/index.html` / `nontech/index.html` as the template. Change only the content (panes, articles, front-page index, summary/revise data). Keep every script and style block, in particular these marked blocks just before `</body>` — copy them byte for byte:

`<!--HOMEBTN-->` (🏠 icon in the top bar → learn/), `<!--GYANSYNC-->` (in <head>: GitHub progress sync), `<!--QCHECK-->` (quick check at the end of each topic), `<!--PGUPDN-->` (page up / page down buttons), `<!--SDALL-->` (tech only: "System Design · all topics" page, pane `sdall`), `<!--ALLTOPICS-->` ("All topics" page, pane `allt`, in both reports), `<!--ACTIVITY-->` (reading time per day, daily goal + streak chip), `<!--SIDEDOCK-->` (the grouped side tools), `<!--RPFLOAT-->` (both reports: highlights & comments panel as a floating window), `<!--IDXTICK-->` (both reports: green read ticks in the front-page index and ☰ menu), plus the `/*RSTAT*/` timer and % read pills, the highlighter, collapse, full forms, English toggle, top bar, ☰ menu, solo topic view and right-hand panel.

Content rules the reader asked for:
- No category/kicker line above topic titles in the tech report (`<div class="kicker">…</div>` is not used in tech articles).
- Headings in English only where they were changed: "Glossary" (not "Glossary · शब्दावली").
- Keep article ids and each read tick's `data-pdf` stable for carried-over topics, so ticks, highlights, reading time and quick-check scores stay attached.
- Every article: `<article class="wrap story …" id="…">` with a `<header>` holding the `<h2>` (with `<span class="sdn">N.M</span>`) and the read tick `<label class="rd" data-pdf="…">`.
- In `tech/`, the pane `sdall` stays first in the Tech group (`GROUPS`, `PN`, `NAME`, `PNAME` maps) and the front-page index keeps the link to it inside the System Design row (written by `tools/build_index.py`).

## Saved progress (browser storage, same site)

`tg-read-v1` ticks · `tg-time-v1` seconds per topic · `tg-day-v1` reading per day · `tg-done-v1` tick day + report · `tg-qc-v1` quick-check scores · `tg-goal-v1` daily goal · `tg-hl-v1` highlights · `tg-dock-v1` side tools · `tg-rp-geo-v1` highlights panel place and size. Never rename these keys.

## Every topic loads on its own (LAZYBODY, `tools/build_light.py`, 29 Dec 2026)
The reader asked for light pages that stay light as the site grows: **a page holds only headings; the text of a topic loads when that topic is opened.** Never leave topic text inside `index.html`.
- Text is in `<report>/g/<article id>.json` (`{id: html}`), one file per topic. In the page: `<div class="body" data-lazy="<article id>" data-full></div>`; `data-outer` when the file holds the whole block (`.kbook`, two bodies). English sets keep `g/ewNNN.json`.
- To add or change a topic: write the full article in the page as before (or edit its file in `g/`), then run `python3 tools/build_light.py` (moves the text out, writes `data-words`, `data-pics`, `data-kv`, `<!--TGIDS-->` and `g/q-<section>.json`, the wrong answers of the quick check), then build_index → build_english → build_search → build_books → build_pages.
- `navkar` and `deco` stay in the page: other scripts fill their boxes at once.
- The loader fires `tg-body` once when the text of a `data-full` topic arrives, then `tg-lazy`. **A script that prepares topic text must do it for what is there and again on `tg-body` for `e.detail`** (folding headings, full forms, English per paragraph, verses, scanned text, maps, highlights do). `tg-lazy` can fire several times for one topic.
- A link to a place inside a topic (`#dp-28`) opens the topic first, then the place.
- Reading time and page counts must come from `data-words` / `data-npg`, never from the text on the page.
- Article ids must stay unique across the whole page (the C# “Comparers” guide is `csl01` because `cl01` is Claude & AI).

## Source links are icons
- In each article's `.src` line, the PDF link is `<a class="ico" title="PDF" …>📄</a>` and the folder link is `<a class="ico" title="Folder" …>📁</a>` — no "Open original PDF ↗" / "Open folder ↗" text. Style block marked `/*SRCICO*/`.

## Search (GSEARCH)
- `<!--GSEARCH-->` block (style + script marked `/*GSEARCH*/`, source in `tools/search_block.html`) sits just before `</body>` in tech, nontech and learn/index.html. Copy it byte-for-byte.
- The index is `/search.json`, built by `python3 tools/build_search.py` from both reports (including the texts in `g/`). **Re-run it after every edition** and commit `search.json` together with the pages.
- Search is phonetic: Hindi/Sanskrit words are found from English letters (the `PHONETIC` part of the block). The All topics search box uses it too, through `window.tgPhon`.

## Per-paragraph English (`<!--ENGPARA-->`)
- History and Geography only. The script adds a small "▼ / ▲" button (arrow only, never the word English) to every paragraph, list item, table, figure and box that has a `.en` part, so one paragraph's English can be opened and minimised. The chapter-wide `.entg` button still works. Keep the block byte-for-byte, after `ENGTOGGLE`.
- Every new History/Geography paragraph needs its own `<span class="en" lang="en">` straight after the `<p>`.
- NCERT chapters are written in our own words from both the Hindi and the English book; never paste the book's text.

## English is a fixed list (EWSTATIC)
- The English section is complete: **1,000 words in 200 sets of 5** (5.1–5.200), most used first. Do not add, drop, reorder or renumber words in a new edition, and do not mark sets "New" or "Carried over", unless the reader asks.
- Source: `tools/english/words.jsonl`. `python3 tools/build_english.py` writes `nontech/g/ew001.json`…`ew200.json` (one per set), `nontech/g/ewaz.json`, the `ew` pane in `nontech/index.html` (headings only) and `nontech/english.html`. Never edit those by hand.
- `nontech/english.html` is the same reader with only English in it, made from `nontech/index.html`. **Run the script after every change to `nontech/index.html`**, then `tools/build_search.py`.
- `<!--EWGO-->` script (`/*EWGO*/`, first thing in `<head>` of `nontech/index.html`) sends direct `#ew…` links to `english.html` before the big report downloads. Keep it.
- The English heading is one slim line, only "English" and an arrow (the reader asked, 23 Dec 2026). The guide, level links and A–Z list are inside `#ewmore`, closed by default; the choice is saved in `tg-ew-top`. No tagline in the heading.
- English shows one set per page, never the whole list (the reader asked): `#ew` opens the set last read, or the next one not done (`tg-ew-last`). To jump, use the ☰ menu, the level links or the A–Z list.
- Every English word has a checkbox before it (`.ewk`, in the sets and in the A–Z list), written by `build_english.py`. Ticks are saved in `tg-mem-v1` as `ew:<word in lower case>`; never change that form.
- Ids are `ew-001`…`ew-200` with `data-pdf="ew-1000:ew-NNN"`. Never change these.

## Countries: detailed format (`/*CTYDG*/`)
- Nepal (`cty-np`) is the model for a detailed country page: fact tiles, maps, then 20 numbered parts (how to study, identity, geography, history, people, society, government, politics, economy, trade and routes, culture, India ties, side by side with India, world, today, extra, mix-ups, revise, exam practice, sources).
- **Two languages**: Hindi by default, with the `.cylang` हिंदी / English switch. Headings above the switch (section, country name) stay in English. Each language is a full `<div class="body" data-cl="hi|en">` with the same parts in the same order, and the `/*CTYLANG*/` script goes right after `</article>`. The English map box takes `data-lang="en"`; add the country's labels to `EN` in `nontech/maps.js`.
- The `/*CTYDG*/` style block just before the `cty-np` article holds the diagram classes (`cyflow` flow, `cytl` timeline, `cyblk` blocks, `cybar` bars, `cycomp` neighbours, `cygov` government, `cybal` balance). Copy it byte-for-byte and reuse it for other countries.
- Check leaders, elections, money figures and other recent facts on the web and list the pages in the sources part.

## Puranas text
- `pb9`–`pb28` (Padma Purana Bhasha, parva 21–123) keep their text in `spiritual/g/<article id>.json` and load through `LAZYBODY` when opened. Keep those files next to the page.
- Only publish a Purana's text when the translator and date show it is out of copyright (Pt. Daulatram, 18th century, is).

## H / E switch, arrows and labels (22 Dec 2026)
- `<!--HELANG-->…<!--/HELANG-->` in `nontech/index.html`: the H/E switch of History and Geography. Keep it byte-for-byte. It needs a `.en` part for every Hindi paragraph, table, box and heading. Diagram text is translated by the `LAB` list inside the block: add an entry for each new Hindi diagram label. Picture files `img/his6c*.svg` / `geo6c*.svg` have an `-en.svg` twin.
- Bottom previous/next links are arrows only (`.pnarr`), with no text, on every page of both reports.
- The key words heading is only "Key words". No "About this article" note about NCERT copyright in chapters.
- Light yellow theme on all pages. The three Azure guides (`msase`, `msdbx`, `msie`) are real text, not page pictures.

## Index by subject (SUBJIDX, 22 Dec 2026)
- The front-page index, the ☰ menu and the All topics page are grouped **by subject, then part, then topic** (System Design → Beginner …, C# → Level 1 …, History → Class 6 …). Never go back to groups by date ("New this week", "Carried over", "Added from library").
- Never edit between `<!--SUBJIDX-->…<!--/SUBJIDX-->` or `<!--SUBJECTS-->…<!--/SUBJECTS-->` by hand. They are written by `python3 tools/build_index.py`, which holds the subject list (`SUBJ`). Add a new section there, and in `FAM` in the ALLTOPICS block and in `learn/gyan.js`.
- On an `<article>`: `data-part="Class 6"` is its part inside the subject (used by History, Geography, English, Machine Learning, Microsoft & Azure; other sections use the section name), and `data-new` shows the New label. In a new edition put `data-new` on new topics and remove it from the older ones.
- Order after every edition: `tools/build_index.py`, then `tools/build_english.py`, then `tools/build_search.py`.
- **Numbers are automatic.** `build_index.py` numbers the subjects 1, 2, 3 … (order of `SUBJ`, same as the order of the panes) and the topics 1.1, 1.2 … inside each subject, and writes them into the titles, section headings, index, menu and totals. Add a topic by adding its `<article>` in the right pane and running the script; never type or fix numbers by hand. A pane missing from `SUBJ` is added as a new subject at the end. Ticks and highlights use the article id, so changed numbers do not affect them.

## End-of-topic checkbox (`/*ENDTICK*/`, 22 Dec 2026)
- Every topic ends with a clearly labelled box, `<label class="rd big2" data-pdf="…">` with the same `data-pdf` as the tick beside its title, so ticking one ticks both. Its only text is "Done", with a green checkbox (no long sentence). Never hide it: the GTBAR script shortens only the tick beside the title.
- `build_index.py` adds the box to any topic that has none; `build_english.py` writes it for the English sets.

## Progress page in both reports (`<!--PROGPAGE-->…<!--/PROGPAGE-->`, 23 Dec 2026)
- `tech/index.html#progress` and `nontech/index.html#progress` are live (same block, only `FAM` differs; `build_english.py` carries it into `english.html`, where it counts English only): the pane holds only `<div id="pgx"></div>` and the `#pgbk` backup fold, and the PROGPAGE block (just before GSEARCH) works everything out from the articles and the saved progress. Never put typed-in counts, "New in this edition" or "Up next" lists back. Copy the block byte-for-byte.
- The full highlights list is not shown on this page (the reader asked). Highlights stay in the text and in the side panel; `#hlrev` must stay because it holds the backup buttons.
- Page choices (hidden parts, sort, filter, pace) are saved in `tg-prog-v1` (tech) and `tg-prog-nt-v1` (non-tech). A new section also goes in `FAM` in this block.

## Ctrl + Z for highlights (`/*HLUNDO*/`, 29 Dec 2026)
- Inside the highlighter script of all six reader pages: Ctrl+Z takes back the last highlight change (added, removed, recoloured), Ctrl+Y or Ctrl+Shift+Z does it again, for as long as the page is open. It never acts while typing in a box or in the code editor. Every change of `H` must go through `saveH()`, which is what records the steps.

## Highlighter bar folds away (`<!--HLMIN-->…<!--/HLMIN-->`, 23 Dec 2026)
- Both reports, just before PROGPAGE. The bar starts as a small tab at the left edge with an arrow to open and close it (`tg-pen-min`). Copy it byte-for-byte; never show the full bar by default.

## Code practice in all C# topics (`<!--LAB-->…<!--/LAB-->`, 29 Dec 2026)
- `tech/lab/run.js` draws a real code box with Run, Edit and Practice in place of each program; `lab.js` + `lab.css` are the editor panel; `cm.min.*` is CodeMirror 5 (MIT); `tech/lab/<article id>.json` holds that guide's programs and tasks.
- Made by `tools/csharp/` (run in a work folder: `run1.py` pulls every code block out and compiles it with `chk/` (needs dotnet-sdk-10.0), `run2.py` rescues loose Main methods, `build_lab.py` writes the json files and the boxes). Start from the guide text **before** boxes were added (commit 4a237ff), kept in `base/`. Then run `tools/build_pages.py`.
- Only programs that compile, run and print something get a Run box. Blocks that need NuGet packages or a server (EF Core, ASP.NET, DI container, xUnit) stay as plain code.
- Two kinds of tasks: old ones with a Main and checks (csa41), and output tasks: `want` is the output of the solution, `cmp` 0 = same lines, 1 = any order, 2 = any order and numbers can differ; `need` = words the code must use when the starter already prints the right output. Every solution is run 4 times, twice with plain culture settings, and a task whose output cannot be checked is left out.
- My own tasks are in `tools/csharp/my/*.txt`: `=== topic`, `@L5 Title`, description, `? hint`, `---`, then the solution with `⟦answer⟧starter text⟧` marks.
- Every C# guide (179) has the green button and at least one task. The question banks `cp21`–`cp28` become `free` tasks (`qbank.py`): `want` is the guide's expected output, there is no solution, and the panel shows Mark as solved. `stdin` = typed input for tasks that read from the user.
- `tasks.py` skips an exercise when the file numbers of starter, solution and heading do not agree (five in cp01, cp09, cp10).
- Never renumber tasks: the guide's own tasks keep P1…, new ones get the next numbers. Solved marks and saved code use the number.
- The original `pre` blocks stay in the text (hidden when the box is live), so saved highlights keep their place. Boxes live in a shadow root. In the guide, `csa41` still wraps pictures (`crop`, `gone`).
- Never hide Run by screen width: the reader zooms the browser. The panel sits beside the guide from 800px and covers it below that. While writing, the code fills the panel; Run or the Show button opens the output, and typing hides it again. Full screen puts the output beside the code. The reader asked for both.
- Code runs on Compiler Explorer (godbolt.org, .NET 10). Raise `V` in the LAB script whenever `run.js`, `lab.js` or `lab.css` changes. Saved in `tg-code-v1`.
- **Code sync** (`CODESYNC` in `lab.js`, 29 Dec 2026, she asked): code and solved marks also go to `gyan-code.json` in her private sync repo, with the same key as the progress sync. Never add `tg-code-v1` to the GYANSYNC keys: a tab with an old page would wipe it. `S.t` holds the time of each change (`c:` code, `d:` solved, `i:` input) and the newer one wins; every change of code or solved marks must call `touch()` or `setDone()`. If two devices changed the same code, the older one stays under "Other version" (`tg-code-sync`).

## Coding report (23 Dec 2026)
- `coding/` is the owner's own coding report, complete and unchanged (she asked for it to be public). Never edit it by hand: update it with `tools/coding_report.py <folder with coding-summary.html and sol/>`. The files come from her Drive folder `Spiritual/Other/Learning/Summary`.
- Keep the links to it: the menu on Home and Progress, and "My coding report" at the top of the Tech report's DSA section.

## Easy guides added 28 Dec 2026 (`dpg`, `nw`, `wb`, `jv`, `dbs`, `kb`, and `dkguide` in Docker)
- 34 guides from her Drive folder Tech / Holiday Files update: 23 design patterns (`dpg01`–`dpg23`), `nwmvc`, `nwef`, `wbjs`, `wbjq`, `wbnode`, `jvguide`, `dbssql`, `dbsmongo`, `dbsredis`, `dkguide`, `kbguide`. The older Singleton guide `dp01` stays: she asked to add, never replace.
- Each guide has its own `tech/g/<article id>.json` (`data-lazy` is the article id). Lesson anchors are `<article id>-L<n>`, sections `<article id>-s<n>`; never change them.
- Order in the body: `<details class="gtoc">` contents, `h3` section, `h4` lesson, "In one line" box, text, code, output, "Memory hook" box, `.hindi` box. Diagrams are inline SVG with real text. Styles are in the `/*HOLG*/` block.
- The folder `_builder kit` in Drive is not published.

## Always-visible contents (`<!--GUIDEIDX-->`, all Tech topics, 28 Dec 2026)
- Every topic with 3 or more headings gets a contents list that stays in view, and `h3`/`h4` headings that can be minimized. It is made on the page when the topic opens, so new topics need nothing extra: just use proper `h3` (section) and `h4` (lesson) headings directly inside `.body`.
- Topics that already have `<details class="gtoc">` as the first thing in `.body` keep their own list. Small repeated headings (Task, Solution, Starter Code, Step-by-step walkthrough, whole sentences) are left out of the list.
- When the topic is 840px or wider the list stays on the left; below that (phone, zoomed in, code panel open) or when closed, it is a slim bar under the top bar that shows the current lesson.
- Minimized headings are saved in `tg-gx-v1`, list open/closed in `tg-gtoc-v1`. Headings without an id get `<article id>-n<number>` on the page.
- Never put new text inside an article for this (highlights count characters): words are drawn with CSS from `data-t` / `aria-label`.
- 94 older C# guides (`cv..`) have some lesson titles missing from the text (first lesson of each section); their lists skip those numbers.

## Hindi of each paragraph (`<!--HIPARA-->`, for all Tech topics, subject by subject, started 28 Dec 2026)
- `data-hi` on an `<article>` turns it on. The Hindi is in `tech/g/hi/<article id>.json`: `[[first words of the English block, Hindi HTML], …]` in page order. The page adds a small down arrow to each paragraph, list, picture caption and box; the Hindi stays closed until it is pressed. She liked the trial and asked for the entire Tech report: topics without `data-hi` are still to do. Each JSON row is `[first 28 letters, Hindi, block number]`; the block number counts `p, .box, figcaption, ul, ol, table` in `.body` as the page script does.
- Simple everyday Hindi, technical words stay in English (hash, node, key), meaning first, not word by word. Blocks that are already Hindi get none. The "हिंदी में" boxes of the guide stay as they are.
- If an English block is edited, keep the first words in the JSON the same as the page.
- **Automatic Hindi** (28 Dec 2026): a topic *without* `data-hi` gets the same arrows (`.hip.auto`); the text is translated on press by Chrome's built-in `Translator` (nothing is stored), or a Google Translate link is shown where the browser has none. Adding `g/hi/<id>.json` + `data-hi` replaces it with the hand-written Hindi.

## Spiritual report (28 Dec 2026)
- The reader asked for a separate page because she uses it often. `spiritual/index.html` has the panes `sp`, `bk`, `pu`, `dh`, `nv` with their summaries, quiz questions and revision cards. It uses the same marked blocks as the other two reports, so a change to a shared block goes into `tech/`, `nontech/` and `spiritual/` (HELANG, EWSTATIC, EWGO and `maps.js` are not needed there).
- `<!--SPGO-->` in the `<head>` of `nontech/index.html` sends old spiritual links (`#pb12`, `#bk3`, `#sp-…`, `#mangal`, `#s-pb5` …) to `spiritual/`. Keep it. A new spiritual id must match its pattern only if it was ever published under `nontech/`.
- The Navkar mantra box (`#spnav`) is **subject 5, "Navkar Mantra"** (pane `nv`, article `navkar`), opened from the index like the other subjects. She asked for this on 28 Dec 2026: never put it back on the front page. It links to her jaap counter in the other repo (`6769261226/c4fef9fd-…/`, the synced copy, never `2f8cc595-…`) and shows its count (`/*SPJAAP*/`: read only, from `navkar-jaap-v1` in this browser and `navkar.json` in her private sync repo; never write there, never put the count in the page file). No Drive PDF link here: she did not want it. The front page starts with "where you stopped" (`/*SPCONT*/`), then her Puranas link, then the subject index.
- Spiritual topics count towards the **non-tech daily goal** (label "Non-tech + Spiritual"), so old streaks stay the same. Reading time from before the split was saved under `nontech`; PROGPAGE and `learn/gyan.js` give it back to Spiritual by article id.
- Search uses the key `s` for this report. `build_index.py` and `build_search.py` read all three reports.

## Non-tech front page = All topics (28 Dec 2026)
- The reader asked for no intro text (edition line, headline, description, "Open ☰ …") on the non-tech front page. Never put it back.
- The front pane holds the All topics view itself (`#alltopics`, `#alov`: % done, filters, search, subjects with progress bars), so there is no separate `allt` pane in `nontech/`. `build_index.py` writes only the links to the quiz and the other reports between the SUBJIDX markers there.

## Bhaktamar: meanings from her PDF (`<!--BKPDF-->`, 28 Dec 2026)
- Under each kavya, after our own अर्थ and भावार्थ (keep both), "PDF का अर्थ" and "PDF का भावार्थ" show the exact words of her book. The book (2016) is in copyright, so its text is **only** in `bhaktamar-pdf.json` in her private sync repo and shows only in browsers where sync is on. Never copy that text into this public repo, `search.json` or a commit message.
- Keep the block byte-for-byte. It finds the kavya by `data-n` on `.kverse`, with the `.kmeanbox` straight after it.

## Her own books (`spiritual/books.html`, 28 Dec 2026)
- 17 Puranas from her Drive folder `Spiritual/Books/Puranas_1`, 644 chapters. Most editions are in copyright, so the text is **only** in `books/<book>/<nn>.json` of her private sync repo; this repo has only titles and word counts (`tools/books.json`). Never copy the text here, into `search.json` or into a commit message.
- `spiritual/books.html` is made by `python3 tools/build_books.py` from `spiritual/index.html` and `tools/books.json`: never edit it by hand, and **run the script after every change to `spiritual/index.html`**.
- Article ids `pv-<book>-<nnn>` and ticks `pv:<book>:<nnn>` never change; a new book goes at the end of `books.json`. Ticks count towards the non-tech daily goal; the chapters are not in the Home totals or in search.
- Inside a chapter: `.pvv` original verses, `.pvf` footnotes, `.dw` a word that was doubtful in the scan (dotted line).

## NCERT books, Hindi + English (`nontech/books.html`, 28 Dec 2026)
- Her 7 combined class books (Class 6 to 12, 145 chapters; Class 8 History Part 1 and Class 9 Geography are missing because she has no English book for them yet). Made by the same `tools/build_books.py`, from `tools/ncert.json` (titles and word counts only). Run it after every change to `spiritual/index.html`; never edit the page by hand.
- NCERT text and pictures are in copyright: they are **only** in her private sync repo, `books/n6` … `books/n12` (`<nnn>.json`, pictures `i/<nnn>.webp`, loaded with her key by `/*PVIMG*/`). Never copy them here, into `search.json` or a commit message.
- Article ids `pv-n<class>-<nnn>`, ticks `pv:n<class>:<nnn>` never change: add missing chapters at the end of a class. The look follows her PDFs: Hindi in the yellow dashed box, English under it.
- The button `<!--NBLINK-->` on the non-tech front page and the link in the Library block open it. Keep both.

## Private documents on the Tech page (`<!--PVDOC-->`, 28 Dec 2026)
- The 15 Microsoft work documents (`data-part="Work documents"`), the Claude prompts guide (`cl01`), the Cassandra course (`cas01`) and the System Design course files (`sdr-note`) are shown to the owner in a viewer inside the topic: the file comes straight from her own Google Drive (`/preview`), only where her sync key is saved. Visitors see the old text and no viewer.
- **Never copy the text or pictures of these files** into this repo or the private repo: the work documents are internal Microsoft papers, the courses are paid. Never change the sharing of the files in Drive.
- The names and Drive ids of the course files are only in `tech-docs.json` in her private sync repo (`{article id: {folder, g: [[group, [[drive id, title], …]], …]}}`). Add new files there.
- Ticks of these files are `pv:doc:<drive id>`; `learn/gyan.js` counts them in the tech goal. Keep the block byte-for-byte, just before `</body>`.

## Pages read (`<!--PAGES-->`, all reports and private books, 29 Dec 2026)
- **Run `python3 tools/build_pages.py` last**, after index, english, search and books. It puts `tools/pages_block.html` and `tools/pages_head.html` into all six reader pages, writes `data-npg` (number of pages) on every article and adds page counts to the topic lists. Edit those two source files, never the copies in the pages.
- One page = about 250 words; a picture counts by its height. Books that already have short printed pages (Stotras, Bhaktamar, Padma Purana) keep those. Counts of the private books are in `tools/books.json` and `tools/ncert.json` as `n`.
- Shown at each page start, in the contents list, in the side panel, in All topics, and on Home and Progress (`G.pages` in `learn/gyan.js`). **No box of page numbers above the text**: she removed it.
- Saved in `tg-pct-v1` (`{article id: {n, p: {page: 20261230}}}`: the value is the day the page was read; `1` = read on 29 Dec 2026, before days were kept), already synced. Page words come from attributes (`data-l`, `data-p`), never as text in the body, so highlights keep their place.
- **Each page can be minimised** (she asked, 30 Dec 2026): the small arrow before its label (or the line after it) folds the page and opens it again. **Every page starts folded** (she asked, 30 Dec 2026); only the pages she opened are saved, in `tg-open-v1`, this browser only. A folded page is never counted as being read, and search, contents, highlights and links open it before they jump.
- **All pages at once** (she asked, 30 Dec 2026): the button "Minimise all pages / Open all pages" above page 1 in every topic with 2 or more pages, and the double arrow after every page label for the middle of a long topic. The line that was tapped stays in its place on the screen.
- Changing a guide's text moves its pages. Avoid it for guides she has started.

## Combined progress page (`learn/progress.html`, rebuilt 29 Dec 2026)
- The reader asked for one page for all reports: today, this week, this month and so far (time, pages, topics finished), what was read on any day by section and topic, and the time left per section at her own speed. Laid out like her Navkar progress sheet. Keep it simple and in this order.
- Nothing is typed in. Topics, sections and page counts come from the reports (`data-npg`, `FAM` in `gyan.js`) and `tools/books.json` / `tools/ncert.json`, so new topics appear by themselves. It redraws when saved progress changes.
- Pressing a tile (Today, This week, This month, So far) or a day shows that time's details in the card at the top (`#hero`, `heroKv`) and in "What I read". Only "So far" shows the overall figures there (she asked).
- Speed = time / pages read; a section with 5 or more pages read uses its own speed, others her overall speed. Topics ticked with under 10 seconds a page are left out.
- **Daily log fix:** until 29 Dec 2026 the ACTIVITY block lost about 5 of every 6 seconds in `tg-day-v1`. New days carry `v:2`; on a day begun by the old log, `f` holds the correctly counted part. `tgFixDays` (ACTIVITY block) and `fixDays` (`gyan.js`) scale only the old entries when shown, using `tg-time-v1`. Keep both the same, and never rewrite the saved days.
- Raise `gyan.js?v=` in `learn/index.html` and `learn/progress.html` whenever `gyan.js` changes.

## C#, Python and System Design roadmaps (`csrm`, `pyrm`, `sdrm`, 29 Dec 2026)
- The Python one works the same way: first topic of the pane `py`, text in `tech/g/pyrm.json`, tick keys `py:<topic>/<subtopic>`. So does System Design: pane `sd`, `tech/g/sdrm.json`, keys `sd:<topic>/<subtopic>`.
- First topic of the C# section (`data-part="Roadmap"` in the pane `csb`, text in `tech/g/csrm.json`): every C# topic on its own line, with a link to its lesson and the guide's name. A topic with no guide stays as plain text (the reader asked).
- When a guide is added for a plain topic, turn its line into a link. Links use lesson ids (`<article id>-n<number>`), so check them after changing the headings of a guide.
- Every topic has a checkbox (`.crk`), saved in `tg-mem-v1` as `cs:<topic>/<subtopic>` in lower case; never change that form, or the ticks are lost. A new line needs one too. Boxes on the headings have no key: they follow the lines under them.
- The `/*CSRM*/` style and script serve all three and sit just before the `pyrm` article. No code practice here: it is a list, not a guide.

## Jain calendar 2027 (`tithi27`, 29 Dec 2026)
- Topic 4.2 in Dharam: her "Tirthankar Vardhaman Jain Panchang 2027" (24 pages: 12 months, then 12 pages of vidhi, muhurat, sutak and tirth lists). It opens at the current month (`/*TITHI*/` style and script beside the article).
- The calendar is in copyright: its pictures are **only** in `books/tithi27/i/001.webp` … `024.webp` of her private sync repo and show only where sync is on. Never copy them here.
- For a new year, add a new topic (`tithi28`) and keep this one.

## DSA: 930 problems with practice (`dsa-<book>-<number>`, 29 Dec 2026)
- She asked for all 930 problems of her "DSA Practice Library" (18 books, Claude's own text) with practice, like the C# guides. Ids `dsa-01-06` … `dsa-18-15` and ticks `dsa:01-06` never change; Greedy 01 to 05 keep their old ids `dsa-g01` … `dsa-g05` and their old text. `data-part` is the topic (Greedy Algorithms … Trie).
- Text is in `tech/g/<id>.json`, programs and tasks in `tech/lab/<id>.json`. Tasks are of the older kind: `start` (problem as comments + empty method), `main` (tests), `sol`, and `check` (the test helper) once per file. A big-input test fails after 4 seconds as "too slow".
- 923 problems reuse the starters, tests and solutions of her AlgoPractice app (private repo `Codes`, only `_Blank` and `Solutions`, **never** `Problems`: that is her own code). The other 7 are in `tools/dsa/mine.txt`.
- The book's code stays folded ("Show the C# code"). 24 wrong programs or outputs of the book are corrected in `tools/dsa/fix.py`; the PDFs in Drive still have them.
- Scripts are in `tools/dsa/` (order: match, dump, parse, prog, fix, maps, conv, mine, ver, build, verlab, add; they expect a work folder). `verlab.py` runs every solution, starter and program exactly as the page sends them: run it after any change. Then the usual builds, `build_pages.py` last.
- `build_search.py` keeps only 40 words of each of these problems, so `search.json` stays small.

## Reading lists (`<!--QUEUE-->`, `learn/queue.js`, `learn/list.html`, 29 Dec 2026)
- She asked for this, like a playlist: ⋮ at the right of every topic in the lists (index, All topics, System Design list, ☰ menu, search, progress lists) and at the top right of every open topic: Read next, Add to end of queue, her own named lists. After a topic is ticked Done, "Up next" opens the next one after 10 seconds; any scroll, key or press stops the clock, and it does not start when the day's goal has just been met.
- **Arrows follow the list** (she asked, 30 Dec 2026): after a topic is opened from a list, every previous/next arrow (top bar, side, bottom, keyboard) moves through that list in its saved order, finished topics included, also across reports, and stops at both ends. The list being read is kept per tab in `sessionStorage` (`tg-queue-play`). Opening a topic from the index, menu or search goes back to the page's order.
- **The list has its own arrows** (`#gqplay`, she asked, 30 Dec 2026): only a plain previous and next arrow at the bottom right, no box, no colour, small (18px), with a – to minimise them to a tiny faint + (no playlist icon) (`tg-queue-min`, this browser only). They show only while a topic is read from a list. Never bring back the green bar.
- One file for all pages: `learn/queue.js`. After a change raise `?v=` in `tools/build_pages.py` (`QUEUE`), the six reader pages, and `learn/index.html`, `progress.html`, `list.html`. New topics get the ⋮ by themselves.
- Saved in `tg-queue-v1` and synced to `gyan-list.json` in her private repo by its own code (newer change of each entry wins). **Never add the key to the GYANSYNC keys.** Topics are named `<page>#<article id>` (`tech/#scale`), so article ids must not change.
- Anything put inside an article must have no text (dots are drawn with CSS): highlights count characters.
- The goal is per list (3 a day to start with) and is separate from the daily goal on Home.

## System Design: 38 easy guides (`sdg11` … `sdg77`, pane `sdg`, 30 Dec 2026)
- She asked for guides for all 38 interview designs, with the same index as her Drive folder: 1 Fundamentals, 2 Real-time, 3 Feeds, Media, Storage, 4 Location, 5 Transactions, 6 Search, Data, ML, 7 Infrastructure. The id is `sdg` + the guide number without the dot (6.5 → `sdg65`); the tick is the Drive id of its PDF. Never change these.
- The title keeps the guide number ("Guide 6.5 · Recommendations …"), `data-part` is its group. New guides go at the end of their group with the next number.
- Same format as the holiday guides (`/*HOLG*/`, `gtoc`, anchors `<id>-s<n>` and `<id>-L<n>`). "guide 7.5" inside a text is a link to that guide. All programs are Python and were run; the output boxes are real. The older topics on the same designs stay.
- The roadmap (`sdrm`) lists them in Stage 7 with keys `sd:easy guides/<number> <name>`.

## C# easy guide: threads and thread pool (`csth01`, 30 Dec 2026)
- She asked for an easy, beginner friendly guide on the topics of `csa03`, in the style of the 38 System Design guides. It stands directly after `csa03`; `csa03` stays as it is. Tick = Drive id of its first PDF; never change it (the PDF icon opens the newer file).
- She asked (30 Dec 2026): **every program needs an explanation.** After the output: "What is this program doing?" in one sentence, "Step by step" as a numbered list that names the lines, and "Why this output?" where it is not obvious. Do this in all new guides.
- Format as in `/*HOLG*/` (`gtoc`, `csth01-s<n>`, `csth01-L<n>`), and with run boxes: `tech/lab/csth01.json` has its 35 programs and 12 tasks. It is written by hand, not by `tools/csharp/build_lab.py`: do not let that tool overwrite it.

## Code pad (`<!--PAD-->…<!--/PAD-->`, `tech/code/`, 31 Dec 2026)
- She asked for an empty panel in the Tech report to code, run and save, like VS Code on the web. The `</>` button in the top bar opens `tech/code/` in a side panel; the same page also works alone: https://latestnews6769.github.io/News/tech/code/ . It is separate from the C# practice panel (`tech/lab/`); only one of the two is open at a time.
- Editor: Monaco 0.52.2 (`vs/`, trimmed to the languages used) with a mouse, CodeMirror 5 on touch screens. After changing `pad.js` or `pad.css` raise `?v=` in `tech/code/index.html`.
- Runs: C#, Python, Java, C++, Go at godbolt.org (compiler ids in `LANG`); JavaScript in a worker inside a sandboxed frame; SQL is SQLite in the browser (`lib/`), empty database each run; HTML in a sandboxed preview. **Never add `allow-same-origin` to those frames:** the code could then read the sync key.
- Saved files are in `tg-pad-v1` and `gyan-pad.json` in her private repo; unsaved typing is in `tg-pad-draft-v1` (this browser only). Newer save wins, and when two devices changed the same file both copies are kept. Never add these keys to the GYANSYNC keys.
