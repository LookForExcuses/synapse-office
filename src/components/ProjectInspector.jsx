import { useState } from 'react';
import { DEMO_SCENARIOS, STATIONS } from '../lib/officeSimulation';

const SPARKLINE_POINTS = [18, 22, 20, 34, 29, 44, 41, 56, 51, 68, 63, 74, 88, 82];

function formatDownloads(num) {
  const val = Number(num) || 0;
  if (val >= 1000) return `${(val / 1000).toFixed(1)}K`;
  return String(val);
}

function buildSparklinePaths(points, width = 310, height = 56) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const span = Math.max(max - min, 1);
  const coords = points.map((val, idx) => ({
    x: (idx / (points.length - 1)) * width,
    y: height - ((val - min) / span) * (height - 10) - 5,
  }));

  let line = `M${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)}`;
  for (let i = 1; i < coords.length; i += 1) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const cx = ((prev.x + curr.x) / 2).toFixed(1);
    line += ` C${cx},${prev.y.toFixed(1)} ${cx},${curr.y.toFixed(1)} ${curr.x.toFixed(1)},${curr.y.toFixed(1)}`;
  }
  const area = `${line} L${width},${height} L0,${height} Z`;
  return { line, area };
}

export default function ProjectInspector({
  brand,
  feed,
  agents,
  selectedAgentId,
  selectedProjectSlug,
  dataMode,
  scenarioState,
  logs,
  lastSyncSec,
  searchQuery,
  onSelectAgent,
  onSelectProject,
  onAssignStation,
  onRunScenario,
  onChangeMode,
  onExportData,
  onRebootInstance,
}) {
  const [drawerTab, setDrawerTab] = useState('overview');
  const sparkSource =
    Array.isArray(feed.activity24h) &&
    feed.activity24h.length >= 2 &&
    feed.activity24h.some((v) => Number(v) > 0)
      ? feed.activity24h
      : SPARKLINE_POINTS;
  const { line, area } = buildSparklinePaths(sparkSource);

  const selectedAgent = agents.find((a) => a.id === selectedAgentId) || null;
  const filteredProjects = (feed.projects || []).filter((p) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
  });

  return (
    <aside className="inspector-panel" aria-label="Project Inspector">
      <div className="inspector-header">
        <div>
          <h2 className="inspector-title">PROJECT INSPECTOR</h2>
          <p className="inspector-subtitle">{brand?.location || 'SWISS LAB // SYNAPSE'}</p>
        </div>
        <select
          className="mode-select"
          aria-label="Data source mode"
          value={dataMode}
          onChange={(e) => onChangeMode(e.target.value)}
        >
          <option value="hybrid">AUTO</option>
          <option value="demo">DEMO</option>
          <option value="synapse">SYNAPSE</option>
          <option value="github">GITHUB</option>
        </select>
      </div>

      <div className="metrics-table">
        <div className="metric-row">
          <span className="metric-key">STATUS:</span>
          <span className="metric-val status-inline">
            <span className="dot-amber" /> ACTIVE
          </span>
        </div>
        <div className="metric-row">
          <span className="metric-key">STARS:</span>
          <span className="metric-val mono-num">★ {feed.totalStars.toLocaleString('en-US')}</span>
        </div>
        <div className="metric-row">
          <span className="metric-key">DOWNLOADS:</span>
          <span className="metric-val mono-num">↓ {formatDownloads(feed.totalDownloads)}</span>
        </div>
        <div className="metric-row">
          <span className="metric-key">{feed.totalViews > 0 ? 'VIEWS:' : 'COMPUTE:'}</span>
          <span className="metric-val mono-num">
            {feed.totalViews > 0 ? formatDownloads(feed.totalViews) : '94.2%'}
          </span>
        </div>
      </div>

      <div className="sparkline-block">
        <svg viewBox="0 0 310 56" className="sparkline-svg" aria-hidden="true">
          <defs>
            <linearGradient id="swissAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.14" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path d={area} fill="url(#swissAreaGrad)" className="sparkline-area" />
          <path d={line} className="sparkline-path" />
        </svg>
        <div className="sparkline-caption">
          <span>ACTIVITY / 24H</span>
          <span className="mono-num">{feed.source.toUpperCase()}</span>
        </div>
      </div>

      <div className="subtabs-bar" role="tablist" aria-label="Inspector view">
        <button
          type="button"
          role="tab"
          aria-selected={drawerTab === 'overview'}
          className={`subtab-btn ${drawerTab === 'overview' ? 'is-active' : ''}`}
          onClick={() => setDrawerTab('overview')}
        >
          AGENTS ({agents.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={drawerTab === 'projects'}
          className={`subtab-btn ${drawerTab === 'projects' ? 'is-active' : ''}`}
          onClick={() => setDrawerTab('projects')}
        >
          PROJECTS ({filteredProjects.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={drawerTab === 'sandbox'}
          className={`subtab-btn ${drawerTab === 'sandbox' ? 'is-active' : ''}`}
          onClick={() => setDrawerTab('sandbox')}
        >
          SANDBOX
        </button>
      </div>

      {drawerTab === 'overview' && (
        <div className="agents-section">
          <div className="section-head">ACTIVE AGENTS ({agents.length})</div>
          <ul className="agent-table">
            {agents.map((agent) => {
              const isSelected = selectedAgentId === agent.id;
              return (
                <li key={agent.id} className="agent-table-item">
                  <button
                    type="button"
                    className={`agent-line-btn ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => onSelectAgent(agent.id)}
                  >
                    <span className="agent-code-name">
                      {agent.code} // {agent.name}
                    </span>
                    <span className="agent-station-text">
                      • {agent.statusText || agent.state.toUpperCase()}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {selectedAgent && (
            <div className="dispatch-box">
              <div className="dispatch-title">
                DISPATCH {selectedAgent.name} — {selectedAgent.task}
              </div>
              <div className="zone-pills">
                {Object.values(STATIONS).slice(0, 6).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    className={`zone-pill-btn ${selectedAgent.targetStation === st.id ? 'is-active' : ''}`}
                    onClick={() => onAssignStation(selectedAgent.id, st.id)}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {drawerTab === 'projects' && (
        <div className="agents-section">
          <div className="section-head">SHOWCASE PROJECTS ({filteredProjects.length})</div>
          <ul className="agent-table">
            {filteredProjects.map((proj) => {
              const isSelected = selectedProjectSlug === proj.slug;
              return (
                <li key={proj.slug} className="agent-table-item">
                  <button
                    type="button"
                    className={`agent-line-btn ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => onSelectProject(proj.slug)}
                  >
                    <span className="agent-code-name">{proj.name}</span>
                    <span className="agent-station-text">
                      ★ {proj.stars} · {proj.latestRelease || proj.platform.toUpperCase()}
                    </span>
                  </button>
                  {isSelected && (
                    <div className="project-inline-detail">
                      <p className="project-inline-desc">{proj.description}</p>
                      {proj.publicUrl && (
                        <a
                          href={proj.publicUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-link"
                        >
                          OPEN {proj.platform.toUpperCase()} ↗
                        </a>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {drawerTab === 'sandbox' && (
        <div className="agents-section">
          <div className="section-head">
            DEMO SANDBOX {scenarioState.running ? '· RUNNING' : ''}
          </div>
          <div className="scenario-list">
            {DEMO_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                className={`sandbox-btn ${scenarioState.activeId === sc.id ? 'is-active' : ''}`}
                onClick={() => onRunScenario(sc.id)}
              >
                ▶ {sc.title}
              </button>
            ))}
          </div>
          <ul className="log-feed">
            {logs.slice(0, 6).map((entry, idx) => (
              <li key={`${entry.ts}-${idx}`} className="log-item">
                <span className="log-ts">{entry.ts}</span>
                <span>{entry.msg}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <footer className="inspector-footer">
        <div className="footer-actions-row">
          <div className="footer-btn-pair">
            <button type="button" className="swiss-btn" onClick={onExportData}>
              EXPORT DATA
            </button>
            <button type="button" className="swiss-btn" onClick={onRebootInstance}>
              REBOOT INSTANCE
            </button>
          </div>
          <span className="sync-caption">LAST SYNC: {lastSyncSec}S AGO</span>
        </div>

        <div className="footer-links-row">
          <a
            href={brand?.telegramUrl || 'https://t.me/aidevsecopsbot'}
            target="_blank"
            rel="noopener noreferrer"
            className="telegram-cta"
          >
            {brand?.telegramLabel || 'Telegram @aidevsecopsbot'}
          </a>
          <a
            href={brand?.githubUrl || 'https://github.com/LookForExcuses'}
            target="_blank"
            rel="noopener noreferrer"
            className="swiss-btn"
          >
            GITHUB
          </a>
        </div>
      </footer>
    </aside>
  );
}
