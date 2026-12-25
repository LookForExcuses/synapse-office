export const DEPARTMENT_VISUALS = {
  rnd: {
    id: 'rnd',
    code: '01 // R&D & OPEN SOURCE',
    title: 'R&D & Open Source',
    shortLabel: '01 R&D',
    accentHex: '#f59e0b',
    accentInt: 0xf59e0b,
    subtitle: 'GitHub repositories, releases, installs & engineering artifacts',
  },
  content: {
    id: 'content',
    code: '02 // CONTENT & MEDIA LAB',
    title: 'Content & Media Lab',
    shortLabel: '02 Content',
    accentHex: '#0284c7',
    accentInt: 0x0284c7,
    subtitle: 'YouTube, Telegram, Instagram channels, traffic & video pipeline runs',
  },
  bots: {
    id: 'bots',
    code: '03 // TELEGRAM BOTS FLEET',
    title: 'Telegram Bots Fleet',
    shortLabel: '03 TG Bots',
    accentHex: '#7c3aed',
    accentInt: 0x7c3aed,
    subtitle: 'Live bots fleet, DAU/7d growth, actions, Telegram Stars & gate funnel',
  },
  ops: {
    id: 'ops',
    code: '04 // REVENUE & INFRA OPS',
    title: 'Revenue & Infra Ops',
    shortLabel: '04 Ops & Rev',
    accentHex: '#16a34a',
    accentInt: 0x16a34a,
    subtitle: '30d revenue funnel, production endpoints uptime, latency & traffic',
  },
};

export function formatCompactNumber(num) {
  const val = Number(num) || 0;
  if (Math.abs(val) >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (Math.abs(val) >= 1000) return `${(val / 1000).toFixed(val >= 10000 ? 0 : 1)}k`;
  return String(val);
}

/**
 * Builds crisp KPIs and top rows for hover tooltips, 3D wall boards, and modal headers.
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
      sub: `${formatCompactNumber(p.downloads)} dl · ${p.category || 'oss'}`,
    }));
    if (rnd.mynotch) {
      rows.unshift({
        name: rnd.mynotch.name,
        metric: `${rnd.mynotch.users} inst · +${rnd.mynotch.new7d} (7d)`,
        sub: rnd.mynotch.extra || '',
      });
    }
    return {
      ...visual,
      isMock,
      kpis: [
        { label: 'GITHUB STARS', value: `★ ${formatCompactNumber(rnd.totalStars ?? feed?.totalStars)}` },
        { label: 'DOWNLOADS', value: `↓ ${formatCompactNumber(rnd.totalDownloads ?? feed?.totalDownloads)}` },
        { label: 'OSS REPOS', value: String(rnd.repoCount ?? items.length) },
      ],
      rows: rows.slice(0, 4),
    };
  }

  if (deptId === 'content') {
    const c = depts.content || {};
    const channels = Array.isArray(c.channels) ? c.channels : [];
    const rows = channels.slice(0, 3).map((ch) => ({
      name: `${String(ch.platform || '').toUpperCase()} · ${ch.channelName}`,
      metric: `${formatCompactNumber(ch.subscribers)} subs`,
      sub: `Views: ${formatCompactNumber(ch.totalViews)} · Δ7d ${ch.subscribersDelta7d >= 0 ? `+${ch.subscribersDelta7d}` : ch.subscribersDelta7d}`,
    }));
    if (c.runs?.[0]) {
      rows.push({
        name: `Pipeline: ${c.runs[0].topic || c.runs[0].kind}`,
        metric: String(c.runs[0].status || 'queued').toUpperCase(),
        sub: `${c.runs[0].kind || 'video'} · step ${c.runs[0].currentStep || 1}`,
      });
    }
    return {
      ...visual,
      isMock,
      kpis: [
        { label: 'CHANNEL VIEWS', value: formatCompactNumber(c.totalViews ?? feed?.totalViews) },
        { label: 'SUBSCRIBERS', value: formatCompactNumber(c.totalSubscribers ?? 0) },
        { label: 'SITE 7D', value: formatCompactNumber(c.siteViews7d ?? 0) },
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
      metric: `${formatCompactNumber(bot.users)} usr (+${bot.new7d})`,
      sub: `${bot.actions24h || 0} ${bot.actionLabel || 'ops'}/24h`,
    }));
    return {
      ...visual,
      isMock,
      kpis: [
        { label: 'FLEET USERS', value: formatCompactNumber(totals.totalUsers ?? 0) },
        { label: 'ACTIONS / 24H', value: formatCompactNumber(totals.actions24h ?? 0) },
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
    metric: `${String(s.lastStatus || 'up').toUpperCase()}${s.lastLatencyMs ? ` · ${s.lastLatencyMs}ms` : ''}`,
    sub: `DAU ${s.dau || 0} · Req24h ${formatCompactNumber(s.requests24h || 0)}`,
  }));
  return {
    ...visual,
    isMock,
    kpis: [
      { label: 'REVENUE 30D', value: `$${formatCompactNumber(rev.revenue30d ?? 0)}` },
      { label: 'LEADS / SALES', value: `${rev.leads30d ?? 0} / ${rev.sales30d ?? 0}` },
      { label: 'SERVICES UP', value: `${srvSummary.up ?? 0} / ${srvSummary.total ?? services.length}` },
    ],
    rows,
  };
}
