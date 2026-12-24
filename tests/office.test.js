import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  AGENT_PERSONAL_SPACE,
  AGENT_RADIUS,
  DEMO_SCENARIOS,
  OBSTACLES,
  STATIONS,
  applyScenarioStep,
  assignAgentStation,
  createInitialAgents,
  findPath,
  hasLineOfSight,
  isPointBlocked,
  tickSimulation,
} from '../src/lib/officeSimulation.js';
import {
  loadProjectsFeed,
  normalizeProject,
  summarizeProjects,
} from '../src/lib/dataProvider.js';

const configPath = path.resolve(process.cwd(), 'public/office.config.json');
const sampleConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

test('office.config.json contains valid brand, dataSource, agents and demoProjects', () => {
  assert.equal(sampleConfig.brand.title, 'labnotes.xyz');
  assert.ok(Array.isArray(sampleConfig.agents) && sampleConfig.agents.length >= 4);
  assert.ok(Array.isArray(sampleConfig.demoProjects) && sampleConfig.demoProjects.length >= 4);
});

test('Blender GLB assets exist for room and all 4 agents', () => {
  const modelsDir = path.resolve(process.cwd(), 'public/models');
  const expectedFiles = [
    'swiss_office_room.glb',
    'agent_analyst.glb',
    'agent_runner.glb',
    'agent_architect.glb',
    'agent_synth.glb',
  ];
  for (const file of expectedFiles) {
    const full = path.join(modelsDir, file);
    assert.ok(fs.existsSync(full), `Missing GLB file: ${file}`);
    assert.ok(fs.statSync(full).size > 50_000, `GLB file too small: ${file}`);
  }
});

test('createInitialAgents places agents at configured stations', () => {
  const agents = createInitialAgents(sampleConfig.agents);
  assert.equal(agents.length, sampleConfig.agents.length);
  for (const agent of agents) {
    assert.ok(STATIONS[agent.station]);
    assert.equal(typeof agent.x, 'number');
    assert.equal(typeof agent.z, 'number');
  }
});

test('assignAgentStation & tickSimulation move agent smoothly to target station', () => {
  let agents = createInitialAgents(sampleConfig.agents);
  agents = agents.map((a) => (a.id === 'agent_02' ? assignAgentStation(a, 'server_rack') : a));

  assert.equal(agents[1].targetStation, 'server_rack');
  assert.equal(agents[1].state, 'walking');

  for (let i = 0; i < 180; i += 1) {
    agents = tickSimulation(agents, 0.05, i * 0.05, { autoRoam: false });
  }

  assert.equal(agents[1].station, 'server_rack');
  assert.equal(agents[1].moving, false);
  assert.equal(agents[1].state, 'inspecting');
});

test('applyScenarioStep updates targeted agent task and destination', () => {
  const agents = createInitialAgents(sampleConfig.agents);
  const step = DEMO_SCENARIOS[0].steps[2];
  const updated = applyScenarioStep(agents, step);
  const target = updated.find((a) => a.id === step.agentId);

  assert.equal(target.targetStation, step.station);
  assert.equal(target.task, step.task);
});

test('normalizeProject & summarizeProjects handle both Synapse and GitHub shapes', () => {
  const summary = summarizeProjects([
    { name: 'repo-a', stargazers_count: 15, html_url: 'https://github.com/a' },
    { slug: 'bot-b', name: 'Bot B', stars: 25, downloads: 500, publicUrl: 'https://t.me/bot' },
  ]);

  assert.equal(summary.totalStars, 40);
  assert.equal(summary.totalDownloads, 500 + 180);
  assert.equal(summary.activeCount, 2);
  assert.equal(normalizeProject({ name: 'X' }).slug, 'x');
});

test('loadProjectsFeed uses synapse-dashboard when available and falls back cleanly', async () => {
  const okFetch = async (url) => {
    if (url.includes('workers.dev')) {
      return {
        ok: true,
        async json() {
          return {
            ok: true,
            items: [{ slug: 'live-proj', name: 'Live Proj', stars: 77, publicUrl: 'https://labnotes.xyz' }],
          };
        },
      };
    }
    throw new Error('Unexpected fetch');
  };

  const liveFeed = await loadProjectsFeed(sampleConfig, { modeOverride: 'hybrid', fetchImpl: okFetch });
  assert.equal(liveFeed.source, 'synapse-dashboard');
  assert.equal(liveFeed.totalStars, 77);

  // Full /api/public/office payload with summary, downloads, views, activity24h & runner
  const fullOfficeFetch = async () => ({
    ok: true,
    async json() {
      return {
        ok: true,
        summary: {
          totalStars: 120,
          totalDownloads: 4250,
          totalViews: 19800,
          totalSubscribers: 640,
          botsActions24h: 310,
        },
        activity24h: [10, 14, 18, 22, 29, 34, 41],
        runner: {
          online: true,
          activeRun: { kind: 'reel', status: 'running', currentStep: 2, stepKey: 'publish_tg', stepTitle: 'Posting digest' },
        },
        projects: [
          { slug: 'p1', name: 'Project One', stars: 45, downloads: 1250, publicUrl: 'https://labsnotes.xyz' },
        ],
      };
    },
  });
  const officeFeed = await loadProjectsFeed(sampleConfig, { modeOverride: 'synapse', fetchImpl: fullOfficeFetch });
  assert.equal(officeFeed.source, 'synapse-dashboard');
  assert.equal(officeFeed.totalStars, 120);
  assert.equal(officeFeed.totalDownloads, 4250);
  assert.equal(officeFeed.totalViews, 19800);
  assert.equal(officeFeed.activity24h.length, 7);
  assert.equal(officeFeed.runner.online, true);

  const failingFetch = async () => {
    throw new Error('Network offline');
  };
  const fallbackFeed = await loadProjectsFeed(sampleConfig, {
    modeOverride: 'hybrid',
    fetchImpl: failingFetch,
  });
  assert.equal(fallbackFeed.source, 'demo-fallback');
  assert.equal(fallbackFeed.projects.length, sampleConfig.demoProjects.length);
});

test('all stations are outside physical obstacles and findPath routes around desks', () => {
  const stationList = Object.values(STATIONS);
  for (const st of stationList) {
    assert.equal(
      isPointBlocked(st.x, st.z, AGENT_RADIUS, OBSTACLES),
      false,
      `Station ${st.id} is inside an obstacle`
    );
  }

  for (const from of stationList) {
    for (const to of stationList) {
      if (from.id === to.id) continue;
      const waypoints = findPath(from.x, from.z, to.x, to.z);
      assert.ok(waypoints.length >= 1, `No path from ${from.id} to ${to.id}`);

      let prev = { x: from.x, z: from.z };
      for (const wp of waypoints) {
        assert.equal(
          hasLineOfSight(prev.x, prev.z, wp.x, wp.z),
          true,
          `Segment intersects obstacle from ${from.id} to ${to.id}: (${prev.x},${prev.z}) -> (${wp.x},${wp.z})`
        );
        prev = wp;
      }
      const last = waypoints[waypoints.length - 1];
      assert.ok(Math.hypot(last.x - to.x, last.z - to.z) < 0.05);
    }
  }

  // Transit route from floor_walk -> server_rack must avoid Desk 2 chair (-0.35, 0.04) via OBSTACLES
  const runnerToServer = findPath(
    STATIONS.floor_walk.x,
    STATIONS.floor_walk.z,
    STATIONS.server_rack.x,
    STATIONS.server_rack.z
  );
  assert.equal(
    hasLineOfSight(
      STATIONS.floor_walk.x,
      STATIONS.floor_walk.z,
      runnerToServer[0].x,
      runnerToServer[0].z
    ),
    true
  );
});

test('long auto-roam & scenario simulation never enters desks or overlaps agents', () => {
  let agents = createInitialAgents(sampleConfig.agents);
  agents = agents.map((a) =>
    a.id === 'agent_02' ? assignAgentStation(a, 'server_rack', agents) : a
  );

  for (let i = 0; i < 900; i += 1) {
    agents = tickSimulation(agents, 0.05, i * 0.05, { autoRoam: true });
    for (const a of agents) {
      assert.equal(
        isPointBlocked(a.x, a.z, AGENT_RADIUS - 0.015, OBSTACLES),
        false,
        `Tick ${i}: ${a.id} entered obstacle at (${a.x.toFixed(2)}, ${a.z.toFixed(2)})`
      );
    }
    for (let u = 0; u < agents.length; u += 1) {
      for (let v = u + 1; v < agents.length; v += 1) {
        const d = Math.hypot(agents[u].x - agents[v].x, agents[u].z - agents[v].z);
        assert.ok(
          d >= AGENT_PERSONAL_SPACE - 0.05,
          `Tick ${i}: agents ${agents[u].id} & ${agents[v].id} overlapped (dist=${d.toFixed(3)})`
        );
      }
    }
  }
});
