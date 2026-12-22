# Guide: install, quickstart, troubleshooting, backup, hand-over (EN) · pair: guide.ar.md

## ⚡ In 10 seconds

✅ Install Node 20+, uv and Google Chrome. No pip installs: uv brings the Python packages.

🚀 `npm ci`, then `npm run serve`, then open the address it prints. Always use the editor through that server.

🔤 Fonts work out of the box (bundled Thmanyah fallback); your own copy wins.

💾 Keep three files per document: the document JSON, `edits.json`, `theme.json`.

**Jump to:** [1. Requirements](#1-requirements-tested-versions-2026-10-27) · [2. Quickstart](#2-quickstart-windows-step-by-step) · [3. Troubleshooting](#3-troubleshooting) · [4. Backup](#4-backup-and-restore-edits-and-drafts) · [5. Hand-over](#5-handing-a-document-to-a-colleague) · [8. Start from a type](#8-start-a-document-from-a-type-0180)

## 1. Requirements (tested versions, 2026-10-27)
| Tool | Version tested | Why |
|---|---|---|
| Windows | 11 | primary platform; macOS/Linux untested |
| Node.js | 24.x | editor engine, renderer, Playwright print |
| Python | 3.12 (3.11+ needed for `tomllib`) | gates, design build, DOCX builder |
| uv | 0.12 | Python packages (`uv pip install`, `uvx`), never pip |
| Google Chrome | 155+ (131+ for CSS page-margin boxes) | the PDF printer |
| poppler (`pdftotext`) | 25.x | judging Arabic text in PDFs; on Windows an older xpdf `pdftotext` may come first on PATH, so pass `-enc UTF-8` |
| git | 2.4x+ | history scan in the security gate |
| gitleaks (optional) | 8.28+ | second engine for the same rules |

## 2. Quickstart (Windows, step by step)
1. Clone the repo: `git clone https://github.com/NJ-Burrito/Business-Wrap` then `cd Business-Wrap`.
2. Install Node packages: `npm ci`.
3. ▶️ Start the editor: in the Business-Wrap folder run `npm run serve`, then open the address it prints (http://127.0.0.1:4317/) in Google Chrome. The first time it builds the sample. Use the editor through this server, not by double-clicking the HTML file: export, print, the printers list and updates need the server.
4. Fonts (optional): the bundled Thmanyah fallback works out of the box. To use your own copy, follow `fonts/README.md`.
5. Turn on UTF-8 for Python in this terminal: `$env:PYTHONUTF8 = "1"` (PowerShell).
6. Install the local security hook: `git config core.hooksPath .githooks`.
7. Check the design: `python design/build.py` → prints contrast results and writes `design/ours/theme.json`.
8. In the editor, switch AR ⇄ EN with the direction toggle, make an edit, save: `edits.json` appears beside the document.
9. Export PDF + DOCX from the editor or the CLI in `engine/`; read every gate line it prints.
10. Before any push: `python security/check.py` must end with `0 finding(s)`.

## 3. Troubleshooting
| Symptom | Cause | Fix |
|---|---|---|
| Fonts look right in the editor, wrong in the PDF | the font loaded from `file://` was refused by Chrome on a `setContent` page | inline fonts as base64 and wait for `document.fonts.ready` before printing |
| PDF fonts show as "Type 3", no font names, audit blind | CFF outlines (`.otf`/`.woff2`) printed by Chrome's Skia | print from TrueType (`fonts/README.md`) |
| A fallback face (Segoe UI, Arial) appears for a few symbols | the face lacks those characters (☐, ←) | map them to characters the face has before printing; font-coverage gate reads the printed PDF |
| Arabic letters disconnected | `letter-spacing` on Arabic, or a forced word break | remove letter-spacing; no `word-break`/`overflow-wrap: anywhere` on Arabic |
| Copied Arabic text splits words ("المدير ية") | pair kerning opened gaps | `font-kerning: none` |
| `(SRS)` prints as `)SRS(`, list commas reorder | bidi-neutral punctuation around isolated runs | wrap the whole Latin phrase in one `<bdi>` |
| `pdftotext` returns no Arabic | xpdf `pdftotext` without `-enc UTF-8`, or pymupdf/pdfium | use poppler with `-enc UTF-8`; never trust two tools agreeing |
| Export fails with `Cannot find package 'playwright-core'` (the editor shows an «Install now» notice) | this copy has no `node_modules` (a zip or plugin folder) | press «Install now», or run `npm ci` in the Business-Wrap folder, then export again |
| Python crashes printing Arabic | Windows cp1252 console | `PYTHONUTF8=1` |
| Security gate fails on a line you wrote on purpose (documentation example) | the line matches a rule | add `bw-allow:<rule-id>` on that line, or rewrite it |
| Security gate fails on `history:` | the hit is in an old commit | unpushed: amend/rebase that commit; pushed: rotate the secret, then rewrite history with the owner's approval |

## 4. Backup and restore (edits and drafts)
- What to keep: the document JSON (`03-document.<locale>.json`), its `edits.json`, and `theme.json` if customised. Together they reproduce every output.
- Backup: copy the three files into a dated folder (`backup/2026-10-27/`) or a private repo; the edits file is small text, safe to version.
- Restore: open the document JSON in the editor and load the edits file; the editor checks `baseHash` and refuses a mismatched base.
- Browser drafts: an unsaved editor session may keep a draft in browser storage; it can vanish (private window, cleared data). Save to `edits.json` before closing.
- Never back up into a public location; the outputs may carry client content.

## 5. Handing a document to a colleague
1. Export the outputs (PDF, DOCX).
2. Send the hand-over set: document JSON + `edits.json` + `theme.json` (+ logos they are allowed to use). Fonts are NOT sent: the colleague's Business-Wrap uses its bundled Thmanyah fallback or their own licensed copy ([fonts/README.md](../fonts/README.md)).
3. The colleague opens the document JSON, loads the edits file, and continues; their edits append to the same file.
4. Agree who edits next: one writer at a time per edits file; merge by replaying one file after the other, resolving any `setText` conflict shown by the editor.

## 6. Where your files go / أين تُحفظ ملفاتك

```
Business-Wrap\
  اقرأني - README.txt                 what each folder is, in Arabic and English
  المستندات - Documents\
    <Document title>\                 one folder per document (the Arabic title, else the English one)
      <Document title>.html           the editable file: Save HTML overwrites it
      Exports\                        <YYYY-MM-DD HH-MM> <Document title> - العربية.pdf | - English.pdf | .docx   (PDF + both = one file per language)
      Sources\                        what a harvest or an import collected for this document
      Versions\                       the previous saves (kept, never deleted)
    _غير مصنف - Unsorted\             old files whose document could not be told
  .system\                            hidden: history\ (the work log), backups\, sessions\, library\, cache\
```

- Open it from Settings with «Open folder / افتح المجلد»; every export and Save toast shows the real path.
- Old folder (0.13.0-0.13.2: `PDF`, `DOCX`, `HTML`, `HISTORY`, uuid history names)? It is moved in on the first start of 0.13.3. See the plan first with `business-wrap tidy --dry-run`; apply by hand with `business-wrap tidy`. Nothing is deleted; the log is `.system\migration-0.13.3.json`.
- Do not move or edit `.system`: it holds the tamper-evident history (`history\<Document title> (<id8>).bwlog`, found by `index.json`).


## 7. The local server and the `business-wrap:` link

### Start and stop the servers from Settings

Settings has a **Local server** card with two buttons.

- **Start server** (only on a page opened from disk, `file://`). A page opened from disk cannot start a program. The button first asks the local ports 4317 to 4327 whether a Business-Wrap server already answers. If one does, it offers **Open from the server** and starts nothing. If none does, it asks your installed Business-Wrap to open this file, through the `business-wrap:` link (see below), and offers **Open from the server** as soon as the server answers.
- **Stop all Business-Wrap servers** (on a page opened from disk and on a served page). A dialog says how many servers and browser windows will close and that your open documents are saved first, as with the power button. On a served page the editor saves, then the server closes every Business-Wrap host, stray server and browser window the host opened, and itself last. On a page opened from disk the button sends `business-wrap://stop`. It never ends a program that is not a Business-Wrap server or a browser window Business-Wrap opened.

On a served page the Start button is hidden and the card says "The server is running on port N".

The same on/off switch is also in the top bar of the start page (see section 8), so the host can be started or stopped from there without opening the editor.

#### The `business-wrap:` link

The page uses a per-user URL protocol, registered for your account only (no administrator rights): on Windows under `HKCU\Software\Classes\business-wrap`, on Linux as `~/.local/share/applications/business-wrap-handler.desktop`. `business-wrap open` registers it when it is missing. Manage it yourself with:

```
business-wrap protocol register
business-wrap protocol status
business-wrap protocol unregister
```

The registered handler runs `node <install>/update/cli.mjs handle "<url>"` and accepts only two links: `business-wrap://open?file=<absolute path of a Business-Wrap .html file>` and `business-wrap://stop`. Anything else is refused. The file must exist, end in `.html`, sit inside your home folder, the temp folder, this install, the save folder or the install's drive, and contain the editor's `bw-data` block. The browser may ask once whether to allow opening Business-Wrap.

If the Start button does nothing, register the handler once with `business-wrap protocol register` and press it again.

## 8. Start a document from a type (0.18.0)

Business-Wrap ships 17 document types: blank, SRS, BRD, FRS, RTM, process flow, test plan, test cases, defect report, user manual, UAT sign-off, release notes, ToR, change request, minutes, business case and a TOT guide. Each opens on its own design (cover, sections, tables) and exports PDF and DOCX in Arabic and English. The full table is in the [README](../README.md#-the-17-types).

1. **The start page.** Open the editor through `npm run serve`: the gallery is the first screen, whatever document is behind it (a link to a document, or a reloaded tab, keeps its document). Search with `/`, filter with the category chips, click a tile, then press **Create** (a double click or Ctrl+Enter creates at once).
   - **The side panel.** Clicking a tile opens a panel on the right (on the left in Arabic): a small thumbnail of the type that plays once, then what the type is for, when to use it, its sections, who uses it, the language switch, an optional document name (used on the cover, in both titles and in the file name) and **Create**. Clicking another tile swaps the panel's content. Esc or the close button shuts it and puts the focus back on the tile. The Calm button (top bar of the start page) stops all motion, and the thumbnail then shows a still frame.
   - **The language switch** in the panel chooses which edition opens first; the other edition is kept in step.
   - **The local host switch.** The start page's top bar has the same on/off switch as the editor's top bar: a dot, «Online :4317» or «Offline», and a switch. Both show one state, so pressing either moves both. Turning the host off saves your documents first and stops only the host; the page stays open.
2. **Later, from the editor.** File tab, **Start page** (Ctrl+Alt+N). The document you have open stays open behind it, and a link takes you back to it.
3. **The command line.** `npx business-wrap types` lists the types; `npx business-wrap new --type brd --title "Payments platform"` creates one and opens it. An unknown `--type` is refused with the list of valid ids. Without `--type`, `new` still makes the blank Arabic and English pair.
4. **Turn the start page off.** Settings, Start page: untick «Show the start page when the tool opens». The File tab button still opens it.

Every type opens with a first page built for its purpose, never a drawing:

- **Title page** (SRS, BRD, FRS, process flow, test plan, user manual, ToR, TOT): the title, then a control block (document ID, version, status, issue date, owner, prepared by, approved by, classification) and the type's own fields. Page 2 is the revision history and the approvals grid; page 3 is the contents; chapter 1 starts a new page.
- **Form** (defect report, change request, minutes, UAT sign-off, release notes): a header with an ID box or a version badge and a grid of fields, then the body on the same page. There is no contents list, and document control and revisions come last.
- **Sheet** (RTM, test cases): a landscape page with the fields in one row, a strip of status tiles, then the table. Later pages repeat a short running header and the table's header row.
- **Decision paper** (business case): a band with the title, four key-figure tiles, a decision box with empty choices, then the control block.
- **Blank**: one empty page, with nothing printed on it. Start typing.

The start-page thumbnail is a picture for choosing a type; page 1 of the document never carries it, in the editor, in PDF or in Word. Word gets the same first page and sections as the PDF; Word sets its own page breaks, so the page count can differ.

Every type opens with placeholder text to replace, never client data. The ribbon, diagrams, profile, watermark and the tools that explain themselves work in every type. How a type is built and how to add one: [bible/14-document-types.md](../bible/14-document-types.md).

## 9. Sources: from a meeting, a document or a site to checked facts (0.20.0)

On the start page, switch **Documents · Sources** to **Sources**. Add what you have:

| Source | How | What Business-Wrap reads, on this machine |
|---|---|---|
| Meeting or screen recording (audio or video, minutes to hours, several tracks) | Add files, or drop them | Who said what and when: Whisper large-v3-turbo on the Intel graphics chip (OpenVINO), speakers by voice. About 45 minutes for 2 hours on a laptop with no graphics card |
| Document (PDF, DOCX, XLSX, PPTX, HTML, TXT, MD) | Add files, or type its path | Its text, line by line (a spreadsheet row by row, a deck slide by slide) |
| Meeting transcript (Teams, Zoom or subtitles: VTT, SRT) | Add files | Its lines with their times and speakers, at once: no speech-to-text runs |
| Web page | Type its link | The page's text |
| Image | Add files | Its text, read by OCR on this machine (Arabic and English; RapidOCR, free and open source). A line the reader doubts is outlined in the warning colour; when digits inside an Arabic line may have been lost, a second reading is kept beside it. Claude still reads the picture on the Claude pass |
| Android app (APK) | Add files | A static read of its manifest: name, version, permissions, screens. Nothing is installed or run |
| Tool or skill folder | Type its path | Its SKILL.md, README and docs, and the file list. No code is run |

Each source shows its stages as a strip that fills while it runs. **Pause**, **Resume** and **Stop** act on a recording between chunks; a stopped or interrupted recording resumes from its last finished stage. Several sources run at once; recordings take turns.

**Review** opens the previews:

- **Text**: fix a word or a speaker, or drop a noisy line. Lines outlined in the warning colour are low confidence (a decoding loop, or two voices in one chunk). **Save corrections** rebuilds the facts from your copy.
- **Facts**: candidate statements, requirements, decisions and questions, each with its speaker, time and confidence, and how many times it was said again. Accept, reject, or edit and accept. Conflicts are shown, never settled for you.
- **Speaker names** (recordings): one line per person, the name and the seconds of their self-introduction (`Rana 12-25`). The names stage runs again.

**Terms** (optional): the English words the meeting uses (`Docker, sprint, payment gateway`). They keep those words in Latin script.

**Meeting recording guide**: six steps that make a recording readable (the table setup, the opening, introductions, one speaker at a time, the client's summary after each stage, the closing). **Print** gives an Arabic and English one-pager.

Everything stays in your save folder under `Sources\`. Nothing is sent anywhere, except fetching the web page you named. The clean-up and fact extraction beyond the script is Claude's, through the MCP tools: `sources_list`, `sources_get` (the lines, the facts, and the picture of an image source), `sources_frames` (one frame per scene of a screen recording, made by ffmpeg on this machine, each with the text the local OCR found in it) `sources_write` (the corrected lines and facts) and `sources_evidence`, which hands only the facts you accepted to the open document, each with its source and place (also saved as `Sources\02-evidence.json`). A decision you already took on a fact is kept; you still accept or reject what Claude wrote.
