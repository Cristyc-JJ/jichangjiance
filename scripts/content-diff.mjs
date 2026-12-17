import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const SITE_ORIGIN = 'https://jichangjiance.net';
const DIST_DIR = path.resolve('dist');
const CACHE_DIR = path.resolve('.seo-cache');
const SNAPSHOT_FILE = path.join(CACHE_DIR, 'url-hashes.json');

function walkHtmlFiles(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtmlFiles(full, files);
    } else if (entry.name === 'index.html') {
      files.push(full);
    }
  }
  return files;
}

function filePathToUrl(filePath) {
  const rel = path.relative(DIST_DIR, filePath).replace(/\\/g, '/');
  if (rel === 'index.html') return `${SITE_ORIGIN}/`;
  const dir = rel.replace(/\/index\.html$/, '');
  return `${SITE_ORIGIN}/${dir}/`;
}

function shouldSkipUrl(url, html) {
  if (url.includes('/go/') || url.includes('/free-nodes/')) return true;
  if (/<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html)) return true;
  if (html.includes('window.location.replace(') && html.length < 3500) return true;
  return false;
}

function extractHashableBody(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function computeContentDiff({ saveSnapshot = false } = {}) {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('dist/ directory not found. Run `npm run build` first.');
  }

  const prev = fs.existsSync(SNAPSHOT_FILE)
    ? JSON.parse(fs.readFileSync(SNAPSHOT_FILE, 'utf8'))
    : {};

  const current = {};
  for (const file of walkHtmlFiles(DIST_DIR)) {
    const url = filePathToUrl(file);
    const html = fs.readFileSync(file, 'utf8');
    if (shouldSkipUrl(url, html)) continue;
    const normalized = extractHashableBody(html);
    current[url] = crypto.createHash('sha256').update(normalized).digest('hex');
  }

  const added = [];
  const modified = [];
  const deleted = [];

  for (const [url, hash] of Object.entries(current)) {
    if (!(url in prev)) {
      added.push(url);
    } else if (prev[url] !== hash) {
      modified.push(url);
    }
  }

  for (const url of Object.keys(prev)) {
    if (!(url in current)) {
      deleted.push(url);
    }
  }

  if (saveSnapshot) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(SNAPSHOT_FILE, JSON.stringify(current, null, 2), 'utf8');
  }

  return {
    generatedAt: new Date().toISOString(),
    totalIndexableUrls: Object.keys(current).length,
    added,
    modified,
    deleted,
    changedUrls: [...added, ...modified, ...deleted],
  };
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('content-diff.mjs')) {
  const save = process.argv.includes('--save');
  const diff = computeContentDiff({ saveSnapshot: save });
  console.log(JSON.stringify({
    generatedAt: diff.generatedAt,
    totalIndexableUrls: diff.totalIndexableUrls,
    addedCount: diff.added.length,
    modifiedCount: diff.modified.length,
    deletedCount: diff.deleted.length,
    sampleChanged: diff.changedUrls.slice(0, 15),
  }, null, 2));
}
