import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const CACHE_FILE = path.resolve('.seo-cache/hotspot-state.json');
const LOG_FILE = path.resolve('logs/hotspot-tracker.log.json');
const DRAFTS_FILE = path.resolve('data/hotspot-drafts.json');

const SOURCES = [
  {
    id: 'chuixueyun-tg',
    brand: '吹雪云',
    eventSlug: 'chuixueyun-2026-12-outage',
    sourceType: '官方公告',
    url: 'https://t.me/s/chuixueyun',
    extractor: (html) => {
      const blocks = html.split('data-post="chuixueyun/').slice(1);
      const last = blocks[blocks.length - 1] || '';
      const postId = last.split('"')[0] || '';
      const text =
        last
          .match(/tgme_widget_message_text[^>]*>([\s\S]*?)<\/div>/)?.[1]
          ?.replace(/<br\s*\/?>/gi, '\n')
          .replace(/<[^>]+>/g, '')
          .trim() || '';
      const dt = last.match(/datetime="([^"]+)"/)?.[1] || '';
      return { postId, dt, summary: text.slice(0, 400) };
    },
  },
  {
    id: 'liangxinyun-cejichang',
    brand: '良心云',
    eventSlug: 'liangxinyun-2026-12-status',
    sourceType: '第三方检测',
    url: 'https://cejichang.com/airports/liangxinyun',
    extractor: (html) => {
      const text = html
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      const latestMatch = text.match(/最新检测报告\s+(\d{4}\/\d{2}\/\d{2}\s+\d{2}:\d{2}:\d{2})[^。]*?保存\s+\d+\s+个节点结果[^。]*?(\d+)\s+个在线/);
      return {
        latestTime: latestMatch?.[1] || 'unknown',
        onlineCount: latestMatch?.[2] || 'unknown',
        summary: latestMatch?.[0] || text.slice(0, 260),
      };
    },
  },
];

async function fetchWithRetry(url, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'JichangJiance-HotspotMonitor/1.0 (+https://jichangjiance.net)' },
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
}

function classifyHint(summary) {
  if (/全部故障|全部离线|大面积/.test(summary)) return '大面积连接异常';
  if (/恢复正常|已恢复/.test(summary)) return '恢复观察中';
  if (/维护|升级/.test(summary)) return '官方维护';
  return '部分线路异常';
}

async function main() {
  fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
  fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true });
  fs.mkdirSync(path.dirname(DRAFTS_FILE), { recursive: true });

  const prevState = fs.existsSync(CACHE_FILE) ? JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8')) : {};
  const drafts = fs.existsSync(DRAFTS_FILE) ? JSON.parse(fs.readFileSync(DRAFTS_FILE, 'utf8')) : [];
  const runLog = {
    runAt: new Date().toISOString(),
    results: [],
  };

  for (const src of SOURCES) {
    // 限频保护：不同来源间隔 1.2s
    await new Promise((r) => setTimeout(r, 1200));
    try {
      const html = await fetchWithRetry(src.url);
      const extracted = src.extractor(html);
      const contentHash = crypto.createHash('sha256').update(JSON.stringify(extracted)).digest('hex');
      const changed = prevState[src.id]?.hash !== contentHash;

      prevState[src.id] = {
        hash: contentHash,
        lastSuccessAt: new Date().toISOString(),
        extracted,
      };

      if (changed) {
        drafts.push({
          draftId: `${src.eventSlug}-${contentHash.slice(0, 8)}`,
          eventSlug: src.eventSlug,
          brand: src.brand,
          sourceType: src.sourceType,
          sourceUrl: src.url,
          detectedAt: new Date().toISOString(),
          suggestedStatus: classifyHint(extracted.summary || ''),
          requiresHumanReview: true,
          extracted,
        });
      }

      runLog.results.push({
        id: src.id,
        ok: true,
        changed,
        hash: contentHash.slice(0, 12),
        extracted,
      });
    } catch (err) {
      runLog.results.push({
        id: src.id,
        ok: false,
        error: err.message,
      });
    }
  }

  fs.writeFileSync(CACHE_FILE, JSON.stringify(prevState, null, 2), 'utf8');
  fs.writeFileSync(DRAFTS_FILE, JSON.stringify(drafts.slice(-50), null, 2), 'utf8');

  const existingLogs = fs.existsSync(LOG_FILE) ? JSON.parse(fs.readFileSync(LOG_FILE, 'utf8')) : [];
  existingLogs.push(runLog);
  fs.writeFileSync(LOG_FILE, JSON.stringify(existingLogs.slice(-100), null, 2), 'utf8');

  console.log(JSON.stringify(runLog, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
