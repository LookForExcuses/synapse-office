const OWNER_TOKEN_KEY = 'synapse_office_owner_token';

export const MOCK_DEPARTMENTS = {
  rnd: {
    id: 'rnd',
    code: '01 // R&D & OSS',
    title: 'R&D / Open Source',
    totalStars: 1360,
    totalDownloads: 10090,
    repoCount: 4,
    mynotch: {
      slug: 'mynotch-demo',
      name: 'MyNotch (Demo)',
      kind: 'macOS App',
      users: 420,
      new7d: 38,
      actions24h: 190,
      actionsTotal: 8420,
      extra: 'Demo launches: 1,920',
    },
    items: [
      {
        slug: 'atlas-diorama',
        name: 'Atlas 3D Kit',
        category: 'product',
        platform: 'github',
        latestRelease: 'v2.4.0-demo',
        stars: 840,
        downloads: 6200,
        lastStatus: 'up',
        dau: 195,
        requests24h: 4120,
        description: 'Demo Swiss Lab multi-room 3D workspace template (Mock Data).',
        publicUrl: 'https://github.com/LookForExcuses/synapse-office',
      },
      {
        slug: 'helix-cli',
        name: 'Helix Runner',
        category: 'infra',
        platform: 'macos',
        latestRelease: 'v1.9.2-demo',
        stars: 520,
        downloads: 3890,
        lastStatus: 'up',
        dau: 140,
        requests24h: 2740,
        description: 'Demo local orchestration CLI for autonomous workflows.',
        publicUrl: 'https://github.com/LookForExcuses',
      },
    ],
  },
  content: {
    id: 'content',
    code: '02 // CONTENT LAB',
    title: 'Content & Media Studio',
    totalSubscribers: 6480,
    totalViews: 48200,
    siteViews7d: 1420,
    siteDaily: [
      { day: 'D-6', count: 142 },
      { day: 'D-5', count: 178 },
      { day: 'D-4', count: 164 },
      { day: 'D-3', count: 215 },
      { day: 'D-2', count: 238 },
      { day: 'D-1', count: 229 },
      { day: 'Today', count: 254 },
    ],
    channels: [
      { platform: 'youtube', channelKey: 'demo-yt-1', channelName: 'Lab Notes (Demo)', subscribers: 3120, totalViews: 26400, subscribersDelta7d: 140 },
      { platform: 'telegram', channelKey: 'demo-tg', channelName: 'Channel Feed (Demo)', subscribers: 1940, totalViews: 14800, subscribersDelta7d: 85 },
      { platform: 'instagram', channelKey: 'demo-ig', channelName: '@studio.demo', subscribers: 1420, totalViews: 7000, subscribersDelta7d: 52 },
    ],
    runs: [
      { id: 'run-demo-1', kind: 'reel', topic: 'Multi-room Swiss Lab architecture walkthrough', status: 'running', currentStep: 3 },
      { id: 'run-demo-2', kind: 'devlog', topic: 'Obstacle-aware A* agents in Blender GLB', status: 'done', currentStep: 5 },
    ],
    projects: [],
  },
  bots: {
    id: 'bots',
    code: '03 // BOTS FLEET',
    title: 'Telegram Bots Fleet',
    totals: {
      botsCount: 4,
      totalUsers: 2490,
      new7d: 184,
      actions24h: 615,
      actionsTotal: 38210,
      totalStars: 480,
    },
    items: [
      {
        slug: 'echo-gate-demo',
        name: '@echo_gate_demo',
        kind: 'Telegram Bot',
        users: 980,
        new7d: 72,
        actions24h: 240,
        actionsTotal: 14300,
        actionLabel: 'subscriptions',
        extra: 'Mock Funnel Guides: 14',
        stars: 0,
      },
      {
        slug: 'scan-guard-demo',
        name: 'Wallet Check (Demo)',
        kind: 'Telegram Bot',
        users: 740,
        new7d: 54,
        actions24h: 195,
        actionsTotal: 12100,
        actionLabel: 'checks',
        extra: 'Mock Watched: 64',
        stars: 240,
      },
      {
        slug: 'note-vault-demo',
        name: 'Saved Notes (Demo)',
        kind: 'Telegram Bot',
        users: 510,
        new7d: 39,
        actions24h: 128,
        actionsTotal: 8910,
        actionLabel: 'events',
        extra: 'Mock Streams: 19',
        stars: 160,
      },
      {
        slug: 'quiz-helper-demo',
        name: 'Study Solver (Demo)',
        kind: 'Telegram Bot',
        users: 260,
        new7d: 19,
        actions24h: 52,
        actionsTotal: 2900,
        actionLabel: 'solves',
        extra: 'Mock Sandbox Bot',
        stars: 80,
      },
    ],
    funnel: {
      totalUsers: 980,
      subscribedCount: 790,
      notificationsEnabledCount: 640,
      new7d: 72,
      materialsCount: 14,
      bySegment: [
        { segment: 'builders', count: 440 },
        { segment: 'founders', count: 310 },
        { segment: 'students', count: 230 },
      ],
      topEntrySlugs: [
        { slug: 'office-kit', count: 310 },
        { slug: 'rag-guide', count: 245 },
      ],
    },
  },
  ops: {
    id: 'ops',
    code: '04 // REVENUE & OPS',
    title: 'Revenue & Infra Ops',
    revenue: {
      revenue7d: 320,
      revenue30d: 1480,
      revenueAll: 6920,
      expenses30d: 210,
      net30d: 1270,
      leads7d: 19,
      leads30d: 84,
      sales30d: 14,
      conversionRate30d: 16.7,
      byProject: [
        { projectSlug: 'atlas-diorama', revenueUsd: 890, expenseUsd: 90, leads: 46, sales: 8 },
        { projectSlug: 'echo-gate-demo', revenueUsd: 590, expenseUsd: 120, leads: 38, sales: 6 },
      ],
      recentEvents: [
        { id: 1, projectSlug: 'atlas-diorama', eventType: 'sale', amountUsd: 149, currency: 'USD', source: 'demo', note: 'Mock license order' },
        { id: 2, projectSlug: 'echo-gate-demo', eventType: 'lead', amountUsd: 0, currency: 'USD', source: 'demo', note: 'Mock consultation inquiry' },
      ],
    },
    servicesSummary: { total: 5, up: 5, degraded: 0, down: 0, totalDau: 1135, totalRequests24h: 30960, totalErrors24h: 0 },
    services: [
      { slug: 'atlas-diorama', name: 'Atlas 3D Kit', category: 'product', lastStatus: 'up', lastLatencyMs: 24, dau: 195, requests24h: 4120, errors24h: 0 },
      { slug: 'echo-gate-demo', name: 'Echo Gate Bot', category: 'bot', lastStatus: 'up', lastLatencyMs: 38, dau: 480, requests24h: 14300, errors24h: 0 },
      { slug: 'pulse-studio', name: 'Pulse Shorts', category: 'media', lastStatus: 'up', lastLatencyMs: 41, dau: 320, requests24h: 9800, errors24h: 0 },
      { slug: 'helix-cli', name: 'Helix Runner', category: 'infra', lastStatus: 'up', lastLatencyMs: 19, dau: 140, requests24h: 2740, errors24h: 0 },
    ],
  },
};

export function normalizeProject(item, index = 0) {
  const derivedSlug = item.name
    ? String(item.name).trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '')
    : '';
  return {
    slug: item.slug || derivedSlug || `project-${index + 1}`,
    name: item.name || item.slug || `Project ${index + 1}`,
    category: item.category || 'product',
    department:
      item.department ||
      (item.category === 'bot'
        ? 'bots'
        : item.category === 'media' || item.category === 'pipeline'
          ? 'content'
          : item.category === 'infra'
            ? 'ops'
            : 'rnd'),
    platform: item.platform || 'oss',
    description: item.description || 'Modular AI engineering component.',
    latestRelease: item.latestRelease || 'v1.0.0',
    stars: Number(item.stars ?? 0),
    downloads: Number(item.downloads ?? 0),
    dau: Number(item.dau ?? 0),
    requests24h: Number(item.requests24h ?? 0),
    lastStatus: item.lastStatus || 'unknown',
    repoFullName: item.repoFullName || null,
    url: item.publicUrl || item.url || (item.repoFullName ? `https://github.com/${item.repoFullName}` : 'https://labsnotes.xyz'),
  };
}

export function summarizeProjects(projects = [], overrideSummary = null, activity24h = null, runner = null) {
  const normalized = projects.map(normalizeProject);
  const computedStars = normalized.reduce((acc, p) => acc + p.stars, 0);
  const computedDownloads = normalized.reduce((acc, p) => acc + p.downloads, 0);
  return {
    projects: normalized,
    totalStars: Number(overrideSummary?.totalStars ?? computedStars),
    totalDownloads: Number(overrideSummary?.totalDownloads ?? computedDownloads),
    totalViews: Number(overrideSummary?.totalViews ?? 0),
    botsCount: Number(overrideSummary?.botsCount ?? 0),
    botsUsers: Number(overrideSummary?.botsUsers ?? 0),
    revenue30d: Number(overrideSummary?.revenue30d ?? 0),
    net30d: Number(overrideSummary?.net30d ?? 0),
    activeServicesUp: Number(overrideSummary?.activeServicesUp ?? normalized.length),
    activeServicesTotal: Number(overrideSummary?.activeServicesTotal ?? normalized.length),
    activity24h: Array.isArray(activity24h) ? activity24h : [],
    runner: runner || { online: false, lastSeenAt: null, activeRun: null },
    activeCount: normalized.length,
  };
}

export function buildDemoOfficeFeed(config) {
  const projects = (config?.demoProjects || []).map(normalizeProject);
  const activity = MOCK_DEPARTMENTS.content.siteDaily.map((d) => d.count);
  return {
    source: 'demo',
    isMock: true,
    owner: false,
    departments: MOCK_DEPARTMENTS,
    ...summarizeProjects(
      projects,
      {
        totalStars: MOCK_DEPARTMENTS.rnd.totalStars,
        totalDownloads: MOCK_DEPARTMENTS.rnd.totalDownloads,
        totalViews: MOCK_DEPARTMENTS.content.totalViews,
        botsCount: MOCK_DEPARTMENTS.bots.totals.botsCount,
        botsUsers: MOCK_DEPARTMENTS.bots.totals.totalUsers,
        revenue30d: MOCK_DEPARTMENTS.ops.revenue.revenue30d,
        net30d: MOCK_DEPARTMENTS.ops.revenue.net30d,
        activeServicesUp: MOCK_DEPARTMENTS.ops.servicesSummary.up,
        activeServicesTotal: MOCK_DEPARTMENTS.ops.servicesSummary.total,
      },
      activity,
      {
        online: true,
        lastSeenAt: new Date().toISOString(),
        activeRun: {
          kind: 'reel',
          status: 'running',
          currentStep: 3,
          stepKey: 'render',
          stepTitle: 'Demo mock pipeline active',
        },
      }
    ),
  };
}

export function getSavedOwnerToken() {
  try {
    return typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(OWNER_TOKEN_KEY) || '' : '';
  } catch {
    return '';
  }
}

export function saveOwnerToken(token) {
  try {
    if (typeof sessionStorage === 'undefined') return;
    if (token) sessionStorage.setItem(OWNER_TOKEN_KEY, token);
    else sessionStorage.removeItem(OWNER_TOKEN_KEY);
  } catch {
    // Ignore storage restriction
  }
}

export async function ownerLogin(apiBaseUrl, password, fetchImpl = fetch) {
  const base = String(apiBaseUrl || '').replace(/\/+$/, '');
  if (!base) throw new Error('synapseApiUrl is not configured');
  const res = await fetchImpl(`${base}/api/owner/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.token) {
    throw new Error(data?.error || `Login failed (${res.status})`);
  }
  saveOwnerToken(data.token);
  return data.token;
}

export async function triggerOwnerCollectors(apiBaseUrl, token, fetchImpl = fetch) {
  const base = String(apiBaseUrl || '').replace(/\/+$/, '');
  if (!base || !token) throw new Error('Owner session required');
  const res = await fetchImpl(`${base}/api/collect/now`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `Collector sync failed (${res.status})`);
  }
  return data.report;
}

export async function loadOfficeConfig(fetchImpl = fetch) {
  const res = await fetchImpl('/office.config.json');
  if (!res.ok) throw new Error(`Failed to load office.config.json (${res.status})`);
  return res.json();
}

export function normalizeOwnerOfficePayload(data) {
  const projects = (data?.projects || []).map(normalizeProject);
  return {
    source: 'owner-live',
    isMock: false,
    owner: true,
    generatedAt: data.generatedAt || new Date().toISOString(),
    departments: data.departments || MOCK_DEPARTMENTS,
    ...summarizeProjects(projects, data.summary, data.activity24h, data.runner),
  };
}

/**
 * Default visitors NEVER receive private owner data — only MOCK_DEPARTMENTS demo snapshot.
 * Owner receives real synapse-dashboard telemetry only with a valid Bearer ownerToken.
 */
export async function loadProjectsFeed(config, options = {}) {
  const fetchImpl = options.fetchImpl || fetch;
  const ownerToken = options.ownerToken || '';
  const requestedMode = options.modeOverride || (ownerToken ? 'owner' : 'demo');

  if (requestedMode === 'owner' && ownerToken && config?.dataSource?.synapseApiUrl) {
    const base = String(config.dataSource.synapseApiUrl).replace(/\/+$/, '');
    const res = await fetchImpl(`${base}/api/owner/office`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
      cache: 'no-store',
    });
    if (res.status === 401 || res.status === 403) {
      saveOwnerToken('');
      const err = new Error('Owner session expired');
      err.code = 'UNAUTHORIZED';
      throw err;
    }
    if (!res.ok) {
      throw new Error(`Owner API HTTP ${res.status}`);
    }
    const data = await res.json();
    if (!data?.ok) {
      throw new Error(data?.error || 'Invalid owner API payload');
    }
    return normalizeOwnerOfficePayload(data);
  }

  return buildDemoOfficeFeed(config);
}
