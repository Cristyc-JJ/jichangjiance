export type EventStatus =
  | '正常运行'
  | '部分线路异常'
  | '大面积连接异常'
  | '官方维护'
  | '恢复观察中'
  | '官方确认终止服务'
  | '尚待核实'
  | '最近无有效检测数据';

export type SourceType =
  | '官方公告'
  | '官网公开资料'
  | '第三方检测'
  | '本站真实检测'
  | '用户待核实反馈';

export interface NewsTimelineItem {
  time: string;
  title: string;
  detail: string;
  source?: string;
}

export interface NewsEvent {
  slug: string;
  title: string;
  description: string;
  brand: string;
  brandSlug?: string;
  eventType: '线路故障' | '节点异常' | '官方维护' | '恢复追踪' | '风险预警';
  status: EventStatus;
  firstDetectedAt: string;
  lastVerifiedAt: string;
  announcementAt: string;
  sourceName: string;
  sourceUrl: string;
  sourceType: SourceType;
  detectionSample: string;
  confirmedFacts: string[];
  unconfirmedItems: string[];
  userAdvice: string[];
  recoveryProgress: string;
  timeline: NewsTimelineItem[];
  keywords: string[];
  faqs: { question: string; answer: string }[];
  relatedArticles: { title: string; href: string }[];
}

export const newsEvents: NewsEvent[] = [
  {
    slug: 'chuixueyun-2026-12-outage',
    title: '吹雪云跑路了吗？2026年12月线路故障公告与恢复进展',
    description:
      '吹雪云（Chuixueyun）2026年12月17日节点全部离线事件核验：整理 Telegram 官方频道第45号公告原文、亚马逊风控与上游 IPA 接口故障原因、官方恢复预期与用户应急建议。',
    brand: '吹雪云',
    eventType: '线路故障',
    status: '大面积连接异常',
    firstDetectedAt: '2026-12-17 18:00 (UTC+8)',
    lastVerifiedAt: '2026-12-17 21:25 (UTC+8)',
    announcementAt: '2026-12-17 18:15:26 (UTC+8)',
    sourceName: '吹雪云官方 Telegram 频道 (@chuixueyun)',
    sourceUrl: 'https://t.me/chuixueyun/45',
    sourceType: '官方公告',
    detectionSample: '官方公开频道公告核验（https://t.me/s/chuixueyun 第45条）；本站未对吹雪云订阅进行独立实测。',
    confirmedFacts: [
      '吹雪云官方 Telegram 频道（@chuixueyun）于北京时间 2026-12-17 18:15:26 发布第 45 号公告，确认当天 18:00 左右节点出现全部故障。',
      '官方公告给出的技术原因为：亚马逊（AWS）高风控导致节点全部离线，且上游服务商下发配置的 IPA 接口故障，无法下发新配置。',
      '官方已明确提醒用户“可以拿出备用了”，并说明同类亚马逊架构服务近期普遍受上游波动影响。',
      '该官方频道历史运营连续（2026-12-02 曾发布第 43 号亚太扩容与 Vless+Reality 维护公告），官方唯一客服机器人标注为 @cxkefu_bot。',
    ],
    unconfirmedItems: [
      '上游服务商 IPA 接口预计修复的具体时间表（官方公告原文为“具体时间暂定”）。',
      '吹雪云是否会在恢复后对受影响用户提供时长或流量补偿。',
      '除亚马逊落地外，其余非亚马逊地区节点的实际连通比例（尚无本站独立订阅实测样本）。',
    ],
    userAdvice: [
      '当前暂不认定吹雪云永久停运或跑路，请勿轻信任何自称“吹雪云官方人员”的私信（官方曾于第 23 号公告声明不主动私信索要账号密码或订阅链接）。',
      '如需持续办公或访问海外服务，建议先切换至具备多线冗余（IEPL/BGP）的月付备用机场，避免单点依赖。',
      '在官方频道明确通知维护完成前，无需反复重置订阅或频繁卸载重装客户端，耐心等待上游恢复后再重新导入订阅。',
    ],
    recoveryProgress: '等待上游服务商修复配置下发接口（IPA）；官方承诺上游恢复后第一时间进行节点维护。',
    timeline: [
      {
        time: '2026-12-02 20:06 (UTC+8)',
        title: '此前完成亚太节点扩容与负载优化',
        detail: '官方频道第 43 号公告显示其完成日本、新加坡扩容及台/韩/美/德/英服务器升级，并针对 Vless+Reality 策略进行调整。',
        source: 'https://t.me/chuixueyun/43',
      },
      {
        time: '2026-12-17 18:00 (UTC+8)',
        title: '全节点出现大面积离线与超时',
        detail: '用户反馈节点无法连接，随后官方确认 18:00 起节点全部故障。',
        source: 'https://t.me/chuixueyun/45',
      },
      {
        time: '2026-12-17 18:15 (UTC+8)',
        title: '官方频道发布第 45 号故障说明',
        detail: '解释系亚马逊高风控叠加“上游服务商下发配置的 IPA 故障”导致无法下发新配置，恢复时间暂定，建议用户先启用备用线路。',
        source: 'https://t.me/chuixueyun/45',
      },
      {
        time: '2026-12-17 21:25 (UTC+8)',
        title: '本站核验频道最新状态',
        detail: '确认第 45 号公告仍为频道最新置顶动态，尚无后续恢复完成通告，状态维持“大面积连接异常”。',
        source: 'https://t.me/s/chuixueyun',
      },
    ],
    keywords: [
      '吹雪云跑路',
      '吹雪云关闭',
      '吹雪云打不开',
      '吹雪云节点超时',
      '吹雪云线路故障',
      '吹雪云什么时候恢复',
      '吹雪云替代机场',
    ],
    faqs: [
      {
        question: '吹雪云 2026 年 12 月 17 日节点全部超时，是跑路了吗？',
        answer:
          '目前不能认定为跑路。吹雪云官方 Telegram 频道于 2026-12-17 18:15 发布第 45 号公告，明确说明是亚马逊高风控与上游配置下发接口（IPA）故障所致，并提醒用户先使用备用服务。正式恢复前本站将其定级为“大面积连接异常”。',
      },
      {
        question: '吹雪云什么时候能恢复正常？',
        answer:
          '根据官方第 45 号公告，具体恢复时间暂定，需等待上游服务商接口修复后再第一时间开展节点维护。本站将持续追踪其官方频道并原地更新本页面。',
      },
      {
        question: '吹雪云故障期间如何防止被骗？',
        answer:
          '吹雪云官方曾明确声明不会用个人账号私信用户，更不会索要账号密码或订阅链接，唯一客服入口为 @cxkefu_bot。遇到故障期间私信兜售“内部恢复通道”或索要订阅的一律视为诈骗。',
      },
    ],
    relatedArticles: [
      { title: '机场大面积线路故障时怎么办？应急切换与排查清单', href: '/blog/airport-mass-outage-guide/' },
      { title: '机场临时维护与永久停运（跑路）怎么区分？', href: '/blog/distinguish-maintenance-vs-exit-scam/' },
      { title: '2027 机场推荐完整指南：如何选择稳定的备用服务', href: '/blog/2027-airport-recommendation-guide/' },
    ],
  },
  {
    slug: 'liangxinyun-2026-12-status',
    title: '良心云跑路了吗？12月17日节点异常、运行状态与最新进展',
    description:
      '良心云（Liangxinyun）2026年12月17日运行状态核验：汇总第三方测速平台 cejichang.com 当日晚间连续检测样本（14节点样本中2个在线 vs 下午34节点29个在线），区分第三方口径与本站结论。',
    brand: '良心云',
    brandSlug: 'jisuyun',
    eventType: '节点异常',
    status: '部分线路异常',
    firstDetectedAt: '2026-12-17 16:34 (UTC+8)',
    lastVerifiedAt: '2026-12-17 21:21 (UTC+8)',
    announcementAt: '暂无最新公开停运公告',
    sourceName: '第三方测速记录 (cejichang.com/airports/liangxinyun)',
    sourceUrl: 'https://cejichang.com/airports/liangxinyun',
    sourceType: '第三方检测',
    detectionSample:
      '第三方公开样本（海外东京服务器视角）：2026-12-17 21:21:19 记录为 2/14 节点在线；20:26:53 记录为 2/14 节点在线；同日 15:44:09 完整快照为 29/34 节点在线。',
    confirmedFacts: [
      '根据第三方测速网站 cejichang.com 公开页面，2026-12-17 16:34 至 21:21 期间的多组 14 节点样本检测显示在线节点数为 1–3 个（其中 20:26:53 与 21:21:19 均为 2/14 在线）。',
      '同一第三方页面显示，2026-12-17 15:44:09 的 34 节点快照中仍有 29 个节点在线，延迟中位数 78 ms。',
      '该第三方页面统计的近 30 天（117 次用户检测、2590 个节点样本）整体存活率为 92%，延迟 p50 为 76 ms。',
    ],
    unconfirmedItems: [
      '14 节点样本与 34 节点样本对应的具体套餐差异，以及剩余离线节点是处于临时维护、套餐限制还是长期失效。',
      '中国大陆三网（电信、联通、移动）晚高峰直连/中转实际吞吐表现（第三方数据标注为“海外服务器视角”）。',
      '良心云官方是否针对 12 月 17 日晚间波动发布了内部面板公告。',
    ],
    userAdvice: [
      '切勿仅凭单次第三方 2/14 在线样本就断定“良心云跑路”，因为同日下午 34 节点样本存活率仍达 85% 以上，且不同套餐订阅节点集存在差异。',
      '若您当前使用的良心云节点大面积超时，建议先在官网或用户面板检查订阅是否到期、流量是否用尽，并尝试更新订阅或切换至尚在线的日本/新加坡/香港节点。',
      '生产或 AI 办公场景建议搭配月付备用机场分散风险，避免在单一机场出现局部异常时影响工作流。',
    ],
    recoveryProgress: '第三方连续监测仍记录到部分节点在线（2/14），处于“部分线路异常 / 恢复观察中”，尚无永久关闭证据。',
    timeline: [
      {
        time: '2026-12-17 15:44:09 (UTC+8)',
        title: '第三方记录到 34 节点较大规模快照',
        detail: 'cejichang.com 显示 34 个节点样本中有 29 个在线（日本 10、美国 8、新加坡 7、香港 5、英国 2、台湾 2），东京视角延迟中位数 78 ms。',
        source: 'https://cejichang.com/airports/liangxinyun',
      },
      {
        time: '2026-12-17 16:34 – 19:31 (UTC+8)',
        title: '14 节点样本批次在线率回落',
        detail: '连续多轮 14 节点样本检测结果为 2/14 至 3/14 在线。',
        source: 'https://cejichang.com/airports/liangxinyun',
      },
      {
        time: '2026-12-17 20:26:53 (UTC+8)',
        title: '晚高峰时段记录 2/14 在线',
        detail: '第三方页面记录到 14 个节点结果中 2 个在线，引发社区对“良心云节点失效”的集中搜索。',
        source: 'https://cejichang.com/airports/liangxinyun',
      },
      {
        time: '2026-12-17 21:21:19 (UTC+8)',
        title: '本站复核最新第三方检测记录',
        detail: '截至 21:21:19 最新一次完成检测仍为 2/14 在线（21:10:56 曾为 1/14 在线），确认存在局部节点异常，但未停服。',
        source: 'https://cejichang.com/airports/liangxinyun',
      },
    ],
    keywords: [
      '良心云跑路',
      '良心云机场关闭',
      '良心云打不开',
      '良心云节点失效',
      '良心云最新消息',
      '良心云恢复时间',
      '良心云替代机场',
    ],
    faqs: [
      {
        question: '良心云 12 月 17 日还能使用吗，是不是跑路了？',
        answer:
          '根据第三方监测平台 cejichang.com 截至 2026-12-17 21:21:19 的最新记录，良心云部分样本仍有节点在线（2/14 在线），且同日下午曾记录 29/34 在线，近 30 天存活率 92%。目前属于“部分线路异常”，没有证据显示其已永久关闭或跑路。',
      },
      {
        question: '为什么第三方测速显示 14 个节点只有 2 个在线？',
        answer:
          '首先，第三方平台（cejichang.com）是从海外东京服务器发起的匿名抽检，且每次提交的订阅套餐不同（如 14 节点入门套餐 vs 34 节点全量套餐）；其次，特定节点维护、过期订阅或中转入口波动都会拉低单次在线数。',
      },
      {
        question: '本站的良心云状态数据是自己测的吗？',
        answer:
          '不是。本站严格区分信息来源，本页引用的 2/14 在线及 30 天 92% 存活率均明确标注为第三方测速平台 cejichang.com 的公开统计结果，仅作交叉参考，不冒充本站实测。',
      },
    ],
    relatedArticles: [
      { title: '为什么多个机场会同时出现节点超时？', href: '/blog/why-multiple-airports-timeout/' },
      { title: '机场订阅突然失效的常见原因与自查步骤', href: '/blog/subscription-failure-reasons/' },
      { title: '机场跑路预警观察指南：如何提前识别风险', href: '/blog/airport-exit-scam-warning-guide/' },
    ],
  },
];

export function getNewsBySlug(slug: string): NewsEvent | undefined {
  return newsEvents.find((item) => item.slug === slug);
}
