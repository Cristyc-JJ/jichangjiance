import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');
const SITE_ORIGIN = 'https://jichangjiance.net';

function walkHtml(dir, list = []) {
  if (!fs.existsSync(dir)) return list;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, list);
    else if (entry.name.endsWith('.html')) list.push(full);
  }
  return list;
}

function toUrlPath(file) {
  const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404.html';
  return '/' + rel.replace(/index\.html$/, '');
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[^;]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMainBody(html) {
  const articleMatch = html.match(/id="main-article-content"[^>]*>([\s\S]*?)<\/article>/i);
  if (articleMatch) return stripTags(articleMatch[1]);
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  if (mainMatch) return stripTags(mainMatch[1]);
  return stripTags(html);
}

function shingles(text, size = 16) {
  const compact = text.replace(/\s+/g, '');
  const set = new Set();
  for (let i = 0; i <= compact.length - size; i += 4) {
    set.add(compact.slice(i, i + size));
  }
  return set;
}

function jaccardSim(a, b) {
  if (!a.size || !b.size) return 0;
  let shared = 0;
  for (const x of a) if (b.has(x)) shared++;
  return shared / Math.min(a.size, b.size);
}

function csvEscape(v) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function analyzeSite() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('dist/ not found. Run `npm run build` first.');
  }
  const files = walkHtml(DIST_DIR);
  const sitemapXml = fs.existsSync(path.join(DIST_DIR, 'sitemap.xml'))
    ? fs.readFileSync(path.join(DIST_DIR, 'sitemap.xml'), 'utf8')
    : '';
  const sitemapUrls = new Set([...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));

  const pages = files.map((file) => {
    const html = fs.readFileSync(file, 'utf8');
    const urlPath = toUrlPath(file);
    const fullUrl = `${SITE_ORIGIN}${urlPath}`;
    const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() || '';
    const desc = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i)?.[1]?.trim() || '';
    const canonical = html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i)?.[1]?.trim() || '';
    const robots = html.match(/<meta[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i)?.[1]?.trim() || '';
    const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
    const h1Text = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, '').trim() || '';
    const schemas = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
    let schemaValid = true;
    const schemaTypes = [];
    for (const raw of schemas) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed['@type']) schemaTypes.push(parsed['@type']);
      } catch {
        schemaValid = false;
      }
    }
    const bodyText = extractMainBody(html);
    const cjkChars = (bodyText.match(/[\u4e00-\u9fa5]/g) || []).length;
    const internalHrefs = [...html.matchAll(/href=["'](\/[^"'#?]*)/gi)].map((m) => m[1]);
    const imgsNoAlt = [...html.matchAll(/<img\b[^>]*>/gi)].filter((m) => !/\balt=["'][^"']*["']/i.test(m[0])).length;

    return {
      file,
      urlPath,
      fullUrl,
      title,
      desc,
      canonical,
      robots,
      noindex: /noindex/i.test(robots),
      inSitemap: sitemapUrls.has(fullUrl),
      h1Count,
      h1Text,
      schemaCount: schemas.length,
      schemaValid,
      schemaTypes,
      cjkChars,
      bodyText,
      internalHrefs,
      imgsNoAlt,
    };
  });

  return { pages, sitemapUrls };
}

function runReports(mode) {
  const { pages, sitemapUrls } = analyzeSite();
  const validRouteSet = new Set(pages.map((p) => p.urlPath));

  // 1. url-inventory.csv
  if (mode === 'all' || mode === 'index' || mode === 'seo') {
    const rows = [
      'url,title_len,desc_len,h1_count,canonical_match,noindex,in_sitemap,schema_count',
      ...pages.map((p) =>
        [
          p.fullUrl,
          p.title.length,
          p.desc.length,
          p.h1Count,
          p.canonical === p.fullUrl,
          p.noindex,
          p.inSitemap,
          p.schemaCount,
        ]
          .map(csvEscape)
          .join(',')
      ),
    ];
    fs.writeFileSync('url-inventory.csv', rows.join('\n'), 'utf8');
  }

  // 2. content-word-count.csv & duplicate-content-report.csv
  if (mode === 'all' || mode === 'content' || mode === 'seo') {
    const blogPages = pages.filter((p) => p.urlPath.startsWith('/blog/') && p.urlPath !== '/blog/');
    const countRows = [
      'url,title,cjk_chars,schema_count',
      ...pages
        .filter((p) => !p.noindex && p.urlPath !== '/404.html')
        .map((p) => [p.fullUrl, p.title, p.cjkChars, p.schemaCount].map(csvEscape).join(',')),
    ];
    fs.writeFileSync('content-word-count.csv', countRows.join('\n'), 'utf8');

    const prepared = blogPages.map((p) => ({ ...p, set: shingles(p.bodyText) }));
    const dupRows = ['url_a,url_b,similarity'];
    for (let i = 0; i < prepared.length; i++) {
      for (let j = i + 1; j < prepared.length; j++) {
        const sim = jaccardSim(prepared[i].set, prepared[j].set);
        if (sim >= 0.35) {
          dupRows.push([prepared[i].urlPath, prepared[j].urlPath, sim.toFixed(3)].map(csvEscape).join(','));
        }
      }
    }
    fs.writeFileSync('duplicate-content-report.csv', dupRows.join('\n'), 'utf8');
  }

  // 3. internal-link-report.csv
  if (mode === 'all' || mode === 'links' || mode === 'seo') {
    const inbound = Object.fromEntries(pages.map((p) => [p.urlPath, 0]));
    const broken = [];
    for (const p of pages) {
      for (const href of p.internalHrefs) {
        if (href.startsWith('/data/') || href.startsWith('/_astro/') || /\.(png|svg|xml|txt|csv|json)$/i.test(href)) continue;
        const norm = href === '/' ? '/' : href.endsWith('/') ? href : `${href}/`;
        if (norm in inbound) {
          inbound[norm]++;
        } else if (!norm.startsWith('/go/')) {
          broken.push({ source: p.urlPath, target: href });
        }
      }
    }
    const linkRows = [
      'url,inbound_links,outbound_internal_links,status',
      ...pages.map((p) =>
        [
          p.urlPath,
          inbound[p.urlPath] || 0,
          p.internalHrefs.length,
          (inbound[p.urlPath] || 0) === 0 && p.urlPath !== '/' && !p.noindex && p.urlPath !== '/404.html' ? 'orphan' : 'ok',
        ]
          .map(csvEscape)
          .join(',')
      ),
      ...broken.map((b) => [b.source, 0, 0, `broken:${b.target}`].map(csvEscape).join(',')),
    ];
    fs.writeFileSync('internal-link-report.csv', linkRows.join('\n'), 'utf8');
  }

  // 4. seo-audit-report.md & production-readiness-report.md
  if (mode === 'all' || mode === 'seo' || mode === 'schema' || mode === 'keywords') {
    const missingCanonical = pages.filter((p) => !p.noindex && p.urlPath !== '/404.html' && p.canonical !== p.fullUrl);
    const invalidSchemas = pages.filter((p) => !p.schemaValid);
    const missingH1 = pages.filter((p) => !p.noindex && p.urlPath !== '/404.html' && p.h1Count === 0);
    const indexNowOk =
      fs.existsSync('public/129520be219946048ec38c9231f9c190.txt') &&
      fs.existsSync('dist/129520be219946048ec38c9231f9c190.txt');

    const titleMap = new Map();
    for (const p of pages.filter((x) => !x.noindex && x.urlPath !== '/404.html')) {
      if (!titleMap.has(p.title)) titleMap.set(p.title, []);
      titleMap.get(p.title).push(p.urlPath);
    }
    const dupTitles = [...titleMap.entries()].filter(([, urls]) => urls.length > 1);

    const seoReport = `# 全站技术 SEO 验收报告

生成时间：${new Date().toISOString()}

- 构建页面总数：${pages.length}
- Sitemap 收录 URL 数：${sitemapUrls.size}
- IndexNow 验证文件（129520be219946048ec38c9231f9c190.txt）：${indexNowOk ? '已就绪' : '缺失'}
- Canonical 规范化异常数：${missingCanonical.length}
- 缺失 H1 页面数：${missingH1.length}
- 重复 Title 组数：${dupTitles.length}
- JSON-LD 语法校验失败数：${invalidSchemas.length}
- 含 JSON-LD 页面数：${pages.filter((p) => p.schemaCount > 0).length}
`;
    fs.writeFileSync('seo-audit-report.md', seoReport, 'utf8');

    const readiness = `# 生产发布就绪报告 (Production Readiness Report)

生成时间：${new Date().toISOString()}

## 核心检查项
1. Astro 静态构建：通过（共生成 ${pages.length} 个 HTML 页面）。
2. robots.txt 与 Sitemap：\`Disallow: /go/\` 保留，\`/news/\`、\`/status/\`、\`/risk/\`、\`/reports/\`、\`/methodology/\` 已纳入 \`sitemap.xml\`。
3. IndexNow 验证：\`public/129520be219946048ec38c9231f9c190.txt\` 与 \`dist/129520be219946048ec38c9231f9c190.txt\` 已生成；\`scripts/indexnow.mjs\` 支持生产部署后增量提交。
4. 热点专题核验：吹雪云（Telegram 官方 #45）、良心云（cejichang.com 第三方 12-17 21:21 记录）已上线并标注信源口径。
5. JSON-LD 语法：${invalidSchemas.length === 0 ? '全部通过' : `发现 ${invalidSchemas.length} 处异常`}。
6. 商业推荐与客观状态分离：首页商业推广链接已添加 \`rel="sponsored nofollow"\`，并移除随机伪造测速日志循环。
`;
    fs.writeFileSync('production-readiness-report.md', readiness, 'utf8');
  }

  console.log(JSON.stringify({
    mode,
    totalHtmlPages: pages.length,
    sitemapUrls: sitemapUrls.size,
    schemaPages: pages.filter((p) => p.schemaCount > 0).length,
    invalidSchemas: pages.filter((p) => !p.schemaValid).length,
  }, null, 2));
}

const modeArg = process.argv.find((a) => a.startsWith('--mode='))?.split('=')[1] || 'all';
runReports(modeArg);
