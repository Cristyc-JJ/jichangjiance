import fs from 'node:fs';
import path from 'node:path';
import { computeContentDiff } from './content-diff.mjs';

const HOST = 'jichangjiance.net';
const KEY = '129520be219946048ec38c9231f9c190';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const LOG_FILE = path.resolve('indexnow-submit-log.json');
const ENDPOINT = 'https://api.indexnow.org/indexnow';

function loadLog() {
  if (!fs.existsSync(LOG_FILE)) {
    return { key: KEY, keyLocation: KEY_LOCATION, submissions: [] };
  }
  try {
    return JSON.parse(fs.readFileSync(LOG_FILE, 'utf8'));
  } catch {
    return { key: KEY, keyLocation: KEY_LOCATION, submissions: [] };
  }
}

async function submitBatch(urlList, retries = 3) {
  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000),
      });
      const text = await res.text();
      if (res.status === 200 || res.status === 202) {
        return { ok: true, status: res.status, body: text, attempt };
      }
      if (attempt === retries) {
        return { ok: false, status: res.status, body: text, attempt };
      }
    } catch (err) {
      if (attempt === retries) {
        return { ok: false, status: 0, error: err.message, attempt };
      }
    }
    await new Promise((r) => setTimeout(r, 1000 * attempt));
  }
}

async function main() {
  const isLive = process.argv.includes('--submit');
  const forceAll = process.argv.includes('--all');

  const keyFile = path.resolve('public', `${KEY}.txt`);
  if (!fs.existsSync(keyFile) || fs.readFileSync(keyFile, 'utf8').trim() !== KEY) {
    throw new Error(`IndexNow key file missing or invalid at ${keyFile}`);
  }

  const diff = computeContentDiff({ saveSnapshot: isLive });
  let urlsToSubmit = diff.changedUrls;

  if (forceAll) {
    const sitemapPath = path.resolve('dist', 'sitemap.xml');
    if (fs.existsSync(sitemapPath)) {
      const xml = fs.readFileSync(sitemapPath, 'utf8');
      urlsToSubmit = [...xml.matchAll(/<loc>(https:\/\/jichangjiance\.net[^<]+)<\/loc>/g)].map((m) => m[1]);
    }
  }

  const log = loadLog();

  if (urlsToSubmit.length === 0) {
    const entry = {
      timestamp: new Date().toISOString(),
      mode: isLive ? 'live' : 'dry-run',
      submittedCount: 0,
      status: 'skipped-no-changes',
      added: 0,
      modified: 0,
      deleted: 0,
    };
    log.submissions.push(entry);
    fs.writeFileSync(LOG_FILE, JSON.stringify(log, null, 2), 'utf8');
    console.log('No content changes detected; IndexNow submission skipped.');
    return;
  }

  if (!isLive) {
    const entry = {
      timestamp: new Date().toISOString(),
      mode: 'dry-run',
      pendingCount: urlsToSubmit.length,
      added: diff.added.length,
      modified: diff.modified.length,
      deleted: diff.deleted.length,
      sampleUrls: urlsToSubmit.slice(0, 10),
      note: 'Dry-run only. Pass --submit after production deployment to notify IndexNow.',
    };
    log.submissions.push(entry);
    fs.writeFileSync(LOG_FILE, JSON.stringify(log, null, 2), 'utf8');
    console.log(JSON.stringify(entry, null, 2));
    return;
  }

  const batchSize = 500;
  for (let i = 0; i < urlsToSubmit.length; i += batchSize) {
    const batch = urlsToSubmit.slice(i, i + batchSize);
    const result = await submitBatch(batch);
    const entry = {
      timestamp: new Date().toISOString(),
      mode: 'live',
      batchSize: batch.length,
      httpStatus: result.status,
      ok: result.ok,
      attempts: result.attempt,
      error: result.error || (result.ok ? null : result.body),
      sampleUrls: batch.slice(0, 10),
    };
    log.submissions.push(entry);
    console.log(JSON.stringify(entry, null, 2));
  }

  fs.writeFileSync(LOG_FILE, JSON.stringify(log, null, 2), 'utf8');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
