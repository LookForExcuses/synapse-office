import { useEffect, useMemo, useRef, useState } from 'react';
import DepartmentBoardModal from './components/DepartmentBoardModal';
import ProjectInspector from './components/ProjectInspector';
import SwissLabScene from './components/SwissLabScene';
import {
  buildDemoOfficeFeed,
  getSavedOwnerToken,
  loadOfficeConfig,
  loadProjectsFeed,
  ownerLogin,
  saveOwnerToken,
  triggerOwnerCollectors,
} from './lib/dataProvider';
import {
  DEFAULT_OFFICE_LAYOUT,
  FURNITURE_CATALOG,
  INTERIOR_STYLES,
  compileOfficeLayout,
  findFreePlacementSpot,
  inferDepartmentFromCoords,
} from './lib/officeLayout';
import {
  DEMO_SCENARIOS,
  DEPARTMENTS,
  applyScenarioStep,
  assignAgentTask,
  buildNavGrid,
  createInitialAgents,
  sendAllToWorkstations,
  syncAgentsToUpdatedLayout,
  tickSimulation,
  triggerAllHandsGathering,
  triggerBreakSpread,
} from './lib/officeSimulation';
import { officeAudio } from './lib/officeAudio';

const STORAGE_LAYOUT_KEY = 'synapse_office_layout_v2';
const STORAGE_STYLE_KEY = 'synapse_office_style_v1';

function loadSavedLayout() {
  try {
    const raw = window.localStorage.getItem(STORAGE_LAYOUT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_OFFICE_LAYOUT;
}

function loadSavedStyle() {
  try {
    const raw = window.localStorage.getItem(STORAGE_STYLE_KEY);
    if (raw && INTERIOR_STYLES[raw]) return raw;
  } catch {
    // ignore storage errors
  }
  return 'swiss';
}

function nowTimeLabel() {
  return new Date().toTimeString().slice(0, 8);
}

function mapRunnerToAgent(runner) {
  if (!runner?.online && !runner?.activeRun) return null;
  const run = runner.activeRun;
  if (!run) {
    return {
      agentId: 'agent_02',
      station: 'server_cluster',
      statusText: 'RUNNER / ONLINE',
      task: 'Local Mac runner heartbeat active',
    };
  }
  const key = String(run.stepKey || run.kind || '').toLowerCase();
  if (key.includes('publish') || key.includes('tg') || key.includes('caption')) {
    return {
      agentId: 'agent_04',
      station: 'board_content',
      statusText: `PIPELINE / ${String(run.status || 'RUN').toUpperCase()}`,
      task: run.stepTitle || `Publishing ${run.kind} draft`,
    };
  }
  if (key.includes('draft') || key.includes('script') || key.includes('code')) {
    return {
      agentId: 'agent_03',
      station: 'ws_rnd_1',
      statusText: `ШАГ ${run.currentStep || 1} / R&D`,
      task: run.stepTitle || `Сборка ${run.kind}`,
    };
  }
  return {
    agentId: 'agent_02',
    station: 'server_cluster',
    statusText: `RUNNER / ${String(run.status || 'ACTIVE').toUpperCase()}`,
    task: run.stepTitle || `Executing ${run.kind || 'pipeline'} step`,
  };
}

export default function App({ onBack } = {}) {
  const [config, setConfig] = useState(null);
  const [theme, setTheme] = useState('light');
  const [activeDepartment, setActiveDepartment] = useState('all');
  const [ownerToken, setOwnerToken] = useState(() => getSavedOwnerToken());
  const [ownerModalOpen, setOwnerModalOpen] = useState(false);
  const [ownerPassword, setOwnerPassword] = useState('');
  const [ownerError, setOwnerError] = useState('');
  const [ownerLoading, setOwnerLoading] = useState(false);
  const [syncingCollectors, setSyncingCollectors] = useState(false);

  const [feed, setFeed] = useState(() => buildDemoOfficeFeed({}));
  const [layoutItems, setLayoutItems] = useState(() => loadSavedLayout());
  const [interiorStyle, setInteriorStyle] = useState(() => loadSavedStyle());
  const [editLayoutMode, setEditLayoutMode] = useState(false);
  const [selectedFurnitureId, setSelectedFurnitureId] = useState(null);
  const [agents, setAgents] = useState([]);
  const [selectedAgentId, setSelectedAgentId] = useState('agent_03');
  const [selectedProjectSlug, setSelectedProjectSlug] = useState(null);
  const [boardModalDept, setBoardModalDept] = useState(null);
  const [cameraCommand, setCameraCommand] = useState(null);
  const [showLabels, setShowLabels] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [lastSyncSec, setLastSyncSec] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [sprintState, setSprintState] = useState({ active: false, secondsLeft: 25 * 60 });
  const [scenarioState, setScenarioState] = useState({ running: false, activeId: null });
  const [logs, setLogs] = useState([
    { ts: nowTimeLabel(), msg: 'Расширенный 5-зонный кампус готов (демо-режим)' },
  ]);

  useEffect(() => {
    if (!sprintState.active) return undefined;
    const id = window.setInterval(() => {
      setSprintState((prev) => {
        if (!prev.active) return prev;
        if (prev.secondsLeft <= 1) {
          setAgents((curr) => triggerBreakSpread(curr, layoutEnvRef.current));
          officeAudio.playChime('sprint');
          setLogs((l) => [
            { ts: nowTimeLabel(), msg: 'Фокус-спринт завершён — команда ушла на перерыв в Атриум' },
            ...l.slice(0, 24),
          ]);
          return { active: false, secondsLeft: 25 * 60 };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [sprintState.active]);

  useEffect(() => () => officeAudio.stopAmbient(), []);

  const compiledLayout = useMemo(() => compileOfficeLayout(layoutItems), [layoutItems]);
  const navGrid = useMemo(() => buildNavGrid(compiledLayout.obstacles), [compiledLayout.obstacles]);
  const layoutEnvRef = useRef({
    obstacles: compiledLayout.obstacles,
    stations: compiledLayout.stations,
    navGrid,
  });
  layoutEnvRef.current = {
    obstacles: compiledLayout.obstacles,
    stations: compiledLayout.stations,
    navGrid,
  };

  const scenarioTimersRef = useRef([]);
  const scenarioRunningRef = useRef(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_LAYOUT_KEY, JSON.stringify(layoutItems));
    } catch {
      // ignore
    }
  }, [layoutItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_STYLE_KEY, interiorStyle);
    } catch {
      // ignore
    }
  }, [interiorStyle]);

  useEffect(() => {
    let alive = true;
    loadOfficeConfig()
      .then((cfg) => {
        if (!alive) return;
        setConfig(cfg);
        setTheme(cfg?.brand?.defaultTheme === 'dark' ? 'dark' : 'light');
        setAgents(createInitialAgents(cfg?.agents || [], layoutEnvRef.current));
        const demoFeed = buildDemoOfficeFeed(cfg);
        setFeed(demoFeed);
        if (demoFeed.projects[0]?.slug) setSelectedProjectSlug(demoFeed.projects[0].slug);

        const savedToken = getSavedOwnerToken();
        if (savedToken) {
          return loadProjectsFeed(cfg, { modeOverride: 'owner', ownerToken: savedToken }).catch(
            () => {
              saveOwnerToken('');
              setOwnerToken('');
              return demoFeed;
            }
          );
        }
        return demoFeed;
      })
      .then((loadedFeed) => {
        if (!alive || !loadedFeed) return;
        setFeed(loadedFeed);
        setLastSyncSec(0);
        if (!loadedFeed.isMock) {
          setLogs((prev) => [
            { ts: nowTimeLabel(), msg: 'Authenticated Owner session restored (D1 Real Telemetry)' },
            ...prev,
          ]);
        }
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

  // Poll live telemetry ONLY when an authenticated owner session is active
  useEffect(() => {
    if (!config || !ownerToken) return undefined;
    const intervalMs = Number(config?.dataSource?.refreshIntervalMs) || 60000;
    const timer = setInterval(async () => {
      try {
        const refreshed = await loadProjectsFeed(config, {
          modeOverride: 'owner',
          ownerToken,
        });
        setFeed(refreshed);
        setLastSyncSec(0);
      } catch (err) {
        if (err?.code === 'UNAUTHORIZED') {
          setOwnerToken('');
          setFeed(buildDemoOfficeFeed(config));
          setLogs((prev) => [
            { ts: nowTimeLabel(), msg: 'Owner session expired; reverted to Public Mock Mode' },
            ...prev,
          ]);
        }
      }
    }, intervalMs);
    return () => clearInterval(timer);
  }, [config, ownerToken]);

  useEffect(() => {
    const mapped = mapRunnerToAgent(feed.runner);
    if (!mapped || scenarioRunningRef.current || agents.length === 0) return;
    setAgents((prev) =>
      prev.map((a) =>
        a.id === mapped.agentId
          ? assignAgentTask(
              a,
              {
                stationId: mapped.station,
                task: mapped.task,
                statusText: mapped.statusText,
                durationSec: 16,
                byUser: false,
              },
              prev,
              layoutEnvRef.current
            )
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
      const env = layoutEnvRef.current;
      setAgents((prev) =>
        prev.length
          ? tickSimulation(prev, dt, elapsed, {
              autoRoam: !scenarioRunningRef.current,
              obstacles: env.obstacles,
              stations: env.stations,
              navGrid: env.navGrid,
              onTaskComplete: (agent, doneTask) => {
                setLogs((old) => [
                  { ts: nowTimeLabel(), msg: `${agent.name} завершил(а): ${doneTask}` },
                  ...old.slice(0, 24),
                ]);
              },
            })
          : prev
      );
    }, 50);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setAgents((prev) =>
      prev.length ? syncAgentsToUpdatedLayout(prev, { obstacles: compiledLayout.obstacles, stations: compiledLayout.stations }) : prev
    );
  }, [compiledLayout]);

  const handleSelectDepartment = (deptId) => {
    setActiveDepartment(deptId);
    if (deptId !== 'all') {
      const deptAgent = agents.find((a) => a.department === deptId);
      if (deptAgent) setSelectedAgentId(deptAgent.id);
    }
  };

  const handleOpenDepartmentBoard = (deptId) => {
    const target = deptId && deptId !== 'all' && deptId !== 'terrace' ? deptId : 'rnd';
    handleSelectDepartment(target);
    setBoardModalDept(target);
    officeAudio.playChime('board');
    setLogs((prev) => [
      { ts: nowTimeLabel(), msg: `Открыт интерактивный дашборд ${target.toUpperCase()}` },
      ...prev.slice(0, 24),
    ]);
  };

  const handleOpenProjectBoard = (slug) => {
    setSelectedProjectSlug(slug);
    handleSelectDepartment('rnd');
    setBoardModalDept('rnd');
    setLogs((prev) => [
      { ts: nowTimeLabel(), msg: `Inspecting project stats: ${slug}` },
      ...prev.slice(0, 24),
    ]);
  };

  const handleOwnerLoginSubmit = async (e) => {
    e.preventDefault();
    if (!config?.dataSource?.synapseApiUrl) return;
    setOwnerLoading(true);
    setOwnerError('');
    try {
      const token = await ownerLogin(config.dataSource.synapseApiUrl, ownerPassword);
      const liveFeed = await loadProjectsFeed(config, {
        modeOverride: 'owner',
        ownerToken: token,
      });
      setOwnerToken(token);
      setFeed(liveFeed);
      setOwnerPassword('');
      setOwnerModalOpen(false);
      setLastSyncSec(0);
      setLogs((prev) => [
        { ts: nowTimeLabel(), msg: 'Owner unlocked real telemetry across all 4 departments' },
        ...prev.slice(0, 24),
      ]);
    } catch (err) {
      setOwnerError(err.message || 'Authentication failed');
    } finally {
      setOwnerLoading(false);
    }
  };

  const handleLockOwner = () => {
    saveOwnerToken('');
    setOwnerToken('');
    if (config) setFeed(buildDemoOfficeFeed(config));
    setLastSyncSec(0);
    setLogs((prev) => [
      { ts: nowTimeLabel(), msg: 'Locked real telemetry; reverted to Public Mock Mode' },
      ...prev.slice(0, 24),
    ]);
  };

  const handleSyncCollectors = async () => {
    if (!config?.dataSource?.synapseApiUrl || !ownerToken) return;
    setSyncingCollectors(true);
    try {
      await triggerOwnerCollectors(config.dataSource.synapseApiUrl, ownerToken);
      const liveFeed = await loadProjectsFeed(config, {
        modeOverride: 'owner',
        ownerToken,
      });
      setFeed(liveFeed);
      setLastSyncSec(0);
      setLogs((prev) => [
        { ts: nowTimeLabel(), msg: 'Synced live collectors -> updated 3D wall boards' },
        ...prev.slice(0, 24),
      ]);
    } catch (err) {
      setLogs((prev) => [
        { ts: nowTimeLabel(), msg: `Collector sync error: ${err.message}` },
        ...prev.slice(0, 24),
      ]);
    } finally {
      setSyncingCollectors(false);
    }
  };

  const handleAssignTask = (agentId, taskOpts) => {
    const agentObj = agents.find((a) => a.id === agentId);
    setAgents((prev) =>
      prev.map((a) =>
        a.id === agentId
          ? assignAgentTask(a, taskOpts, prev, layoutEnvRef.current)
          : a
      )
    );
    officeAudio.playChime('action');
    setLogs((prev) => [
      {
        ts: nowTimeLabel(),
        msg: `Поручено ${agentObj?.name || agentId}: ${taskOpts.task || taskOpts.stationId}`,
      },
      ...prev.slice(0, 24),
    ]);
  };

  const handleMoveFurniture = (id, nextX, nextZ) => {
    setLayoutItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              x: nextX,
              z: nextZ,
              department: inferDepartmentFromCoords(nextX, nextZ),
            }
          : item
      )
    );
    setLogs((prev) => [
      { ts: nowTimeLabel(), msg: `Переставлен объект ${id} → (${nextX.toFixed(2)}, ${nextZ.toFixed(2)})` },
      ...prev.slice(0, 24),
    ]);
  };

  const handleRotateFurniture = (id) => {
    setLayoutItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, rotY: ((item.rotY || 0) + Math.PI / 2) % (Math.PI * 2) }
          : item
      )
    );
  };

  const handleDeleteFurniture = (id) => {
    setLayoutItems((prev) => prev.filter((item) => item.id !== id));
    if (selectedFurnitureId === id) setSelectedFurnitureId(null);
    setLogs((prev) => [{ ts: nowTimeLabel(), msg: `Удалён предмет интерьера (${id})` }, ...prev.slice(0, 24)]);
  };

  const handleAddFurniture = (type) => {
    const spec = FURNITURE_CATALOG[type];
    if (!spec) return;
    const dept = activeDepartment === 'all' ? 'rnd' : activeDepartment;
    const spot = findFreePlacementSpot(type, dept, layoutItems);
    const id = `${type}_${Date.now().toString(36).slice(-4)}`;
    const newItem = {
      id,
      type,
      department: inferDepartmentFromCoords(spot.x, spot.z),
      label: spec.shortLabel,
      x: spot.x,
      z: spot.z,
      rotY: 0,
    };
    setLayoutItems((prev) => [...prev, newItem]);
    setSelectedFurnitureId(id);
    setEditLayoutMode(true);
    setLogs((prev) => [
      { ts: nowTimeLabel(), msg: `Добавлено: ${spec.shortLabel} (${spot.x}, ${spot.z})` },
      ...prev.slice(0, 24),
    ]);
  };

  const handleResetLayout = () => {
    setLayoutItems(DEFAULT_OFFICE_LAYOUT);
    setInteriorStyle('swiss');
    setSelectedFurnitureId(null);
    setEditLayoutMode(false);
    setLogs((prev) => [
      { ts: nowTimeLabel(), msg: 'Интерьер и мебель сброшены к стандартной планировке' },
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
        setAgents((prev) => applyScenarioStep(prev, step, layoutEnvRef.current));
        setSelectedAgentId(step.agentId);
        setLogs((prev) => [{ ts: nowTimeLabel(), msg: step.log }, ...prev.slice(0, 24)]);
      }, step.atSec * 1000);
      scenarioTimersRef.current.push(id);
    });

    const endId = setTimeout(() => {
      scenarioRunningRef.current = false;
      setScenarioState({ running: false, activeId: null });
      setLogs((prev) => [
        { ts: nowTimeLabel(), msg: `Сценарий "${scenario.title}" завершён` },
        ...prev.slice(0, 24),
      ]);
    }, scenario.durationSec * 1000);
    scenarioTimersRef.current.push(endId);
  };

  const handleExportData = () => {
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), interiorStyle, layoutItems, feed, agents }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `swiss-lab-${feed.isMock ? 'mock' : 'owner'}-snapshot.json`;
    a.click();
    URL.revokeObjectURL(url);
    setLogs((prev) => [{ ts: nowTimeLabel(), msg: 'Экспортирован JSON-снимок офиса' }, ...prev.slice(0, 24)]);
  };

  const handleToggleSound = () => {
    const next = officeAudio.setEnabled(!soundEnabled);
    setSoundEnabled(next);
    setLogs((prev) => [
      { ts: nowTimeLabel(), msg: next ? 'Звук и фокус-эмбиент включены' : 'Звук выключен' },
      ...prev.slice(0, 24),
    ]);
  };

  const handleStartSprint = () => {
    if (sprintState.active) {
      setSprintState({ active: false, secondsLeft: 25 * 60 });
      setLogs((prev) => [{ ts: nowTimeLabel(), msg: 'Фокус-спринт остановлен' }, ...prev.slice(0, 24)]);
      return;
    }
    scenarioTimersRef.current.forEach(clearTimeout);
    scenarioRunningRef.current = false;
    setScenarioState({ running: false, activeId: null });
    setAgents((prev) => sendAllToWorkstations(prev, layoutEnvRef.current));
    setSprintState({ active: true, secondsLeft: 25 * 60 });
    officeAudio.playChime('sprint');
    setLogs((prev) => [
      { ts: nowTimeLabel(), msg: 'Запущен Фокус-спринт 25:00 — вся команда за ПК' },
      ...prev.slice(0, 24),
    ]);
  };

  const handleTriggerBreak = () => {
    scenarioTimersRef.current.forEach(clearTimeout);
    scenarioRunningRef.current = false;
    setScenarioState({ running: false, activeId: null });
    setSprintState({ active: false, secondsLeft: 25 * 60 });
    setAgents((prev) => triggerBreakSpread(prev, layoutEnvRef.current));
    setActiveDepartment('terrace');
    officeAudio.playChime('action');
    setLogs((prev) => [
      { ts: nowTimeLabel(), msg: 'Перерыв: агенты пошли в пинг-понг, аркаду и кофе-бар Атриума' },
      ...prev.slice(0, 24),
    ]);
  };

  const handleAllHands = () => {
    scenarioTimersRef.current.forEach(clearTimeout);
    scenarioRunningRef.current = false;
    setScenarioState({ running: false, activeId: null });
    setAgents((prev) => triggerAllHandsGathering(prev, layoutEnvRef.current));
    setActiveDepartment('terrace');
    officeAudio.playChime('board');
    setLogs((prev) => [
      { ts: nowTimeLabel(), msg: 'Созван общий Demo-синк в Атриуме и переговорной' },
      ...prev.slice(0, 24),
    ]);
  };

  const handleRebootInstance = () => {
    scenarioTimersRef.current.forEach(clearTimeout);
    scenarioRunningRef.current = false;
    setScenarioState({ running: false, activeId: null });
    setSprintState({ active: false, secondsLeft: 25 * 60 });
    setActiveDepartment('all');
    if (config?.agents) setAgents(createInitialAgents(config.agents, layoutEnvRef.current));
    setCameraCommand({ type: 'reset', ts: Date.now() });
    setLastSyncSec(0);
    setLogs((prev) => [{ ts: nowTimeLabel(), msg: 'Офис перезапущен' }, ...prev.slice(0, 24)]);
  };

  const sprintLabel = sprintState.active
    ? `${String(Math.floor(sprintState.secondsLeft / 60)).padStart(2, '0')}:${String(sprintState.secondsLeft % 60).padStart(2, '0')}`
    : '25:00';

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand-group">
          {onBack ? (
            <button type="button" className="back-home-btn" onClick={onBack}>
              ← НА ГЛАВНУЮ
            </button>
          ) : (
            <a href={config?.brand?.homeUrl || 'https://labsnotes.xyz'} className="back-home-btn">
              ← НА ГЛАВНУЮ
            </a>
          )}
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-title">{config?.brand?.title || 'labnotes.xyz'}</span>
          <span className="brand-sep">/</span>
          <span className="brand-sub">{config?.brand?.subtitle || 'office'}</span>
        </div>

        <nav className="dept-nav-bar" aria-label="Office departments">
          {Object.values(DEPARTMENTS).map((dept) => (
            <button
              key={dept.id}
              type="button"
              className={`dept-nav-btn ${activeDepartment === dept.id ? 'is-active' : ''}`}
              onClick={() => handleSelectDepartment(dept.id)}
            >
              {dept.label}
            </button>
          ))}
        </nav>

        <div className="top-actions">
          <div className="header-socials" aria-label="Соцсети автора">
            <a
              href={config?.brand?.telegramUrl || 'https://t.me/aidevsecopsbot'}
              target="_blank"
              rel="noopener noreferrer"
              className="social-pill-link is-tg"
              title="Telegram воронка и проекты"
            >
              TG
            </a>
            <a
              href={config?.brand?.xUrl || 'https://x.com/ViceBuilder'}
              target="_blank"
              rel="noopener noreferrer"
              className="social-pill-link"
              title="X / Twitter @ViceBuilder"
            >
              X
            </a>
            <a
              href={config?.brand?.youtubeUrl || 'https://www.youtube.com/@SynapseAIBlog'}
              target="_blank"
              rel="noopener noreferrer"
              className="social-pill-link"
              title="YouTube канал SYNAPSE // AI & Web3"
            >
              YT
            </a>
            <a
              href={config?.brand?.repoUrl || 'https://github.com/LookForExcuses/synapse-office'}
              target="_blank"
              rel="noopener noreferrer"
              className="social-pill-link"
              title="GitHub репозиторий synapse-office"
            >
              GH
            </a>
          </div>
          {searchOpen && (
            <input
              type="search"
              className="top-search-input"
              placeholder="Фильтр проектов..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          )}
          <span className="status-pill">
            <span className={`dot-amber ${feed.isMock ? '' : 'is-green'}`} />
            {feed.isMock ? 'ДЕМО' : 'OWNER'} · {agents.length}
          </span>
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
              <span className="stage-pill">
                {editLayoutMode
                  ? '✎ ПЛАНИРОВКА: ТЯНИТЕ МЕБЕЛЬ ПО ПОЛУ'
                  : DEPARTMENTS[activeDepartment]?.code || 'КАМПУС // 5 ЗОН'}
              </span>
              <div className="stage-right-tools">
                <button
                  type="button"
                  className={`stage-pill stage-pill-btn ${sprintState.active ? 'is-active' : ''}`}
                  onClick={handleStartSprint}
                  title="Запустить / остановить фокус-спринт всей команды"
                >
                  ⏱ {sprintState.active ? `СПРИНТ ${sprintLabel}` : 'СПРИНТ'}
                </button>
                <button
                  type="button"
                  className={`stage-pill stage-pill-btn ${soundEnabled ? 'is-active' : ''}`}
                  onClick={handleToggleSound}
                  title="Фоновый эмбиент и звуки кликов"
                >
                  {soundEnabled ? '🔊 ЗВУК' : '🔇 ЗВУК'}
                </button>
                <button
                  type="button"
                  className={`stage-pill stage-pill-btn ${editLayoutMode ? 'is-active' : ''}`}
                  onClick={() => setEditLayoutMode((v) => !v)}
                >
                  {editLayoutMode ? '✓ ГОТОВО' : '✎ ИНТЕРЬЕР'}
                </button>
                <button
                  type="button"
                  className={`stage-pill stage-pill-btn ${showLabels ? 'is-active' : ''}`}
                  onClick={() => setShowLabels((v) => !v)}
                >
                  {showLabels ? 'ИМЕНА: ВКЛ' : 'ИМЕНА: ВЫКЛ'}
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
              layoutItems={layoutItems}
              interiorStyle={interiorStyle}
              editLayoutMode={editLayoutMode}
              selectedFurnitureId={selectedFurnitureId}
              activeDepartment={activeDepartment}
              selectedAgentId={selectedAgentId}
              selectedProjectSlug={selectedProjectSlug}
              showLabels={showLabels}
              onSelectAgent={setSelectedAgentId}
              onSelectProject={setSelectedProjectSlug}
              onSelectDepartment={handleSelectDepartment}
              onOpenDepartmentBoard={handleOpenDepartmentBoard}
              onOpenProjectBoard={handleOpenProjectBoard}
              onSelectFurniture={setSelectedFurnitureId}
              onMoveFurniture={handleMoveFurniture}
              cameraCommand={cameraCommand}
            />
          </div>
        </section>

        <ProjectInspector
          brand={config?.brand}
          feed={feed}
          agents={agents}
          stations={compiledLayout.stations}
          layoutItems={layoutItems}
          interiorStyle={interiorStyle}
          editLayoutMode={editLayoutMode}
          selectedFurnitureId={selectedFurnitureId}
          activeDepartment={activeDepartment}
          selectedAgentId={selectedAgentId}
          selectedProjectSlug={selectedProjectSlug}
          ownerState={{ isOwner: Boolean(ownerToken), syncing: syncingCollectors }}
          scenarioState={scenarioState}
          logs={logs}
          lastSyncSec={lastSyncSec}
          searchQuery={searchQuery}
          onSelectDepartment={handleSelectDepartment}
          onOpenDepartmentBoard={handleOpenDepartmentBoard}
          onSelectAgent={setSelectedAgentId}
          onSelectProject={setSelectedProjectSlug}
          onAssignTask={handleAssignTask}
          onStartSprint={handleStartSprint}
          onTriggerBreak={handleTriggerBreak}
          onAllHands={handleAllHands}
          sprintState={sprintState}
          onToggleEditLayout={setEditLayoutMode}
          onChangeInteriorStyle={setInteriorStyle}
          onRotateFurniture={handleRotateFurniture}
          onDeleteFurniture={handleDeleteFurniture}
          onAddFurniture={handleAddFurniture}
          onResetLayout={handleResetLayout}
          onRunScenario={handleRunScenario}
          onOpenOwnerModal={() => {
            setOwnerError('');
            setOwnerModalOpen(true);
          }}
          onLockOwner={handleLockOwner}
          onSyncCollectors={handleSyncCollectors}
          onExportData={handleExportData}
          onRebootInstance={handleRebootInstance}
        />
      </main>

      <DepartmentBoardModal
        open={Boolean(boardModalDept)}
        deptId={boardModalDept || 'rnd'}
        feed={feed}
        selectedProjectSlug={selectedProjectSlug}
        ownerState={{ isOwner: Boolean(ownerToken), syncing: syncingCollectors }}
        onClose={() => setBoardModalDept(null)}
        onSelectDepartment={(deptId) => {
          setBoardModalDept(deptId);
          handleSelectDepartment(deptId);
        }}
        onSelectProject={setSelectedProjectSlug}
        onOpenOwnerModal={() => {
          setOwnerError('');
          setOwnerModalOpen(true);
        }}
        onSyncCollectors={handleSyncCollectors}
        onLockOwner={handleLockOwner}
      />

      {ownerModalOpen && (
        <div className="owner-modal-backdrop" role="dialog" aria-modal="true" aria-label="Owner Login">
          <form className="owner-modal-card" onSubmit={handleOwnerLoginSubmit}>
            <div className="owner-modal-head">
              <h3>ДОСТУП К РЕАЛЬНОЙ ТЕЛЕМЕТРИИ</h3>
              <button
                type="button"
                className="icon-btn"
                aria-label="Закрыть"
                onClick={() => setOwnerModalOpen(false)}
              >
                ✕
              </button>
            </div>
            <p className="owner-modal-desc">
              Посетители сайта всегда видят демо-данные. Введите пароль от{' '}
              <code>synapse-dashboard</code>, чтобы открыть реальную статистику по всем 4 отделам.
            </p>
            <input
              type="password"
              className="owner-password-input"
              placeholder="Пароль дашборда"
              value={ownerPassword}
              onChange={(e) => setOwnerPassword(e.target.value)}
              autoFocus
              required
            />
            {ownerError && <div className="owner-error">{ownerError}</div>}
            <div className="owner-modal-actions">
              <button type="button" className="swiss-btn" onClick={() => setOwnerModalOpen(false)}>
                ОТМЕНА
              </button>
              <button type="submit" className="telegram-cta" disabled={ownerLoading}>
                {ownerLoading ? 'ПРОВЕРКА...' : 'ОТКРЫТЬ РЕАЛЬНЫЕ ДАННЫЕ'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
