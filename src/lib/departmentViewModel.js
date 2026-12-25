export const DEPARTMENT_VISUALS = {
  rnd: {
    id: 'rnd',
    code: '01 // R&D И OPEN SOURCE',
    title: 'R&D и Open Source',
    shortLabel: '01 R&D',
    accentHex: '#f59e0b',
    accentInt: 0xf59e0b,
    subtitle: 'Репозитории GitHub, релизы, установки и инженерные проекты',
  },
  content: {
    id: 'content',
    code: '02 // КОНТЕНТ И МЕДИА',
    title: 'Контент и медиа-лаборатория',
    shortLabel: '02 Контент',
    accentHex: '#0284c7',
    accentInt: 0x0284c7,
    subtitle: 'Каналы YouTube, Telegram, Instagram, просмотры и видео-пайплайны',
  },
  bots: {
    id: 'bots',
    code: '03 // ФЛОТИЛИЯ TG-БОТОВ',
    title: 'Флотилия Telegram-ботов',
    shortLabel: '03 TG-боты',
    accentHex: '#7c3aed',
    accentInt: 0x7c3aed,
    subtitle: 'Активные боты, прирост за 7 дней, операции за 24ч, Stars и воронка',
  },
  ops: {
    id: 'ops',
    code: '04 // ВЫРУЧКА И СЕРВИСЫ',
    title: 'Выручка и инфраструктура',
    shortLabel: '04 Выручка',
    accentHex: '#16a34a',
    accentInt: 0x16a34a,
    subtitle: 'Финансы и воронка за 30 дней, аптайм сервисов, задержка и трафик',
  },
};

export function formatCompactNumber(num) {
  const val = Number(num) || 0;
  if (Math.abs(val) >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (Math.abs(val) >= 1000) return `${(val / 1000).toFixed(val >= 10000 ? 0 : 1)}k`;
  return String(val);
}

/**
 * Builds crisp Russian KPIs and top rows for hover tooltips, 3D wall boards, and modal headers.
 */
export function getDepartmentPreviewSummary(deptId, feed = {}) {
  const visual = DEPARTMENT_VISUALS[deptId] || DEPARTMENT_VISUALS.rnd;
  const depts = feed?.departments || {};
  const isMock = feed?.isMock !== false;

  if (deptId === 'rnd') {
    const rnd = depts.rnd || {};
    const items = Array.isArray(rnd.items) ? rnd.items : [];
    const rows = items.slice(0, 4).map((p) => ({
      name: p.name || p.slug,
      metric: `${p.latestRelease || 'v1.0'} · ★ ${formatCompactNumber(p.stars)}`,
      sub: `${formatCompactNumber(p.downloads)} скач. · ${p.category || 'oss'}`,
    }));
    if (rnd.mynotch) {
      rows.unshift({
        name: rnd.mynotch.name,
        metric: `${rnd.mynotch.users} уст. · +${rnd.mynotch.new7d} (7д)`,
        sub: rnd.mynotch.extra || '',
      });
    }
    return {
      ...visual,
      isMock,
      kpis: [
        { label: 'ЗВЁЗДЫ GITHUB', value: `★ ${formatCompactNumber(rnd.totalStars ?? feed?.totalStars)}` },
        { label: 'СКАЧИВАНИЯ', value: `↓ ${formatCompactNumber(rnd.totalDownloads ?? feed?.totalDownloads)}` },
        { label: 'ПРОЕКТЫ OSS', value: String(rnd.repoCount ?? items.length) },
      ],
      rows: rows.slice(0, 4),
    };
  }

  if (deptId === 'content') {
    const c = depts.content || {};
    const channels = Array.isArray(c.channels) ? c.channels : [];
    const rows = channels.slice(0, 3).map((ch) => ({
      name: `${String(ch.platform || '').toUpperCase()} · ${ch.channelName}`,
      metric: `${formatCompactNumber(ch.subscribers)} подп.`,
      sub: `Просмотры: ${formatCompactNumber(ch.totalViews)} · Δ7д ${ch.subscribersDelta7d >= 0 ? `+${ch.subscribersDelta7d}` : ch.subscribersDelta7d}`,
    }));
    if (c.runs?.[0]) {
      rows.push({
        name: `Пайплайн: ${c.runs[0].topic || c.runs[0].kind}`,
        metric: String(c.runs[0].status || 'queued').toUpperCase(),
        sub: `${c.runs[0].kind || 'видео'} · шаг ${c.runs[0].currentStep || 1}`,
      });
    }
    return {
      ...visual,
      isMock,
      kpis: [
        { label: 'ПРОСМОТРЫ', value: formatCompactNumber(c.totalViews ?? feed?.totalViews) },
        { label: 'ПОДПИСЧИКИ', value: formatCompactNumber(c.totalSubscribers ?? 0) },
        { label: 'САЙТ ЗА 7Д', value: formatCompactNumber(c.siteViews7d ?? 0) },
      ],
      rows: rows.slice(0, 4),
    };
  }

  if (deptId === 'bots') {
    const b = depts.bots || {};
    const totals = b.totals || {};
    const items = Array.isArray(b.items) ? b.items : [];
    const rows = items.slice(0, 4).map((bot) => ({
      name: bot.name,
      metric: `${formatCompactNumber(bot.users)} польз. (+${bot.new7d})`,
      sub: `${bot.actions24h || 0} ${bot.actionLabel || 'опер.'}/24ч`,
    }));
    return {
      ...visual,
      isMock,
      kpis: [
        { label: 'ПОЛЬЗОВАТЕЛИ', value: formatCompactNumber(totals.totalUsers ?? 0) },
        { label: 'ОПЕРАЦИИ / 24Ч', value: formatCompactNumber(totals.actions24h ?? 0) },
        { label: 'TG STARS', value: `★ ${formatCompactNumber(totals.totalStars ?? 0)}` },
      ],
      rows,
    };
  }

  const ops = depts.ops || {};
  const rev = ops.revenue || {};
  const srvSummary = ops.servicesSummary || {};
  const services = Array.isArray(ops.services) ? ops.services : [];
  const rows = services.slice(0, 4).map((s) => ({
    name: s.name || s.slug,
    metric: `${s.lastStatus === 'down' ? 'СБОЙ' : s.lastStatus === 'degraded' ? 'ЛАГ' : 'В СТРОЮ'}${s.lastLatencyMs ? ` · ${s.lastLatencyMs}мс` : ''}`,
    sub: `DAU ${s.dau || 0} · Запр. 24ч ${formatCompactNumber(s.requests24h || 0)}`,
  }));
  return {
    ...visual,
    isMock,
    kpis: [
      { label: 'ВЫРУЧКА 30Д', value: `$${formatCompactNumber(rev.revenue30d ?? 0)}` },
      { label: 'ЛИДЫ / ПРОДАЖИ', value: `${rev.leads30d ?? 0} / ${rev.sales30d ?? 0}` },
      { label: 'СЕРВИСЫ', value: `${srvSummary.up ?? 0} / ${srvSummary.total ?? services.length}` },
    ],
    rows,
  };
}
