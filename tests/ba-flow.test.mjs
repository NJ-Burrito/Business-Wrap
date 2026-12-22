// A business analyst's writing flow (docs/ux/2026-12-22-ba-review.md), one check per fix, in Arabic and English, in real headless Chrome over file://:
//   first open: the start page comes up while the «who are you» card is still unanswered · a name typed beside Create names both editions, the picker and a new figure ·
//   an unnamed English edition never shows the Arabic placeholder · «…» is replaced by typing · Tab in the last cell adds a row with the next code and the caret in it, and leaves
//   an unfilled row · a cited code is not a duplicate, a repeated one is · guidance text left is counted · the outline moves a section in both editions · a new section's name is
//   selected · a tool with nothing picked says what to do · Find counts while typing, Enter goes on · changes are named by place · Ctrl+K finds a section and searches the text ·
//   a question's words read in the UI's direction · the Explain panel is never over the field being written · Save carries a mark while the file is behind · 520 px cuts nothing off
//   node tests/ba-flow.test.mjs
import './_isolate.mjs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildEditor } from '../engine/build-editor.mjs';
import { REPO } from '../engine/export.mjs';
import { suite, launchChrome, sleep, waitFor } from './_harness.mjs';

const S = suite('ba-flow'); const { check } = S;
process.env.BW_LOCAL_DIR ||= path.join(S.tmp, 'local');
const file = path.join(S.tmp, 'ba.editor.html');
buildEditor({ inputs: [path.join(REPO, 'samples', 'blank')], out: file, set: 'ba-flow', docTypes: true });
const url = `${pathToFileURL(file).href}?start=1`;
const W = {
  en: { name: 'Shop licence renewal', none: 'خدمة جديدة', find: 'request', pal: 'business rules', pick: /Pick a paragraph/, place: /^Edit text 3\.3 Functional requirements, row 3, column 2/, no: 'zzqq', dir: 'ltr' },
  ar: { name: 'تجديد رخصة متجر', none: 'New service', find: 'الطلب', pal: 'قواعد', pick: /اختر فقرة/, place: /^تعديل نص 3\.3 .*، الصف 3، العمود 2/, no: 'ظظقق', dir: 'rtl' },
};
const FR = '/chapters/2/sections/2/blocks/1/rows';
const sh = (page, fn, a) => page.evaluate(([f, x]) => new Function('r', 'a', `return (${f})(r, a)`)(document.getElementById('bw-ui-host').shadowRoot, x), [fn.toString(), a]);

let browser = null;
await S.run(async () => {
  browser = await launchChrome();
  const open = async (ui, { w = 1440, h = 900, card = false } = {}) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    await ctx.addInitScript(([l, c]) => { localStorage.setItem('bw:ui', l); localStorage.setItem('bw:profile-prompt', c ? '1' : '0'); window.__bwProbePorts = []; }, [ui, card]);
    const page = await ctx.newPage();
    page.setDefaultTimeout(20000);
    page.errs = []; page.on('pageerror', (e) => page.errs.push(e.message));
    await page.goto(url);
    await page.waitForFunction(() => window.BW?.ready);
    const started = await waitFor(() => page.evaluate(() => document.documentElement.dataset.bwStart === 'open'), 12000);
    return { ctx, page, started };
  };
  for (const ui of ['en', 'ar']) {
    const L = W[ui], oth = ui === 'en' ? 'ar' : 'en';
    { // first open, card unanswered
      const { ctx, page, started } = await open(ui, { card: true });
      const c = await waitFor(() => sh(page, (r) => { const m = r.querySelector('.pf-first .bw-modal-card'); if (!m) return null; const q = m.getBoundingClientRect(), h = m.querySelector('h2'); const over = [...r.querySelectorAll('.st-tile')].some((x) => { const b = x.getBoundingClientRect(); return b.right > q.left + 8 && b.left < q.right - 8 && b.bottom > q.top && b.top < q.bottom; }); return { over, dir: getComputedStyle(h).direction }; }));
      check(`${ui}: first open: the start page shows while the «who are you» card waits, and the card covers no document type`, started && c && !c.over, JSON.stringify({ started, c }));
      check(`${ui}: the card's words read ${L.dir}`, c?.dir === L.dir, JSON.stringify(c));
      await ctx.close();
    }
    const { ctx, page } = await open(ui);
    const doc = (f, ed = ui) => page.evaluate(([e, x]) => new Function('d', `return ${x}`)(window.BW.M[window.BW.S.svc][e].doc), [ed, f]);
    const cell = (r, c) => page.locator(`td[data-p="${FR}/${r}/${c}"]`).first();
    const focus = () => page.evaluate(() => [document.activeElement?.dataset?.p || '', String(getSelection())]);
    const picker = () => sh(page, (r) => r.querySelector('[data-a="svc"]').selectedOptions[0].textContent);

    // unnamed: the edition's own words
    await page.locator('.st-tile[data-type="srs"]').dblclick();
    await page.waitForFunction(() => document.documentElement.dataset.bwStart === 'closed'); await sleep(500);
    check(`${ui}: an unnamed document never goes by the other language's placeholder in the picker`, (await picker()) !== L.none, await picker());
    const err = await page.evaluate(() => window.BW.validate().filter((x) => x[0] === 'err' && !x[1].includes('Thmanyah')).map((x) => x[1])); // a machine without the licensed font reports that, rightly
    check(`${ui}: a new SRS starts with no error in the Check panel (FR-01 cites BR-01, it does not define it)`, err.length === 0, err.join(' | '));

    // named at Create
    await page.evaluate(() => window.BW.EXT.start.open());
    await page.locator('.st-tile[data-type="srs"]').click();
    await page.locator('[data-st-name]').fill(L.name);
    await page.locator('[data-st-name]').press('Enter');
    await page.waitForFunction(() => document.documentElement.dataset.bwStart === 'closed'); await sleep(600);
    const titles = [await doc('d.control.title'), await doc('d.control.title', oth)];
    check(`${ui}: the name typed beside Create is the title of both editions, and Enter creates`, titles.every((x) => x.endsWith(`: ${L.name}`)), titles.join(' | '));
    check(`${ui}: the picker shows that name`, (await picker()) === L.name, await picker());

    // guidance left
    const left = () => page.evaluate(() => window.BW.validate().filter((x) => x[0] === 'warn').map((x) => x[1]).join(' | '));
    const n0 = +(/: (\d+)\./.exec(await left()) || [])[1];
    check(`${ui}: the Check panel counts the guidance text still in place`, n0 > 10, await left());

    // «…» is replaced
    await cell(2, 1).click(); await page.keyboard.type('Log each decision.'); await sleep(200);
    check(`${ui}: typing in a «…» cell replaces it`, (await doc('d.chapters[2].sections[2].blocks[1].rows[2][1]')) === 'Log each decision.', await doc('d.chapters[2].sections[2].blocks[1].rows[2][1]'));
    check(`${ui}: and the count goes down by one`, +(/: (\d+)\./.exec(await left()) || [])[1] === n0 - 1, await left());
    const cover = await sh(page, (r) => { const d = r.querySelector('.xpl-dock').getBoundingClientRect(), t = document.activeElement.closest('table').getBoundingClientRect(); return d.left < t.right && d.right > t.left && d.top < t.bottom && d.bottom > t.top; });
    check(`${ui}: the Explain panel is not over the table being written`, !cover);
    check(`${ui}: Save carries its mark and says how many changes wait`, await sh(page, (r) => { const b = r.querySelector('.bar-save'); return b.hasAttribute('data-dirty') && /\d/.test(b.title.replace('Ctrl+S', '')); }));

    // Tab adds a row with the next code
    await cell(2, 4).click(); await page.keyboard.type('Test'); await page.keyboard.press('Tab'); await sleep(400);
    const rows = await doc('d.chapters[2].sections[2].blocks[1].rows'), f1 = await focus();
    check(`${ui}: Tab in the last cell adds a row, coded FR-04, in both editions, the caret in its next cell`, rows.length === 4 && rows[3][0] === 'FR-04' && (await doc('d.chapters[2].sections[2].blocks[1].rows[3][0]', oth)) === 'FR-04' && f1[0] === `${FR}/3/1`, JSON.stringify([rows[3], f1]));
    await page.keyboard.type('Send a receipt.'); await sleep(200);
    check(`${ui}: typing goes straight into the new row`, (await doc('d.chapters[2].sections[2].blocks[1].rows[3][1]')) === 'Send a receipt.');
    await page.keyboard.press('Control+a'); await page.keyboard.press('Delete'); await sleep(200);
    await cell(3, 4).click(); await page.keyboard.press('Tab'); await sleep(300);
    check(`${ui}: Tab leaves a last row nobody filled (the keyboard is never trapped)`, (await doc('d.chapters[2].sections[2].blocks[1].rows.length')) === 4 && !(await focus())[0].startsWith(FR), JSON.stringify(await focus()));
    // a real duplicate is still an error
    await cell(3, 0).click(); await page.keyboard.press('Control+a'); await page.keyboard.type('FR-01'); await sleep(200);
    check(`${ui}: a code used twice in the code column is still an error`, await page.evaluate(() => window.BW.validate().some((x) => x[0] === 'err' && /FR-01/.test(x[1]))));
    await page.keyboard.press('Control+z'); await sleep(200);

    // changes named by place
    await page.evaluate(() => window.BW.openDrawer('history'));
    const log = await sh(page, (r) => [...r.querySelectorAll('.drawer .log > li')].map((x) => x.innerText.split('\n')[0].trim()));
    check(`${ui}: the change log names the place, not the pointer`, log.some((x) => L.place.test(x)) && !log.some((x) => /\/chapters\//.test(x)), log.join(' | '));

    // a version's name, asked while the caret is in the text: the answer goes to the question, never into the document; Enter saves it
    const P0 = '/chapters/0/sections/0/blocks/0/paragraphs/0';
    await page.locator(`[data-p="${P0}"]`).first().click(); await page.evaluate(() => window.BW.openDrawer('history'));
    const before = await doc('d.chapters[0].sections[0].blocks[0].paragraphs[0]');
    await page.locator('.drawer [data-k="snap"]').click();
    await waitFor(() => sh(page, (r) => r.activeElement?.tagName === 'TEXTAREA'), 5000); await sleep(600); await page.keyboard.type('v1'); await page.keyboard.press('Enter');
    check(`${ui}: Enter saves a one-line question (a version's name)`, await waitFor(() => page.evaluate(() => window.BW.M[window.BW.S.svc][window.BW.S.ed].versions.some((v) => v.name === 'v1')), 5000));

    check(`${ui}: and nothing of it lands in the document`, (await doc('d.chapters[0].sections[0].blocks[0].paragraphs[0]')) === before);

    // outline
    await page.evaluate(() => window.BW.openDrawer('outline'));
    const t4 = await doc('d.chapters[2].sections[4].title'), o4 = await doc('d.chapters[2].sections[4].title', oth);
    await page.locator('.drawer [data-omv="/chapters/2/sections/4"][data-od="-1"]').click(); await sleep(300);
    const foc = await sh(page, (r) => r.activeElement?.dataset.omv);
    check(`${ui}: the outline moves a section up in both editions and keeps the focus on it`, (await doc('d.chapters[2].sections[3].title')) === t4 && (await doc('d.chapters[2].sections[3].title', oth)) === o4 && foc === '/chapters/2/sections/3', String(foc));
    const sz = await sh(page, (r) => [...r.querySelectorAll('.drawer .ol-mv')].every((x) => { const b = x.getBoundingClientRect(); return b.width >= 24 && b.height >= 24 && x.getAttribute('aria-label'); }));
    check(`${ui}: its arrows are named and at least 24 px`, sz);
    await page.evaluate(() => window.BW.undo()); await sleep(200);
    check(`${ui}: one undo puts it back`, (await doc('d.chapters[2].sections[4].title')) === t4);

    // a new section's name is selected
    await page.locator('[data-p="/chapters/2/sections/4/title"]').last().click();
    await page.evaluate(() => window.BW.runAction('insSection')); await sleep(400);
    const f2 = await focus();
    await page.keyboard.type('Fees'); await sleep(200);
    check(`${ui}: a new section opens with its name selected`, f2[0] === '/chapters/2/sections/5/title' && (await doc('d.chapters[2].sections[5].title')) === 'Fees', JSON.stringify(f2));

    // comparing with the saved version names places too
    await page.evaluate(() => window.BW.openDrawer('history'));
    await sh(page, (r) => r.querySelector('.drawer [data-diff="0"]').click());
    const cmp = await sh(page, (r) => r.querySelector('.drawer .difftable').textContent);
    check(`${ui}: comparing with a saved version shows the new section and no pointer`, cmp.includes('Fees') && !cmp.includes('/chapters/'), cmp.slice(0, 200));

    // nothing picked
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
    await page.evaluate(() => window.BW.runAction('moveUp')); await sleep(200);
    check(`${ui}: a tool pressed with nothing picked says what to do`, L.pick.test(await sh(page, (r) => r.querySelector('.toasts').innerText)));

    // find
    await page.keyboard.press('Control+f'); await sleep(400); await page.keyboard.type(L.find); await sleep(150);
    const out = () => sh(page, (r) => r.querySelector('.drawer .out').textContent);
    const a1 = await out(); await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); await sleep(150); const a2 = await out();
    check(`${ui}: Find counts while typing and Enter goes to the next one, which is marked on the page`, /\d+$/.test(a1) && / 2\/\d+$/.test(a2) && await page.evaluate(() => !!document.querySelector('.bw-hit')), `${a1} | ${a2}`);
    await page.keyboard.press('Shift+Enter'); await sleep(100);
    check(`${ui}: Shift+Enter goes back`, / 1\/\d+$/.test(await out()), await out());
    await page.keyboard.press('Control+a'); await page.keyboard.type(L.no); await sleep(100);
    check(`${ui}: no result says so`, (await out()).includes(L.no), await out());

    // palette
    await page.keyboard.press('Escape'); await page.keyboard.press('Control+k'); await sleep(300); await page.keyboard.type(L.pal); await sleep(200);
    const pal = await sh(page, (r) => ({ go: r.querySelectorAll('#cmdlist [data-goto]').length, find: r.querySelectorAll('#cmdlist [data-find]').length }));
    await page.locator('#cmdlist [data-goto]').first().click(); await sleep(300);
    check(`${ui}: Ctrl+K finds a section by its words and jumps to it`, pal.go >= 1 && pal.find === 1 && /^\/chapters\/2\/sections\/\d+\/title$/.test(await page.evaluate(() => window.BW.S.sel?.p || '')), JSON.stringify(pal));

    // a question reads in the UI's direction
    await page.locator('[data-p="/chapters/1/sections/2/blocks/0/paragraphs/0"]').first().click();
    page.evaluate(() => window.BW.runAction('delete')); await sleep(400);
    check(`${ui}: the Delete question reads ${L.dir}`, (await sh(page, (r) => getComputedStyle(r.querySelector('.dialog strong')).direction)) === L.dir);
    check(`${ui}: no page error`, page.errs.length === 0, page.errs.join(' | '));
    await ctx.close();

    { // a split screen
      const { ctx: c2, page: p2 } = await open(ui, { w: 520, h: 800 });
      const cut = await sh(p2, (r) => { const s = r.querySelector('.bw-start'); return { side: s.scrollWidth - s.clientWidth, cut: [...s.querySelectorAll('button, input, .st-tile')].filter((x) => { const b = x.getBoundingClientRect(); return x.checkVisibility() && b.width && (b.left < -1 || b.right > innerWidth + 1); }).map((x) => x.getAttribute('aria-label') || x.textContent.trim().slice(0, 20)) }; });
      check(`${ui}: at 520 px nothing on the start page is cut off`, cut.side <= 0 && cut.cut.length === 0, JSON.stringify(cut));
      await c2.close();
    }
  }
}, () => browser?.close());
S.finish();
