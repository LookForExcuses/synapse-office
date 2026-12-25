import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  AGENT_PERSONAL_SPACE,
  AGENT_RADIUS,
  DEMO_SCENARIOS,
  DEPARTMENTS,
  OBSTACLES,
  STATIONS,
  applyScenarioStep,
  assignAgentStation,
  assignAgentTask,
  compileOfficeLayout,
  createInitialAgents,
  findPath,
  hasLineOfSight,
  isPointBlocked,
  sendAllToWorkstations,
  tickSimulation,
  triggerAllHandsGathering,
  triggerBreakSpread,
} from '../src/lib/officeSimulation.js';
import {
  DEFAULT_OFFICE_LAYOUT,
  FLOOR_BOUNDS,
  FURNITURE_CATALOG,
  INTERIOR_STYLES,
  inferDepartmentFromCoords,
  isFurniturePlacementValid,
} from '../src/lib/officeLayout.js';
import {
  loadProjectsFeed,
  normalizeProject,
  summarizeProjects,
} from '../src/lib/dataProvider.js';
import {
  DEPARTMENT_VISUALS,
  getDepartmentPreviewSummary,
} from '../src/lib/departmentViewModel.js';

const configPath = path.resolve(process.cwd(), 'public/office.config.json');
const sampleConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

test('office.config.json defines 4 departments, 8 agents, and defaults to demo mock mode', () => {
  assert.equal(sampleConfig.brand.title, 'labnotes.xyz');
  assert.equal(sampleConfig.dataSource.mode, 'demo');
  assert.equal(sampleConfig.agents.length, 8);
  const depts = new Set(sampleConfig.agents.map((a) => a.department));
  assert.deepEqual([...depts].sort(), ['bots', 'content', 'ops', 'rnd']);
  assert.ok(Array.isArray(sampleConfig.demoProjects) && sampleConfig.demoProjects.length >= 4);
});

test('Blender GLB assets exist for 4-department room and all 8 agents', () => {
  const modelsDir = path.resolve(process.cwd(), 'public/models');
  const expectedFiles = [
    'swiss_office_room.glb',
    'agent_analyst.glb',
    'agent_runner.glb',
    'agent_architect.glb',
    'agent_synth.glb',
    'agent_release.glb',
    'agent_bots.glb',
    'agent_media.glb',
    'agent_infra.glb',
  ];
  for (const file of expectedFiles) {
    const full = path.join(modelsDir, file);
    assert.ok(fs.existsSync(full), `Missing GLB file: ${file}`);
    assert.ok(fs.statSync(full).size > 50_000, `GLB file too small: ${file}`);
  }
});

test('createInitialAgents distributes 8 agents across all 4 departments', () => {
  const agents = createInitialAgents(sampleConfig.agents);
  assert.equal(agents.length, 8);
  for (const agent of agents) {
    assert.ok(STATIONS[agent.station]);
    assert.ok(DEPARTMENTS[agent.department]);
    assert.equal(typeof agent.x, 'number');
    assert.equal(typeof agent.z, 'number');
  }
});

test('assignAgentStation & tickSimulation navigate cross-department through portals cleanly', () => {
  let agents = createInitialAgents(sampleConfig.agents);
  // Route from SW (Bots desk) to NE (Content Showcase Wall) across inner partitions
  const idx = agents.findIndex((a) => a.id === 'agent_06');
  assert.ok(idx >= 0);
  agents[idx] = assignAgentStation(agents[idx], 'board_content', agents);

  assert.equal(agents[idx].targetStation, 'board_content');
  assert.equal(agents[idx].state, 'walking');

  for (let i = 0; i < 420; i += 1) {
    agents = tickSimulation(agents, 0.05, i * 0.05, { autoRoam: false });
    assert.equal(
      isPointBlocked(agents[idx].x, agents[idx].z, AGENT_RADIUS - 0.015, OBSTACLES),
      false,
      `Agent entered wall/desk at step ${i} (${agents[idx].x.toFixed(2)}, ${agents[idx].z.toFixed(2)})`
    );
  }

  assert.equal(agents[idx].station, 'board_content');
  assert.equal(agents[idx].moving, false);
  assert.equal(agents[idx].state, 'inspecting');
});

test('applyScenarioStep updates targeted agent task and destination', () => {
  const agents = createInitialAgents(sampleConfig.agents);
  const step = DEMO_SCENARIOS[0].steps[2];
  const updated = applyScenarioStep(agents, step);
  const target = updated.find((a) => a.id === step.agentId);

  assert.equal(target.targetStation, step.station);
  assert.equal(target.task, step.task);
});

test('normalizeProject & summarizeProjects normalize department projects safely', () => {
  const summary = summarizeProjects([
    { name: 'repo-a', stars: 15, downloads: 180, category: 'product', url: 'https://github.com/a' },
    { slug: 'bot-b', name: 'Bot B', stars: 25, downloads: 500, category: 'bot', publicUrl: 'https://t.me/bot' },
  ]);

  assert.equal(summary.totalStars, 40);
  assert.equal(summary.totalDownloads, 680);
  assert.equal(summary.activeCount, 2);
  assert.equal(normalizeProject({ name: 'X' }).slug, 'x');
});

test('public visitors always receive mock demo data; real dashboard data requires ownerToken', async () => {
  let calledFetch = false;
  const trackingFetch = async () => {
    calledFetch = true;
    throw new Error('Must not call network in public demo mode');
  };

  // 1. Default visitor: zero network requests to private telemetry, returns mock snapshot
  const publicFeed = await loadProjectsFeed(sampleConfig, { fetchImpl: trackingFetch });
  assert.equal(calledFetch, false);
  assert.equal(publicFeed.isMock, true);
  assert.equal(publicFeed.owner, false);
  assert.equal(publicFeed.source, 'demo');
  assert.ok(publicFeed.departments?.rnd);
  assert.ok(publicFeed.departments?.content);
  assert.ok(publicFeed.departments?.bots);
  assert.ok(publicFeed.departments?.ops);
  assert.equal(publicFeed.departments.ops.revenue.revenue30d, 1480);

  // 2. Owner mode with valid token fetches /api/owner/office with Bearer header
  let authSeen = '';
  let urlSeen = '';
  const ownerFetch = async (url, init) => {
    urlSeen = url;
    authSeen = init?.headers?.Authorization || '';
    return {
      ok: true,
      status: 200,
      async json() {
        return {
          ok: true,
          owner: true,
          isMock: false,
          summary: {
            totalStars: 55,
            totalDownloads: 1920,
            totalViews: 95000,
            botsCount: 6,
            botsUsers: 4321,
            revenue30d: 3250,
            net30d: 2990,
            activeServicesUp: 7,
            activeServicesTotal: 7,
          },
          activity24h: [20, 30, 45, 50, 60, 75, 90],
          departments: {
            rnd: { id: 'rnd', totalStars: 55, totalDownloads: 1920, repoCount: 4, items: [] },
            content: { id: 'content', totalViews: 95000, totalSubscribers: 8100, siteViews7d: 720, channels: [], runs: [] },
            bots: { id: 'bots', totals: { botsCount: 6, totalUsers: 4321, new7d: 140, actions24h: 820, totalStars: 600 }, items: [] },
            ops: { id: 'ops', revenue: { revenue30d: 3250, net30d: 2990, leads30d: 48, sales30d: 19, conversionRate30d: 39.6 }, servicesSummary: { up: 7, total: 7 }, services: [] },
          },
          projects: [
            { slug: 'synapse-office', name: 'Synapse Office 3D', stars: 12, downloads: 400, publicUrl: 'https://labsnotes.xyz/office' },
          ],
        };
      },
    };
  };

  const ownerFeed = await loadProjectsFeed(sampleConfig, {
    modeOverride: 'owner',
    ownerToken: 'admin.9999999999.sig',
    fetchImpl: ownerFetch,
  });

  assert.equal(urlSeen, 'https://synapse-dashboard.dertyrkchannel.workers.dev/api/owner/office');
  assert.equal(authSeen, 'Bearer admin.9999999999.sig');
  assert.equal(ownerFeed.isMock, false);
  assert.equal(ownerFeed.owner, true);
  assert.equal(ownerFeed.source, 'owner-live');
  assert.equal(ownerFeed.departments.ops.revenue.revenue30d, 3250);
  assert.equal(ownerFeed.departments.bots.totals.totalUsers, 4321);
});

test('all 13 stations are outside walls/obstacles and every inter-dept A* route clears obstacles', () => {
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
      assert.ok(Math.hypot(last.x - to.x, last.z - to.z) < 0.08);
    }
  }
});

test('long 8-agent multi-department simulation never enters walls/desks or overlaps bodies', () => {
  let agents = createInitialAgents(sampleConfig.agents);
  agents[0] = assignAgentStation(agents[0], 'board_rnd', agents);
  agents[4] = assignAgentStation(agents[4], 'board_content', agents);

  for (let i = 0; i < 600; i += 1) {
    agents = tickSimulation(agents, 0.05, i * 0.05, { autoRoam: true });
    for (const a of agents) {
      if (a.seated && STATIONS[a.station]?.kind === 'lounge') continue;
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
          d >= AGENT_PERSONAL_SPACE - 0.06,
          `Tick ${i}: agents ${agents[u].id} & ${agents[v].id} overlapped (dist=${d.toFixed(3)})`
        );
      }
    }
  }
});

test('getDepartmentPreviewSummary produces distinct glow colors, 3 KPIs, and rows for all 4 boards', async () => {
  const demoFeed = await loadProjectsFeed(sampleConfig);
  const colors = new Set();
  for (const deptId of ['rnd', 'content', 'bots', 'ops']) {
    const summary = getDepartmentPreviewSummary(deptId, demoFeed);
    assert.equal(summary.id, deptId);
    assert.equal(summary.isMock, true);
    assert.ok(DEPARTMENT_VISUALS[deptId].accentHex.startsWith('#'));
    colors.add(summary.accentHex);
    assert.equal(summary.kpis.length, 3);
    assert.ok(summary.rows.length >= 2, `Expected preview rows for ${deptId}`);
  }
  assert.equal(colors.size, 4, 'Each department board should have its own accent glow color');
});

test('agents start seated at PCs, accept custom tasks, and move cleanly around rearranged furniture', () => {
  const agents = createInitialAgents(sampleConfig.agents);
  assert.equal(agents.filter((a) => a.seated).length, 8, 'All 8 agents should sit at their PC workstations');

  // Assign custom task to server cluster & verify agent walks then completes task
  let simAgents = agents.map((a) =>
    a.id === 'agent_03'
      ? assignAgentTask(a, { stationKind: 'server', task: 'Проверка D1 кластера', durationSec: 5 }, agents)
      : a
  );
  const kira = simAgents.find((a) => a.id === 'agent_03');
  assert.equal(kira.moving, true);
  assert.equal(kira.seated, false);
  assert.equal(kira.task, 'Проверка D1 кластера');

  let completedEvent = null;
  for (let i = 0; i < 400; i += 1) {
    simAgents = tickSimulation(simAgents, 0.05, i * 0.05, {
      autoRoam: true,
      onTaskComplete: (ag, taskName) => {
        completedEvent = { id: ag.id, taskName };
      },
    });
  }
  assert.ok(completedEvent && completedEvent.id === 'agent_03');

  // Test dynamic furniture compilation & validation
  assert.ok(Object.keys(INTERIOR_STYLES).length >= 4);
  assert.ok(Object.keys(FURNITURE_CATALOG).length >= 10);
  const customLayout = DEFAULT_OFFICE_LAYOUT.map((item) =>
    item.id === 'ws_rnd_1' ? { ...item, x: -2.25, z: -3.50, rotY: Math.PI / 2 } : item
  );
  assert.equal(isFurniturePlacementValid(customLayout[0], customLayout), true);
  const compiled = compileOfficeLayout(customLayout);
  assert.ok(compiled.stations.ws_rnd_1.isSeated);
  assert.notEqual(compiled.stations.ws_rnd_1.seatX, STATIONS.ws_rnd_1.seatX);
});

test('expanded East Atrium wing has valid furniture, paths from west depts, and team dispatch actions', () => {
  assert.equal(FLOOR_BOUNDS.maxX, 9.85);
  assert.ok(DEPARTMENTS.terrace);
  assert.equal(inferDepartmentFromCoords(8.1, 2.1), 'terrace');
  assert.ok(STATIONS.podcast_atrium);
  assert.ok(STATIONS.stage_atrium);
  assert.ok(STATIONS.pingpong_terrace);
  assert.ok(STATIONS.arcade_terrace);
  assert.ok(sampleConfig.brand.telegramUrl.includes('aidevsecopsbot'));
  assert.ok(sampleConfig.brand.xUrl.includes('ViceBuilder'));
  assert.ok(sampleConfig.brand.youtubeUrl.includes('SynapseAIBlog'));

  for (const item of DEFAULT_OFFICE_LAYOUT) {
    assert.equal(
      isFurniturePlacementValid(item, DEFAULT_OFFICE_LAYOUT),
      true,
      `Default layout item ${item.id} (${item.x}, ${item.z}) failed placement validation`
    );
  }

  // Test team-wide Sprint, All-Hands, and Break commands across portals
  const initial = createInitialAgents(sampleConfig.agents);
  const allHands = triggerAllHandsGathering(initial);
  assert.equal(allHands.filter((a) => a.moving).length, 8);

  const breakGroup = triggerBreakSpread(initial);
  assert.equal(breakGroup.filter((a) => a.moving).length, 8);
  assert.ok(breakGroup.some((a) => ['pingpong_terrace', 'arcade_terrace', 'sofa_terrace'].includes(a.targetStation)));

  const sprintGroup = sendAllToWorkstations(breakGroup);
  assert.equal(sprintGroup.every((a) => a.task.includes('спринт')), true);
});

test('buildFurnitureGroup instantiates every FURNITURE_CATALOG type without runtime errors', async () => {
  const { buildFurnitureGroup } = await import('../src/lib/officeFurniture.js');
  for (const type of Object.keys(FURNITURE_CATALOG)) {
    const group = buildFurnitureGroup({ id: `test_${type}`, type, x: 0, z: 0, rotY: 0 }, 'swiss', {
      editMode: true,
      isSelected: true,
      isValid: true,
    });
    assert.ok(group.children.length > 0, `Expected 3D meshes for furniture type: ${type}`);
  }
});
