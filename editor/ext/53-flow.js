/* Writing flow for a business analyst (docs/ux/2026-12-22-ba-review.md): the steps between «I want to add a requirement» and typing it.
 *   - a leaf that only holds a mark to fill in («…», «[n]», «[Name]») is selected when it is entered, so typing replaces it;
 *   - a new row, section or chapter takes the caret; a coded row (FR-03) proposes the next free code;
 *   - Tab in the last cell adds a row, as in Word; from a last row nobody filled Tab leaves the table, so the keyboard is never trapped;
 *   - the Check panel counts the guidance text of the document type that is still there;
 *   - a change is named by its place on the page, never by its pointer in the file. */
const FLOW_MARK = /^\s*(…|\.{3}|\[[^\]]+\]|«[^»]+»)\s*$/;
/** Selects the whole leaf (the next key replaces it). */
function flowSelect(el) {
  const r = document.createRange();
  r.selectNodeContents(el);
  const s = getSelection();
  s.removeAllRanges(); s.addRange(r);
}
/** The leaf at `path` takes the caret with its text selected. */
function flowEnter(path, ed = S.ed) {
  const el = mainOf(ed)?.querySelector(`[data-p="${CSS.escape(path)}"]:not(.toc *)`);
  if (!el) return false;
  if (el.tabIndex < 0 && !el.hasAttribute('tabindex')) el.tabIndex = -1;
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: 'nearest' });
  flowSelect(el);
  return true;
}
/** An empty cell shows the house word for «nothing» («None» / «لا يوجد») that is not in the document: it is a mark to fill in too. */
const flowIsMark = (el) => {
  const ed = el.closest('main.bw-doc')?.dataset.locale;
  const leaf = ed && M[S.svc]?.[ed] ? get(cur(ed).doc, el.dataset.p) : undefined;
  return leaf === '' || (leaf !== undefined && FLOW_MARK.test(textOf(leaf)));
};
const flowLeaf = (e) => { const el = e.target.closest?.('#bw-pair [data-p]'); return el?.isContentEditable && !el.querySelector('[data-p]') && flowIsMark(el) ? el : null; };
document.addEventListener('focusin', (e) => { const el = flowLeaf(e); if (el) flowSelect(el); });
document.addEventListener('click', (e) => { const el = flowLeaf(e); if (el && getSelection().isCollapsed) flowSelect(el); }); // the press put the caret inside after the focus

/** The code after the highest one of the same family in column 0: FR-01, FR-02 → FR-03. '' when the rows carry no codes. */
function nextRowCode(rows, near, step = 0) {
  const m = /^([A-Z]{1,6}(?:-[A-Z]{1,6})*-)(\d{1,4})$/.exec(textOf(rows[near]?.[0] ?? '').trim());
  if (!m) return '';
  const nums = rows.map((r) => textOf(r?.[0] ?? '').trim()).filter((x) => x.startsWith(m[1]) && /^\d+$/.test(x.slice(m[1].length))).map((x) => +x.slice(m[1].length));
  return m[1] + String(Math.max(...nums) + 1 + step).padStart(m[2].length, '0');
}
/** A row to insert below row `near`: empty cells, its code proposed when the table numbers its rows. */
const newRow = (rows, near, w, step = 0) => Array.from({ length: w || 1 }, (_, c) => (c === 0 && w > 1 && Array.isArray(rows) ? nextRowCode(rows, near, step) : ''));
{
  const add = A.rowAdd;
  A.rowAdd = () => {
    const x = tableCtx();
    const n = cur().ops.length;
    add();
    const op = cur().ops.slice(n).find((o) => o.op === 'insert' && Array.isArray(o.value) && x && o.path.startsWith(`${x.rows}/`));
    if (op) flowEnter(`${op.path}/${op.value[0] ? 1 : 0}`);
  };
}
/** A new section, chapter or paragraph opens with its own words selected: type its name at once. */
const flowAfter = (o, k, leaf) => {
  const f = o[k];
  o[k] = (...a) => {
    const e = cur(), n = e.ops.length, r = f(...a);
    const op = e.ops.slice(n).find((x) => x.op === 'insert');
    if (op) flowEnter(leaf(op));
    return r;
  };
};
flowAfter(W2_OBJECTS, 'section', (op) => `${op.path}/title`);
flowAfter(W2_OBJECTS, 'chapter', (op) => `${op.path}/title`);
flowAfter(A, 'addPara', (op) => (op.value?.paragraphs ? `${op.path}/paragraphs/0` : op.path));
/** Tab in the last cell of a body table. true = handled. */
function flowTab(e) {
  if (e.key !== 'Tab' || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return false;
  const td = e.target.closest?.('#bw-pair table[data-rows] td[data-p]');
  const table = td?.closest('table[data-rows]');
  if (!td?.isContentEditable || !/^\/chapters\/.*\/blocks\/\d+\/rows$/.test(table.dataset.rows) || td.closest('[data-tabs]')) return false;
  const rows = get(cur().doc, table.dataset.rows);
  const m = /\/(\d+)\/(\d+)$/.exec(td.dataset.p);
  if (!Array.isArray(rows) || !m || +m[1] !== rows.length - 1 || +m[2] !== rows[+m[1]].length - 1) return false;
  if (rows[+m[1]].slice(1).every((c) => !textOf(c).trim() || FLOW_MARK.test(textOf(c)))) return false; // a row nobody filled: Tab goes on
  e.preventDefault();
  A.rowAdd();
  return true;
}

/* ── guidance text still in place ── */
const FLOW_STARTER = new Map();
/** The guidance leaves of the document's own type in `ed` (the registry's starter), or null while the registry is not loaded. */
function starterSet(docType, ed) {
  const k = `${docType}|${ed}`;
  if (!FLOW_STARTER.has(k)) {
    const raw = EXT.start?.type?.(docType)?.docs?.[ed];
    if (!raw) return null;
    FLOW_STARTER.set(k, new Set(textLeaves(JSON.parse(raw)).filter((x) => /\/paragraphs\/\d+$/.test(x.path)).map((x) => textOf(x.value))));
  }
  return FLOW_STARTER.get(k);
}
/** Paths of the leaves that still say what the starter said: its guidance paragraphs, and every mark to fill in. */
function starterLeft(d, ed = S.ed) {
  if (!d.docType) return [];
  const set = starterSet(d.docType, ed);
  if (!set) return [];
  return textLeaves(d).filter((x) => x.path.startsWith('/chapters/') && (FLOW_MARK.test(textOf(x.value)) || (/\/paragraphs\/\d+$/.test(x.path) && set.has(textOf(x.value))))).map((x) => x.path);
}

/* ── the name of a place ── */
/** Where a change was made, in the words of the page: «3.3 Functional requirements, row 2, column 2». `later`: the ops after it; once a chapter or a
 *  section was added, moved or removed the pointer may mean another section now, so the section is not named rather than named wrongly. */
function placeName(path, later = []) {
  const p = String(path || '');
  if (p.startsWith('/control')) return t('flowControl');
  if (p.startsWith('/overlays')) return t('selImage');
  if (p.startsWith('/design') || p.startsWith('/layout')) return t('theme');
  const m = /^\/chapters\/(\d+)(?:\/sections\/(\d+))?/.exec(p);
  if (!m) return t('flowDocument');
  const d = cur().doc, NUM = docNumbers(d);
  const moved = later.some((o) => o.op !== 'setText' && /^\/chapters\/(\d+|-)(\/sections\/(\d+|-))?$/.test(o.path));
  const ch = d.chapters[+m[1]], s = m[2] != null ? ch?.sections[+m[2]] : null;
  const bits = [];
  if (!moved && ch) bits.push(s ? `${NUM.sec[+m[1]][+m[2]]} ${textOf(s.title)}` : `${NUM.ch[+m[1]]} ${textOf(ch.title)}`);
  const rc = /\/rows\/(\d+)(?:\/(\d+))?$/.exec(p), para = /\/paragraphs\/(\d+)$/.exec(p);
  if (rc) bits.push(rc[2] != null ? t('flowRow', { r: +rc[1] + 1, c: +rc[2] + 1 }) : `${kindName('row')} ${+rc[1] + 1}`);
  else if (para) bits.push(t('flowPara', { n: +para[1] + 1 }));
  else if (/\/title$/.test(p)) bits.push(t('flowTitle'));
  return bits.join(S.ui === 'ar' ? '، ' : ', ') || t('flowDocument');
}

/* ── the outline moves chapters and sections ── */
function outlineHtml() {
  const d = cur().doc, NUM = docNumbers(d);
  const row = (ptr, no, title, i, n) => {
    const name = `${no} ${textOf(title)}`.trim();
    const mv = (dir, k, off) => `<button type="button" class="ol-mv" data-omv="${ptr}" data-od="${dir}" title="${esc(t(k, { x: name }))}" aria-label="${esc(t(k, { x: name }))}"${off ? ' disabled' : ''}>${ic(dir < 0 ? 'moveUp' : 'moveDown')}</button>`;
    return `<div class="ol-r"><button type="button" class="ol-go" data-go="${ptr}/title">${esc(name)}</button>${n > 1 ? mv(-1, 'flowUp', i === 0) + mv(1, 'flowDown', i === n - 1) : ''}</div>`;
  };
  return `<ol class="list nav ol">${d.chapters.map((ch, i) => `<li>${row(`/chapters/${i}`, NUM.ch[i], ch.title, i, d.chapters.length)}<ol>${ch.sections.map((s, j) => `<li>${row(`/chapters/${i}/sections/${j}`, NUM.sec[i][j], s.title, j, ch.sections.length)}</li>`).join('')}</ol></li>`).join('')}</ol>`;
}
function outlineMove(ptr, dir) {
  const m = /^(.*)\/(\d+)$/.exec(ptr);
  const n = get(cur().doc, m[1]).length, to = +m[2] + dir;
  if (to < 0 || to >= n) return;
  S.typingGroup = null;
  commit([{ op: 'move', from: ptr, path: `${m[1]}/${to}` }], { mirror: true });
  S.sel = null; paintSel(); refreshUi();
  if (S.drawer === 'outline') openDrawer('outline', true);
  const pick = (d) => root.querySelector(`.drawer [data-omv="${m[1]}/${to}"][data-od="${d}"]:not([disabled])`);
  (pick(dir) || pick(-dir))?.focus(); // the same button follows the section, so a second press moves it again
  mainOf(S.ed)?.querySelector(`[data-p="${m[1]}/${to}/title"]:not(.toc *)`)?.scrollIntoView({ block: 'center', behavior: isCalm() ? 'auto' : 'smooth' });
}

bwExt({
  on: {
    keydown: flowTab,
    boot: () => { root.addEventListener('click', (e) => { const b = e.target.closest?.('.drawer [data-omv]'); if (b) outlineMove(b.dataset.omv, +b.dataset.od); }); },
  },
});
