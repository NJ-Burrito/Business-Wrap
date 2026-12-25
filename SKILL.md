---
name: business-wrap
description: Use when a requirements or specification document (SRS, service card, business requirements, workflow, user stories and acceptance criteria) or any other document a business analyst or tester hands over (BRD, FRS, test plan, test cases, user manual, UAT sign-off, release notes, ToR, change request, minutes, TOT guide) must be produced, rebuilt, edited or exported as an Arabic and/or English PDF and DOCX from evidence; when someone wants to open the Business-Wrap editor or make small edits in an HTML replica instead of regenerating; when a design pack, palette, typography tokens, logo slot or font setup is changed; when a document's fonts, RTL text, pagination, colours or Type 3 glyphs look wrong; when a document should start from a process model (BPMN, Flowable, Camunda, draw.io, step list) or from crawling a live e-service; or before publishing the repo (security gate). Arabic triggers - وثيقة متطلبات، خطة اختبار، دليل مستخدم، ملاحظات إصدار، محضر اجتماع، الشروط المرجعية، صفحة البداية، مواصفات الخدمة، بطاقة الخدمة، قصص المستخدمين، معايير القبول، مخطط سير العمل، افتح المحرر، محرر الوثيقة، تعديل الوثيقة، تصدير PDF أو DOCX، استخراج من نموذج إجراء، المرور على الخدمة، حزمة التصميم، لوحة الألوان، الخطوط، فحص الأمان.
---

# Business-Wrap

Turns observed evidence into a governed, bilingual (AR RTL / EN LTR) requirements document; a person edits an HTML replica of the PDF+DOCX; export writes PDF, DOCX, the edits file and a theme pack. Every rule has a gate. Always set `PYTHONUTF8=1` on Windows and install Python packages through `uv`. Commands run from this skill folder.

## First: check for an update (once a day, never auto-update)
At the start of any Business-Wrap task run `node update/cli.mjs --check --lang <ar|en>` (or `npx business-wrap update --check`, or the MCP tool `check_update`). It is cached and makes at most one request a day; "can't check" means say nothing.
If it prints a notice, tell the user in ONE line, in their language: the new version and the three highlights it printed, and offer `node update/cli.mjs --apply --yes` (Claude Code plugin: `/plugin update business-wrap`). Never update without their consent. In the editor (0.11.0) the person updates themselves: opened through the local host it checks at launch, shows a banner and updates on their click (Settings → Update; from `file://` it explains how), so open the editor through the host when you can. After an update, read `node update/cli.mjs --notes` and follow its «Migration notes» before anything else. An edits file whose `version` is newer than the engine is refused: update first, never down-convert it. Full rules: `bible/07-updates.md`.

## Local learning / التعلّم المحلي (mandatory, `bible/10-learning.md`)
Before harvesting, authoring or generating, read the learned rules (MCP `learning_rules`, or `.local/learning/rules.md`) and apply them. After the user's edits and after an export, run `learning_distill` (`npm run learn`). Tell the user in ONE line which learned rules were applied. Conflicts (`learning_conflicts`) go to the user side by side; never resolve, promote, retire or forget on your own. The journal stays on this machine: never copy it into a document, a commit or a message.

## Open the editor / افتح المحرر
The editor ships ready to open: **`assets/editor/business-wrap.html`**. To launch it with one-click PDF + DOCX, run `node engine/cli.mjs open [doc.json | folder | editor.html]` (needs `npm install` once; also `/business-wrap:open`, MCP `open_in_editor`). It starts the local host in the background with no window. **When a person asks you to launch the editor, use only this:** never run `node engine/serve.mjs` in a terminal, never `start powershell` / `Start-Process`, never a background shell job, because each leaves a console window open. Turn everything off with `node engine/cli.mjs stop --all` (MCP `close_editor`). After changing `editor/` or `engine/`, run `npm run skill-html`.

## Start a document
| The user wants | Do |
|---|---|
| A starter document of one of the 17 types (`blank`, `srs`, `brd`, `frs`, `rtm`, `process-flow`, `test-plan`, `test-cases`, `defect-report`, `user-manual`, `uat-signoff`, `release-notes`, `tor`, `change-request`, `minutes`, `business-case`, `tot`) | `npx business-wrap new --type <id> [--title "…"]`; content is placeholder, never client data |
| A quick document from a process model, a crawl, or both merged | `npm run harvest:model` / `harvest:crawl` / `harvest:merge` (MCP `harvest_*`) |
| The finished requirements document from evidence | `node engine/srs/cli.mjs build --pack <id> --profile p.json … --export` |

**Safety: the crawler never files a request unless you ask.** A crawl is a dry run that stops before the final action (Send, Submit, Confirm, Pay, Finish; «إرسال»، «تقديم»، «حفظ وإرسال»، «تأكيد»، «دفع»). Filing a real request needs `submit: true` in the config **and** `--yes-file-real-request` (or typing YES when asked). The editor and the MCP tool never file. Never put a password in a crawl config; use `$env:` or `.local/harvest-secrets.json`.

**Before harvesting, building from evidence, choosing a document type or using any editor, export or check command, read `bible/00-how-to.md`** (Arabic pair `bible/00-how-to.ar.md`, read it when the user works in Arabic): the options and flags, and the rules that cost a rebuild if skipped.

## When NOT to use
- A free-form letter, slide deck or marketing page (no evidence chain, no gates).
- Editing a delivered PDF/DOCX by hand: edit through the editor so the change survives the next rebuild.

## Read next (when the task reaches it)
| When | Read |
|---|---|
| You need what runs, in what order | `bible/01-pipeline.md` (AR: `.ar.md`) |
| Writing or checking what a document must contain, AR/EN rules, pagination | `bible/02-document-standard.md` |
| A gate fails or you need what it proves | `bible/03-gates.md` |
| Writing an edits JSON | `bible/04-edits-contract.md`, `bible/contracts/edits.schema.json` |
| A symptom looks familiar | `bible/05-lessons.md` |
| Changing colours, sizes, page geometry, custom design | `bible/06-design-system.md`, `design/README.md` |
| Setting up fonts, Type 3 | `fonts/README.md` |
| Harvesting from a model or a live service | `bible/08-harvest.md`, `bible/contracts/harvest.schema.json` |
| Template packs, profiles, the evidence ledger | `bible/09-template-packs.md`, `templates/pack.schema.json`, `bible/contracts/service-record.schema.json`, `bible/contracts/profile.schema.json` |
| Learned rules, conflicts, privacy | `bible/10-learning.md`, `npm run learn -- rules` |
| Document types, the start page, adding a type | `bible/14-document-types.md`, `templates/_doctypes/README.md` |
| Writing a rule with its believable mistake and message, or turning it into a test case | `bible/15-rules-and-mistakes.md` |
| Install, quickstart, troubleshooting | `docs/guide.md` |

## Rules that cost a rebuild if skipped
1. Evidence, not memory: one named source per section; a missing source prints a stated gap, never an invented value.
2. Union merges, never select-one; one fact computed once before anything reads it.
3. Edits go through `edits.json`; never hand-edit the document JSON.
4. AR and EN editions are one unit: a structural change made in one is made in the other.
5. NJ-Font only (Cairo banned), printed from TrueType; the only committed binaries are the bundled NJ-Font files.
6. Logo slots ship empty; the tool watermark stays in the editor UI and never reaches an output.
7. Zero client content in the repo; run `security/check.py` before every commit and push.
8. Judge Arabic PDF text with poppler `pdftotext -enc UTF-8`; an empty read is a tool suspicion.
9. A user story is a `stories` block (`id`, `name`, `as`, `goal`, `acceptance[]`, optional `actions` and `dictionary` tables), not a subhead plus plain tables. A label subhead («جدول الإجراءات», «قاموس البيانات والمصطلحات») followed by a table still prints as the story card (0.16.3), but only a `stories` block keeps the card's fields and tools.

## Common mistakes
| Mistake | Fix |
|---|---|
| Re-rendering the stage after the one you changed | re-run from the stage that owns the fact (`bible/01-pipeline.md`) |
| A colour or pt typed into a template | add or use a token; rebuild the theme |
| "All fixes applied" | prove per item from the printed PDF: "N of M applied" |
| Fonts look right in the editor, wrong in the PDF | the PDF used CFF → Type 3, or a `file://` font was refused; see `docs/guide.md` § Troubleshooting |
