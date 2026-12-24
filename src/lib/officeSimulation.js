export const AGENT_RADIUS = 0.21;
export const AGENT_PERSONAL_SPACE = 0.46;

export const FLOOR_BOUNDS = {
  xMin: -2.75,
  xMax: 2.75,
  zMin: -2.75,
  zMax: 2.75,
};

// Physical furniture & architecture footprints matching scripts/generate_models.py
export const OBSTACLES = [
  { id: 'desk_1', label: 'Desk 1', xMin: -1.61, xMax: -0.03, zMin: 0.39, zMax: 1.17 },
  { id: 'desk_2', label: 'Desk 2', xMin: -1.04, xMax: 0.54, zMin: -0.97, zMax: -0.19 },
  { id: 'desk_2_stool', label: 'Desk 2 Stool', xMin: -0.56, xMax: -0.14, zMin: -0.17, zMax: 0.25 },
  { id: 'server_cabinet', label: 'Server Rack', xMin: -2.40, xMax: -1.64, zMin: -2.95, zMax: -2.29 },
  { id: 'left_zone', label: 'Stairs & Planters', xMin: -3.05, xMax: -2.28, zMin: -2.48, zMax: 1.93 },
  { id: 'front_pot', label: 'Front Planter', xMin: -2.95, xMax: -2.42, zMin: 2.38, zMax: 2.86 },
];

export const STATIONS = {
  desk_1: { id: 'desk_1', label: 'STATION 01', x: -0.92, z: 1.40, facing: Math.PI },
  desk_2: { id: 'desk_2', label: 'STATION 02', x: 0.14, z: 0.06, facing: Math.PI },
  server_rack: { id: 'server_rack', label: 'SERVER NODE', x: -1.85, z: -1.95, facing: Math.PI },
  showcase_left: { id: 'showcase_left', label: 'SHOWCASE L', x: 0.38, z: -2.18, facing: Math.PI * 0.92 },
  showcase_right: { id: 'showcase_right', label: 'SHOWCASE R', x: 1.08, z: -2.10, facing: Math.PI * 1.08 },
  floor_walk: { id: 'floor_walk', label: 'MOBILE / FLOOR', x: 0.65, z: 1.55, facing: Math.PI * 0.18 },
  coffee_corner: { id: 'coffee_corner', label: 'STAIRS / PLANTER', x: -1.95, z: 1.95, facing: -Math.PI * 0.25 },
  center_hub: { id: 'center_hub', label: 'FLOOR HUB', x: 1.15, z: 0.75, facing: -Math.PI * 0.35 },
};

export const DEMO_SCENARIOS = [
  {
    id: 'release-sync',
    title: 'Sync GitHub Release -> Telegram',
    durationSec: 12,
    steps: [
      {
        atSec: 0,
        agentId: 'agent_01',
        station: 'desk_1',
        state: 'typing',
        statusText: 'STATION 01 / TYPING',
        task: 'Fetching latest GitHub release tags & star deltas',
        log: 'AGENT_01 // ANALYST started GitHub collector sweep',
      },
      {
        atSec: 2,
        agentId: 'agent_02',
        station: 'server_rack',
        state: 'inspecting',
        statusText: 'SERVER / AUDITING',
        task: 'Writing D1 snapshot to synapse-dashboard',
        log: 'AGENT_02 // RUNNER synced 4 projects to Cloudflare D1',
      },
      {
        atSec: 5,
        agentId: 'agent_03',
        station: 'showcase_left',
        state: 'collab',
        statusText: 'SHOWCASE / COLLAB',
        task: 'Updating Showcase Wall metrics & release card',
        log: 'AGENT_03 // ARCHITECT refreshed 3D showcase telemetry',
      },
      {
        atSec: 8,
        agentId: 'agent_04',
        station: 'showcase_right',
        state: 'collab',
        statusText: 'SHOWCASE / COLLAB',
        task: 'Publishing digest & deep-link to @aidevsecopsbot',
        log: 'AGENT_04 // SYNTH pushed release card to Telegram gate',
      },
    ],
  },
  {
    id: 'autonomous-pr',
    title: 'Autonomous Bugfix & QA Cycle',
    durationSec: 12,
    steps: [
      {
        atSec: 0,
        agentId: 'agent_03',
        station: 'desk_2',
        state: 'typing',
        statusText: 'STATION 02 / PATCHING',
        task: 'Drafting architecture patch for worker route',
        log: 'AGENT_03 // ARCHITECT opened patch branch fix/cors-cache',
      },
      {
        atSec: 3,
        agentId: 'agent_02',
        station: 'floor_walk',
        state: 'walking',
        statusText: 'MOBILE / TABLET',
        task: 'Running automated node --test suite',
        log: 'AGENT_02 // RUNNER passed unit test assertions',
      },
      {
        atSec: 6,
        agentId: 'agent_01',
        station: 'desk_1',
        state: 'typing',
        statusText: 'STATION 01 / TYPING',
        task: 'Verifying latency & error budget on edge node',
        log: 'AGENT_01 // ANALYST confirmed 12ms p95 edge latency',
      },
      {
        atSec: 9,
        agentId: 'agent_04',
        station: 'center_hub',
        state: 'walking',
        statusText: 'ARCHIVE / LABNOTES',
        task: 'Archiving devlog summary to labnotes.xyz',
        log: 'AGENT_04 // SYNTH queued labnotes.xyz devlog entry',
      },
    ],
  },
];

const PATROL_ROUTES = {
  // Keep Analyst seated at Desk 1 like the reference render unless dispatched
  agent_01: ['desk_1'],
  agent_02: ['floor_walk', 'center_hub', 'server_rack', 'coffee_corner'],
  agent_03: ['showcase_left', 'desk_2'],
  agent_04: ['showcase_right', 'center_hub'],
};

const STATION_TASKS = {
  desk_1: { state: 'typing', statusText: 'STATION 01 / TYPING', task: 'Benchmarking models & repo telemetry' },
  desk_2: { state: 'typing', statusText: 'STATION 02 / TYPING', task: 'Refactoring worker & 3D pipeline' },
  server_rack: { state: 'inspecting', statusText: 'SERVER / AUDITING', task: 'Checking Cloudflare D1 & edge health' },
  showcase_left: { state: 'collab', statusText: 'SHOWCASE / COLLAB', task: 'Syncing Showcase Wall project metrics' },
  showcase_right: { state: 'collab', statusText: 'SHOWCASE / COLLAB', task: 'Updating public links & release notes' },
  floor_walk: { state: 'walking', statusText: 'MOBILE / TABLET', task: 'Verifying Cloudflare Worker heartbeats' },
  coffee_corner: { state: 'idle', statusText: 'STAIRS / STANDBY', task: 'Short espresso & context compact break' },
  center_hub: { state: 'walking', statusText: 'FLOOR / TRANSIT', task: 'Carrying architecture brief across lab' },
};

const GRID_MIN = -2.66;
const GRID_STEP = 0.14;
const GRID_COUNT = 39; // -2.66 .. +2.66

function expandBox(box, pad) {
  return {
    xMin: box.xMin - pad,
    xMax: box.xMax + pad,
    zMin: box.zMin - pad,
    zMax: box.zMax + pad,
  };
}

export function isPointInsideBox(x, z, box, eps = 0) {
  return (
    x > box.xMin + eps &&
    x < box.xMax - eps &&
    z > box.zMin + eps &&
    z < box.zMax - eps
  );
}

export function isPointBlocked(x, z, radius = AGENT_RADIUS, obstacles = OBSTACLES) {
  if (
    x < FLOOR_BOUNDS.xMin ||
    x > FLOOR_BOUNDS.xMax ||
    z < FLOOR_BOUNDS.zMin ||
    z > FLOOR_BOUNDS.zMax
  ) {
    return true;
  }
  for (const obs of obstacles) {
    if (isPointInsideBox(x, z, expandBox(obs, radius), 0.001)) {
      return true;
    }
  }
  return false;
}

export function segmentIntersectsBox(x1, z1, x2, z2, box) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  let tMin = 0;
  let tMax = 1;

  const checkAxis = (p0, d, minB, maxB) => {
    if (Math.abs(d) < 1e-8) {
      return p0 > minB && p0 < maxB;
    }
    let t1 = (minB - p0) / d;
    let t2 = (maxB - p0) / d;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    return tMin < tMax;
  };

  if (!checkAxis(x1, dx, box.xMin, box.xMax)) return false;
  if (!checkAxis(z1, dz, box.zMin, box.zMax)) return false;
  return tMin < tMax;
}

function pointToSegmentDistSq(px, pz, x1, z1, x2, z2) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 1e-8) return (px - x1) ** 2 + (pz - z1) ** 2;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / lenSq));
  const projX = x1 + t * dx;
  const projZ = z1 + t * dz;
  return (px - projX) ** 2 + (pz - projZ) ** 2;
}

export function hasLineOfSight(
  x1,
  z1,
  x2,
  z2,
  { radius = AGENT_RADIUS, obstacles = OBSTACLES, blockedPoints = [], blockedRadius = 0.36 } = {}
) {
  const safePad = Math.max(0, radius - 0.008);
  for (const obs of obstacles) {
    if (segmentIntersectsBox(x1, z1, x2, z2, expandBox(obs, safePad))) {
      return false;
    }
  }
  const minDistSq = blockedRadius * blockedRadius;
  for (const bp of blockedPoints) {
    if (pointToSegmentDistSq(bp.x, bp.z, x1, z1, x2, z2) < minDistSq) {
      return false;
    }
  }
  return true;
}

export function pushOutOfObstacles(x, z, radius = AGENT_RADIUS, obstacles = OBSTACLES) {
  let nx = Math.max(FLOOR_BOUNDS.xMin, Math.min(FLOOR_BOUNDS.xMax, x));
  let nz = Math.max(FLOOR_BOUNDS.zMin, Math.min(FLOOR_BOUNDS.zMax, z));

  for (let pass = 0; pass < 3; pass += 1) {
    let pushed = false;
    for (const obs of obstacles) {
      const box = expandBox(obs, radius);
      if (nx > box.xMin && nx < box.xMax && nz > box.zMin && nz < box.zMax) {
        const dLeft = nx - box.xMin;
        const dRight = box.xMax - nx;
        const dTop = nz - box.zMin;
        const dBottom = box.zMax - nz;
        const minPen = Math.min(dLeft, dRight, dTop, dBottom);
        const margin = 0.003;
        if (minPen === dLeft) nx = box.xMin - margin;
        else if (minPen === dRight) nx = box.xMax + margin;
        else if (minPen === dTop) nz = box.zMin - margin;
        else nz = box.zMax + margin;
        pushed = true;
      }
    }
    if (!pushed) break;
  }

  return {
    x: Math.max(FLOOR_BOUNDS.xMin, Math.min(FLOOR_BOUNDS.xMax, nx)),
    z: Math.max(FLOOR_BOUNDS.zMin, Math.min(FLOOR_BOUNDS.zMax, nz)),
  };
}

function gridToWorld(gx, gz) {
  return {
    x: Number((GRID_MIN + gx * GRID_STEP).toFixed(4)),
    z: Number((GRID_MIN + gz * GRID_STEP).toFixed(4)),
  };
}

function worldToGrid(x, z) {
  const gx = Math.max(0, Math.min(GRID_COUNT - 1, Math.round((x - GRID_MIN) / GRID_STEP)));
  const gz = Math.max(0, Math.min(GRID_COUNT - 1, Math.round((z - GRID_MIN) / GRID_STEP)));
  return { gx, gz };
}

export function findPath(
  startX,
  startZ,
  endX,
  endZ,
  { radius = AGENT_RADIUS, obstacles = OBSTACLES, blockedPoints = [], blockedRadius = 0.34 } = {}
) {
  if (hasLineOfSight(startX, startZ, endX, endZ, { radius, obstacles, blockedPoints, blockedRadius })) {
    return [{ x: endX, z: endZ }];
  }

  const walkGrid = new Uint8Array(GRID_COUNT * GRID_COUNT);
  const blockedSq = blockedRadius * blockedRadius;

  for (let gz = 0; gz < GRID_COUNT; gz += 1) {
    for (let gx = 0; gx < GRID_COUNT; gx += 1) {
      const { x, z } = gridToWorld(gx, gz);
      let blocked = isPointBlocked(x, z, radius, obstacles);
      if (!blocked && blockedPoints.length > 0) {
        for (const bp of blockedPoints) {
          if ((x - bp.x) ** 2 + (z - bp.z) ** 2 < blockedSq) {
            blocked = true;
            break;
          }
        }
      }
      walkGrid[gz * GRID_COUNT + gx] = blocked ? 0 : 1;
    }
  }

  const findNearestWalkable = (tx, tz) => {
    const startCell = worldToGrid(tx, tz);
    if (walkGrid[startCell.gz * GRID_COUNT + startCell.gx] === 1) return startCell;
    let best = null;
    let bestDist = Infinity;
    for (let gz = 0; gz < GRID_COUNT; gz += 1) {
      for (let gx = 0; gx < GRID_COUNT; gx += 1) {
        if (walkGrid[gz * GRID_COUNT + gx] === 0) continue;
        const w = gridToWorld(gx, gz);
        const d = (w.x - tx) ** 2 + (w.z - tz) ** 2;
        if (d < bestDist) {
          bestDist = d;
          best = { gx, gz };
        }
      }
    }
    return best || startCell;
  };

  const sCell = findNearestWalkable(startX, startZ);
  const eCell = findNearestWalkable(endX, endZ);
  const startIdx = sCell.gz * GRID_COUNT + sCell.gx;
  const endIdx = eCell.gz * GRID_COUNT + eCell.gx;

  const gScore = new Float32Array(GRID_COUNT * GRID_COUNT).fill(Infinity);
  const fScore = new Float32Array(GRID_COUNT * GRID_COUNT).fill(Infinity);
  const cameFrom = new Int32Array(GRID_COUNT * GRID_COUNT).fill(-1);
  const closed = new Uint8Array(GRID_COUNT * GRID_COUNT);
  const open = [startIdx];

  const heuristic = (aIdx, bIdx) => {
    const ax = aIdx % GRID_COUNT;
    const az = Math.floor(aIdx / GRID_COUNT);
    const bx = bIdx % GRID_COUNT;
    const bz = Math.floor(bIdx / GRID_COUNT);
    return Math.hypot(ax - bx, az - bz);
  };

  gScore[startIdx] = 0;
  fScore[startIdx] = heuristic(startIdx, endIdx);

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
    const current = open.splice(bestPos, 1)[0];
    if (current === endIdx) {
      found = true;
      break;
    }
    closed[current] = 1;

    const cx = current % GRID_COUNT;
    const cz = Math.floor(current / GRID_COUNT);

    for (const [dx, dz, cost] of dirs) {
      const nx = cx + dx;
      const nz = cz + dz;
      if (nx < 0 || nx >= GRID_COUNT || nz < 0 || nz >= GRID_COUNT) continue;
      const nIdx = nz * GRID_COUNT + nx;
      if (closed[nIdx] || walkGrid[nIdx] === 0) continue;

      // Prevent corner cutting on diagonal steps
      if (dx !== 0 && dz !== 0) {
        if (walkGrid[cz * GRID_COUNT + (cx + dx)] === 0 || walkGrid[(cz + dz) * GRID_COUNT + cx] === 0) {
          continue;
        }
      }

      const tentativeG = gScore[current] + cost;
      if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = current;
        gScore[nIdx] = tentativeG;
        fScore[nIdx] = tentativeG + heuristic(nIdx, endIdx);
        if (!open.includes(nIdx)) open.push(nIdx);
      }
    }
  }

  if (!found) {
    return [{ x: endX, z: endZ }];
  }

  const rawPoints = [];
  let cur = endIdx;
  while (cur !== -1) {
    const gx = cur % GRID_COUNT;
    const gz = Math.floor(cur / GRID_COUNT);
    rawPoints.push(gridToWorld(gx, gz));
    cur = cameFrom[cur];
  }
  rawPoints.reverse();
  rawPoints.push({ x: endX, z: endZ });

  // String pulling to keep paths crisp & smooth around desk corners
  const smoothed = [];
  let anchor = { x: startX, z: startZ };
  let idx = 0;
  while (idx < rawPoints.length) {
    let furthest = idx;
    for (let look = rawPoints.length - 1; look > idx; look -= 1) {
      if (
        hasLineOfSight(anchor.x, anchor.z, rawPoints[look].x, rawPoints[look].z, {
          radius,
          obstacles,
          blockedPoints,
          blockedRadius,
        })
      ) {
        furthest = look;
        break;
      }
    }
    smoothed.push(rawPoints[furthest]);
    anchor = rawPoints[furthest];
    idx = furthest + 1;
  }

  return smoothed.length > 0 ? smoothed : [{ x: endX, z: endZ }];
}

function getBlockedAgentPoints(agents, selfId, targetStationPos) {
  const pts = agents
    .filter((other) => {
      if (other.id === selfId) return false;
      const nearTarget = Math.hypot(other.x - targetStationPos.x, other.z - targetStationPos.z) < 0.35;
      return !nearTarget && (other.seated || !other.moving);
    })
    .map((other) => ({ x: other.x, z: other.z }));

  // Treat Desk 1 chair as obstacle for transit agents unless going to Desk 1
  const desk1Chair = STATIONS.desk_1;
  if (Math.hypot(desk1Chair.x - targetStationPos.x, desk1Chair.z - targetStationPos.z) > 0.35) {
    pts.push({ x: desk1Chair.x, z: desk1Chair.z });
  }
  return pts;
}

export function createInitialAgents(configAgents = []) {
  return configAgents.map((agent, index) => {
    const station = STATIONS[agent.station] || STATIONS.center_hub;
    const safe = pushOutOfObstacles(station.x, station.z);
    return {
      ...agent,
      station: station.id,
      targetStation: station.id,
      x: safe.x,
      z: safe.z,
      facing: station.facing,
      moving: false,
      waypoints: [],
      routeIndex: 0,
      nextSwitchAt: 6 + index * 3.5,
    };
  });
}

export function assignAgentStation(agent, stationId, allAgents = []) {
  const target = STATIONS[stationId] || STATIONS.center_hub;
  const preset = STATION_TASKS[target.id] || { state: 'walking', statusText: 'ACTIVE', task: 'Working in lab' };
  const distance = Math.hypot(target.x - agent.x, target.z - agent.z);
  const blockedPoints = getBlockedAgentPoints(allAgents, agent.id, target);
  const waypoints = distance > 0.08
    ? findPath(agent.x, agent.z, target.x, target.z, { blockedPoints })
    : [];

  return {
    ...agent,
    targetStation: target.id,
    waypoints,
    moving: distance > 0.08,
    state: distance > 0.08 ? 'walking' : preset.state,
    pendingState: preset.state,
    statusText: preset.statusText,
    task: preset.task,
  };
}

export function tickSimulation(agents, dt, elapsedSec, { autoRoam = true } = {}) {
  const speed = 0.92;
  const stepped = agents.map((agent) => {
    let next = { ...agent };

    if (autoRoam && !next.moving && !next.seated && elapsedSec >= (next.nextSwitchAt ?? 8)) {
      const route = PATROL_ROUTES[next.id] || Object.keys(STATIONS);
      if (route.length > 1) {
        const nextRouteIdx = ((next.routeIndex ?? 0) + 1) % route.length;
        const candidateStation = route[nextRouteIdx];
        next = assignAgentStation(next, candidateStation, agents);
        next.routeIndex = nextRouteIdx;
        next.nextSwitchAt = elapsedSec + 9 + nextRouteIdx * 2.2;
      }
    }

    const target = STATIONS[next.targetStation] || STATIONS.center_hub;
    const totalDistToTarget = Math.hypot(target.x - next.x, target.z - next.z);

    if (totalDistToTarget > 0.06) {
      let waypoints = Array.isArray(next.waypoints) && next.waypoints.length > 0
        ? next.waypoints.map((w) => ({ ...w }))
        : findPath(next.x, next.z, target.x, target.z, {
            blockedPoints: getBlockedAgentPoints(agents, next.id, target),
          });

      while (waypoints.length > 1 && Math.hypot(waypoints[0].x - next.x, waypoints[0].z - next.z) < 0.07) {
        waypoints.shift();
      }

      const wp = waypoints[0] || target;
      const dx = wp.x - next.x;
      const dz = wp.z - next.z;
      const wpDist = Math.hypot(dx, dz);

      if (wpDist > 1e-4) {
        let dirX = dx / wpDist;
        let dirZ = dz / wpDist;

        // Local collision avoidance steering around nearby colleagues (softened near target arrival)
        const arrivalEase = totalDistToTarget < 0.4 ? Math.max(0.15, totalDistToTarget / 0.4) : 1;
        for (const other of agents) {
          if (other.id === next.id) continue;
          const ox = next.x - other.x;
          const oz = next.z - other.z;
          const distOther = Math.hypot(ox, oz);
          if (distOther > 0.01 && distOther < 0.68) {
            const awayWeight = ((0.68 - distOther) / 0.68) * 0.72 * arrivalEase;
            dirX += (ox / distOther) * awayWeight;
            dirZ += (oz / distOther) * awayWeight;
          }
        }

        const dirLen = Math.hypot(dirX, dirZ) || 1;
        dirX /= dirLen;
        dirZ /= dirLen;

        const step = Math.min(wpDist, speed * dt);
        const candidate = pushOutOfObstacles(next.x + dirX * step, next.z + dirZ * step);
        const movedDx = candidate.x - next.x;
        const movedDz = candidate.z - next.z;

        next.x = candidate.x;
        next.z = candidate.z;
        if (Math.hypot(movedDx, movedDz) > 1e-4) {
          next.facing = Math.atan2(movedDx, movedDz);
        } else {
          // If slid against wall/desk edge, recalculate clean A* detour
          waypoints = findPath(next.x, next.z, target.x, target.z, {
            blockedPoints: getBlockedAgentPoints(agents, next.id, target),
          });
        }
      }

      if (waypoints.length > 0 && Math.hypot(waypoints[0].x - next.x, waypoints[0].z - next.z) <= 0.07) {
        waypoints.shift();
      }

      next.waypoints = waypoints;
      next.moving = Math.hypot(target.x - next.x, target.z - next.z) > 0.06;
      next.state = next.moving ? 'walking' : next.pendingState || 'idle';
    } else {
      const snapped = pushOutOfObstacles(target.x, target.z);
      next.x = snapped.x;
      next.z = snapped.z;
      next.facing = target.facing;
      next.moving = false;
      next.waypoints = [];
      next.station = target.id;
      if (next.pendingState) {
        next.state = next.pendingState;
        delete next.pendingState;
      } else if (next.state === 'walking') {
        next.state = (STATION_TASKS[target.id] && STATION_TASKS[target.id].state) || 'idle';
      }
    }

    return next;
  });

  // Rigid agent-to-agent personal space separation while never pushing into furniture
  for (let i = 0; i < stepped.length; i += 1) {
    for (let j = i + 1; j < stepped.length; j += 1) {
      const a = stepped[i];
      const b = stepped[j];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.001 && dist < AGENT_PERSONAL_SPACE) {
        const overlap = AGENT_PERSONAL_SPACE - dist;
        const nx = dx / dist;
        const nz = dz / dist;
        if (a.seated && !b.seated) {
          const safeB = pushOutOfObstacles(b.x + nx * overlap, b.z + nz * overlap);
          b.x = safeB.x;
          b.z = safeB.z;
        } else if (b.seated && !a.seated) {
          const safeA = pushOutOfObstacles(a.x - nx * overlap, a.z - nz * overlap);
          a.x = safeA.x;
          a.z = safeA.z;
        } else if (!a.seated && !b.seated && (a.moving || b.moving)) {
          const half = overlap * 0.5;
          const safeA = pushOutOfObstacles(a.x - nx * half, a.z - nz * half);
          const safeB = pushOutOfObstacles(b.x + nx * half, b.z + nz * half);
          a.x = safeA.x;
          a.z = safeA.z;
          b.x = safeB.x;
          b.z = safeB.z;
        }
      }
    }
  }

  return stepped;
}

export function applyScenarioStep(agents, step) {
  return agents.map((agent) => {
    if (agent.id !== step.agentId) return agent;
    const updated = assignAgentStation(agent, step.station, agents);
    return {
      ...updated,
      pendingState: step.state,
      statusText: step.statusText || updated.statusText,
      task: step.task,
    };
  });
}
