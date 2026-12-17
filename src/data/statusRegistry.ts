import type { EventStatus, SourceType } from './news';

export interface AirportStatusRecord {
  id: string;
  name: string;
  slug?: string;
  status: EventStatus;
  sourceType: SourceType;
  lastVerifiedAt: string;
  sampleSummary: string;
  lineType: string;
  note: string;
  detailUrl: string;
}

export const airportStatusRecords: AirportStatusRecord[] = [
  {
    id: 'chuixueyun',
    name: '吹雪云',
    status: '大面积连接异常',
    sourceType: '官方公告',
    lastVerifiedAt: '2026-12-17 21:25',
    sampleSummary: '官方 Telegram 第45号公告：18:00 起节点全部故障，系亚马逊风控与上游 IPA 接口异常',
    lineType: 'Vless + Reality / 亚马逊上游',
    note: '官方已发声说明原因，恢复时间暂定，暂不认定永久停运',
    detailUrl: '/news/chuixueyun-2026-12-outage/',
  },
  {
    id: 'liangxinyun',
    name: '良心云',
    status: '部分线路异常',
    sourceType: '第三方检测',
    lastVerifiedAt: '2026-12-17 21:21',
    sampleSummary: 'cejichang.com 晚间 14 节点样本 2/14 在线；同日 15:44 快照 29/34 在线；30天存活率 92%',
    lineType: 'VLESS / Hysteria2',
    note: '第三方东京节点抽检显示局部异常，尚无跑路证据',
    detailUrl: '/news/liangxinyun-2026-12-status/',
  },
  {
    id: 'edgenova',
    name: 'EdgeNova',
    slug: 'edgenova',
    status: '正常运行',
    sourceType: '官网公开资料',
    lastVerifiedAt: '2026-12-17 21:00',
    sampleSummary: '全线 IEPL 物理专线 + VLESS，官网与订阅入口正常；历史档案记录 99.9% 可用性参考',
    lineType: 'IEPL 物理专线',
    note: '本站推荐主推专线品牌，支持月付分散风险',
    detailUrl: '/reviews/edgenova-2026/',
  },
  {
    id: 'jilianyun',
    name: '极连云',
    slug: 'jilianyun',
    status: '正常运行',
    sourceType: '官网公开资料',
    lastVerifiedAt: '2026-12-17 21:00',
    sampleSummary: '多站 BGP 中转架构，¥10/月起，支持按量/月付，日常与流媒体表现稳定',
    lineType: '多站 BGP 中转',
    note: '高性价比入门与备用优选',
    detailUrl: '/reviews/jilianyun-2026/',
  },
  {
    id: 'guangnianti',
    name: '光年梯',
    slug: 'guangnianti',
    status: '正常运行',
    sourceType: '官网公开资料',
    lastVerifiedAt: '2026-12-17 21:00',
    sampleSummary: '¥9.9/月起，支持 VLESS / Trojan / Hysteria2，大流量高吞吐定位',
    lineType: '多线中转 + Hysteria2',
    note: '适合大流量下载与备用分流',
    detailUrl: '/reviews/guangnianti-2026/',
  },
  {
    id: 'sujie',
    name: '速界',
    slug: 'sujie',
    status: '正常运行',
    sourceType: '官网公开资料',
    lastVerifiedAt: '2026-12-17 21:00',
    sampleSummary: '日本/亚太 BGP 专线，低抖动与 1.0x 倍率定位，游戏与 4K 观影适用',
    lineType: 'BGP 专线',
    note: '跨服游戏与低延迟场景优选',
    detailUrl: '/reviews/sujie-2026/',
  },
  {
    id: 'yuntu',
    name: '云图机场',
    slug: 'yuntu',
    status: '正常运行',
    sourceType: '官网公开资料',
    lastVerifiedAt: '2026-12-17 21:00',
    sampleSummary: '物理专线 + 商业原生 IP 池，专注 ChatGPT/Claude/外贸生产力',
    lineType: '物理专线 + 原生 IP',
    note: 'AI 与跨境办公重点推荐',
    detailUrl: '/reviews/yuntu-2026/',
  },
  {
    id: 'shunyun',
    name: '瞬云',
    slug: 'shunyun',
    status: '正常运行',
    sourceType: '官网公开资料',
    lastVerifiedAt: '2026-12-17 21:00',
    sampleSummary: '轻量按量/月付方案，支持全端快速订阅',
    lineType: 'BGP 中转',
    note: '轻量备用方案',
    detailUrl: '/reviews/shunyun-2026/',
  },
];
