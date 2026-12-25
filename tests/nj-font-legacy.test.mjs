// Documents, design packs and saved editor files that name the pre-NJ-Font families still open and export in NJ-Font.
import './_isolate.mjs';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { exportDocx, loadTheme, i18n, REPO } from '../engine/export.mjs';
import { designTheme, renderDocument, njFonts } from '../engine/render.mjs';
import { rewrapEditorHtml } from '../engine/build-editor.mjs';
import { py } from '../engine/py.mjs';
import { pyEnv } from '../engine/platform.mjs';

let fails = 0;
const ok = (name, cond, info = '') => { console.log(`${cond ? 'PASS' : 'FAIL'}  nj-font-legacy: ${name}${info ? `  — ${info}` : ''}`); if (!cond) fails += 1; };
const OLD = /thmanyah/i;

ok('names, stems and stacks map', njFonts("'Thmanyah Serif Display',thmanyahseriftext,thmanyah sans") === "'NJ Serif Display',NJ Serif Text,NJ Sans");
const theme = loadTheme();
const doc = JSON.parse(fs.readFileSync(path.join(REPO, 'samples', 'event-permit', 'document.en.json'), 'utf8'));
doc.design = { fonts: { text: 'Thmanyah Serif Text', display: 'Thmanyah Serif Display' } };
const block = doc.chapters.flatMap((c) => c.sections || []).flatMap((s) => s.blocks || []).find((b) => typeof b.paragraphs?.[0] === 'string');
block.paragraphs[0] = { text: block.paragraphs[0], marks: [[0, 3, 'font', 'Thmanyah Sans']] };
const before = JSON.stringify(doc);
const t = designTheme(theme, doc);
ok('a saved font choice reads as NJ', t.fonts.text === 'NJ Serif Text' && t.fonts.display === 'NJ Serif Display');
ok('an uploaded face keeps its own name', designTheme(theme, { design: { fonts: { text: 'Thmanyah Sans' }, fontFaces: [{ family: 'Thmanyah Sans' }] } }).fonts.text === 'Thmanyah Sans');
const html = renderDocument(doc, { locale: 'en', labels: i18n().doc.en, theme, fontCss: '', logos: theme.logos });
ok('print HTML names NJ only, the font mark too', !OLD.test(html) && /font-family:'NJ Sans'/.test(html));
ok('the stored document is not rewritten', JSON.stringify(doc) === before);

const out = fs.mkdtempSync(path.join(process.env.TEMP || '/tmp', 'bw-njfont-'));
const docx = path.join(out, 'legacy.docx');
exportDocx(doc, { locale: 'en', theme, docxPath: docx });
const [cmd, args] = py(['-c', "import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);print(''.join(z.read(n).decode('utf8') for n in z.namelist() if n.endswith('.xml')))", docx], []);
const xml = spawnSync(cmd, args, { encoding: 'utf8', env: pyEnv(), maxBuffer: 1 << 26 }).stdout || '';
ok('DOCX names NJ only', xml.includes('NJ Serif Text') && xml.includes('NJ Sans') && !OLD.test(xml), [...new Set(xml.match(/.{40}(thmanyah).{40}/gi) || [])].slice(0, 3).join(' | ') || xml.length);

// a file saved by an older version: re-wrapped with the bundled faces, its document untouched
const old = zlib.gunzipSync(fs.readFileSync(path.join(REPO, 'tests', 'fixtures', 'history', '0.13.0.html.gz'))).toString('utf8');
const neu = rewrapEditorHtml(old);
const faces = /<style id="bw-fonts">([\s\S]*?)<\/style>/.exec(neu)?.[1] || '';
ok('an old saved editor gets the NJ faces', neu !== old && !OLD.test(faces) && /font-family:'NJ Serif Text'/.test(faces));
const data = JSON.parse(/<script type="application\/json" id="bw-data">([\s\S]*?)<\/script>/.exec(neu)[1]);
ok('its theme names NJ', !OLD.test(JSON.stringify(data.theme.fonts)));
fs.rmSync(out, { recursive: true, force: true });
console.log(fails ? `FAILED: nj-font-legacy ${fails}` : 'ALL PASS: nj-font-legacy');
process.exit(fails ? 1 : 0);
