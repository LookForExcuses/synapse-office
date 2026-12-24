export function normalizeProject(raw = {}) {
  const stars = Number(raw.stars ?? raw.stargazers_count ?? 0);
  const hasExplicitDownloads = raw.downloads !== undefined && raw.downloads !== null;
  const downloads = hasExplicitDownloads ? Number(raw.downloads) : Math.max(stars * 12, 120);
  return {
    slug: String(raw.slug || raw.name || 'project').toLowerCase(),
    name: String(raw.name || raw.slug || 'Untitled'),
    category: String(raw.category || 'oss'),
    platform: String(raw.platform || 'github'),
    description: String(raw.description || 'AI agent system module'),
    stars: Number.isFinite(stars) ? stars : 0,
    downloads: Number.isFinite(downloads) ? downloads : 0,
    dau: Number(raw.dau ?? 0) || 0,
    requests24h: Number(raw.requests24h ?? 0) || 0,
    latestRelease: raw.latestRelease || raw.latest_release || null,
    publicUrl: raw.publicUrl || raw.html_url || null,
    repoFullName: raw.repoFullName || raw.full_name || null,
    status: raw.lastStatus || raw.status || 'up',
  };
}

export function summarizeProjects(projects = [], extra = {}) {
  const list = projects.map(normalizeProject);
  const projectStars = list.reduce((sum, item) => sum + item.stars, 0);
  const projectDownloads = list.reduce((sum, item) => sum + item.downloads, 0);
  const summary = extra.summary || {};

  const totalStars = Math.max(projectStars, Number(summary.totalStars ?? 0) || 0);
  const hasSummaryDownloads = summary.totalDownloads !== undefined && summary.totalDownloads !== null;
  const totalDownloads = hasSummaryDownloads && Number(summary.totalDownloads) > 0
    ? Number(summary.totalDownloads)
    : projectDownloads;

  return {
    projects: list,
    totalStars,
    totalDownloads,
    totalViews: Number(summary.totalViews ?? 0) || 0,
    totalSubscribers: Number(summary.totalSubscribers ?? 0) || 0,
    botsActions24h: Number(summary.botsActions24h ?? 0) || 0,
    activity24h: Array.isArray(extra.activity24h) ? extra.activity24h : null,
    runner: extra.runner || null,
    activeCount: list.filter((p) => p.status !== 'down').length,
  };
}

export async function loadOfficeConfig(fetchImpl = fetch) {
  const res = await fetchImpl('/office.config.json', { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to load office.config.json (${res.status})`);
  }
  return res.json();
}

export async function loadProjectsFeed(config, { modeOverride, fetchImpl = fetch } = {}) {
  const demoList = Array.isArray(config?.demoProjects) ? config.demoProjects : [];
  const mode = modeOverride || config?.dataSource?.mode || 'demo';

  if (mode === 'demo') {
    return { source: 'demo', ...summarizeProjects(demoList) };
  }

  const synapseUrl = config?.dataSource?.synapseDashboardUrl;
  if ((mode === 'synapse' || mode === 'hybrid') && synapseUrl) {
    try {
      const res = await fetchImpl(synapseUrl, { headers: { Accept: 'application/json' } });
      if (res.ok) {
        const json = await res.json();
        const items = Array.isArray(json?.projects)
          ? json.projects
          : Array.isArray(json?.items)
            ? json.items
            : [];
        if (items.length > 0 || json?.summary) {
          return {
            source: 'synapse-dashboard',
            ...summarizeProjects(items.length > 0 ? items : demoList, {
              summary: json?.summary,
              activity24h: json?.activity24h,
              runner: json?.runner,
            }),
          };
        }
      }
    } catch {
      // Fallback cleanly to GitHub or demo when offline/CORS-blocked in local dev
    }
  }

  const ghUser = config?.dataSource?.githubUsername;
  if ((mode === 'github' || mode === 'hybrid') && ghUser) {
    try {
      const res = await fetchImpl(
        `https://api.github.com/users/${encodeURIComponent(ghUser)}/repos?sort=updated&per_page=8`,
        { headers: { Accept: 'application/vnd.github+json' } }
      );
      if (res.ok) {
        const repos = await res.json();
        if (Array.isArray(repos) && repos.length > 0) {
          return { source: 'github', ...summarizeProjects(repos) };
        }
      }
    } catch {
      // Fallback to demo
    }
  }

  return { source: 'demo-fallback', ...summarizeProjects(demoList) };
}
