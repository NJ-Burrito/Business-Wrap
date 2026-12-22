/* Writing flow for a business analyst (docs/ux/2026-12-22-ba-review.md): the steps between «I want to add a requirement» and typing it.
 *   - a leaf that only holds a mark to fill in («…», «[n]», «[Name]») is selected when it is entered, so typing replaces it;
 *   - a new row, section or chapter takes the caret; a coded row (FR-03) proposes the next free code;
 *   - Tab in the last cell adds a row, as in Word; from a last row nobody filled Tab leaves the table, so the keyboard is never trapped;
 * The row's code, the guidance count, the names of places and the outline are the editor's own (editor-design.js, editor-panels.js). */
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

bwExt({
  on: {
    keydown: flowTab,
  },
});
