# 竞争对手重新扫描与内容差距报告

扫描日期：2026-12-17（北京时间）
扫描对象：`https://jichangwall.com/airport/`、`https://jichangx.world/`、`https://airpoty.co/recommend/`

## 1. 竞品结构与 SEO 实测对比

| 维度 | jichangwall.com/airport/ | jichangx.world/ | airpoty.co/recommend/ | 本站 (jichangjiance.net) 现状与差距 |
| :--- | :--- | :--- | :--- | :--- |
| Title | 机场推荐大全：按场景分类的机场推荐与排行 \| 机场Wall | 机场选 - 2026机场推荐与评测\|稳定、高性价比机场排行榜 | 机场推荐｜2026 稳定机场、性价比机场与选择指南 — airpoty. | 原首页仅聚焦 2026，缺少 2027 跨年承接、场景分类榜与“机场检测”品牌主定位融合 |
| H1 | 机场推荐大全 | 2026 年度机场排行榜 | 机场推荐 | 需升级为“2026–2027机场推荐排行榜与稳定性检测”并明确商业推荐与客观实测边界 |
| H2/H3 层级 | 仅 H1，缺少 H2/H3 语义拆分 | 21 个 H2 + 30 个 H3，按需求/价位/场景/优惠码/风险提示/教程全覆盖 | 11 个 H2 + 15 个 H3，含横向对比与 4 篇深度选购方法论 | 本站首页偏长列表卡片，缺少“按预算/按场景/按线路”结构化榜单与近期风险动态栏 |
| 结构化数据 | Organization, WebSite, BreadcrumbList, CollectionPage, ItemList | WebSite, Organization, ItemList, FAQPage | CollectionPage, BreadcrumbList | 本站此前缺失首页/专题级完整 JSON-LD（WebSite、ItemList、FAQPage、Dataset、NewsArticle） |
| 评测方法与证据 | 强调站长亲自测试并标注日期 | 官网核对套餐价格、原始测速截图与优惠码、新品牌风险提示 | 按线路、套餐、客户端、售后与运营记录统一整理 + 避坑指南 | 本站需补齐 `/methodology/` 检测方法论、区分“官网资料/第三方/本站实测/待核实”，并提供 `/reports/` 可下载脱敏数据 |
| 实时风险与热点 | 无独立事件中心 | 首页含“新品牌与风险提示”区块 | 含运营记录与风险信号说明 | 本站缺失 `/news/`、`/status/`、`/risk/` 实时热点情报中心与事件持续追踪机制（最大差异化机会） |

## 2. 本站流量下降排查结论（结合 Bing 基准数据）

1. **部署与内容时间线关联**：Git 记录显示 2026-10-20 至 2026-10-27 连续密集上线了 52 篇由 `scripts/generate_knowledge_articles.mjs` 生成的模板化知识文章（`generatedKnowledge.ts`），且包含大量重复句式的 FAQ（如“把宣传词改写成可以记录的动作”），随后在 2026-11-03 至 11-05 出现零曝光/零点击窗口，近 28 天点击下降 41.3%、曝光下降 20.3%。
2. **技术 SEO 隐患**：
   - `sitemap.xml` 对所有静态页、分类页、标签页、品牌页统一输出构建当日 `today` 作为 `lastmod`，易被搜索引擎判定为无效更新时间信号。
   - `Header.astro` 与 `Footer.astro` 链接使用 `/xxx/index.html` 形式，与 `canonical`（带或不带斜杠）及 `sitemap.xml`（`/xxx/`）存在规范化分裂风险。
   - 缺失 `public/129520be219946048ec38c9231f9c190.txt` IndexNow 验证文件与自动化提交脚本。
3. **关键词内部竞争**：首页、`/reviews/`、`blog/airport-recommendation-guide/` 均争夺“机场推荐”主词，缺少 `keyword-url-map.csv` 明确主承接页。
4. **外链资产薄弱**：Bing 仅报告 1 个来源域名，缺少可供外部引用的月度检测报告、行业故障档案与脱敏数据集。

## 3. 本次补齐动作

- 上线 `/news/`、`/status/`、`/risk/`、`/reports/`、`/methodology/` 五大核心新模块，形成与竞品拉开代差的“实时监测 + 风险核验 + 原始数据”护城河。
- 重构首页 21 段旗舰级信息架构，严格区分商业推荐位与客观测试指标，补全 2026–2027 跨年承接、7 天/30 天运行观察及真实 FAQ。
- 升级 `generatedKnowledge.ts` 模板化描述与 FAQ，补充独立搜索价值的深度原创文章，不删除已收录 URL。
- 建立 `IndexNow` 验证与增量提交体系，修复 `canonical`、`sitemap` `lastmod` 与内部链接规范化。
