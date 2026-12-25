export const AGENT_RADIUS = 0.21;
export const AGENT_PERSONAL_SPACE = 0.48;
export const AGENT_SPEED = 1.65;
export const GRID_STEP = 0.24;

export const FLOOR_BOUNDS = {
  minX: -5.75,
  maxX: 5.75,
  minZ: -5.75,
  maxZ: 5.75,
};

// 1:1 synchronized with scripts/generate_models.py 4-department Swiss Lab campus
export const OBSTACLES = [
  // Vertical central divider (x = 0) with Portal_North (-3.65..-1.85) & Portal_South (+1.55..+3.35)
  { id: 'wall_ns_north', minX: -0.11, maxX: 0.11, minZ: -5.98, maxZ: -3.65 },
  { id: 'wall_ns_mid', minX: -0.11, maxX: 0.11, minZ: -1.85, maxZ: 1.55 },
  { id: 'wall_ns_south', minX: -0.11, maxX: 0.11, minZ: 3.35, maxZ: 5.98 },

  // Horizontal central divider (z = 0) with Portal_West (-3.75..-1.95) & Portal_East (+1.75..+3.55)
  { id: 'wall_we_west', minX: -5.98, maxX: -3.75, minZ: -0.11, maxZ: 0.11 },
  { id: 'wall_we_mid', minX: -1.95, maxX: 1.75, minZ: -0.11, maxZ: 0.11 },
  { id: 'wall_we_east', minX: 3.55, maxX: 5.98, minZ: -0.11, maxZ: 0.11 },

  // Dept 1 (NW): R&D / OSS
  { id: 'desk_rnd', minX: -3.53, maxX: -1.77, minZ: -3.05, maxZ: -2.25 },
  { id: 'desk_rnd_stool', minX: -2.99, maxX: -2.51, minZ: -2.27, maxZ: -1.79 },
  { id: 'proto_bench', minX: -5.34, maxX: -4.36, minZ: -4.94, maxZ: -3.76 },
  { id: 'stairs_rnd', minX: -5.98, maxX: -5.18, minZ: -3.45, maxZ: -0.56 },

  // Dept 2 (NE): Content & Media Lab
  { id: 'desk_content', minX: 2.07, maxX: 3.83, minZ: -2.85, maxZ: -2.05 },
  { id: 'desk_content_stool', minX: 2.61, maxX: 3.09, minZ: -2.07, maxZ: -1.59 },
  { id: 'softbox_stand', minX: 4.72, maxX: 5.58, minZ: -5.08, maxZ: -4.22 },
  { id: 'coffee_bar', minX: 0.42, maxX: 1.14, minZ: -1.70, maxZ: -0.60 },

  // Dept 3 (SW): Telegram Bots Fleet
  { id: 'desk_bots', minX: -3.73, maxX: -1.97, minZ: 2.35, maxZ: 3.15 },
  { id: 'desk_bots_stool', minX: -3.19, maxX: -2.71, minZ: 3.13, maxZ: 3.61 },
  { id: 'planter_bots_mid', minX: -5.78, maxX: -5.12, minZ: 0.42, maxZ: 1.42 },
  { id: 'front_pot_bots', minX: -5.66, maxX: -5.04, minZ: 5.04, maxZ: 5.66 },

  // Dept 4 (SE): Revenue & Infra Ops
  { id: 'desk_ops', minX: 2.07, maxX: 3.83, minZ: 2.75, maxZ: 3.55 },
  { id: 'desk_ops_stool', minX: 2.61, maxX: 3.09, minZ: 3.53, maxZ: 4.01 },
  { id: 'server_cluster', minX: 0.39, maxX: 1.45, minZ: 0.66, maxZ: 1.44 },
  { id: 'ops_board_stand', minX: 3.55, maxX: 5.76, minZ: 0.08, maxZ: 0.48 },
  { id: 'planter_ops', minX: 5.08, maxX: 5.72, minZ: 5.08, maxZ: 5.72 },
];

export const DEPARTMENTS = {
  all: {
    id: 'all',
    code: 'CAMPUS // 2×2',
    label: 'All Wings',
    cameraTarget: [0, 0.72, 0],
    cameraPos: [16.5, 13.0, 16.5],
    frustum: 8.6,
  },
  rnd: {
    id: 'rnd',
    code: '01 // R&D & OSS',
    label: 'R&D / OSS',
    cameraTarget: [-2.85, 0.85, -2.95],
    cameraPos: [5.5, 7.6, 5.5],
    frustum: 4.4,
  },
  content: {
    id: 'content',
    code: '02 // CONTENT LAB',
    label: 'Content',
    cameraTarget: [2.95, 0.85, -2.95],
    cameraPos: [10.8, 7.6, 5.2],
    frustum: 4.4,
  },
  bots: {
    id: 'bots',
    code: '03 // BOTS FLEET',
    label: 'TG Bots',
    cameraTarget: [-2.95, 0.85, 2.85],
    cameraPos: [5.4, 7.6, 11.0],
    frustum: 4.4,
  },
  ops: {
    id: 'ops',
    code: '04 // REVENUE & OPS',
    label: 'Ops & Rev',
    cameraTarget: [2.95, 0.85, 2.85],
    cameraPos: [11.2, 7.6, 11.2],
    frustum: 4.4,
  },
};

export const STATIONS = {
  desk_rnd_1: {
    id: 'desk_rnd_1',
    department: 'rnd',
    label: 'R&D Desk (Dev)',
    x: -2.65,
    z: -1.42,
    facing: Math.PI,
    state: 'typing',
    statusText: 'R&D / CODING',
  },
  desk_rnd_2: {
    id: 'desk_rnd_2',
    department: 'rnd',
    label: 'R&D Bench (Prototype)',
    x: -3.92,
    z: -4.25,
    facing: -Math.PI / 2,
    state: 'inspecting',
    statusText: 'R&D / CAD BENCH',
  },
  board_rnd: {
    id: 'board_rnd',
    department: 'rnd',
    label: 'R&D 3D Wall Board',
    x: -2.90,
    z: -4.85,
    facing: Math.PI,
    state: 'inspecting',
    statusText: 'R&D / DASHBOARD',
  },
  desk_content: {
    id: 'desk_content',
    department: 'content',
    label: 'Studio Edit Desk',
    x: 2.95,
    z: -1.24,
    facing: Math.PI,
    state: 'typing',
    statusText: 'CONTENT / EDITING',
  },
  board_content: {
    id: 'board_content',
    department: 'content',
    label: 'Content Showcase Wall',
    x: 2.65,
    z: -4.85,
    facing: Math.PI,
    state: 'inspecting',
    statusText: 'CONTENT / CHANNELS',
  },
  coffee_bar: {
    id: 'coffee_bar',
    department: 'content',
    label: 'Espresso Bar',
    x: 1.62,
    z: -1.15,
    facing: -Math.PI / 2,
    state: 'collab',
    statusText: 'COFFEE / BREAK',
  },
  desk_bots_1: {
    id: 'desk_bots_1',
    department: 'bots',
    label: 'Bots Fleet Console',
    x: -2.85,
    z: 3.92,
    facing: Math.PI,
    state: 'typing',
    statusText: 'BOTS / FUNNEL',
  },
  desk_bots_2: {
    id: 'desk_bots_2',
    department: 'bots',
    label: 'Bots QA Desk',
    x: -2.85,
    z: 1.72,
    facing: 0,
    state: 'typing',
    statusText: 'BOTS / MODERATION',
  },
  board_bots: {
    id: 'board_bots',
    department: 'bots',
    label: 'Bots Wall Monitor',
    x: -4.82,
    z: 2.85,
    facing: -Math.PI / 2,
    state: 'inspecting',
    statusText: 'BOTS / METRICS',
  },
  desk_ops: {
    id: 'desk_ops',
    department: 'ops',
    label: 'Analytics Desk',
    x: 2.95,
    z: 4.35,
    facing: Math.PI,
    state: 'typing',
    statusText: 'OPS / ANALYTICS',
  },
  server_cluster: {
    id: 'server_cluster',
    department: 'ops',
    label: 'Core Server Rack',
    x: 0.92,
    z: 1.98,
    facing: Math.PI,
    state: 'inspecting',
    statusText: 'OPS / CLUSTER',
  },
  board_ops: {
    id: 'board_ops',
    department: 'ops',
    label: 'Revenue & Infra Board',
    x: 4.65,
    z: 1.48,
    facing: Math.PI,
    state: 'inspecting',
    statusText: 'OPS / REVENUE',
  },
  center_hub: {
    id: 'center_hub',
    department: 'ops',
    label: 'South Crosswalk',
    x: 1.25,
    z: 2.45,
    facing: -Math.PI / 2,
    state: 'collab',
    statusText: 'SYNC / HANDOFF',
  },
};

export const DEMO_SCENARIOS = [
  {
    id: 'cross_dept_release',
    title: 'Cross-Dept Release Sync',
    durationSec: 5.0,
    steps: [
      {
        atSec: 0,
        agentId: 'agent_03',
        station: 'board_rnd',
        statusText: 'R&D / TAG RELEASE',
        task: 'Tagging multi-wing office release in R&D bay',
        log: 'Kira moved to R&D 3D Wall Board',
      },
      {
        atSec: 1.1,
        agentId: 'agent_02',
        station: 'board_content',
        statusText: 'CONTENT / PIPELINE',
        task: 'Moving via North Portal to schedule Reel draft',
        log: 'Alex crossed North Portal to Content Studio',
      },
      {
        atSec: 2.2,
        agentId: 'agent_06',
        station: 'desk_bots_1',
        statusText: 'BOTS / DEEP-LINK',
        task: 'Updating @aidevsecopsbot start links',
        log: 'Nora audited Telegram funnel deep-links',
      },
      {
        atSec: 3.3,
        agentId: 'agent_01',
        station: 'board_ops',
        statusText: 'OPS / COHORT CHECK',
        task: 'Tracking conversion spikes on Ops Wall',
        log: 'Leo checked Revenue & Ops dashboard',
      },
    ],
  },
  {
    id: 'all_hands_sync',
    title: 'Inter-Department Huddle',
    durationSec: 4.0,
    steps: [
      {
        atSec: 0,
        agentId: 'agent_05',
        station: 'coffee_bar',
        statusText: 'BRIDGE / SYNC',
        task: 'Grabbing espresso before deploy window',
        log: 'Mark heading to Espresso Bar via North Portal',
      },
      {
        atSec: 0.9,
        agentId: 'agent_08',
        station: 'server_cluster',
        statusText: 'OPS / HEALTHCHECK',
        task: 'Verifying D1 & Worker latency across nodes',
        log: 'Dan inspected Core Server Cluster',
      },
      {
        atSec: 1.8,
        agentId: 'agent_07',
        station: 'center_hub',
        statusText: 'BOTS -> OPS HANDOFF',
        task: 'Crossing South Portal to sync lead metrics',
        log: 'Vega crossed South Portal for Ops handoff',
      },
    ],
  },
];

export function isPointBlocked(x, z, radius = AGENT_RADIUS, obstacles = OBSTACLES) {
  if (
    x - radius < FLOOR_BOUNDS.minX ||
    x + radius > FLOOR_BOUNDS.maxX ||
    z - radius < FLOOR_BOUNDS.minZ ||
    z + radius > FLOOR_BOUNDS.maxZ
  ) {
    return true;
  }
  for (const obs of obstacles) {
    const closestX = Math.max(obs.minX, Math.min(x, obs.maxX));
    const closestZ = Math.max(obs.minZ, Math.min(z, obs.maxZ));
    const dx = x - closestX;
    const dz = z - closestZ;
    if (dx * dx + dz * dz < radius * radius) {
      return true;
    }
  }
  return false;
}

export function pushOutOfObstacles(x, z, radius = AGENT_RADIUS, obstacles = OBSTACLES) {
  let nx = Math.max(FLOOR_BOUNDS.minX + radius, Math.min(FLOOR_BOUNDS.maxX - radius, x));
  let nz = Math.max(FLOOR_BOUNDS.minZ + radius, Math.min(FLOOR_BOUNDS.maxZ - radius, z));

  for (let pass = 0; pass < 3; pass += 1) {
    let pushed = false;
    for (const obs of obstacles) {
      const closestX = Math.max(obs.minX, Math.min(nx, obs.maxX));
      const closestZ = Math.max(obs.minZ, Math.min(nz, obs.maxZ));
      const dx = nx - closestX;
      const dz = nz - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        pushed = true;
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const overlap = radius - dist + 0.005;
          nx += (dx / dist) * overlap;
          nz += (dz / dist) * overlap;
        } else {
          const dLeft = Math.abs(nx - obs.minX);
          const dRight = Math.abs(obs.maxX - nx);
          const dTop = Math.abs(nz - obs.minZ);
          const dBottom = Math.abs(obs.maxZ - nz);
          const m = Math.min(dLeft, dRight, dTop, dBottom);
          if (m === dLeft) nx = obs.minX - radius - 0.005;
          else if (m === dRight) nx = obs.maxX + radius + 0.005;
          else if (m === dTop) nz = obs.minZ - radius - 0.005;
          else nz = obs.maxZ + radius + 0.005;
        }
      }
    }
    if (!pushed) break;
  }

  return {
    x: Math.max(FLOOR_BOUNDS.minX + radius, Math.min(FLOOR_BOUNDS.maxX - radius, nx)),
    z: Math.max(FLOOR_BOUNDS.minZ + radius, Math.min(FLOOR_BOUNDS.maxZ - radius, nz)),
  };
}

export function hasLineOfSight(ax, az, bx, bz, radius = AGENT_RADIUS, obstacles = OBSTACLES) {
  const dx = bx - ax;
  const dz = bz - az;
  const dist = Math.hypot(dx, dz);
  if (dist < 1e-4) return true;
  const samples = Math.max(2, Math.ceil(dist / 0.10));
  for (let i = 1; i <= samples; i += 1) {
    const t = i / samples;
    if (isPointBlocked(ax + dx * t, az + dz * t, radius, obstacles)) {
      return false;
    }
  }
  return true;
}

function buildNavGrid(obstacles = OBSTACLES) {
  const cols = Math.floor((FLOOR_BOUNDS.maxX - FLOOR_BOUNDS.minX) / GRID_STEP) + 1;
  const rows = Math.floor((FLOOR_BOUNDS.maxZ - FLOOR_BOUNDS.minZ) / GRID_STEP) + 1;
  const blocked = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r += 1) {
    const z = FLOOR_BOUNDS.minZ + r * GRID_STEP;
    for (let c = 0; c < cols; c += 1) {
      const x = FLOOR_BOUNDS.minX + c * GRID_STEP;
      if (isPointBlocked(x, z, AGENT_RADIUS, obstacles)) {
        blocked[r * cols + c] = 1;
      }
    }
  }
  return { cols, rows, blocked };
}

const DEFAULT_NAV_GRID = buildNavGrid();

function toCell(x, z, grid = DEFAULT_NAV_GRID) {
  const c = Math.max(0, Math.min(grid.cols - 1, Math.round((x - FLOOR_BOUNDS.minX) / GRID_STEP)));
  const r = Math.max(0, Math.min(grid.rows - 1, Math.round((z - FLOOR_BOUNDS.minZ) / GRID_STEP)));
  return { c, r };
}

function findNearestFreeCell(cell, grid = DEFAULT_NAV_GRID) {
  const { cols, rows, blocked } = grid;
  if (!blocked[cell.r * cols + cell.c]) return cell;
  for (let rad = 1; rad <= 6; rad += 1) {
    for (let dr = -rad; dr <= rad; dr += 1) {
      for (let dc = -rad; dc <= rad; dc += 1) {
        const nc = cell.c + dc;
        const nr = cell.r + dr;
        if (nc >= 0 && nc < cols && nr >= 0 && nr < rows && !blocked[nr * cols + nc]) {
          return { c: nc, r: nr };
        }
      }
    }
  }
  return cell;
}

export function findPath(startX, startZ, goalX, goalZ, obstacles = OBSTACLES) {
  const grid = obstacles === OBSTACLES ? DEFAULT_NAV_GRID : buildNavGrid(obstacles);
  const startSafe = pushOutOfObstacles(startX, startZ, AGENT_RADIUS, obstacles);
  const goalSafe = pushOutOfObstacles(goalX, goalZ, AGENT_RADIUS, obstacles);

  if (hasLineOfSight(startSafe.x, startSafe.z, goalSafe.x, goalSafe.z, AGENT_RADIUS, obstacles)) {
    return [{ x: goalSafe.x, z: goalSafe.z }];
  }

  const startCell = findNearestFreeCell(toCell(startSafe.x, startSafe.z, grid), grid);
  const goalCell = findNearestFreeCell(toCell(goalSafe.x, goalSafe.z, grid), grid);
  const { cols, rows, blocked } = grid;
  const total = cols * rows;

  const gScore = new Float32Array(total).fill(Infinity);
  const fScore = new Float32Array(total).fill(Infinity);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);

  const startIdx = startCell.r * cols + startCell.c;
  const goalIdx = goalCell.r * cols + goalCell.c;
  gScore[startIdx] = 0;
  fScore[startIdx] = Math.hypot(goalCell.c - startCell.c, goalCell.r - startCell.r);

  const open = [startIdx];
  const dirs = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, Math.SQRT2],
    [1, -1, Math.SQRT2],
    [-1, 1, Math.SQRT2],
    [-1, -1, Math.SQRT2],
  ];

  let found = false;
  while (open.length > 0) {
    let bestPos = 0;
    for (let i = 1; i < open.length; i += 1) {
      if (fScore[open[i]] < fScore[open[bestPos]]) bestPos = i;
    }
    const curr = open.splice(bestPos, 1)[0];
    if (curr === goalIdx) {
      found = true;
      break;
    }
    closed[curr] = 1;
    const cr = Math.floor(curr / cols);
    const cc = curr % cols;

    for (const [dc, dr, stepCost] of dirs) {
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
      const nIdx = nr * cols + nc;
      if (blocked[nIdx] || closed[nIdx]) continue;
      if (dc !== 0 && dr !== 0) {
        if (blocked[cr * cols + nc] || blocked[nr * cols + cc]) continue;
      }

      const tentativeG = gScore[curr] + stepCost;
      if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = curr;
        gScore[nIdx] = tentativeG;
        fScore[nIdx] = tentativeG + Math.hypot(goalCell.c - nc, goalCell.r - nr);
        if (!open.includes(nIdx)) open.push(nIdx);
      }
    }
  }

  if (!found) {
    return [{ x: goalSafe.x, z: goalSafe.z }];
  }

  const rawPoints = [];
  let trace = goalIdx;
  while (trace !== -1 && trace !== startIdx) {
    const tr = Math.floor(trace / cols);
    const tc = trace % cols;
    rawPoints.push({
      x: FLOOR_BOUNDS.minX + tc * GRID_STEP,
      z: FLOOR_BOUNDS.minZ + tr * GRID_STEP,
    });
    trace = cameFrom[trace];
  }
  rawPoints.reverse();
  if (rawPoints.length > 0) {
    rawPoints[rawPoints.length - 1] = { x: goalSafe.x, z: goalSafe.z };
  } else {
    rawPoints.push({ x: goalSafe.x, z: goalSafe.z });
  }

  const smoothed = [];
  let anchor = { x: startSafe.x, z: startSafe.z };
  let idx = 0;
  while (idx < rawPoints.length) {
    let furthest = idx;
    for (let j = rawPoints.length - 1; j > idx; j -= 1) {
      if (hasLineOfSight(anchor.x, anchor.z, rawPoints[j].x, rawPoints[j].z, AGENT_RADIUS, obstacles)) {
        furthest = j;
        break;
      }
    }
    smoothed.push(rawPoints[furthest]);
    anchor = rawPoints[furthest];
    idx = furthest + 1;
  }

  return smoothed;
}

function getSlotCoords(stationId, slotIndex = 0, avoidAgents = []) {
  const st = STATIONS[stationId] || STATIONS.desk_ops;
  const candidates = [{ x: st.x, z: st.z }];
  for (let k = 1; k <= 8; k += 1) {
    const angle = (k - 1) * ((Math.PI * 2) / 8) + 0.4;
    const rad = k <= 4 ? 0.64 : 0.92;
    candidates.push({
      x: st.x + Math.cos(angle) * rad,
      z: st.z + Math.sin(angle) * rad,
    });
  }

  for (let idx = slotIndex; idx < candidates.length + slotIndex; idx += 1) {
    const raw = candidates[idx % candidates.length];
    const safe = pushOutOfObstacles(raw.x, raw.z, AGENT_RADIUS, OBSTACLES);
    const crowded = avoidAgents.some(
      (a) => Math.hypot(a.x - safe.x, a.z - safe.z) < AGENT_PERSONAL_SPACE + 0.08
    );
    if (!crowded) return safe;
  }
  const fallback = candidates[slotIndex % candidates.length];
  return pushOutOfObstacles(fallback.x, fallback.z, AGENT_RADIUS, OBSTACLES);
}

export function createInitialAgents(configAgents = []) {
  const placed = [];
  return configAgents.map((cfg, idx) => {
    const st = STATIONS[cfg.station] || STATIONS.desk_ops;
    const sameStation = placed.filter((a) => a.station === st.id).length;
    const pos = getSlotCoords(st.id, sameStation, placed);
    const created = {
      id: cfg.id,
      code: cfg.code || `AGT-0${idx + 1}`,
      name: cfg.name,
      role: cfg.role,
      department: cfg.department || st.department || 'ops',
      modelUrl: cfg.modelUrl,
      accent: cfg.accent || '#d97706',
      station: st.id,
      targetStation: st.id,
      moving: false,
      seated: false,
      x: pos.x,
      z: pos.z,
      targetX: pos.x,
      targetZ: pos.z,
      facing: st.facing,
      state: st.state,
      statusText: st.statusText,
      task: cfg.task || 'Active workspace loop',
      waypoints: [],
      idleTimer: 4.5 + idx * 1.7,
    };
    placed.push(created);
    return created;
  });
}

export function assignAgentStation(agent, stationId, allAgents = []) {
  const st = STATIONS[stationId] || STATIONS.desk_ops;
  const others = allAgents.filter((a) => a.id !== agent.id);
  const othersAtStation = others.filter(
    (a) => a.targetStation === st.id || a.station === st.id
  ).length;
  const dest = getSlotCoords(st.id, othersAtStation, others);
  const path = findPath(agent.x, agent.z, dest.x, dest.z, OBSTACLES);
  const finalPoint = path[path.length - 1] || dest;

  return {
    ...agent,
    targetStation: st.id,
    moving: true,
    targetX: finalPoint.x,
    targetZ: finalPoint.z,
    waypoints: path,
    state: 'walking',
    statusText: `-> ${st.label.toUpperCase()}`,
    idleTimer: 7 + Math.random() * 5,
  };
}

function getDeptStations(deptId) {
  return Object.keys(STATIONS).filter((k) => STATIONS[k].department === deptId);
}

export function tickSimulation(agents, dt, elapsedOrOptions = {}, maybeOptions = {}) {
  const opts =
    typeof elapsedOrOptions === 'object' && elapsedOrOptions !== null
      ? elapsedOrOptions
      : maybeOptions || {};
  const { paused = false, autoRoam = true } = opts;
  const stepDt = Math.min(dt, 0.1);
  if (paused || stepDt <= 0) return agents;

  const updated = agents.map((agent, idx) => {
    const next = {
      ...agent,
      waypoints: Array.isArray(agent.waypoints) ? [...agent.waypoints] : [],
    };
    const st = STATIONS[next.targetStation || next.station] || STATIONS.desk_ops;

    if (next.state === 'walking' || next.moving) {
      if (next.waypoints.length === 0) {
        const dest = pushOutOfObstacles(next.targetX, next.targetZ, AGENT_RADIUS, OBSTACLES);
        next.waypoints = findPath(next.x, next.z, dest.x, dest.z, OBSTACLES);
      }

      const wp = next.waypoints[0] || { x: next.targetX, z: next.targetZ };
      const dx = wp.x - next.x;
      const dz = wp.z - next.z;
      const dist = Math.hypot(dx, dz);
      const isFinalWp = next.waypoints.length <= 1;

      if (dist < (isFinalWp ? 0.12 : 0.14)) {
        next.waypoints.shift();
        if (next.waypoints.length === 0) {
          const snapped = pushOutOfObstacles(wp.x, wp.z, AGENT_RADIUS, OBSTACLES);
          next.x = snapped.x;
          next.z = snapped.z;
          next.station = st.id;
          next.targetStation = st.id;
          next.moving = false;
          next.facing = st.facing;
          next.state = st.state;
          next.statusText = st.statusText;
          next.idleTimer = 6.5 + (idx % 4) * 2.2;
        }
      } else {
        let dirX = dx / dist;
        let dirZ = dz / dist;

        const repulseScale = isFinalWp && dist < 0.45 ? 0.25 : 0.72;
        for (const other of agents) {
          if (other.id === next.id) continue;
          const odx = next.x - other.x;
          const odz = next.z - other.z;
          const oDist = Math.hypot(odx, odz);
          if (oDist > 0.001 && oDist < AGENT_PERSONAL_SPACE * 1.45) {
            const strength = (1 - oDist / (AGENT_PERSONAL_SPACE * 1.45)) * repulseScale;
            dirX += (odx / oDist) * strength;
            dirZ += (odz / oDist) * strength;
          }
        }

        const dirLen = Math.hypot(dirX, dirZ) || 1;
        dirX /= dirLen;
        dirZ /= dirLen;

        const moveDist = Math.min(dist, AGENT_SPEED * stepDt);
        const safePos = pushOutOfObstacles(
          next.x + dirX * moveDist,
          next.z + dirZ * moveDist,
          AGENT_RADIUS,
          OBSTACLES
        );
        next.x = safePos.x;
        next.z = safePos.z;
        next.facing = Math.atan2(dirX, dirZ);
      }
    } else {
      const safePos = pushOutOfObstacles(next.x, next.z, AGENT_RADIUS, OBSTACLES);
      next.x = safePos.x;
      next.z = safePos.z;

      if (autoRoam) {
        next.idleTimer -= stepDt;
        if (next.idleTimer <= 0) {
          const ownStations = getDeptStations(next.department);
          const crossStations = ['coffee_bar', 'center_hub', 'server_cluster', 'board_rnd', 'board_ops'];
          const pool = Math.random() < 0.72 ? ownStations : crossStations;
          const nextStation = pool[Math.floor(Math.random() * pool.length)] || next.station;
          return assignAgentStation(next, nextStation, agents);
        }
      }
    }

    return next;
  });

  // Resolve mutual body overlaps cleanly without pushing into walls/desks
  for (let pass = 0; pass < 3; pass += 1) {
    for (let i = 0; i < updated.length; i += 1) {
      for (let j = i + 1; j < updated.length; j += 1) {
        const a = updated[i];
        const b = updated[j];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.0001 && dist < AGENT_PERSONAL_SPACE) {
          const gap = AGENT_PERSONAL_SPACE - dist + 0.004;
          const nx = dx / dist;
          const nz = dz / dist;
          const safeA = pushOutOfObstacles(a.x - nx * (gap * 0.5), a.z - nz * (gap * 0.5), AGENT_RADIUS, OBSTACLES);
          const safeB = pushOutOfObstacles(b.x + nx * (gap * 0.5), b.z + nz * (gap * 0.5), AGENT_RADIUS, OBSTACLES);
          a.x = safeA.x;
          a.z = safeA.z;
          b.x = safeB.x;
          b.z = safeB.z;
        }
      }
    }
  }

  return updated;
}

export function applyScenarioStep(agents, step) {
  return agents.map((agent) => {
    if (agent.id !== step.agentId) return agent;
    const assigned = assignAgentStation(agent, step.station, agents);
    return {
      ...assigned,
      statusText: step.statusText || assigned.statusText,
      task: step.task || agent.task,
    };
  });
}
