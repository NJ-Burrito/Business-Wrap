// Skills over MCP (extension io.modelcontextprotocol/skills, SEP-2640): serve a skill folder from the server itself,
// so the skill a client loads always matches the server version. No dependencies.
// skills/list and skills/get return each skill's frontmatter and a complete manifest (uri, sha256 digest, size);
// resources/read returns the bytes; resources/directory/read (directoryRead) lists one directory's direct children.
// The folder is read on every call, so a changed file gets a new digest at once.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const SKILLS_EXT = 'io.modelcontextprotocol/skills';
const TTL = { ttlMs: 60000, cacheScope: 'public' };
const SKIP = new Set(['node_modules', '__pycache__', '.git']);
const TEXT = { '.md': 'text/markdown', '.json': 'application/json', '.py': 'text/x-python', '.mjs': 'text/javascript',
  '.js': 'text/javascript', '.cjs': 'text/javascript', '.ts': 'text/typescript', '.xml': 'application/xml',
  '.yml': 'application/yaml', '.yaml': 'application/yaml', '.txt': 'text/plain', '.csv': 'text/csv', '.html': 'text/html',
  '.css': 'text/css', '.ps1': 'text/plain', '.cmd': 'text/plain', '.sh': 'text/x-shellscript', '.version': 'text/plain' };
const BIN = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2' };

export class SkillError extends Error { constructor(message) { super(message); this.code = -32602; } }

/** SKILL.md frontmatter as a JSON object. Handles the subset skills use: `key: value`, quoted values, indented continuation lines. */
export function frontmatter(md) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/.exec(md);
  if (!m) throw new Error('SKILL.md has no YAML frontmatter');
  const out = {};
  let last = null;
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (/^\s/.test(line) && last) { out[last] = `${out[last]} ${line.trim()}`.trim(); continue; }
    const kv = /^([A-Za-z0-9_.-]+):\s*(.*)$/.exec(line);
    if (!kv) throw new Error(`frontmatter line not understood: ${line.slice(0, 60)}`);
    let v = kv[2];
    if (v.startsWith('"')) v = JSON.parse(v);
    else if (v.startsWith("'")) v = v.slice(1, -1).replace(/''/g, "'");
    out[(last = kv[1])] = v;
  }
  if (!out.name || !out.description) throw new Error('frontmatter needs name and description');
  return out;
}

function walk(root, rel = '', acc = []) {
  for (const d of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
    if (SKIP.has(d.name) || d.name.startsWith('.') || d.name.endsWith('.pyc')) continue;   // dotfiles may hold local secrets
    const r = rel ? `${rel}/${d.name}` : d.name;
    if (d.isDirectory()) walk(root, r, acc); else if (d.isFile()) acc.push(r);
  }
  return acc;
}

/**
 * skills: [{ dir, files? }]. `dir` holds SKILL.md; `files` (optional) limits the served files to these paths or folders
 * relative to dir (for a skill whose folder is a whole repo). URI: skill://<name>/<file>.
 */
export function skillCatalog(skills) {
  const load = () => skills.map(({ dir, files }) => {
    const fm = frontmatter(fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8'));
    const rels = files
      ? ['SKILL.md', ...files.flatMap((f) => (fs.existsSync(path.join(dir, f)) ? (fs.statSync(path.join(dir, f)).isDirectory() ? walk(dir, f) : [f]) : []))]
      : walk(dir);
    const uniq = [...new Set(rels)].sort((a, b) => (a === 'SKILL.md' ? -1 : b === 'SKILL.md' ? 1 : a.localeCompare(b)));
    const resources = uniq.map((rel) => {
      const bytes = fs.readFileSync(path.join(dir, rel));
      return { uri: `skill://${fm.name}/${rel}`, digest: `sha256:${crypto.createHash('sha256').update(bytes).digest('hex')}`, size: bytes.length };
    });
    return { entry: { uri: `skill://${fm.name}/SKILL.md`, frontmatter: fm, resources }, dir, rels: new Set(uniq) };
  });
  const find = (uri) => {
    const m = /^skill:\/\/([^/]+)\/(.+)$/.exec(String(uri || ''));
    const s = m && load().find((x) => x.entry.frontmatter.name === m[1]);
    return s && s.rels.has(m[2]) ? { s, rel: m[2] } : null;
  };
  return {
    capability: { [SKILLS_EXT]: { directoryRead: true } },
    list: () => ({ resultType: 'complete', skills: load().map((x) => x.entry), ...TTL }),
    get: (uri) => {
      const f = find(uri);
      if (!f || f.rel !== 'SKILL.md') throw new SkillError(`No skill is served at ${uri}`);
      return { resultType: 'complete', skill: f.s.entry, ...TTL };
    },
    resources: () => ({ resources: load().flatMap((x) => x.entry.resources.map((r) => ({
      uri: r.uri, name: r.uri.slice('skill://'.length), mimeType: mime(r.uri), size: r.size }))) }),
    /** resources/directory/read: the direct children of skill://<name>[/<sub>], built from the same served set as the
     *  manifest, so a listing never names a file the manifest leaves out. No trailing slash (spec); one page. */
    dir: (uri) => {
      const m = /^skill:\/\/([^/]+)(?:\/(.+?))?\/?$/.exec(String(uri || ''));
      const s = m && load().find((x) => x.entry.frontmatter.name === m[1]);
      const sub = m?.[2] || '';
      const pre = sub ? `${sub}/` : '';
      if (!s || (sub && ![...s.rels].some((r) => r.startsWith(pre)))) throw new SkillError(`Not a directory: ${uri}`);
      const kids = new Map();
      for (const r of s.rels) {
        if (!r.startsWith(pre)) continue;
        const [head, ...rest] = r.slice(pre.length).split('/');
        const u = `skill://${m[1]}/${pre}${head}`;
        if (rest.length) kids.set(u, { uri: u, name: head, mimeType: 'inode/directory' });
        else kids.set(u, { uri: u, name: head, mimeType: mime(head), size: fs.statSync(path.join(s.dir, pre + head)).size });
      }
      return { resultType: 'complete', resources: [...kids.values()].sort((a, b) => a.uri.localeCompare(b.uri)), ...TTL };
    },
    read: (uri) => {
      const f = find(uri);
      if (!f) throw new SkillError(`Resource not found: ${uri}`);
      const bytes = fs.readFileSync(path.join(f.s.dir, f.rel));
      const type = mime(f.rel);
      const isText = Object.values(TEXT).includes(type) && !BIN[path.extname(f.rel).toLowerCase()];
      return { contents: [{ uri, mimeType: type, ...(isText ? { text: bytes.toString('utf8') } : { blob: bytes.toString('base64') }) }] };
    },
  };
}

function mime(p) {
  const ext = path.extname(p).toLowerCase();
  return TEXT[ext] || BIN[ext] || 'application/octet-stream';
}
