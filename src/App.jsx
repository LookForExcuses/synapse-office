import { useEffect, useRef, useState } from 'react';
import ProjectInspector from './components/ProjectInspector';
import SwissLabScene from './components/SwissLabScene';
import { loadOfficeConfig, loadProjectsFeed, summarizeProjects } from './lib/dataProvider';
import {
  DEMO_SCENARIOS,
  applyScenarioStep,
  assignAgentStation,
  createInitialAgents,
  tickSimulation,
} from './lib/officeSimulation';

function nowTimeLabel() {
  return new Date().toTimeString().slice(0, 8);
}

function mapRunnerToAgent(runner) {
  if (!runner?.online && !runner?.activeRun) return null;
  const run = runner.activeRun;
  if (!run) {
    return {
      agentId: 'agent_02',
      station: 'server_rack',
      statusText: 'RUNNER / ONLINE',
      task: 'Local runner heartbeat active',
    };
  }
  const key = String(run.stepKey || run.kind || '').toLowerCase();
  if (key.includes('publish') || key.includes('tg') || key.includes('telegram') || key.includes('caption')) {
    return {
      agentId: 'agent_04',
      station: 'showcase_right',
      statusText: `PIPELINE / ${String(run.status || 'RUN').toUpperCase()}`,
      task: run.stepTitle || `Syncing ${run.kind} release`,
    };
  }
  if (key.includes('draft') || key.includes('script') || key.includes('article') || key.includes('code')) {
    return {
      agentId: 'agent_03',
      station: 'desk_2',
      statusText: `STEP ${run.currentStep || 1} / DRAFT`,
      task: run.stepTitle || `Preparing ${run.kind} brief`,
    };
  }
  if (key.includes('radar') || key.includes('topic') || key.includes('research')) {
    return {
      agentId: 'agent_01',
      station: 'desk_1',
      statusText: 'STATION 01 / RADAR',
      task: run.stepTitle || 'Scanning signals & metrics',
    };
  }
  return {
    agentId: 'agent_02',
    station: 'server_rack',
    statusText: `RUNNER / ${String(run.status || 'ACTIVE').toUpperCase()}`,
    task: run.stepTitle || `Executing ${run.kind || 'pipeline'} step`,
  };
}

export default function App({ onBack } = {}) {
  const [config, setConfig] = useState(null);
  const [theme, setTheme] = useState('light');
  const [dataMode, setDataMode] = useState('hybrid');
  const [feed, setFeed] = useState({ projects: [], totalStars: 2410, totalDownloads: 18400, activeCount: 4, source: 'demo' });
  const [agents, setAgents] = useState([]);
  const [selectedAgentId, setSelectedAgentId] = useState('agent_01');
  const [selectedProjectSlug, setSelectedProjectSlug] = useState(null);
  const [cameraCommand, setCameraCommand] = useState(null);
  const [showLabels, setShowLabels] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [lastSyncSec, setLastSyncSec] = useState(12);
  const [scenarioState, setScenarioState] = useState({ running: false, activeId: null });
  const [logs, setLogs] = useState([
    { ts: nowTimeLabel(), msg: 'Blender GLB Swiss Lab diorama ready' },
  ]);

  const scenarioTimersRef = useRef([]);
  const scenarioRunningRef = useRef(false);

  useEffect(() => {
    let alive = true;
    loadOfficeConfig()
      .then((cfg) => {
        if (!alive) return;
        setConfig(cfg);
        setTheme(cfg?.brand?.defaultTheme === 'dark' ? 'dark' : 'light');
        setDataMode(cfg?.dataSource?.mode || 'hybrid');
        setAgents(createInitialAgents(cfg?.agents || []));
        if (cfg?.demoProjects?.length) {
          setFeed({ source: 'demo', ...summarizeProjects(cfg.demoProjects) });
          setSelectedProjectSlug(cfg.demoProjects[0].slug);
        }
        return loadProjectsFeed(cfg);
      })
      .then((loadedFeed) => {
        if (!alive || !loadedFeed) return;
        setFeed(loadedFeed);
        setLastSyncSec(0);
        if (loadedFeed.projects[0]?.slug) setSelectedProjectSlug(loadedFeed.projects[0].slug);
        setLogs((prev) => [
          { ts: nowTimeLabel(), msg: `Synced ${loadedFeed.projects.length} projects (${loadedFeed.source})` },
          ...prev,
        ]);
      })
      .catch((err) => {
        if (!alive) return;
        setLogs((prev) => [{ ts: nowTimeLabel(), msg: `Config error: ${err.message}` }, ...prev]);
      });

    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const syncTimer = setInterval(() => {
      setLastSyncSec((s) => s + 1);
    }, 1000);
    return () => clearInterval(syncTimer);
  }, []);

  useEffect(() => {
    if (!config || dataMode === 'demo') return undefined;
    const intervalMs = Number(config?.dataSource?.refreshIntervalMs) || 60000;
    const timer = setInterval(async () => {
      try {
        const refreshed = await loadProjectsFeed(config, { modeOverride: dataMode });
        setFeed(refreshed);
        setLastSyncSec(0);
        const mapped = mapRunnerToAgent(refreshed.runner);
        if (mapped && !scenarioRunningRef.current) {
          setAgents((prev) =>
            prev.map((a) =>
              a.id === mapped.agentId
                ? {
                    ...assignAgentStation(a, mapped.station, prev),
                    statusText: mapped.statusText,
                    task: mapped.task,
                  }
                : a
            )
          );
        }
      } catch {
        // Keep current snapshot silently
      }
    }, intervalMs);
    return () => clearInterval(timer);
  }, [config, dataMode]);

  useEffect(() => {
    const mapped = mapRunnerToAgent(feed.runner);
    if (!mapped || scenarioRunningRef.current || agents.length === 0) return;
    setAgents((prev) =>
      prev.map((a) =>
        a.id === mapped.agentId
          ? {
              ...assignAgentStation(a, mapped.station, prev),
              statusText: mapped.statusText,
              task: mapped.task,
            }
          : a
      )
    );
  }, [feed.runner]);

  useEffect(() => {
    let lastTs = performance.now();
    let elapsed = 0;
    const timer = setInterval(() => {
      const now = performance.now();
      const dt = Math.min((now - lastTs) / 1000, 0.1);
      lastTs = now;
      elapsed += dt;
      setAgents((prev) =>
        prev.length ? tickSimulation(prev, dt, elapsed, { autoRoam: !scenarioRunningRef.current }) : prev
      );
    }, 50);

    return () => clearInterval(timer);
  }, []);

  const handleChangeMode = async (nextMode) => {
    setDataMode(nextMode);
    if (!config) return;
    const nextFeed = await loadProjectsFeed(config, { modeOverride: nextMode });
    setFeed(nextFeed);
    setLastSyncSec(0);
    setLogs((prev) => [
      { ts: nowTimeLabel(), msg: `Feed switched -> ${nextFeed.source}` },
      ...prev.slice(0, 24),
    ]);
  };

  const handleAssignStation = (agentId, stationId) => {
    setAgents((prev) =>
      prev.map((a) => (a.id === agentId ? assignAgentStation(a, stationId, prev) : a))
    );
    setLogs((prev) => [
      { ts: nowTimeLabel(), msg: `Dispatched ${agentId.toUpperCase()} -> ${stationId}` },
      ...prev.slice(0, 24),
    ]);
  };

  const handleRunScenario = (scenarioId) => {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) return;

    scenarioTimersRef.current.forEach(clearTimeout);
    scenarioTimersRef.current = [];
    scenarioRunningRef.current = true;
    setScenarioState({ running: true, activeId: scenarioId });

    scenario.steps.forEach((step) => {
      const id = setTimeout(() => {
        setAgents((prev) => applyScenarioStep(prev, step));
        setSelectedAgentId(step.agentId);
        setLogs((prev) => [{ ts: nowTimeLabel(), msg: step.log }, ...prev.slice(0, 24)]);
      }, step.atSec * 1000);
      scenarioTimersRef.current.push(id);
    });

    const endId = setTimeout(() => {
      scenarioRunningRef.current = false;
      setScenarioState({ running: false, activeId: null });
      setLogs((prev) => [
        { ts: nowTimeLabel(), msg: `Scenario "${scenario.title}" completed` },
        ...prev.slice(0, 24),
      ]);
    }, scenario.durationSec * 1000);
    scenarioTimersRef.current.push(endId);
  };

  const handleExportData = () => {
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), feed, agents }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'swiss-lab-office-snapshot.json';
    a.click();
    URL.revokeObjectURL(url);
    setLogs((prev) => [{ ts: nowTimeLabel(), msg: 'Exported office JSON snapshot' }, ...prev.slice(0, 24)]);
  };

  const handleRebootInstance = () => {
    scenarioTimersRef.current.forEach(clearTimeout);
    scenarioRunningRef.current = false;
    setScenarioState({ running: false, activeId: null });
    if (config?.agents) setAgents(createInitialAgents(config.agents));
    setCameraCommand({ type: 'reset', ts: Date.now() });
    setLastSyncSec(0);
    setLogs((prev) => [{ ts: nowTimeLabel(), msg: 'Rebooted Swiss Lab instance' }, ...prev.slice(0, 24)]);
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand-group">
          <span className="brand-mark" aria-hidden="true" />
          {onBack ? (
            <button type="button" className="brand-home-btn" onClick={onBack}>
              <span className="brand-title">{config?.brand?.title || 'labnotes.xyz'}</span>
            </button>
          ) : (
            <span className="brand-title">{config?.brand?.title || 'labnotes.xyz'}</span>
          )}
          <span className="brand-sep">/</span>
          <span className="brand-sub">{config?.brand?.subtitle || 'office'}</span>
        </div>

        <div className="top-actions">
          {searchOpen && (
            <input
              type="search"
              className="top-search-input"
              placeholder="Filter projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          )}
          <span className="status-pill">
            <span className="dot-amber" /> {agents.length} ACTIVE
          </span>
          <span className="top-divider" />
          <span className="top-meta">VIEW: <strong>3D</strong></span>
          <span className="top-divider" />
          <span className="top-meta">{config?.brand?.version || 'v2.1.0'}</span>
          <span className="top-divider" />
          <button
            type="button"
            className="icon-btn"
            aria-label="Toggle search"
            onClick={() => setSearchOpen((v) => !v)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="11" cy="11" r="7" />
              <line x1="20" y1="20" x2="16.5" y2="16.5" />
            </svg>
          </button>
          <button
            type="button"
            className="theme-btn"
            title="Switch Light / Dark theme"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          >
            {theme === 'light' ? 'DARK' : 'LIGHT'}
          </button>
        </div>
      </header>

      <main className="workspace-grid">
        <section className="stage-panel" aria-label="3D Micro-Office Viewport">
          <div className="ruler-frame">
            <div className="stage-toolbar-top">
              <span className="stage-pill">ORBITAL VIEW / ISOMETRIC</span>
              <div className="stage-right-tools">
                <button
                  type="button"
                  className={`stage-pill stage-pill-btn ${showLabels ? 'is-active' : ''}`}
                  onClick={() => setShowLabels((v) => !v)}
                >
                  {showLabels ? 'LABELS: ON' : '3D WEBGL ENGINE'}
                </button>
                <div className="cam-group" role="group" aria-label="Camera controls">
                  <button
                    type="button"
                    className="cam-btn"
                    aria-label="Zoom in"
                    onClick={() => setCameraCommand({ type: 'in', ts: Date.now() })}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="cam-btn"
                    aria-label="Zoom out"
                    onClick={() => setCameraCommand({ type: 'out', ts: Date.now() })}
                  >
                    −
                  </button>
                  <button
                    type="button"
                    className="cam-btn"
                    aria-label="Reset camera"
                    onClick={() => setCameraCommand({ type: 'reset', ts: Date.now() })}
                  >
                    ↺
                  </button>
                </div>
              </div>
            </div>

            <SwissLabScene
              theme={theme}
              agents={agents}
              feed={feed}
              selectedAgentId={selectedAgentId}
              selectedProjectSlug={selectedProjectSlug}
              showLabels={showLabels}
              onSelectAgent={setSelectedAgentId}
              onSelectProject={setSelectedProjectSlug}
              cameraCommand={cameraCommand}
            />
          </div>
        </section>

        <ProjectInspector
          brand={config?.brand}
          feed={feed}
          agents={agents}
          selectedAgentId={selectedAgentId}
          selectedProjectSlug={selectedProjectSlug}
          dataMode={dataMode}
          scenarioState={scenarioState}
          logs={logs}
          lastSyncSec={lastSyncSec}
          searchQuery={searchQuery}
          onSelectAgent={setSelectedAgentId}
          onSelectProject={setSelectedProjectSlug}
          onAssignStation={handleAssignStation}
          onRunScenario={handleRunScenario}
          onChangeMode={handleChangeMode}
          onExportData={handleExportData}
          onRebootInstance={handleRebootInstance}
        />
      </main>
    </div>
  );
}
