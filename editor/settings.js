/* Business-Wrap editor — the Settings page (0.11.0; reworked 0.17.0 notes 8, 9, 10), concatenated after update.js.
 * A drawer («الإعدادات» / Settings), reached from the toolbar's View section and Ctrl+K. Cards, most used first (every group starts collapsed; the person opens what they need):
 * Preferences (language, word direction, page view, reduced motion), Update (installed vs latest, last check, «تحقّق الآن»,
 * auto-check on launch), File icons, Local learning (mounted by learning-hook.js through BW_LEARNING.mount(el)) and
 * About (name, logo, version, release date, repository: only what a user needs; embedded at build time, so it shows from
 * file:// too). Extension cards follow (collapsible groups, as before). Each preference is written to the store it already had
 * (bw:ui, bw:dir:<ed>, bw:pages, bw:calm, bw:update-auto). The check itself is update.js (BW_UPDATE).
 * the host on/off control is NOT here. It lives only in the top bar (editor/ext/18-server.js); this file keeps
 * the shared start / probe helpers (SRV, srvProbe, srvBegin, srvWait) that control uses.
 * Declarations only (hoisted): openDrawer('settings') calls them. */

function setStamp(ts) {
  if (!ts) return t('set.never');
  try { return new Date(ts).toLocaleString(S.ui === 'ar' ? 'ar-u-nu-latn' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }); } catch { return new Date(ts).toISOString(); }
}
/** One line saying where the update check stands (never a guess: what the last check answered, or why it could not). */
function setStatusText(st) {
  if (!updServed()) return '';
  if (!st) return '';
  if (st.status === 'checking') return t('set.st.checking');
  if (st.status === 'available') return t('set.st.available', { v: st.latest });
  if (st.status === 'current') return t('set.st.current');
  if (st.status === 'off') return t('set.st.off');
  return t(`set.why.${st.reason || 'error'}`);
}
function setUpdateInner() {
  const st = updState();
  const served = updServed();
  const avail = st?.status === 'available' && st.current === DATA.version;
  const latest = avail ? st.latest : st?.status === 'current' ? DATA.version : '—';
  return `<dl class="set-dl">
<dt>${esc(t('set.version'))}</dt><dd><bdi dir="ltr">${esc(DATA.version || '—')}</bdi></dd>
<dt>${esc(t('set.latest'))}</dt><dd><bdi dir="ltr">${esc(latest)}</bdi>${avail ? ` <span class="set-new">${esc(t('upd.whatsNew'))}</span>` : ''}</dd>
<dt>${esc(t('set.lastChecked'))}</dt><dd>${esc(setStamp(st?.checkedAt))}</dd>
</dl>
<p class="set-status" role="status" aria-live="polite" data-st="${esc(st?.status || '')}">${esc(setStatusText(st))}</p>
<div class="btns"><button type="button" class="b primary" data-k="updCheck"><span class="i">${ic('updCheck')}</span><span class="w">${esc(t('set.checkNow'))}</span></button>${avail ? `<button type="button" class="b" data-k="updNow"><span class="i">${ic('update')}</span><span class="w">${esc(t('set.updateNow'))}</span></button>` : ''}</div>
${setSwitch('auto', updAuto(), t('set.auto'))}
${served ? '' : `<div class="set-file"><p>${esc(t('set.file'))}</p><p><b>${esc(t('set.fileServe'))}</b><code dir="ltr">npm run serve -- &lt;editor.html&gt;</code></p><p><b>${esc(t('set.fileCli'))}</b><code dir="ltr">npx business-wrap update --apply --yes</code></p></div>`}
<p class="hint">${esc(t('set.dataSafe'))}</p>`;
}
/** A segmented control with a sliding pill: --n segments, --i the pressed one (settings.css moves the pill with a spring). */
let SET_SLIDE = null; // {k, from}: the segmented control whose pill slides from its old place once the drawer is redrawn
function setSeg(k, items, label) {
  const to = Math.max(0, items.findIndex((x) => x[2]));
  let i = to;
  if (SET_SLIDE && SET_SLIDE.k === k) {
    if (!S.calm) { i = SET_SLIDE.from; setTimeout(() => root.querySelector(`.drawer .set-seg[data-seg="${k}"]`)?.style.setProperty('--i', String(to)), 40); }
    SET_SLIDE = null;
  }
  return `<div class="set-seg" data-seg="${k}" role="group" aria-label="${esc(label)}" style="--n:${items.length};--i:${i}">${items.map(([v, word, on, lang]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${on}"${lang ? ` lang="${lang}"` : ''}>${esc(word)}</button>`).join('')}</div>`;
}
/** A switch: a real checkbox (keyboard, screen reader, data-set for settingsChange) with a drawn track and a spring thumb. */
function setSwitch(key, on, text) {
  return `<label class="chk set-sw"><input type="checkbox" data-set="${key}" ${on ? 'checked' : ''}><span class="set-sw-t" aria-hidden="true"><i></i></span><span class="set-sw-w">${esc(text)}</span></label>`;
}
/** every Settings group is the same card (set-c / set-h tile), extension groups included, each with its own icon (lucide, ISC). */
const SET_G = (inner) => '<svg aria-hidden="true" focusable="false" class="ic" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';
IC.setFolder = SET_G('<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>'); // folder-open: the save folder
IC.setGlobe = SET_G('<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>'); // globe: the browser
IC.setFolders = SET_G('<path d="M20 17a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3.9a2 2 0 0 1-1.69-.9l-.81-1.2a2 2 0 0 0-1.67-.9H8a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2Z"/><path d="M2 8v11a2 2 0 0 0 2 2h14"/>'); // folders: the files folder
const SET_ICON = { workspace: 'setFolder', browser: 'setGlobe', tree: 'setFolders' };
function setCard(cls, id, icon, title, body) {
  return `<section class="card set-c ${cls}" aria-labelledby="set-h-${id}"><h3 class="set-h" id="set-h-${id}"><span class="i">${ic(icon)}</span>${esc(title)}</h3>${body}</section>`;
}
/** About (0.17.0 note 8): the name, the version, the release date and the repository. Nothing else. */
function setAboutInner(A) {
  const repoText = String(A.repo || '').replace(/^https:\/\//, '');
  return `<div class="set-id"><span class="set-logo" aria-hidden="true">${DATA.brand?.mark || ''}</span><p><b class="set-name" dir="ltr">${esc(A.name || 'Business-Wrap')}</b> <bdi class="set-ver" dir="ltr">${esc(A.version || DATA.version || '')}</bdi></p></div>
<dl class="set-dl">
<dt>${esc(t('set.date'))}</dt><dd><bdi dir="ltr">${esc(A.date || '—')}</bdi></dd>
<dt>${esc(t('set.repo'))}</dt><dd>${A.repo ? `<a href="${esc(A.repo)}" target="_blank" rel="noopener noreferrer" dir="ltr">${esc(repoText)}</a>` : '—'}</dd>
</dl>
<nj-signature class="set-sig" lang="${S.ui === 'ar' ? 'ar' : 'en'}"></nj-signature>`; // the author's signature (editor/ext/45-signature.js writes it on hover, flourishes on click)
}
function settingsPanel() {
  const A = DATA.about || { name: 'Business-Wrap', version: DATA.version };
  setTimeout(icoLoad, 0); // the drawer is in the page once this returns: ask the server where the file icons stand
  const prefs = `<div class="set-row"><span class="set-k">${esc(t('set.lang'))}</span>${setSeg('setLang', [['ar', 'ع العربية', S.ui === 'ar', 'ar'], ['en', 'E English', S.ui === 'en', 'en']], t('set.lang'))}</div>
<div class="set-row"><span class="set-k">${esc(t('set.dir'))}</span>${setSeg('setDir', ['rtl', 'ltr'].map((d) => [d, t(d), uiDir() === d]), t('set.dir'))}</div>
<div class="set-row"><span class="set-k">${esc(t('set.view'))}</span>${setSeg('setView', viewModes().map((m) => [m, t('view.' + m), viewsMode() === m]), t('set.view'))}</div>
${setSwitch('calm', S.calm, t('set.calm'))}`;
  return `<div class="set">
${setCard('set-prefs', 'prefs', 'prefs', t('set.prefs'), prefs)}
${setCard('set-upd', 'upd', 'update', t('set.update'), `<div class="set-upd-body">${setUpdateInner()}</div>`)}
${setCard('set-ico', 'ico', 'image', t('ico.title'), `<div class="set-ico-body">${icoInner()}</div>`)}
${setCard('set-lrn', 'lrn', 'learning', t('learning'), '<div class="set-lrn-body" data-lrn-mount></div>')}
${setCard('set-about', 'about', 'about', t('set.about'), setAboutInner(A))}${EXT.settings.map((c) => setCard(`set-x-${esc(c.id)}`, esc(c.id), SET_ICON[c.id] || c.icon || 'prefs', t(c.title), `<div class="set-x-body">${c.html()}</div>`)).join('')}</div>`; // + extension cards
}
/** Redraw the Update card in place (keeps the drawer, its scroll and the focus on the pressed button). */
function setRefreshUpdate(focusKey) {
  const body = root.querySelector('.drawer .set-upd-body');
  if (!body) return;
  body.innerHTML = setUpdateInner();
  if (focusKey) body.querySelector(`[data-k="${focusKey}"]`)?.focus();
}
/** A click inside the Settings drawer; true when handled. */
async function settingsClick(x) {
  const k = x.dataset.k;
  const v = x.dataset.v;
  if (k === 'updCheck') {
    const out = root.querySelector('.drawer .set-status');
    if (!updServed()) { if (out) out.textContent = t('set.fileWhy'); return true; } // file://: nothing is fetched, ever
    if (out) { out.textContent = t('set.st.checking'); out.dataset.st = 'checking'; }
    x.disabled = true;
    const u = await window.BW_UPDATE.check(true);
    setRefreshUpdate('updCheck');
    if (u?.status === 'available') window.BW_UPDATE.popup(u, { manual: true });
    return true;
  }
  if (k === 'updNow') { const st = updState(); if (st?.status === 'available') window.BW_UPDATE.popup(st, { manual: true }); return true; }
  if (k === 'icoApply' || k === 'icoRestore') { await icoRun(k === 'icoApply' ? 'apply' : 'restore'); return true; }
  if (k === 'setLang' || k === 'setDir' || k === 'setView') {
    SET_SLIDE = { k, from: Number(x.closest('.set-seg')?.style.getPropertyValue('--i')) || 0 }; // the redraw starts the pill where it was and slides it
    if (k === 'setLang') setLang(v);
    else if (k === 'setDir') setDir(v);
    else viewsSet(v);
    return true;
  }
  return false;
}
function settingsChange(el) {
  const k = el.dataset.set;
  if (k === 'auto') ls.set('bw:update-auto', el.checked ? '1' : '0');
  if (k === 'calm') { S.calm = el.checked; ls.set('bw:calm', S.calm ? '1' : '0'); buildUi(); EXT.start?.redraw?.(); root.querySelector('.drawer [data-set="calm"]')?.focus(); }
}

/* ── Servers (0.13.3): start / stop. A file:// page cannot start a process, so it asks the installed Business-Wrap through the
 *    per-user business-wrap: URL protocol (engine/protocol.mjs); a served page talks to its own server (engine/routes/servers.mjs). ── */
const SRV = { found: [], note: '', busy: false, asked: false }; // found: ports that answer (file:// only)
function srvServed() { return /^https?:$/.test(location.protocol); }
/** The ports a file:// page asks: 4317-4327. window.__bwProbePorts is a test hook only (the tests run their own servers on free ports). */
function srvPorts() { return Array.isArray(window.__bwProbePorts) ? window.__bwProbePorts : Array.from({ length: 11 }, (_, i) => 4317 + i); }
async function srvProbe(path = '/api/version') { // path: '/api/health' while a start is awaited (0.17.0 note 17)
  const found = [];
  await Promise.all(srvPorts().map(async (p) => {
    try {
      const j = await (await fetch(`http://127.0.0.1:${p}${path}`, { cache: 'no-store', signal: AbortSignal.timeout(900) })).json();
      if (j && j.name === 'Business-Wrap' && !j.stopping) found.push(p); // a host in its power-off grace window (stopping:true) is not a host to connect to
    } catch { /* nothing answers on this port */ }
  }));
  return found.sort((a, b) => a - b);
}
function srvLaunch(url) { // a link click: how a page asks the browser to hand a business-wrap: URL to its registered handler
  const a = document.createElement('a');
  a.href = url;
  a.hidden = true;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
/** Wait for a server to appear (want = true) or for none to answer (want = false), up to ms. */
async function srvWait(want, ms, path = '/api/version') {
  for (const t0 = Date.now(); Date.now() - t0 < ms;) {
    await new Promise((r) => setTimeout(r, 700));
    SRV.found = await srvProbe(path);
    SRV.asked = true;
    if (!!SRV.found.length === want) return true;
  }
  return false;
}
/** The shared start (the top-bar toggle, editor/ext/18-server.js; 0.17.0 note 17): ask the ports; when none answers hand
 *  business-wrap://start to the browser (the installed launcher starts this install's host and opens no browser), then poll
 *  127.0.0.1:4317-4327 /api/health until one answers (20 s cap). Resolves 'running' (one already answered, nothing launched),
 *  'started' or 'failed'. onStep('checking'|'starting') for the UI. */
/** the absolute path of the editor file this page IS (file:// only; '' for a served page or a UNC path), so the host can serve that same document. */
function srvDiskFile() {
  if (location.protocol !== 'file:' || location.host) return '';
  let p = '';
  try { p = decodeURIComponent(location.pathname); } catch { return ''; }
  return /^\/[A-Za-z]:[\\/]/.test(p) ? p.slice(1) : p;
}
async function srvBegin(onStep = () => {}) {
  onStep('checking');
  SRV.found = await srvProbe();
  SRV.asked = true;
  if (SRV.found.length) return 'running';
  onStep('starting');
  const disk = srvDiskFile();
  srvLaunch(disk ? `business-wrap://start?file=${encodeURIComponent(disk)}` : 'business-wrap://start');
  return (await srvWait(true, 20000, '/api/health')) ? 'started' : 'failed';
}
async function srvSaveHere() { // the same three saves as the power button: the draft, the library entry, the session state
  try { writeDraft(); } catch { /* nothing to write */ }
  try { await EXT.library?.persistNow?.(); } catch { /* not a library document */ }
  try { EXT.session?.flush?.(); } catch { /* no session */ }
}

/* ── File icons (0.15.1): «use Business-Wrap icons on this PC». The server writes per-user registry keys (engine/file-icons.mjs,
 *    engine/routes/file-icons.mjs); a file:// page cannot, so the buttons wait for the server and say so. ── */
/*FI-BEGIN*/
const FOLDER_ICONS = {"root": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M6 14Q6 10 10 10H24L30 16H54Q58 16 58 20V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#003c7a\"/><path d=\"M6 22H58V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#001e3d\"/><path d=\"M14 32H40\" stroke=\"#fafaf9\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M14 41H30\" stroke=\"#be9a41\" stroke-width=\"3\" stroke-linecap=\"round\"/></svg>", "documents": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M6 14Q6 10 10 10H24L30 16H54Q58 16 58 20V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#003c7a\"/><path d=\"M6 22H58V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#1b5fc1\"/><g transform=\"translate(17.60 24.10) scale(1.2)\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2.08\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 7h-3a2 2 0 0 1-2-2V2\"/><path d=\"M9 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7l4 4v10a2 2 0 0 1-2 2Z\"/><path d=\"M3 7.6v12.8A1.6 1.6 0 0 0 4.6 22h9.8\"/></g></svg>", "document": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M6 14Q6 10 10 10H24L30 16H54Q58 16 58 20V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#003c7a\"/><path d=\"M6 22H58V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#0b6e83\"/><g transform=\"translate(17.60 24.10) scale(1.2)\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2.08\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/></g></svg>", "exports": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M6 14Q6 10 10 10H24L30 16H54Q58 16 58 20V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#003c7a\"/><path d=\"M6 22H58V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#c0262d\"/><g transform=\"translate(17.60 24.10) scale(1.2)\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2.08\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3v12\"/><path d=\"m17 8-5-5-5 5\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/></g></svg>", "sources": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M6 14Q6 10 10 10H24L30 16H54Q58 16 58 20V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#003c7a\"/><path d=\"M6 22H58V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#6a3db8\"/><g transform=\"translate(17.60 24.10) scale(1.2)\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2.08\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71\"/><path d=\"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71\"/></g></svg>", "versions": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M6 14Q6 10 10 10H24L30 16H54Q58 16 58 20V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#003c7a\"/><path d=\"M6 22H58V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#b34700\"/><g transform=\"translate(17.60 24.10) scale(1.2)\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2.08\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/><path d=\"M12 7v5l4 2\"/></g></svg>", "system": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M6 14Q6 10 10 10H24L30 16H54Q58 16 58 20V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#003c7a\"/><path d=\"M6 22H58V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#596270\"/><g transform=\"translate(17.60 24.10) scale(1.2)\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2.08\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/></g></svg>", "unsorted": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M6 14Q6 10 10 10H24L30 16H54Q58 16 58 20V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#003c7a\"/><path d=\"M6 22H58V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#7a5c00\"/><g transform=\"translate(17.60 24.10) scale(1.2)\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2.08\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M22 12h-6l-2 3h-4l-2-3H2\"/><path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\"/></g></svg>", "projects": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M6 14Q6 10 10 10H24L30 16H54Q58 16 58 20V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#003c7a\"/><path d=\"M6 22H58V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#2e7d32\"/><g transform=\"translate(17.60 24.10) scale(1.2)\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2.08\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\"/></g></svg>", "download": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M6 14Q6 10 10 10H24L30 16H54Q58 16 58 20V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#003c7a\"/><path d=\"M6 22H58V50Q58 54 54 54H10Q6 54 6 50Z\" fill=\"#a8206f\"/><g transform=\"translate(17.60 24.10) scale(1.2)\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2.08\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 15V3\"/><path d=\"m7 10 5 5 5-5\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/></g></svg>"};
/*FI-END*/
/*FT-BEGIN*/
const FILE_ICONS = {"pdf": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M16 4H40L54 18V56Q54 60 50 60H16Q12 60 12 56V8Q12 4 16 4Z\" fill=\"#003c7a\"/><path d=\"M40 4V14Q40 18 44 18H54Z\" fill=\"#be9a41\"/><path d=\"M23 23H46\" stroke=\"#fafaf9\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M28 54H46\" stroke=\"#be9a41\" stroke-width=\"3\" stroke-linecap=\"round\"/><rect x=\"2.75\" y=\"29.75\" width=\"40.5\" height=\"18.5\" rx=\"4.5\" fill=\"#c0262d\" stroke=\"#fafaf9\" stroke-width=\"1.5\"/><path d=\"M11.15 43.75V34.25H14.32Q15.36 34.25 16.21 34.53Q17.05 34.81 17.55 35.47Q18.05 36.13 18.05 37.27Q18.05 38.35 17.56 39.05Q17.07 39.75 16.23 40.09Q15.39 40.43 14.37 40.43H13.13V43.75ZM13.13 38.85H14.23Q15.19 38.85 15.64 38.45Q16.1 38.05 16.1 37.27Q16.1 36.47 15.61 36.15Q15.12 35.83 14.18 35.83H13.13ZM19.76 43.75V34.25H22.39Q23.84 34.25 24.91 34.75Q25.97 35.26 26.54 36.31Q27.11 37.35 27.11 38.96Q27.11 40.57 26.54 41.63Q25.97 42.7 24.93 43.23Q23.9 43.75 22.5 43.75ZM21.75 42.14H22.27Q23.12 42.14 23.76 41.82Q24.39 41.5 24.74 40.8Q25.08 40.1 25.08 38.96Q25.08 37.82 24.74 37.13Q24.39 36.44 23.76 36.15Q23.12 35.86 22.27 35.86H21.75ZM28.95 43.75V34.25H34.85V35.92H30.93V38.29H34.27V39.95H30.93V43.75Z\" fill=\"#ffffff\"/></svg>", "docx": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M16 4H40L54 18V56Q54 60 50 60H16Q12 60 12 56V8Q12 4 16 4Z\" fill=\"#003c7a\"/><path d=\"M40 4V14Q40 18 44 18H54Z\" fill=\"#be9a41\"/><path d=\"M23 23H46\" stroke=\"#fafaf9\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M28 54H46\" stroke=\"#be9a41\" stroke-width=\"3\" stroke-linecap=\"round\"/><rect x=\"2.75\" y=\"29.75\" width=\"40.5\" height=\"18.5\" rx=\"4.5\" fill=\"#1b5fc1\" stroke=\"#fafaf9\" stroke-width=\"1.5\"/><path d=\"M6.5 43.58V34.42H9.03Q10.44 34.42 11.46 34.91Q12.48 35.39 13.03 36.4Q13.59 37.41 13.59 38.96Q13.59 40.51 13.03 41.54Q12.48 42.57 11.49 43.07Q10.49 43.58 9.14 43.58ZM8.42 42.03H8.91Q9.74 42.03 10.35 41.72Q10.96 41.41 11.3 40.74Q11.63 40.06 11.63 38.96Q11.63 37.86 11.3 37.2Q10.96 36.53 10.35 36.25Q9.74 35.97 8.91 35.97H8.42ZM19.02 43.75Q17.8 43.75 16.87 43.17Q15.95 42.6 15.42 41.53Q14.9 40.46 14.9 38.96Q14.9 37.46 15.42 36.42Q15.95 35.37 16.87 34.81Q17.8 34.25 19.02 34.25Q20.25 34.25 21.18 34.81Q22.1 35.37 22.62 36.42Q23.14 37.46 23.14 38.96Q23.14 40.46 22.62 41.53Q22.1 42.6 21.18 43.17Q20.25 43.75 19.02 43.75ZM19.02 42.08Q19.67 42.08 20.16 41.7Q20.64 41.32 20.91 40.61Q21.17 39.91 21.17 38.96Q21.17 38 20.91 37.32Q20.64 36.64 20.16 36.28Q19.67 35.92 19.02 35.92Q18.36 35.92 17.88 36.28Q17.39 36.64 17.13 37.32Q16.87 38 16.87 38.96Q16.87 39.91 17.13 40.61Q17.39 41.32 17.88 41.7Q18.36 42.08 19.02 42.08ZM28.71 43.75Q27.55 43.75 26.58 43.21Q25.6 42.67 25.03 41.62Q24.45 40.57 24.45 39.04Q24.45 37.91 24.79 37.02Q25.13 36.13 25.73 35.51Q26.33 34.89 27.1 34.57Q27.87 34.25 28.74 34.25Q29.62 34.25 30.31 34.59Q31 34.93 31.44 35.43L30.43 36.6Q30.09 36.26 29.69 36.09Q29.29 35.92 28.78 35.92Q28.12 35.92 27.59 36.29Q27.05 36.66 26.73 37.35Q26.42 38.03 26.42 38.97Q26.42 39.96 26.72 40.65Q27.02 41.35 27.57 41.72Q28.12 42.08 28.85 42.08Q29.4 42.08 29.84 41.86Q30.28 41.64 30.62 41.3L31.59 42.42Q31.01 43.08 30.3 43.42Q29.58 43.75 28.71 43.75ZM32.01 43.58 34.57 38.87 32.17 34.42H34.29L35.17 36.26Q35.34 36.56 35.5 36.91Q35.66 37.27 35.84 37.69H35.89Q36.06 37.27 36.21 36.91Q36.36 36.56 36.5 36.26L37.31 34.42H39.36L36.95 38.95L39.5 43.58H37.37L36.39 41.61Q36.22 41.24 36.05 40.88Q35.88 40.52 35.69 40.1H35.63Q35.47 40.52 35.31 40.88Q35.16 41.24 34.99 41.61L34.05 43.58Z\" fill=\"#ffffff\"/></svg>", "html": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M16 4H40L54 18V56Q54 60 50 60H16Q12 60 12 56V8Q12 4 16 4Z\" fill=\"#003c7a\"/><path d=\"M40 4V14Q40 18 44 18H54Z\" fill=\"#be9a41\"/><path d=\"M23 23H46\" stroke=\"#fafaf9\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M28 54H46\" stroke=\"#be9a41\" stroke-width=\"3\" stroke-linecap=\"round\"/><rect x=\"2.75\" y=\"29.75\" width=\"40.5\" height=\"18.5\" rx=\"4.5\" fill=\"#1b1813\" stroke=\"#fafaf9\" stroke-width=\"1.5\"/><path d=\"M6.5 43.53V34.47H8.39V38.01H11.7V34.47H13.61V43.53H11.7V39.66H8.39V43.53ZM17.6 43.53V36.07H15.05V34.47H22.02V36.07H19.49V43.53ZM23.47 43.53V34.47H25.59L27.09 38.64Q27.22 39.04 27.35 39.47Q27.48 39.9 27.61 40.34H27.67Q27.81 39.9 27.93 39.47Q28.05 39.04 28.2 38.64L29.66 34.47H31.78V43.53H30.04V39.93Q30.04 39.49 30.09 38.9Q30.13 38.31 30.19 37.73Q30.25 37.14 30.29 36.72H30.23L29.51 39.05L28.15 42.72H27.04L25.69 39.05L24.98 36.72H24.93Q24.98 37.14 25.03 37.73Q25.08 38.31 25.13 38.9Q25.17 39.49 25.17 39.93V43.53ZM33.97 43.53V34.47H35.87V41.93H39.5V43.53Z\" fill=\"#ffffff\"/></svg>", "json": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M16 4H40L54 18V56Q54 60 50 60H16Q12 60 12 56V8Q12 4 16 4Z\" fill=\"#003c7a\"/><path d=\"M40 4V14Q40 18 44 18H54Z\" fill=\"#be9a41\"/><path d=\"M23 23H46\" stroke=\"#fafaf9\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M28 54H46\" stroke=\"#be9a41\" stroke-width=\"3\" stroke-linecap=\"round\"/><rect x=\"2.75\" y=\"29.75\" width=\"40.5\" height=\"18.5\" rx=\"4.5\" fill=\"#b34700\" stroke=\"#fafaf9\" stroke-width=\"1.5\"/><path d=\"M9.34 43.84Q8.38 43.84 7.7 43.43Q7.02 43.02 6.58 42.15L7.83 41.3Q8.05 41.71 8.4 41.93Q8.74 42.14 9.16 42.14Q9.8 42.14 10.12 41.76Q10.44 41.38 10.44 40.39V34.34H12.39V40.56Q12.39 41.46 12.07 42.2Q11.75 42.94 11.07 43.39Q10.4 43.84 9.34 43.84ZM17.41 43.84Q16.47 43.84 15.58 43.5Q14.69 43.16 13.98 42.46L15.04 41.2Q15.53 41.65 16.17 41.89Q16.81 42.14 17.45 42.14Q18.16 42.14 18.52 41.87Q18.87 41.61 18.87 41.14Q18.87 40.8 18.7 40.61Q18.52 40.42 18.22 40.26Q17.91 40.11 17.5 39.95L16.25 39.43Q15.78 39.21 15.35 38.88Q14.92 38.55 14.65 38.06Q14.38 37.57 14.38 36.89Q14.38 36.13 14.8 35.51Q15.21 34.9 15.95 34.53Q16.68 34.16 17.63 34.16Q18.48 34.16 19.25 34.47Q20.02 34.78 20.59 35.31L19.57 36.59Q19.1 36.23 18.62 36.04Q18.14 35.85 17.63 35.85Q17.05 35.85 16.7 36.09Q16.35 36.34 16.35 36.78Q16.35 37.09 16.54 37.29Q16.73 37.49 17.07 37.64Q17.4 37.78 17.79 37.96L19 38.45Q19.58 38.68 19.99 39.02Q20.41 39.36 20.64 39.84Q20.86 40.32 20.86 40.98Q20.86 41.75 20.46 42.41Q20.06 43.06 19.28 43.45Q18.5 43.84 17.41 43.84ZM26.22 43.84Q24.98 43.84 24.04 43.25Q23.09 42.66 22.56 41.57Q22.02 40.48 22.02 38.96Q22.02 37.44 22.56 36.37Q23.09 35.3 24.04 34.73Q24.98 34.16 26.22 34.16Q27.48 34.16 28.42 34.73Q29.36 35.3 29.89 36.37Q30.42 37.44 30.42 38.96Q30.42 40.48 29.89 41.57Q29.36 42.66 28.42 43.25Q27.48 43.84 26.22 43.84ZM26.22 42.14Q26.89 42.14 27.38 41.75Q27.88 41.36 28.14 40.64Q28.41 39.92 28.41 38.96Q28.41 37.98 28.14 37.29Q27.88 36.59 27.38 36.23Q26.89 35.86 26.22 35.86Q25.55 35.86 25.06 36.23Q24.56 36.59 24.3 37.29Q24.03 37.98 24.03 38.96Q24.03 39.92 24.3 40.64Q24.56 41.36 25.06 41.75Q25.55 42.14 26.22 42.14ZM32.22 43.66V34.34H34.24L36.82 39.16Q37.07 39.63 37.3 40.15Q37.52 40.67 37.74 41.22H37.8Q37.74 40.47 37.65 39.59Q37.56 38.71 37.56 37.9V34.34H39.42V43.66H37.39L34.82 38.84Q34.57 38.37 34.34 37.84Q34.1 37.3 33.88 36.78H33.82Q33.9 37.53 33.99 38.41Q34.08 39.28 34.08 40.1V43.66Z\" fill=\"#ffffff\"/></svg>", "txt": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M16 4H40L54 18V56Q54 60 50 60H16Q12 60 12 56V8Q12 4 16 4Z\" fill=\"#003c7a\"/><path d=\"M40 4V14Q40 18 44 18H54Z\" fill=\"#be9a41\"/><path d=\"M23 23H46\" stroke=\"#fafaf9\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M28 54H46\" stroke=\"#be9a41\" stroke-width=\"3\" stroke-linecap=\"round\"/><rect x=\"2.75\" y=\"29.75\" width=\"40.5\" height=\"18.5\" rx=\"4.5\" fill=\"#596270\" stroke=\"#fafaf9\" stroke-width=\"1.5\"/><path d=\"M14.21 43.75V35.92H11.55V34.25H18.86V35.92H16.2V43.75ZM19.11 43.75 21.77 38.86 19.28 34.25H21.48L22.39 36.16Q22.57 36.47 22.73 36.84Q22.9 37.2 23.09 37.64H23.14Q23.32 37.2 23.48 36.84Q23.63 36.47 23.77 36.16L24.61 34.25H26.74L24.25 38.95L26.89 43.75H24.68L23.66 41.71Q23.48 41.33 23.31 40.95Q23.13 40.58 22.94 40.14H22.87Q22.71 40.58 22.54 40.95Q22.38 41.33 22.2 41.71L21.24 43.75ZM29.81 43.75V35.92H27.14V34.25H34.45V35.92H31.8V43.75Z\" fill=\"#ffffff\"/></svg>", "md": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M16 4H40L54 18V56Q54 60 50 60H16Q12 60 12 56V8Q12 4 16 4Z\" fill=\"#003c7a\"/><path d=\"M40 4V14Q40 18 44 18H54Z\" fill=\"#be9a41\"/><path d=\"M23 23H46\" stroke=\"#fafaf9\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M28 54H46\" stroke=\"#be9a41\" stroke-width=\"3\" stroke-linecap=\"round\"/><rect x=\"2.75\" y=\"29.75\" width=\"40.5\" height=\"18.5\" rx=\"4.5\" fill=\"#6a3db8\" stroke=\"#fafaf9\" stroke-width=\"1.5\"/><path d=\"M13.82 43.75V34.25H16.04L17.62 38.62Q17.75 39.04 17.89 39.49Q18.03 39.94 18.16 40.4H18.22Q18.37 39.94 18.49 39.49Q18.62 39.04 18.77 38.62L20.31 34.25H22.53V43.75H20.71V39.98Q20.71 39.52 20.75 38.9Q20.8 38.28 20.86 37.67Q20.92 37.05 20.97 36.6H20.91L20.15 39.05L18.72 42.91H17.56L16.15 39.05L15.4 36.6H15.34Q15.4 37.05 15.45 37.67Q15.51 38.28 15.56 38.9Q15.6 39.52 15.6 39.98V43.75ZM24.83 43.75V34.25H27.46Q28.91 34.25 29.98 34.75Q31.04 35.26 31.61 36.31Q32.18 37.35 32.18 38.96Q32.18 40.57 31.61 41.63Q31.04 42.7 30 43.23Q28.97 43.75 27.57 43.75ZM26.82 42.14H27.33Q28.19 42.14 28.83 41.82Q29.46 41.5 29.81 40.8Q30.15 40.1 30.15 38.96Q30.15 37.82 29.81 37.13Q29.46 36.44 28.83 36.15Q28.19 35.86 27.33 35.86H26.82Z\" fill=\"#ffffff\"/></svg>", "xml": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M16 4H40L54 18V56Q54 60 50 60H16Q12 60 12 56V8Q12 4 16 4Z\" fill=\"#003c7a\"/><path d=\"M40 4V14Q40 18 44 18H54Z\" fill=\"#be9a41\"/><path d=\"M23 23H46\" stroke=\"#fafaf9\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M28 54H46\" stroke=\"#be9a41\" stroke-width=\"3\" stroke-linecap=\"round\"/><rect x=\"2.75\" y=\"29.75\" width=\"40.5\" height=\"18.5\" rx=\"4.5\" fill=\"#0b6e83\" stroke=\"#fafaf9\" stroke-width=\"1.5\"/><path d=\"M10.04 43.75 12.7 38.86 10.21 34.25H12.41L13.32 36.16Q13.5 36.47 13.66 36.84Q13.83 37.2 14.02 37.64H14.07Q14.25 37.2 14.41 36.84Q14.56 36.47 14.7 36.16L15.54 34.25H17.66L15.17 38.95L17.81 43.75H15.61L14.59 41.71Q14.41 41.33 14.23 40.95Q14.06 40.58 13.87 40.14H13.8Q13.64 40.58 13.47 40.95Q13.31 41.33 13.13 41.71L12.17 43.75ZM19.15 43.75V34.25H21.37L22.95 38.62Q23.08 39.04 23.22 39.49Q23.35 39.94 23.49 40.4H23.54Q23.69 39.94 23.82 39.49Q23.95 39.04 24.1 38.62L25.64 34.25H27.86V43.75H26.04V39.98Q26.04 39.52 26.08 38.9Q26.13 38.28 26.19 37.67Q26.25 37.05 26.29 36.6H26.24L25.48 39.05L24.05 42.91H22.89L21.48 39.05L20.73 36.6H20.67Q20.73 37.05 20.78 37.67Q20.84 38.28 20.88 38.9Q20.93 39.52 20.93 39.98V43.75ZM30.16 43.75V34.25H32.15V42.08H35.96V43.75Z\" fill=\"#ffffff\"/></svg>", "drawio": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M16 4H40L54 18V56Q54 60 50 60H16Q12 60 12 56V8Q12 4 16 4Z\" fill=\"#003c7a\"/><path d=\"M40 4V14Q40 18 44 18H54Z\" fill=\"#be9a41\"/><path d=\"M23 23H46\" stroke=\"#fafaf9\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M28 54H46\" stroke=\"#be9a41\" stroke-width=\"3\" stroke-linecap=\"round\"/><rect x=\"2.75\" y=\"29.75\" width=\"40.5\" height=\"18.5\" rx=\"4.5\" fill=\"#a8206f\" stroke=\"#fafaf9\" stroke-width=\"1.5\"/><path d=\"M6.5 43.29V34.71H8.87Q10.19 34.71 11.14 35.17Q12.1 35.62 12.62 36.57Q13.13 37.51 13.13 38.96Q13.13 40.41 12.62 41.38Q12.1 42.34 11.17 42.81Q10.23 43.29 8.97 43.29ZM8.29 41.84H8.76Q9.53 41.84 10.11 41.55Q10.68 41.26 10.99 40.63Q11.3 40 11.3 38.96Q11.3 37.93 10.99 37.31Q10.68 36.69 10.11 36.43Q9.53 36.16 8.76 36.16H8.29ZM14.79 43.29V34.71H17.8Q18.71 34.71 19.45 34.95Q20.19 35.18 20.63 35.76Q21.07 36.35 21.07 37.33Q21.07 38.3 20.63 38.91Q20.19 39.53 19.45 39.82Q18.71 40.11 17.8 40.11H16.59V43.29ZM16.59 38.68H17.64Q18.45 38.68 18.88 38.34Q19.31 38 19.31 37.33Q19.31 36.67 18.88 36.4Q18.45 36.14 17.64 36.14H16.59ZM19.45 43.29 17.47 39.64 18.74 38.51 21.45 43.29ZM21.55 43.29 24.28 34.71H26.42L29.14 43.29H27.24L26.06 38.86Q25.86 38.21 25.68 37.49Q25.51 36.76 25.32 36.08H25.27Q25.11 36.76 24.94 37.49Q24.77 38.21 24.57 38.86L23.38 43.29ZM23.28 41.15V39.75H27.39V41.15ZM30.88 43.29 29.27 34.71H31.12L31.75 38.83Q31.83 39.5 31.93 40.19Q32.03 40.87 32.1 41.57H32.17Q32.29 40.87 32.42 40.19Q32.55 39.5 32.68 38.83L33.65 34.71H35.22L36.16 38.83Q36.29 39.49 36.42 40.18Q36.55 40.87 36.69 41.57H36.74Q36.82 40.87 36.91 40.18Q37.01 39.49 37.09 38.83L37.77 34.71H39.5L37.92 43.29H35.63L34.75 39.18Q34.65 38.68 34.56 38.18Q34.48 37.69 34.4 37.17H34.34Q34.27 37.69 34.19 38.18Q34.11 38.68 34 39.18L33.12 43.29Z\" fill=\"#ffffff\"/></svg>", "yaml": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M16 4H40L54 18V56Q54 60 50 60H16Q12 60 12 56V8Q12 4 16 4Z\" fill=\"#003c7a\"/><path d=\"M40 4V14Q40 18 44 18H54Z\" fill=\"#be9a41\"/><path d=\"M23 23H46\" stroke=\"#fafaf9\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M28 54H46\" stroke=\"#be9a41\" stroke-width=\"3\" stroke-linecap=\"round\"/><rect x=\"2.75\" y=\"29.75\" width=\"40.5\" height=\"18.5\" rx=\"4.5\" fill=\"#2e7d32\" stroke=\"#fafaf9\" stroke-width=\"1.5\"/><path d=\"M9.31 43.67V40.28L6.5 34.33H8.59L9.5 36.55Q9.68 37.09 9.87 37.59Q10.06 38.09 10.27 38.63H10.32Q10.54 38.09 10.74 37.59Q10.94 37.09 11.14 36.55L12.04 34.33H14.08L11.26 40.28V43.67ZM13.67 43.67 16.64 34.33H18.96L21.93 43.67H19.86L18.57 38.85Q18.36 38.14 18.17 37.36Q17.97 36.57 17.77 35.82H17.72Q17.54 36.57 17.36 37.36Q17.17 38.14 16.96 38.85L15.66 43.67ZM15.55 41.34V39.82H20.02V41.34ZM22.99 43.67V34.33H25.17L26.72 38.63Q26.85 39.04 26.98 39.48Q27.12 39.92 27.25 40.38H27.31Q27.45 39.92 27.58 39.48Q27.71 39.04 27.85 38.63L29.36 34.33H31.54V43.67H29.75V39.96Q29.75 39.51 29.8 38.9Q29.85 38.29 29.91 37.69Q29.97 37.09 30.01 36.65H29.95L29.2 39.05L27.8 42.84H26.66L25.27 39.05L24.54 36.65H24.48Q24.54 37.09 24.59 37.69Q24.64 38.29 24.69 38.9Q24.74 39.51 24.74 39.96V43.67ZM33.8 43.67V34.33H35.76V42.02H39.5V43.67Z\" fill=\"#ffffff\"/></svg>", "image": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M16 4H40L54 18V56Q54 60 50 60H16Q12 60 12 56V8Q12 4 16 4Z\" fill=\"#003c7a\"/><path d=\"M40 4V14Q40 18 44 18H54Z\" fill=\"#be9a41\"/><path d=\"M23 23H46\" stroke=\"#fafaf9\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M28 54H46\" stroke=\"#be9a41\" stroke-width=\"3\" stroke-linecap=\"round\"/><rect x=\"2.75\" y=\"29.75\" width=\"40.5\" height=\"18.5\" rx=\"4.5\" fill=\"#5f6b00\" stroke=\"#fafaf9\" stroke-width=\"1.5\"/><path d=\"M11.95 43.66V34.34H13.9V43.66ZM16.16 43.66V34.34H18.34L19.89 38.63Q20.02 39.04 20.15 39.48Q20.29 39.92 20.42 40.38H20.47Q20.62 39.92 20.75 39.48Q20.88 39.04 21.02 38.63L22.53 34.34H24.71V43.66H22.92V39.96Q22.92 39.51 22.97 38.9Q23.01 38.29 23.07 37.69Q23.13 37.09 23.17 36.65H23.12L22.37 39.05L20.97 42.83H19.83L18.44 39.05L17.71 36.65H17.66Q17.71 37.09 17.76 37.69Q17.82 38.29 17.86 38.9Q17.91 39.51 17.91 39.96V43.66ZM31.02 43.84Q29.75 43.84 28.72 43.3Q27.69 42.75 27.1 41.68Q26.5 40.6 26.5 39.04Q26.5 37.89 26.85 36.98Q27.21 36.07 27.82 35.45Q28.44 34.82 29.26 34.49Q30.08 34.16 31.02 34.16Q32.02 34.16 32.73 34.52Q33.45 34.88 33.92 35.37L32.87 36.55Q32.53 36.22 32.11 36.03Q31.68 35.85 31.07 35.85Q30.31 35.85 29.73 36.23Q29.15 36.61 28.83 37.31Q28.5 38.01 28.5 38.97Q28.5 39.98 28.81 40.68Q29.12 41.39 29.71 41.77Q30.31 42.14 31.22 42.14Q31.54 42.14 31.83 42.06Q32.13 41.98 32.31 41.82V40.07H30.7V38.48H34.05V42.71Q33.58 43.2 32.78 43.52Q31.98 43.84 31.02 43.84Z\" fill=\"#ffffff\"/></svg>", "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M16 4H40L54 18V56Q54 60 50 60H16Q12 60 12 56V8Q12 4 16 4Z\" fill=\"#003c7a\"/><path d=\"M40 4V14Q40 18 44 18H54Z\" fill=\"#be9a41\"/><path d=\"M23 23H46\" stroke=\"#fafaf9\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M28 54H46\" stroke=\"#be9a41\" stroke-width=\"3\" stroke-linecap=\"round\"/><rect x=\"2.75\" y=\"29.75\" width=\"40.5\" height=\"18.5\" rx=\"4.5\" fill=\"#7b4a2a\" stroke=\"#fafaf9\" stroke-width=\"1.5\"/><path d=\"M14.78 43.84Q13.83 43.84 12.95 43.5Q12.06 43.16 11.35 42.46L12.4 41.2Q12.9 41.65 13.54 41.89Q14.18 42.14 14.82 42.14Q15.53 42.14 15.89 41.87Q16.24 41.61 16.24 41.14Q16.24 40.8 16.07 40.61Q15.89 40.42 15.58 40.26Q15.28 40.11 14.86 39.95L13.62 39.43Q13.15 39.21 12.72 38.88Q12.28 38.55 12.02 38.06Q11.75 37.57 11.75 36.89Q11.75 36.13 12.16 35.51Q12.58 34.9 13.31 34.53Q14.05 34.16 15 34.16Q15.85 34.16 16.62 34.47Q17.39 34.78 17.96 35.31L16.93 36.59Q16.47 36.23 15.99 36.04Q15.5 35.85 15 35.85Q14.42 35.85 14.07 36.09Q13.71 36.34 13.71 36.78Q13.71 37.09 13.91 37.29Q14.1 37.49 14.44 37.64Q14.77 37.78 15.16 37.96L16.37 38.45Q16.95 38.68 17.36 39.02Q17.78 39.36 18 39.84Q18.23 40.32 18.23 40.98Q18.23 41.75 17.83 42.41Q17.43 43.06 16.65 43.45Q15.86 43.84 14.78 43.84ZM21.42 43.66 18.63 34.34H20.7L21.84 38.8Q21.97 39.32 22.09 39.82Q22.21 40.31 22.34 40.79Q22.47 41.27 22.61 41.81H22.67Q22.81 41.27 22.93 40.79Q23.05 40.31 23.18 39.82Q23.31 39.32 23.44 38.8L24.66 34.34H26.66L23.76 43.66ZM31.62 43.84Q30.35 43.84 29.32 43.3Q28.29 42.75 27.7 41.68Q27.1 40.6 27.1 39.04Q27.1 37.89 27.46 36.98Q27.81 36.07 28.42 35.45Q29.04 34.82 29.86 34.49Q30.68 34.16 31.62 34.16Q32.62 34.16 33.34 34.52Q34.05 34.88 34.52 35.37L33.48 36.55Q33.13 36.22 32.71 36.03Q32.29 35.85 31.67 35.85Q30.91 35.85 30.33 36.23Q29.75 36.61 29.43 37.31Q29.11 38.01 29.11 38.97Q29.11 39.98 29.41 40.68Q29.72 41.39 30.32 41.77Q30.91 42.14 31.82 42.14Q32.14 42.14 32.43 42.06Q32.73 41.98 32.91 41.82V40.07H31.3V38.48H34.65V42.71Q34.18 43.2 33.38 43.52Q32.58 43.84 31.62 43.84Z\" fill=\"#ffffff\"/></svg>", "zip": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M16 4H40L54 18V56Q54 60 50 60H16Q12 60 12 56V8Q12 4 16 4Z\" fill=\"#003c7a\"/><path d=\"M40 4V14Q40 18 44 18H54Z\" fill=\"#be9a41\"/><path d=\"M23 23H46\" stroke=\"#fafaf9\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M28 54H46\" stroke=\"#be9a41\" stroke-width=\"3\" stroke-linecap=\"round\"/><rect x=\"2.75\" y=\"29.75\" width=\"40.5\" height=\"18.5\" rx=\"4.5\" fill=\"#7a5c00\" stroke=\"#fafaf9\" stroke-width=\"1.5\"/><path d=\"M13.16 43.75V42.55L17.5 35.92H13.57V34.25H19.95V35.45L15.61 42.08H19.99V43.75ZM21.65 43.75V34.25H23.64V43.75ZM25.94 43.75V34.25H29.11Q30.16 34.25 31 34.53Q31.85 34.81 32.34 35.47Q32.84 36.13 32.84 37.27Q32.84 38.35 32.35 39.05Q31.86 39.75 31.02 40.09Q30.19 40.43 29.17 40.43H27.93V43.75ZM27.93 38.85H29.03Q29.98 38.85 30.44 38.45Q30.89 38.05 30.89 37.27Q30.89 36.47 30.4 36.15Q29.91 35.83 28.97 35.83H27.93Z\" fill=\"#ffffff\"/></svg>", "file": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M16 4H40L54 18V56Q54 60 50 60H16Q12 60 12 56V8Q12 4 16 4Z\" fill=\"#003c7a\"/><path d=\"M40 4V14Q40 18 44 18H54Z\" fill=\"#be9a41\"/><path d=\"M23 23H46\" stroke=\"#fafaf9\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M28 54H46\" stroke=\"#be9a41\" stroke-width=\"3\" stroke-linecap=\"round\"/><rect x=\"2.75\" y=\"29.75\" width=\"40.5\" height=\"18.5\" rx=\"4.5\" fill=\"#3d434c\" stroke=\"#fafaf9\" stroke-width=\"1.5\"/><path d=\"M10.34 43.75V34.25H16.24V35.92H12.32V38.29H15.66V39.95H12.32V43.75ZM17.9 43.75V34.25H19.89V43.75ZM22.19 43.75V34.25H24.18V42.08H27.99V43.75ZM29.65 43.75V34.25H35.51V35.92H31.64V38.01H34.93V39.68H31.64V42.08H35.66V43.75Z\" fill=\"#ffffff\"/></svg>"};
/*FT-END*/
const FOLDER_ROW = Object.keys(FOLDER_ICONS).map((k) => [k, `ico.fr.${k}`]); // one icon per folder role (assets/icons/folders.json), the same ones Explorer shows
const ICO = { st: null, busy: false, msg: '', bad: false }; // st: the server's /status answer, null until it came
function icoInner() {
  const served = srvServed();
  const off = !served || ICO.st?.supported === false;
  const line = ICO.msg || (!served ? t('export.needsServer') : ICO.st?.supported === false ? t('ico.unsupported') : ICO.busy ? t('ico.busy') : ICO.st ? t(ICO.st.applied ? 'ico.on' : 'ico.off') : '');
  const dis = off || ICO.busy ? ' disabled' : '';
  return `<p>${esc(t('ico.lead'))}</p>
<div class="btns"><button type="button" class="b primary" data-k="icoApply"${dis}><span class="i">${ic('image')}</span><span class="w">${esc(t('ico.apply'))}</span></button><button type="button" class="b" data-k="icoRestore"${dis}><span class="i">${ic('undo')}</span><span class="w">${esc(t('ico.restore'))}</span></button></div>
<p class="set-status set-ico-status" role="status" aria-live="polite" data-st="${ICO.bad ? 'bad' : ICO.st?.applied ? 'on' : ''}">${esc(line)}</p>
<p class="hint">${esc(t('ico.note'))}</p>
<p class="set-ico-fh">${esc(t('ico.folders'))}</p>
<ul class="set-ico-folders">${FOLDER_ROW.map(([k, key]) => `<li>${FOLDER_ICONS[k]}<span>${esc(t(key))}</span></li>`).join('')}</ul>
<p class="hint">${esc(t('ico.foldersNote'))}</p>
<p class="set-ico-fh">${esc(t('ico.files'))}</p>
<ul class="set-ico-files">${Object.entries(FILE_ICONS).map(([k, svg]) => `<li>${svg}<span lang="en" dir="ltr">${esc(k === 'file' ? '*' : k === 'image' ? '.png .jpg' : `.${k}`)}</span></li>`).join('')}</ul>`;
}
function icoDraw(focusKey) {
  const body = root.querySelector('.drawer .set-ico-body');
  if (!body) return;
  body.innerHTML = icoInner();
  if (focusKey) body.querySelector(`[data-k="${focusKey}"]`)?.focus();
}
async function icoLoad() {
  if (!srvServed()) return;
  ICO.msg = ''; ICO.bad = false;
  try { ICO.st = await (await fetch('/api/file-icons/status', { cache: 'no-store' })).json(); } catch { ICO.st = null; }
  icoDraw();
}
/** The toast tells, extension by extension, what took and what did not (read back from the registry, never assumed). */
async function icoRun(act) {
  if (ICO.busy) return;
  ICO.busy = true; ICO.msg = ''; ICO.bad = false;
  icoDraw(act === 'apply' ? 'icoApply' : 'icoRestore');
  let kind = 'ok';
  try {
    const r = await fetch(`/api/file-icons/${act}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
    const j = await r.json().catch(() => ({}));
    if (r.status === 501) { ICO.st = j; ICO.msg = t('ico.unsupported'); kind = 'warn'; }
    else if (!r.ok || j.error) { ICO.msg = t('ico.fail', { m: j.error || r.status }); kind = 'err'; }
    else {
      const name = (x) => `.${x.ext}`;
      const good = (j.results || []).filter((x) => x.ok).map(name).join(' ');
      const bad = (j.results || []).filter((x) => !x.ok).map((x) => `${name(x)} (${x.reason || '?'})`).join(' ');
      if (act === 'restore') { ICO.msg = j.ok ? t('ico.restored') : t('ico.fail', { m: bad }); kind = j.ok ? 'ok' : 'err'; }
      else if (!good) { ICO.msg = t('ico.none', { bad }); kind = 'err'; }
      else if (bad) { ICO.msg = t('ico.partial', { ok: good, bad }); kind = 'warn'; }
      else ICO.msg = t('ico.done', { ok: good });
    }
  } catch (e) { ICO.msg = t('ico.fail', { m: String(e?.message || e) }); kind = 'err'; }
  ICO.bad = kind === 'err';
  toast(ICO.msg, kind);
  ICO.busy = false;
  try { ICO.st = await (await fetch('/api/file-icons/status', { cache: 'no-store' })).json(); } catch { /* keep the last answer */ }
  icoDraw(act === 'apply' ? 'icoApply' : 'icoRestore');
}
