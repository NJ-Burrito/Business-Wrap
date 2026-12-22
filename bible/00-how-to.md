# 00 · How to: editor, document types, harvest, full document, commands (EN) — pair: 00-how-to.ar.md

## Open the editor / افتح المحرر
The editor ships with this skill, ready to open: **`assets/editor/business-wrap.html`** (path relative to this SKILL.md; one self-contained file).

| Want | Do |
|---|---|
| Start a new document | open the file in Google Chrome (Windows: `start "" "<skill dir>/assets/editor/business-wrap.html"`); it opens on a blank AR + EN document |
| See the sample | pick «event-permit» in the service list |
| Open your own document JSON | Import (or Ctrl+K → Import) and choose the `*.ar.json` / `*.en.json`; it opens as its own service |
| One-click PDF + DOCX, page thumbnails, webhooks, in-editor updates | from a clone: `npm install`, then `node engine/cli.mjs open [doc.json \| folder \| editor.html]` (or `/business-wrap:open`, MCP `open_in_editor`). It starts the local host **in the background with no window**, returns at once with the address and opens the browser on it; its output goes to `HISTORY\host.log` in the save folder. **When a person asks you to launch the editor, use only this:** never run `node engine/serve.mjs` in a terminal, never `start powershell` / `Start-Process`, never a background shell job: each of those leaves a console window open. Opened from disk instead, PDF + DOCX downloads the edited JSON and shows the export command |
| Turn everything off | the toolbar's power button (asks first, saves every open tab, then stops the host, every Business-Wrap process this install started and its browser windows), or `node engine/cli.mjs stop --all` (`/business-wrap:close`, MCP `close_editor`). Another install's host is never touched |
| Settings, About, update now | toolbar View section → Settings (gear), or Ctrl+K → Settings |
| A dedicated editor for your documents | `node engine/build-editor.mjs <doc.json or folder> --out out/<name>.editor.html` (reads your configured font folder) |
| Rebuild the shipped file after changing `editor/` or `engine/` | `npm run skill-html` (`npm test` fails while it is stale) |

Fonts: the shipped file names the Thmanyah fonts installed in the OS (`local()`), never a path or font bytes; without them it falls back to a system face until you install them (`fonts/README.md`).

## Document types / أنواع الوثائق (0.18.0, `bible/14-document-types.md`)
Business-Wrap ships **17 document types**, each a designed starter document in both languages: `blank`, `srs`, `brd`, `frs`, `rtm`, `process-flow`, `test-plan`, `test-cases`, `defect-report`, `user-manual`, `uat-signoff`, `release-notes`, `tor`, `change-request`, `minutes`, `business-case`, `tot`. Every type exports PDF and DOCX in Arabic and English and keeps the ribbon, diagrams, profile, watermark and Explain.

| Want | Do |
|---|---|
| Let the person pick | the editor opens on the **start page** (a gallery of the types); File tab, **Start page** (Ctrl+Alt+N) brings it back |
| List the types | `npx business-wrap types` (id, code, category, cover design, names) |
| Create one | `npx business-wrap new --type <id> [--title "…"]`, or `/business-wrap:new --type <id>`; an unknown id is refused and the valid ids are listed |
| Which type fits | a spec of what a system must do: `brd` (business side), `frs` (function by function), `srs` (an e-service, or built from evidence); testing: `test-plan`, `test-cases`, `defect-report`; hand-over: `user-manual`, `uat-signoff`, `release-notes`; governance: `tor`, `change-request`, `minutes`, `business-case`; `tot` for training; `process-flow` for as-is and to-be; `rtm` to trace requirements to tests |

A type is placeholder content to fill in, never client data. An evidence pack (`bible/09-template-packs.md`) is a different path: it builds a requirements document from a process model or a crawl. Adding a type is one folder in `templates/_doctypes/` (contract in its README).

## Start a document: harvest / ابدأ وثيقة: الاستخراج (`bible/08-harvest.md`)

> **Safety: the crawler never files a request unless you ask.** A crawl is a dry run: it reads every step and stops before the final action (Send, Submit, Confirm, Pay, Finish; «إرسال»، «تقديم»، «حفظ وإرسال»، «تأكيد»، «دفع»), logging «stopped before submit». Filing a real request needs `submit: true` in the config **and** `--yes-file-real-request` (or typing YES when asked). The editor and the MCP tool never file. Statuses then come from the model or the config's `statuses` list.

Two ways in, one result: `document.ar.json` + `document.en.json` and an editor.

| You have | Run | Notes |
|---|---|---|
| A BPMN 2.0 export (Flowable, Camunda, Activiti), a draw.io diagram, or a YAML/JSON step list | `npm run harvest:model -- <file> [--out dir]` · MCP `harvest_model` · editor **New document → From a process model** | lanes/groups → actors, user tasks → stories, gateways/conditions/timers → rules, end events → statuses; the figure shows people's steps only. A live back-office tracking diagram is a read-only second source beside the export: graph JSON with `"source": "backoffice"`, differences recorded (`bible/08-harvest.md`) |
| Both: a crawl and a model of the same service | `npm run harvest:merge -- <harvest.json> <process.json\|model>` · MCP `harvest_merge` · editor **New document → Merge two harvests** | the union with the source of each chapter and status row; disagreements listed as conflicts; a second harvest `--into` the same folder merges, never overwrites |
| A live e-service | `npm run harvest:crawl -- <crawl.json>` · MCP `harvest_crawl` · editor **New document → Walk the live service** (needs `npm run serve`) | headed Chrome, one tab, keyboard first, robots respected, OTP/captcha pause waits for the human; credentials only as `$env:NAME` / `$secret:key` |

Rules that cost a rebuild if skipped:
- Never put a password in a crawl config; use `$env:` or `.local/harvest-secrets.json`.
- SPA portals: give the crawl a `waitFor` ready selector and `preForm` steps (terms, Continue), and `formRoot` / `exclude` when the page has a header language switcher; expression assignees need `--roles roles.json` (an unmapped role is asked for, never called "User").
- Harvested names are kept as written; a one-language source gives both editions the same names: review before issuing.
- Everything printed is editable (labels, title, cover code, field names and values, design, template parts); the rules and pointers are in `bible/04-edits-contract.md` § Everything is editable.
- After editing the flow in the **Process** panel, press **Rebuild the sections**; control data, revisions and placed logos stay.

## The full requirements document from evidence / الوثيقة الكاملة من الأدلة (`bible/09-template-packs.md`)

The harvest above gives a quick document; **this is the method that yields the finished one** (any business: e-service, e-shop, call centre, internal approval, SaaS feature, generic 29148). End to end:

1. **Pick the pack**: `node engine/srs/cli.mjs packs` (`e-service`, `e-commerce`, `call-centre`, `approval`, `saas`, `generic`) or write one (`templates/_example-custom/`, `templates/pack.schema.json`, then `node engine/srs/cli.mjs validate <folder>`).
2. **Write the organisation profile** (`bible/contracts/profile.schema.json`; fictional samples in `samples/organisation/`): entity, words, the **code table** (the code is looked up, never derived; absent = the build stops), code format, serial format, control-table values. Keep a real profile outside the repo.
3. **Gather evidence, cheapest first**: the process model (`--model`, with `--roles names.json` giving every actor, stage, **button caption**, end and duration in both languages); a crawl of the form (`npm run harvest:crawl`, `--harvest`); a **service record** (`--record`, `bible/contracts/service-record.schema.json`) for fees, documents, legislation, administrative reference, outputs, integrations, desk sections, earlier issue, each fact with its source. An empty list in the record means «none, stated»; a missing key becomes a named open question.
4. **Build**: `node engine/srs/cli.mjs build --pack <id> --profile p.json --model m --roles names.json --harvest h.json --record r.json --out <dir> --export`. It writes `01-harvest.json`, `02-evidence.json` (model + element ledger + fill + questions), both document JSONs, `fill.md`, the editor and PDF + DOCX.
5. **Read `fill.md` and the open questions**, not the PDF first: every section says evidence / derived / template / question / stated-none, and the ledger lists anything no section took up. Answer questions by adding evidence (record, names), then rebuild; never type the answer into the PDF.
6. **Client wording**: a correction the client wrote goes into `--corrections corrections.json` (matched by text, replayed every build; stale or missing ones are reported). Small one-off edits go through the editor (`edits.json`).
7. **Gates**: `npm test` (includes `tests/srs.test.mjs`) and `PYTHONUTF8=1 python security/check.py`.

## Quick reference
| Task | Command |
|---|---|
| Palette contrast gate + swatches | `python palette/check.py` |
| Build a theme from a design pack | `python design/build.py [design/custom/<name>/pack.json]` |
| Security gate (tree + history) | `python security/check.py` |
| Build the editor for documents (`*.ar.json` / `*.en.json`) | `node engine/build-editor.mjs <doc.json or folder> --out out/x.editor.html` |
| Editor with one-click PDF + DOCX and page thumbnails | `node engine/cli.mjs open out/x.editor.html` (background host, no window; prints the address) |
| Turn off every host, server and browser window of this install | `node engine/cli.mjs stop --all` |
| Export without the UI (edits replayed) | `node engine/export.mjs --doc <document.json> --edits <edits.json> --locale ar\|en` |
| Requirements document from evidence through a pack | `node engine/srs/cli.mjs build --pack <id> --profile p.json [--model m --roles n.json --harvest h.json --record r.json] --out dir --export` |
| Sample, editor check, accessibility check | `npm run sample` · `npm test` |
| The same actions as MCP tools (build_editor, apply_edits, export_document, …) | `node mcp/cli.mjs` — see `mcp/README.md` |
