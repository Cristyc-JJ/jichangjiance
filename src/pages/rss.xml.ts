import { newsEvents } from '../data/news';
import { articles } from '../data/articles';

export async function GET() {
  const site = 'https://jichangjiance.net';
  const newsItems = newsEvents.map((ev) => ({
    title: ev.title,
    link: `${site}/news/${ev.slug}/`,
    description: ev.description,
    pubDate: new Date('2026-12-17T21:25:00+08:00').toUTCString(),
  }));

  const articleItems = articles.slice(0, 20).map((a) => ({
    title: a.title,
    link: `${site}/blog/${a.slug}/`,
    description: a.description,
    pubDate: new Date(a.updateDate || a.publishDate || '2026-12-17').toUTCString(),
  }));

  const allItems = [...newsItems, ...articleItems];

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title>机场检测观察 - 实时热点情报与深度评测 RSS</title>
    <link>${site}/</link>
    <description>机场推荐排行榜、实时节点故障核验、跑路风险预警与独立评测方法论。</description>
    <language>zh-CN</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${allItems
  .map(
    (item) => `    <item>
      <title><![CDATA[${item.title}]]></title>
      <link>${item.link}</link>
      <guid>${item.link}</guid>
      <pubDate>${item.pubDate}</pubDate>
      <description><![CDATA[${item.description}]]></description>
    </item>`
  )
  .join('\n')}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
}
