---
name: business-wrap
description: Use when a requirements or specification document (SRS, service card, business requirements, workflow, user stories and acceptance criteria) or any other document a business analyst or tester hands over (BRD, FRS, test plan, test cases, user manual, UAT sign-off, release notes, ToR, change request, minutes, TOT guide) must be produced, rebuilt, edited or exported as an Arabic and/or English PDF and DOCX from evidence; when someone wants to open the Business-Wrap editor or make small edits in an HTML replica instead of regenerating; when a design pack, palette, typography tokens, logo slot or font setup is changed; when a document's fonts, RTL text, pagination, colours or Type 3 glyphs look wrong; when a document should start from a process model (BPMN, Flowable, Camunda, draw.io, step list) or from crawling a live e-service; or before publishing the repo (security gate). Arabic triggers - وثيقة متطلبات، خطة اختبار، دليل مستخدم، ملاحظات إصدار، محضر اجتماع، الشروط المرجعية، صفحة البداية، مواصفات الخدمة، بطاقة الخدمة، قصص المستخدمين، معايير القبول، مخطط سير العمل، افتح المحرر، محرر الوثيقة، تعديل الوثيقة، تصدير PDF أو DOCX، استخراج من نموذج إجراء، المرور على الخدمة، حزمة التصميم، لوحة الألوان، الخطوط، فحص الأمان.
---

# Business-Wrap

Turns observed evidence into a governed, bilingual (AR RTL / EN LTR) requirements document; a person edits an HTML replica of the PDF+DOCX; export writes PDF, DOCX, the edits file and a theme pack. Every rule has a gate.

## First: check for an update (once a day, never auto-update)
At the start of any Business-Wrap task run `node update/cli.mjs --check --lang <ar|en>` from this skill folder (or `npx business-wrap update --check`, or the MCP tool `check_update`). It is cached and makes at most one request a day; "can't check" means say nothing.
If it prints a notice, tell the user in ONE line, in their language: the new version and the three highlights it printed, and offer `node update/cli.mjs --apply --yes` (Claude Code plugin: `/plugin update business-wrap`). Never update without their consent. In the editor (0.11.0) the person updates themselves: opened through `npm run serve -- <editor.html>` it checks at launch, shows the notes in a popup and updates on their click, keeping their documents, edits and history (Settings → Update; from `file://` it explains how). So open the editor through the server when you can. After an update, read `node update/cli.mjs --notes`: follow its «Migration notes» (changed commands, schemas) before anything else. An edits file whose `version` is newer than the engine is refused: update first, never down-convert it. Full rules: `bible/07-updates.md`.

## Local learning / التعلّم المحلي (mandatory, `bible/10-learning.md`)
Before harvesting, authoring or generating, read the learned rules (MCP `learning_rules`, or `.local/learning/rules.md`) and apply them. After the user's edits and after an export, run `learning_distill` (`npm run learn`). Tell the user in ONE line which learned rules were applied. Conflicts (`learning_conflicts`) go to the user side by side; never resolve, promote, retire or forget on your own. The journal stays on this machine: never copy it into a document, a commit or a message.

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

<div dir="rtl">

المحرر جزء من المهارة وجاهز للفتح: **`assets/editor/business-wrap.html`**. افتحه في Google Chrome فيبدأ على وثيقة فارغة بالعربية والإنجليزية؛ والمثال في قائمة الخدمات؛ ولفتح ملف JSON لوثيقتك استخدم «استيراد». للتصدير إلى PDF وDOCX بنقرة، والصور المصغرة للصفحات، وخطافات الويب: شغّل `node engine/cli.mjs open` من نسخة المستودع بعد `npm install` (أو `/business-wrap:open` أو أداة MCP `open_in_editor`)، فيعمل الخادم المحلي في الخلفية دون أي نافذة، ويعود الأمر فوراً بالعنوان ويفتح المتصفح عليه، وتُكتب مخرجاته في `HISTORY\host.log`. وحين يطلب منك المستخدم فتح المحرر فهذه الطريقة وحدها: لا `node engine/serve.mjs` في طرفية، ولا `start powershell` ولا `Start-Process`، لأنها تترك نافذة طرفية مفتوحة. ولإيقاف كل شيء: زر الإيقاف في الشريط (يسأل أولاً ويحفظ كل التبويبات، ثم يوقف الخادم وكل عملية شغّلها هذا التثبيت ونوافذ المتصفح الخاصة به)، أو `node engine/cli.mjs stop --all`. والإعدادات ومعلومات البرنامج والتحديث من قسم «العرض» في الشريط أو Ctrl+K ← الإعدادات. ولبناء محرر خاص بوثائقك: `node engine/build-editor.mjs`. وبعد تغيير `editor/` أو `engine/` أعد بناء الملف بالأمر `npm run skill-html`.

</div>

## Document types / أنواع الوثائق (0.18.0, `bible/14-document-types.md`)
Business-Wrap ships **17 document types**, each a designed starter document in both languages: `blank`, `srs`, `brd`, `frs`, `rtm`, `process-flow`, `test-plan`, `test-cases`, `defect-report`, `user-manual`, `uat-signoff`, `release-notes`, `tor`, `change-request`, `minutes`, `business-case`, `tot`. Every type exports PDF and DOCX in Arabic and English and keeps the ribbon, diagrams, profile, watermark and Explain.

| Want | Do |
|---|---|
| Let the person pick | the editor opens on the **start page** (a gallery of the types); File tab, **Start page** (Ctrl+Alt+N) brings it back |
| List the types | `npx business-wrap types` (id, code, category, cover design, names) |
| Create one | `npx business-wrap new --type <id> [--title "…"]`, or `/business-wrap:new --type <id>`; an unknown id is refused and the valid ids are listed |
| Which type fits | a spec of what a system must do: `brd` (business side), `frs` (function by function), `srs` (an e-service, or built from evidence); testing: `test-plan`, `test-cases`, `defect-report`; hand-over: `user-manual`, `uat-signoff`, `release-notes`; governance: `tor`, `change-request`, `minutes`, `business-case`; `tot` for training; `process-flow` for as-is and to-be; `rtm` to trace requirements to tests |

A type is placeholder content to fill in, never client data. An evidence pack (`bible/09-template-packs.md`) is a different path: it builds a requirements document from a process model or a crawl. Adding a type is one folder in `templates/_doctypes/` (contract in its README).

<div dir="rtl">

يضم بزنس راب **17 نوعا من الوثائق**، كل نوع وثيقة ابتدائية مصممة بالعربية والإنجليزية. وكل نوع يصدر PDF وDOCX باللغتين ويحتفظ بالشريط والمخططات والملف الشخصي والعلامة المائية وأداة الشرح. يختار المستخدم من **صفحة البداية** (تبويب «ملف» ثم «صفحة البداية»، أو Ctrl+Alt+N)، أو تنشئ أنت النوع بالأمر `npx business-wrap new --type <id>`. المحتوى نص نموذجي يملؤه المستخدم، ولا بيانات عميل فيه.

</div>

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

<div dir="rtl">

> **الأمان: المرور لا يقدّم طلباً أبداً إلا إذا طلبت ذلك.** المرور تشغيل تجريبي: يقرأ كل خطوة ويتوقف قبل الإجراء النهائي («إرسال» و«تقديم» و«حفظ وإرسال» و«تأكيد» و«دفع»، وSend وSubmit وConfirm وPay وFinish)، ويسجل «stopped before submit». ولتقديم طلب حقيقي يلزم `submit: true` في الإعدادات **و**`--yes-file-real-request` (أو كتابة YES عند السؤال). والمحرر وأداة MCP لا يقدّمان أبداً. وتؤخذ الحالات حينها من النموذج أو من قائمة `statuses` في الإعدادات.

طريقان والنتيجة واحدة: `document.ar.json` و`document.en.json` ومحرر.

| لديك | شغّل | ملاحظات |
|---|---|---|
| تصدير BPMN 2.0 (Flowable أو Camunda أو Activiti)، أو مخطط draw.io، أو قائمة خطوات YAML أو JSON | `npm run harvest:model -- <file> [--out dir]` · أداة MCP `harvest_model` · في المحرر **وثيقة جديدة ← من نموذج إجراء** | المسارات والمجموعات ← الأطراف، ومهام المستخدم ← القصص، والبوابات والشروط والمهل ← القواعد، وأحداث النهاية ← الحالات؛ والمخطط يعرض خطوات الأشخاص فقط. ومخطط التتبع الحي في النظام الخلفي مصدر ثانٍ للقراءة فقط بجانب التصدير: JSON مع `"source": "backoffice"` وتُسجَّل الفروق (`bible/08-harvest.md`) |
| مرور ونموذج للخدمة نفسها | `npm run harvest:merge -- <harvest.json> <process.json\|model>` · أداة MCP `harvest_merge` · في المحرر **وثيقة جديدة ← دمج حصادين** | الاتحاد مع مصدر كل فصل وكل صف حالة؛ والاختلافات تُعرض تعارضات؛ والحصاد الثاني `--into` المجلد نفسه يُدمج ولا يحل محل الأول |
| خدمة إلكترونية فعلية | `npm run harvest:crawl -- <crawl.json>` · أداة MCP `harvest_crawl` · في المحرر **وثيقة جديدة ← المرور على الخدمة الفعلية** (يحتاج `npm run serve`) | Chrome ظاهر، وتبويب واحد، ولوحة المفاتيح أولاً، واحترام robots، والتوقف للرمز المؤقت أو التحقق البشري حتى يتدخل الإنسان؛ وبيانات الدخول فقط بصيغة `$env:NAME` أو `$secret:key` |

قواعد يكلّف تجاوزها إعادة البناء:
- لا تضع كلمة مرور في إعدادات المرور؛ استخدم `$env:` أو `.local/harvest-secrets.json`.
- بوابات SPA: أعطِ المرور محدد الجاهزية `waitFor` وخطوات `preForm` (الشروط والمتابعة)، و`formRoot` و`exclude` حين يكون في الترويسة مبدّل لغة؛ والمكلَّفون بالتعبيرات يحتاجون `--roles roles.json` (والدور غير المحسوم يُسأل عنه، ولا يُسمى "User").
- الأسماء المستخرجة تبقى كما وردت؛ والمصدر المكتوب بلغة واحدة يعطي النسختين الأسماء نفسها، فراجعها قبل الإصدار.
- كل ما يُطبع قابل للتحرير (التسميات والعنوان ورمز الغلاف وأسماء الحقول وقيمها والتصميم وأجزاء القالب)؛ والقواعد والمؤشرات في `bible/04-edits-contract.ar.md`.
- بعد تعديل السير في لوحة **الإجراء** اضغط **أعد بناء الأقسام**؛ ويبقى ضبط الوثيقة والمراجعات والشعارات الموضوعة.

</div>

## The full requirements document from evidence / الوثيقة الكاملة من الأدلة (`bible/09-template-packs.md`)

The harvest above gives a quick document; **this is the method that yields the finished one** (any business: e-service, e-shop, call centre, internal approval, SaaS feature, generic 29148). End to end:

1. **Pick the pack**: `node engine/srs/cli.mjs packs` (`e-service`, `e-commerce`, `call-centre`, `approval`, `saas`, `generic`) or write one (`templates/_example-custom/`, `templates/pack.schema.json`, then `node engine/srs/cli.mjs validate <folder>`).
2. **Write the organisation profile** (`bible/contracts/profile.schema.json`; fictional samples in `samples/organisation/`): entity, words, the **code table** (the code is looked up, never derived; absent = the build stops), code format, serial format, control-table values. Keep a real profile outside the repo.
3. **Gather evidence, cheapest first**: the process model (`--model`, with `--roles names.json` giving every actor, stage, **button caption**, end and duration in both languages); a crawl of the form (`npm run harvest:crawl`, `--harvest`); a **service record** (`--record`, `bible/contracts/service-record.schema.json`) for fees, documents, legislation, administrative reference, outputs, integrations, desk sections, earlier issue, each fact with its source. An empty list in the record means «none, stated»; a missing key becomes a named open question.
4. **Build**: `node engine/srs/cli.mjs build --pack <id> --profile p.json --model m --roles names.json --harvest h.json --record r.json --out <dir> --export`. It writes `01-harvest.json`, `02-evidence.json` (model + element ledger + fill + questions), both document JSONs, `fill.md`, the editor and PDF + DOCX.
5. **Read `fill.md` and the open questions**, not the PDF first: every section says evidence / derived / template / question / stated-none, and the ledger lists anything no section took up. Answer questions by adding evidence (record, names), then rebuild; never type the answer into the PDF.
6. **Client wording**: a correction the client wrote goes into `--corrections corrections.json` (matched by text, replayed every build; stale or missing ones are reported). Small one-off edits go through the editor (`edits.json`).
7. **Gates**: `npm test` (includes `tests/srs.test.mjs`) and `PYTHONUTF8=1 python security/check.py`.

<div dir="rtl">

الحصاد أعلاه يعطي وثيقة سريعة؛ **وهذه هي الطريقة التي تنتج الوثيقة النهائية** لأي نشاط: اختر الحزمة، واكتب ملف تعريف الجهة (وجدول الرموز فيه: الرمز يُبحث عنه ولا يُشتق)، واجمع الأدلة (نموذج الإجراء مع أسماء الأزرار باللغتين، وقراءة النموذج، وسجل الخدمة بمصدر كل معلومة)، ثم `node engine/srs/cli.mjs build … --export`، ثم اقرأ `fill.md` والأسئلة المفتوحة وأجب عنها بإضافة أدلة لا بالكتابة في PDF، وضع تصحيحات العميل في `corrections.json`، ثم شغّل البوابات.

</div>

## When NOT to use
- A free-form letter, slide deck or marketing page (no evidence chain, no gates).
- Editing a delivered PDF/DOCX by hand: edit through the editor so the change survives the next rebuild.

## Read next (progressive disclosure)
| Need | Read |
|---|---|
| What runs, in what order | `bible/01-pipeline.md` (AR: `.ar.md`) |
| What a document must contain, AR/EN rules, pagination | `bible/02-document-standard.md` |
| Which gate proves what | `bible/03-gates.md` |
| The editor's edits JSON | `bible/04-edits-contract.md`, `bible/contracts/edits.schema.json` |
| A symptom you have seen before | `bible/05-lessons.md` |
| Colours, sizes, page geometry, custom design | `bible/06-design-system.md`, `design/README.md` |
| Fonts setup, Type 3 | `fonts/README.md` |
| Start a document from a BPMN / draw.io / YAML model or a live service | `bible/08-harvest.md`, `bible/contracts/harvest.schema.json` |
| The full requirements document from evidence, template packs, profiles, the evidence ledger | `bible/09-template-packs.md`, `templates/pack.schema.json`, `bible/contracts/service-record.schema.json`, `bible/contracts/profile.schema.json` |
| What the tool learned from the user's edits; rules, conflicts, privacy | `bible/10-learning.md`, `npm run learn -- rules` |
| The 17 document types, the start page, adding a type | `bible/14-document-types.md`, `templates/_doctypes/README.md` |
| Writing a rule with its believable mistake and the message, and turning it into a test case | `bible/15-rules-and-mistakes.md` |
| Install, quickstart, troubleshooting | `docs/guide.md` |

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

Always `PYTHONUTF8=1` on Windows; Python packages through `uv`.

## Rules that cost a rebuild if skipped
1. Evidence, not memory: one named source per section; a missing source prints a stated gap, never an invented value.
2. Union merges, never select-one; one fact computed once before anything reads it.
3. Edits go through `edits.json`; never hand-edit the document JSON.
4. AR and EN editions are one unit: a structural change made in one is made in the other.
5. Thmanyah fonts only (Cairo banned), printed from TrueType; binaries never committed.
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
