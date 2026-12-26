// 0.20.0 · the review-notes form: page 2 of the SRS type, after the cover and before the document control (`doc.reviewForm`, one A4 page a reviewer fills by hand).
//   1. the registry validator accepts the SRS type with the form (both editions, same shape) and refuses a malformed one
//   2. HTML: the form comes after the cover and before «Document control», carries every approved string, 12 numbered rows, 3 tick boxes per row, the company column,
//      reads the theme's own tokens (no hard-coded colour), uses «·» and never «←» (NJ-Font has no glyph for it), every string is editable at its /reviewForm pointer
//   3. an edit at a form pointer applies (the edits contract needs no new op); `layout.hide: ['review']` removes the form and its CSS; a type without one prints no byte of it
//   4. PDF (real Chrome): the form adds exactly one page, page 2 is the form, page 3 the document control, and no Type 3 / non-NJ-Font font is added
//   5. DOCX (python-docx): the form is in the file, before the document control, and the hidden form is not
//   node tests/run.mjs review-form-0200
import './_isolate.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { py } from '../engine/py.mjs';
import { chromium } from 'playwright-core';
import { exportPdf, exportDocx, loadTheme, launchOptions, i18n } from '../engine/export.mjs';
import { renderDocument } from '../engine/render.mjs';
import { applyOps } from '../engine/edits.mjs';
import { readZip, entryData } from '../engine/zip.mjs';
import * as DT from '../engine/doctypes.mjs';
import { validateType, reviewFormErrors } from '../tools/doctypes/check.mjs';

const results = [];
let failed = 0;
const check = (name, ok, detail = '') => {
  results.push(`${ok ? 'PASS' : 'FAIL'}  review-form-0200: ${name}${detail && !ok ? '  | ' + String(detail).replace(/\s+/g, ' ').slice(0, 300) : ''}`);
  if (!ok) failed += 1;
};
const theme = loadTheme();
const labels = i18n().doc;
const BIDI = /[‎‏‪-‮⁦-⁩]/g;
const NOMARKS = (s) => String(s).replace(/[ً-ْ]/g, ''); // the engine strips tashkeel from anything printed
const plain = (s) => NOMARKS(s).replace(/<[^>]*>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(BIDI, '').replace(/\s+/g, ' ');
const html = (doc, ed) => renderDocument(doc, { locale: ed, labels: labels[ed], theme, fontCss: '', logos: theme.logos });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bw-rf-'));

// the approved Arabic wording (design preview v7, no tashkeel in visible text: it splits words when the PDF is copied); the English pair is the unit
const AR = ['نموذج ملاحظات مراجعة وثيقة متطلبات النظام SRS', 'اسم المراجع', 'التاريخ', 'لا تكتب على الوثيقة', 'اكتب جميع الملاحظات في الجدول أدناه فقط.', 'لكل ملاحظة',
  'الصفحة · القسم أو البند · الملاحظة والتعديل المطلوب · النوع:', 'تعديل · إضافة · حذف', 'عمود الشركة', '«رد الشركة / الإجراء المتخذ» تعبئه الشركة بعد استلام النموذج.',
  'يعبئه المراجع', 'تعبئه الشركة', '#', 'الصفحة', 'القسم / البند', 'الملاحظة والتعديل المطلوب', 'النوع', 'رد الشركة / الإجراء المتخذ', 'تعديل', 'إضافة', 'حذف',
  'تحتاج مساحة أكبر؟ اطبع نسخة إضافية من هذه الصفحة.', 'صفحة النموذج', 'من'];
const EN = ['Review notes form', 'Reviewer name', 'Date', 'Do not write on the document', 'Record all notes in the table below only.', 'For each note',
  'Page · section or clause · note and required change · type:', 'Edit · Add · Delete', 'Company column', 'Company response / action taken', 'Filled in by the reviewer', 'Filled in by the company',
  'Page', 'Section / clause', 'Note and required change', 'Type', 'Edit', 'Add', 'Delete', 'Need more space? Print an extra copy of this page.', 'Form page', 'of'];

// 1. the registry validator
const v = validateType('srs');
check('the registry validator accepts the SRS type with its form (both editions, same shape)', v.errors.length === 0, v.errors.join(' | '));
const good = DT.compose('srs', 'en').reviewForm;
check('a malformed form is refused (no columns, 99 rows, a missing foot)', reviewFormErrors({ ...good, columns: [] }, 'en').length > 0 && reviewFormErrors({ ...good, rows: 99 }, 'en').length > 0 && reviewFormErrors({ ...good, foot: {} }, 'en').length > 0);

for (const ed of ['ar', 'en']) {
  const doc = DT.compose('srs', ed);
  const h = html(doc, ed);
  const at = (s) => h.indexOf(s);
  const form = h.slice(at('<div class="bw-review"'), at('<h2'));
  const text = plain(form);
  check(`${ed}: the form is after the cover and before the document control`, at('class="cover"') >= 0 && at('class="cover"') < at('<div class="bw-review"') && at('<div class="bw-review"') < at('data-p="/labels/controlChapter"'));
  const want = ed === 'ar' ? AR : EN;
  const miss = want.filter((s) => !text.includes(NOMARKS(s)));
  const stored = JSON.stringify(doc.reviewForm);
  const lost = want.filter((s) => !stored.includes(s));
  check(`${ed}: every string of the approved wording is in the form (${want.length})`, miss.length === 0, miss.join(' | '));
  check(`${ed}: the stored wording is the approved one and carries no tashkeel`, lost.length === 0 && !/[ً-ْ]/.test(stored), lost.join(' | '));
  check(`${ed}: 12 numbered rows, 3 tick boxes per row, 6 columns, the company column tinted`, (form.match(/<td class="n">/g) || []).length === 12 && (form.match(/class="rf-cb"/g) || []).length === 36 && (form.match(/<th[ >]/g) || []).length === 8 && (form.match(/<td class="co">/g) || []).length === 12);
  check(`${ed}: step 2 uses «·», the form carries no «←» anywhere`, !/←/.test(form) && !/←/.test(JSON.stringify(doc.reviewForm)) && /·/.test(text));
  const css = h.slice(h.indexOf('/* 0.20.0 review-notes form'), h.indexOf('/* 0.20.0 review-notes form') + 6000);
  check(`${ed}: the form's CSS reads the theme tokens and hard-codes no colour but the tick box's white`, css.includes('var(--primary)') && css.includes('var(--accent)') && css.includes('var(--card)') && !/#[0-9a-f]{3,6}\b/i.test(css.replace(/background:#fff/g, '')));
  check(`${ed}: only the 22/16/14/12/10 pt scale (no 8 pt meta size) in the form CSS and DOCX`, !css.includes('--t-meta') && !/Pt\(8\)|S\['meta'\]/.test(fs.readFileSync(new URL('../engine/docx/docx_review.py', import.meta.url), 'utf8')));
  check(`${ed}: one page (a fixed content height, a break after) and every string editable at /reviewForm/...`, /\.bw-review\{[^}]*height:26\d(\.\d)?mm/.test(css) && /break-after:page/.test(css) && (form.match(/data-p="\/reviewForm\//g) || []).length >= 24);
  // 3. an edit, hiding the form, a type without one
  const out = applyOps(doc, [{ op: 'setText', path: '/reviewForm/title', value: 'X' }, { op: 'setText', path: '/reviewForm/columns/3', value: 'Y' }]);
  check(`${ed}: edits at /reviewForm pointers apply and print`, out.reviewForm.title === 'X' && html(out, ed).includes('>Y<'));
  const hid = { ...doc, layout: { ...(doc.layout || {}), hide: [...(doc.layout?.hide || []), 'review'] } };
  const hh = html(hid, ed);
  check(`${ed}: layout.hide «review» removes the form and its CSS`, !hh.includes('bw-review') && !hh.includes('review-notes form'));
  const blank = html(DT.compose('minutes', ed), ed);
  check(`${ed}: a type without the form prints no byte of it`, !blank.includes('bw-review') && !blank.includes('class="rf-'));
}

// 4 and 5. the real exports
const browser = await chromium.launch({ ...launchOptions(), args: [...(launchOptions().args || []), '--bw-session=bw-rf0200'] });
const run = (cmd, a) => spawnSync(cmd, a, { encoding: 'utf8' });
const pages = (f) => +((/Pages:\s+(\d+)/.exec(run('pdfinfo', [f]).stdout || '') || [])[1] || 0);
const pdfPage = (f, n) => NOMARKS(run('pdftotext', ['-enc', 'UTF-8', '-f', String(n), '-l', String(n), f, '-']).stdout || '').replace(BIDI, '').replace(/\s+/g, ' ');
const docxText = (f) => NOMARKS(((f) => { const z = readZip(f); const e = z.find((x) => x.name === 'word/document.xml'); return entryData(z, e).toString('utf8').replace(/<[^>]+>/g, '').replace(BIDI, ''); })(f));
try {
  for (const ed of ['ar', 'en']) {
    const doc = DT.compose('srs', ed);
    const hid = { ...doc, layout: { ...(doc.layout || {}), hide: [...(doc.layout?.hide || []), 'review'] } };
    const f = path.join(tmp, `${ed}.pdf`), g = path.join(tmp, `${ed}-hidden.pdf`);
    let ok = true;
    try { await exportPdf(doc, { locale: ed, theme, pdfPath: f, browser }); await exportPdf(hid, { locale: ed, theme, pdfPath: g, browser }); } catch (e) { ok = false; check(`${ed}: PDF export does not throw`, false, e.message); }
    if (ok) {
      check(`${ed}: PDF, the form adds exactly one page (${pages(f)} against ${pages(g)} without it)`, pages(f) === pages(g) + 1);
      const p2 = pdfPage(f, 2), p3 = pdfPage(f, 3);
      check(`${ed}: PDF, page 2 is the form and page 3 the document control`, p2.includes(ed === 'ar' ? NOMARKS('يعبئه المراجع') : 'Filled in by the reviewer') && !p3.includes(ed === 'ar' ? NOMARKS('يعبئه المراجع') : 'Filled in by the reviewer') && p3.includes(ed === 'ar' ? 'ضبط الوثيقة' : 'Document control'), p2.slice(0, 80) + ' // ' + p3.slice(0, 80));
      // the last row's last tick word is above the foot line (the page is full, nothing overlaps) and the form's text uses only the 16/12/10 pt sizes
      const code = ['import sys,json,pymupdf', 'p=pymupdf.open(sys.argv[1])[1]', 'w=p.get_text("words")',
        'rm=lambda t:"".join(c for c in t if not "\u064b"<=c<="\u0652")',
        'tk=[x[3] for x in w if rm(x[4])==sys.argv[2]]', 'ft=[x[1] for x in w if rm(x[4])==sys.argv[3]]',
        'sz=sorted({round(s["size"],1) for b in p.get_text("dict")["blocks"] for l in b.get("lines",[]) for s in l["spans"] if s["text"].strip() and 50<s["bbox"][1]<790})',
        'print(json.dumps({"tick":max(tk) if tk else -1,"foot":min(ft) if ft else -1,"sizes":sz}))'].join('\n');
      const m = spawnSync(...py(['-c', code, f, ed === 'ar' ? 'حذف' : 'Delete', ed === 'ar' ? 'تحتاج' : 'Need'], ['pymupdf']), { encoding: 'utf8', env: { ...process.env, PYTHONUTF8: '1' } });
      let geo = {}; try { geo = JSON.parse((m.stdout || '').trim().split(/\r?\n/).pop()); } catch { geo = { err: (m.stderr || m.stdout || '').slice(0, 200) }; }
      check(`${ed}: PDF, the 12th row ends above the foot line (${geo.tick} < ${geo.foot} pt)`, geo.tick > 0 && geo.foot > geo.tick, JSON.stringify(geo));
      check(`${ed}: PDF, the form's text is set in the 16 / 12 / 10 pt scale only (${(geo.sizes || []).join(', ')})`, Array.isArray(geo.sizes) && geo.sizes.length > 0 && geo.sizes.every((z) => [16, 12, 10].includes(Math.round(z))), JSON.stringify(geo));
      const fonts = run('pdffonts', [f]).stdout || '';
      check(`${ed}: PDF, no Type 3 font and no family but NJ-Font`, !/Type 3/.test(fonts) && fonts.split('\n').slice(2).filter(Boolean).every((l) => /\bNJ ?(Sans|Serif)/i.test(l)), fonts);
      if (ed === 'ar' || ed === 'en') { const png = path.join(tmp, `${ed}-p2`); run('pdftoppm', ['-r', '80', '-f', '2', '-l', '2', '-png', f, png]); check(`${ed}: PDF, page 2 renders to an image`, fs.readdirSync(tmp).some((n) => n.startsWith(`${ed}-p2`) && n.endsWith('.png'))); }
    }
    const d1 = path.join(tmp, `${ed}.docx`), d2 = path.join(tmp, `${ed}-hidden.docx`);
    try {
      exportDocx(doc, { locale: ed, theme, docxPath: d1 });
      exportDocx(hid, { locale: ed, theme, docxPath: d2 });
      const t = docxText(d1), key = ed === 'ar' ? NOMARKS('يعبئه المراجع') : 'Filled in by the reviewer', ctl = ed === 'ar' ? 'ضبط الوثيقة' : 'Document control';
      check(`${ed}: DOCX holds the form before the document control and not when hidden`, t.includes(key) && t.indexOf(key) < t.indexOf(ctl) && !docxText(d2).includes(key), `${t.indexOf(key)} ${t.indexOf(ctl)}`);
    } catch (e) { check(`${ed}: DOCX export does not throw`, false, e.message); }
  }
} finally { await browser.close().catch(() => {}); }
fs.rmSync(tmp, { recursive: true, force: true });

console.log(results.join('\n'));
console.log(failed ? `\n${failed} FAILED` : `\nreview-form-0200: all ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
