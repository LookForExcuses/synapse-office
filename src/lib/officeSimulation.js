import {
  DEFAULT_OFFICE_LAYOUT,
  FLOOR_BOUNDS,
  compileOfficeLayout,
} from './officeLayout.js';

export const AGENT_RADIUS = 0.21;
export const AGENT_PERSONAL_SPACE = 0.48;
export const AGENT_SPEED = 1.65;
export const GRID_STEP = 0.24;

export { FLOOR_BOUNDS, compileOfficeLayout };

const DEFAULT_COMPILED = compileOfficeLayout(DEFAULT_OFFICE_LAYOUT);
export const OBSTACLES = DEFAULT_COMPILED.obstacles;
export const STATIONS = DEFAULT_COMPILED.stations;

export const DEPARTMENTS = {
  all: {
    id: 'all',
    code: 'КАМПУС // 5 ЗОН',
    label: 'Весь кампус',
    cameraTarget: [1.9, 0.65, 0.15],
    cameraPos: [22.0, 15.6, 21.0],
    frustum: 12.2,
  },
  rnd: {
    id: 'rnd',
    code: '01 // R&D И OSS',
    label: 'R&D / OSS',
    cameraTarget: [-2.85, 0.85, -2.95],
    cameraPos: [5.5, 7.6, 5.5],
    frustum: 4.4,
  },
  content: {
    id: 'content',
    code: '02 // КОНТЕНТ И МЕДИА',
    label: 'Контент',
    cameraTarget: [2.95, 0.85, -2.95],
    cameraPos: [10.8, 7.6, 5.2],
    frustum: 4.4,
  },
  bots: {
    id: 'bots',
    code: '03 // TG-БОТЫ',
    label: 'TG-боты',
    cameraTarget: [-2.95, 0.85, 2.85],
    cameraPos: [5.4, 7.6, 11.0],
    frustum: 4.4,
  },
  ops: {
    id: 'ops',
    code: '04 // ВЫРУЧКА И OPS',
    label: 'Выручка',
    cameraTarget: [2.95, 0.85, 2.85],
    cameraPos: [11.2, 7.6, 11.2],
    frustum: 4.4,
  },
  terrace: {
    id: 'terrace',
    code: '05 // АТРИУМ И ТЕРРАСА',
    label: 'Атриум',
    cameraTarget: [8.05, 0.85, 0.0],
    cameraPos: [17.0, 9.2, 10.5],
    frustum: 5.4,
  },
};

const DEPT_ROUTINE_TASKS = {
  rnd: [
    'Код-ревью и оптимизация WebGL сцены',
    'Сборка релиза и прогон автотестов',
    'Рефакторинг модулей и подготовка PR',
  ],
  content: [
    'Монтаж Shorts и настройка субтитров',
    'Подготовка обложки 4:3 и публикации',
    'Анализ удержания зрителей в YouTube Studio',
  ],
  bots: [
    'Настройка сценариев воронки @aidevsecopsbot',
    'Оптимизация LLM-ответов и кэширования',
    'Модерация и проверка платежей Stars',
  ],
  ops: [
    'Сверка выручки, лидов и конверсий 30д',
    'Проверка латентности Cloudflare D1 и API',
    'Разбор алертов и логов продакшна',
  ],
};

export const DEMO_SCENARIOS = [
  {
    id: 'cross_dept_release',
    title: 'Релиз и синхронизация отделов',
    durationSec: 5.0,
    steps: [
      {
        atSec: 0,
        agentId: 'agent_03',
        station: 'board_rnd',
        statusText: 'R&D / РЕЛИЗ',
        task: 'Тегирование релиза на стенде R&D',
        log: 'Kira подошла к стенду R&D для релиза',
      },
      {
        atSec: 1.1,
        agentId: 'agent_02',
        station: 'board_content',
        statusText: 'КОНТЕНТ / АНОНС',
        task: 'Переход в студию для подготовки анонса',
        log: 'Alex прошёл в Контент-зону к стенду',
      },
      {
        atSec: 2.2,
        agentId: 'agent_06',
        station: 'ws_bots_1',
        statusText: 'БОТЫ / ВОРОНКА',
        task: 'Обновление диплинков @aidevsecopsbot',
        log: 'Nora обновила ссылки в боте',
      },
      {
        atSec: 3.3,
        agentId: 'agent_01',
        station: 'board_ops',
        statusText: 'OPS / МЕТРИКИ',
        task: 'Проверка конверсии после запуска',
        log: 'Leo проверил дашборд выручки',
      },
    ],
  },
  {
    id: 'all_hands_sync',
    title: 'Планёрка в переговорной и кластер',
    durationSec: 4.0,
    steps: [
      {
        atSec: 0,
        agentId: 'agent_05',
        station: 'coffee_bar',
        statusText: 'КОФЕ-БРЕЙК',
        task: 'Кофе перед командным созвоном',
        log: 'Mark пошёл к кофе-бару за эспрессо',
      },
      {
        atSec: 0.9,
        agentId: 'agent_08',
        station: 'server_cluster',
        statusText: 'OPS / КЛАСТЕР',
        task: 'Проверка серверов и базы данных D1',
        log: 'Dan диагностирует серверные стойки',
      },
      {
        atSec: 1.8,
        agentId: 'agent_07',
        station: 'meeting_bots',
        statusText: 'ПЕРЕГОВОРНАЯ',
        task: 'Синк по задачам в переговорной',
        log: 'Vega села в переговорной зоне',
      },
    ],
  },
  {
    id: 'demo_day_atrium',
    title: 'Demo Day, подкаст и пинг-понг в Атриуме',
    durationSec: 5.0,
    steps: [
      {
        atSec: 0,
        agentId: 'agent_03',
        station: 'stage_atrium',
        statusText: 'DEMO DAY / СЦЕНА',
        task: 'Презентация нового релиза на Demo-сцене',
        log: 'Kira вышла на Demo-сцену Атриума',
      },
      {
        atSec: 1.0,
        agentId: 'agent_04',
        station: 'podcast_atrium',
        statusText: 'ON AIR / ПОДКАСТ',
        task: 'Запись выпуска о локальных LLM в студии',
        log: 'Eva включила микрофоны в ON AIR подкаст-зоне',
      },
      {
        atSec: 2.0,
        agentId: 'agent_05',
        station: 'pingpong_terrace',
        statusText: 'ПИНГ-ПОНГ',
        task: 'Матч в пинг-понг в зоне отдыха',
        log: 'Mark начал партию в пинг-понг на террасе',
      },
      {
        atSec: 3.0,
        agentId: 'agent_06',
        station: 'arcade_terrace',
        statusText: 'АРКАДА / ЧИЛЛ',
        task: 'Тестирование мини-игры на аркадном киоске',
        log: 'Nora тестирует AI-аркаду на террасе',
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

export function buildNavGrid(obstacles = OBSTACLES) {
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

const DEFAULT_NAV_GRID = buildNavGrid(OBSTACLES);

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

export function findPath(startX, startZ, goalX, goalZ, obstacles = OBSTACLES, navGrid = null) {
  const grid = navGrid || (obstacles === OBSTACLES ? DEFAULT_NAV_GRID : buildNavGrid(obstacles));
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

function resolveStationFallback(stationId, stations = STATIONS) {
  if (stations[stationId]) return stations[stationId];
  const firstDesk = Object.values(stations).find((s) => s.kind === 'desk');
  return firstDesk || Object.values(stations)[0];
}

function getSlotCoords(stationId, slotIndex = 0, avoidAgents = [], stations = STATIONS, obstacles = OBSTACLES) {
  const st = resolveStationFallback(stationId, stations);
  if (st.isSeated && slotIndex === 0) {
    return {
      x: st.seatX ?? st.x,
      z: st.seatZ ?? st.z,
      approachX: st.x,
      approachZ: st.z,
    };
  }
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
    const safe = pushOutOfObstacles(raw.x, raw.z, AGENT_RADIUS, obstacles);
    const crowded = avoidAgents.some(
      (a) => Math.hypot(a.x - safe.x, a.z - safe.z) < AGENT_PERSONAL_SPACE + 0.08
    );
    if (!crowded) return { ...safe, approachX: safe.x, approachZ: safe.z };
  }
  const fallback = candidates[slotIndex % candidates.length];
  const safe = pushOutOfObstacles(fallback.x, fallback.z, AGENT_RADIUS, obstacles);
  return { ...safe, approachX: safe.x, approachZ: safe.z };
}

export function createInitialAgents(configAgents = [], layoutEnv = DEFAULT_COMPILED) {
  const stations = layoutEnv?.stations || STATIONS;
  const obstacles = layoutEnv?.obstacles || OBSTACLES;
  const placed = [];

  return configAgents.map((cfg, idx) => {
    const st = resolveStationFallback(cfg.station, stations);
    const sameStation = placed.filter((a) => a.station === st.id).length;
    const pos = getSlotCoords(st.id, sameStation, placed, stations, obstacles);
    const isSeated = Boolean(st.isSeated && sameStation === 0);

    const created = {
      id: cfg.id,
      code: cfg.code || `AGT-0${idx + 1}`,
      name: cfg.name,
      role: cfg.role,
      department: cfg.department || st.department || 'ops',
      modelUrl: cfg.modelUrl,
      accent: cfg.accent || '#d97706',
      homeStation: st.id,
      station: st.id,
      targetStation: st.id,
      moving: false,
      seated: isSeated,
      x: isSeated ? pos.x : pushOutOfObstacles(pos.x, pos.z, AGENT_RADIUS, obstacles).x,
      z: isSeated ? pos.z : pushOutOfObstacles(pos.x, pos.z, AGENT_RADIUS, obstacles).z,
      targetX: st.x,
      targetZ: st.z,
      seatX: st.seatX ?? st.x,
      seatZ: st.seatZ ?? st.z,
      facing: st.facing,
      state: isSeated && st.kind === 'desk' ? 'typing' : st.state,
      statusText: isSeated ? st.statusText : st.statusText,
      task: cfg.task || DEPT_ROUTINE_TASKS[cfg.department || 'rnd'][0],
      taskProgress: 18 + ((idx * 17) % 60),
      taskDurationSec: 18 + (idx % 3) * 4,
      taskAssignedByUser: false,
      completedTasks: idx + 1,
      waypoints: [],
      idleTimer: 10 + idx * 2.5,
    };
    placed.push(created);
    return created;
  });
}

export function assignAgentStation(agent, stationId, allAgents = [], layoutEnv = DEFAULT_COMPILED) {
  const stations = layoutEnv?.stations || STATIONS;
  const obstacles = layoutEnv?.obstacles || OBSTACLES;
  const navGrid = layoutEnv?.navGrid || null;

  const st = resolveStationFallback(stationId, stations);
  const others = allAgents.filter((a) => a.id !== agent.id);
  const othersAtStation = others.filter(
    (a) => a.targetStation === st.id || a.station === st.id
  ).length;
  const dest = getSlotCoords(st.id, othersAtStation, others, stations, obstacles);

  // If leaving a seated chair, step out cleanly to the current station's approach point first
  const curSt = stations[agent.station];
  const standStart = agent.seated && curSt
    ? pushOutOfObstacles(curSt.x, curSt.z, AGENT_RADIUS, obstacles)
    : pushOutOfObstacles(agent.x, agent.z, AGENT_RADIUS, obstacles);

  const approachGoal = pushOutOfObstacles(dest.approachX ?? dest.x, dest.approachZ ?? dest.z, AGENT_RADIUS, obstacles);
  const path = findPath(standStart.x, standStart.z, approachGoal.x, approachGoal.z, obstacles, navGrid);
  const finalPoint = path[path.length - 1] || approachGoal;

  return {
    ...agent,
    x: standStart.x,
    z: standStart.z,
    seated: false,
    targetStation: st.id,
    moving: true,
    targetX: finalPoint.x,
    targetZ: finalPoint.z,
    seatX: st.isSeated && othersAtStation === 0 ? (st.seatX ?? finalPoint.x) : finalPoint.x,
    seatZ: st.isSeated && othersAtStation === 0 ? (st.seatZ ?? finalPoint.z) : finalPoint.z,
    waypoints: path,
    state: 'walking',
    statusText: `→ ${st.label.toUpperCase()}`,
    idleTimer: 12,
  };
}

export function assignAgentTask(agent, options = {}, allAgents = [], layoutEnv = DEFAULT_COMPILED) {
  const stations = layoutEnv?.stations || STATIONS;
  let targetStationId = options.stationId;

  if (!targetStationId && options.stationKind) {
    const match = Object.values(stations).find(
      (s) => s.kind === options.stationKind && s.department === agent.department
    ) || Object.values(stations).find((s) => s.kind === options.stationKind);
    targetStationId = match?.id;
  }
  if (!targetStationId && options.useHomeDesk) {
    targetStationId = stations[agent.homeStation] ? agent.homeStation : Object.values(stations).find((s) => s.kind === 'desk' && s.department === agent.department)?.id;
  }
  if (!targetStationId && options.useDeptBoard) {
    targetStationId = `board_${agent.department}`;
  }
  targetStationId = targetStationId || agent.homeStation || agent.station;

  const moved = assignAgentStation(agent, targetStationId, allAgents, layoutEnv);
  const st = resolveStationFallback(targetStationId, stations);
  return {
    ...moved,
    task: (options.task || '').trim() || `Работа в зоне: ${st.label}`,
    taskProgress: 0,
    taskDurationSec: Math.max(5, Number(options.durationSec) || 14),
    taskAssignedByUser: Boolean(options.byUser ?? true),
    customStatusText: options.statusText || null,
  };
}

export function syncAgentsToUpdatedLayout(agents, layoutEnv) {
  const stations = layoutEnv?.stations || STATIONS;
  const obstacles = layoutEnv?.obstacles || OBSTACLES;

  return agents.map((a) => {
    const st = stations[a.station];
    if (a.seated && st && st.isSeated) {
      return {
        ...a,
        x: st.seatX ?? st.x,
        z: st.seatZ ?? st.z,
        seatX: st.seatX ?? st.x,
        seatZ: st.seatZ ?? st.z,
        facing: st.facing,
      };
    }
    const safe = pushOutOfObstacles(a.x, a.z, AGENT_RADIUS, obstacles);
    return {
      ...a,
      x: safe.x,
      z: safe.z,
      seated: false,
      homeStation: stations[a.homeStation] ? a.homeStation : resolveStationFallback(a.homeStation, stations)?.id,
    };
  });
}

export function triggerAllHandsGathering(agents, layoutEnv = DEFAULT_COMPILED) {
  const stations = layoutEnv?.stations || STATIONS;
  const meetingPool = Object.values(stations).filter((s) =>
    ['stage', 'meeting', 'podcast', 'sofa', 'lounge'].includes(s.kind)
  );
  let nextAgents = [...agents];
  nextAgents = nextAgents.map((agent, idx) => {
    const target = meetingPool[idx % Math.max(1, meetingPool.length)] || stations.stage_atrium || stations.meeting_bots;
    return assignAgentTask(
      agent,
      {
        stationId: target?.id,
        task: idx === 0 ? 'Веду Demo Day всей команды' : 'Участие в общем Demo-синке',
        statusText: idx === 0 ? 'ПИТЧ / ЛИД' : 'ОБЩИЙ СИНК',
        durationSec: 18,
        byUser: false,
      },
      nextAgents,
      layoutEnv
    );
  });
  return nextAgents;
}

export function triggerBreakSpread(agents, layoutEnv = DEFAULT_COMPILED) {
  const stations = layoutEnv?.stations || STATIONS;
  const breakPool = Object.values(stations).filter((s) =>
    ['pingpong', 'arcade', 'coffee', 'kitchen', 'lounge', 'podcast'].includes(s.kind)
  );
  let nextAgents = [...agents];
  nextAgents = nextAgents.map((agent, idx) => {
    const target = breakPool[idx % Math.max(1, breakPool.length)] || stations.coffee_bar;
    return assignAgentTask(
      agent,
      {
        stationId: target?.id,
        task: `Перерыв: ${target?.label || 'Отдых'}`,
        statusText: target?.statusText || 'ПЕРЕРЫВ',
        durationSec: 16,
        byUser: false,
      },
      nextAgents,
      layoutEnv
    );
  });
  return nextAgents;
}

export function sendAllToWorkstations(agents, layoutEnv = DEFAULT_COMPILED) {
  let nextAgents = [...agents];
  nextAgents = nextAgents.map((agent) =>
    assignAgentTask(
      agent,
      {
        useHomeDesk: true,
        task: 'Глубокий фокус-спринт 25:00 за ПК',
        statusText: 'TURBO СПРИНТ',
        durationSec: 32,
        byUser: false,
      },
      nextAgents,
      layoutEnv
    )
  );
  return nextAgents;
}

export function tickSimulation(agents, dt, elapsedOrOptions = {}, maybeOptions = {}) {
  const opts =
    typeof elapsedOrOptions === 'object' && elapsedOrOptions !== null
      ? elapsedOrOptions
      : maybeOptions || {};
  const {
    paused = false,
    autoRoam = true,
    obstacles = OBSTACLES,
    stations = STATIONS,
    navGrid = null,
    onTaskComplete = null,
  } = opts;
  const stepDt = Math.min(dt, 0.1);
  if (paused || stepDt <= 0) return agents;

  const updated = agents.map((agent, idx) => {
    const next = {
      ...agent,
      waypoints: Array.isArray(agent.waypoints) ? [...agent.waypoints] : [],
    };
    const st = resolveStationFallback(next.targetStation || next.station, stations);

    if (next.state === 'walking' || next.moving) {
      if (next.waypoints.length === 0) {
        const dest = pushOutOfObstacles(next.targetX, next.targetZ, AGENT_RADIUS, obstacles);
        next.waypoints = findPath(next.x, next.z, dest.x, dest.z, obstacles, navGrid);
      }

      const wp = next.waypoints[0] || { x: next.targetX, z: next.targetZ };
      const dx = wp.x - next.x;
      const dz = wp.z - next.z;
      const dist = Math.hypot(dx, dz);
      const isFinalWp = next.waypoints.length <= 1;

      if (dist < (isFinalWp ? 0.12 : 0.14)) {
        next.waypoints.shift();
        if (next.waypoints.length === 0) {
          const othersSittingThere = agents.some(
            (o) => o.id !== next.id && o.seated && o.station === st.id
          );
          const canSit = Boolean(st.isSeated && !othersSittingThere);
          const snapped = canSit
            ? { x: st.seatX ?? wp.x, z: st.seatZ ?? wp.z }
            : pushOutOfObstacles(wp.x, wp.z, AGENT_RADIUS, obstacles);

          next.x = snapped.x;
          next.z = snapped.z;
          next.station = st.id;
          next.targetStation = st.id;
          next.moving = false;
          next.seated = canSit;
          next.facing = st.facing;
          next.state = st.state;
          next.statusText = next.customStatusText || st.statusText;
          next.idleTimer = 10 + (idx % 4) * 2.5;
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
          obstacles
        );
        next.x = safePos.x;
        next.z = safePos.z;
        next.facing = Math.atan2(dirX, dirZ);
      }
    } else {
      // Working or inspecting at station: stay seated if on chair/sofa!
      if (next.seated && st && st.isSeated) {
        next.x = st.seatX ?? next.x;
        next.z = st.seatZ ?? next.z;
        next.facing = st.facing;
      } else {
        const safePos = pushOutOfObstacles(next.x, next.z, AGENT_RADIUS, obstacles);
        next.x = safePos.x;
        next.z = safePos.z;
      }

      if (autoRoam) {
        const duration = Math.max(5, next.taskDurationSec || 18);
        next.taskProgress = Math.min(100, (next.taskProgress || 0) + (stepDt / duration) * 100);

        if (next.taskProgress >= 100) {
          const finishedTask = next.task;
          const wasUserTask = next.taskAssignedByUser;
          next.completedTasks = (next.completedTasks || 0) + 1;
          next.customStatusText = null;
          next.taskAssignedByUser = false;

          if (wasUserTask && typeof onTaskComplete === 'function') {
            onTaskComplete(next, finishedTask);
          }

          // Return to home workstation 75% of the time; otherwise check department/office station
          const homeId = stations[next.homeStation] ? next.homeStation : st.id;
          const isCurrentlyAtDesk = st.kind === 'desk';
          const shouldLeaveDesk = isCurrentlyAtDesk && Math.random() < 0.28;

          if (!isCurrentlyAtDesk || !shouldLeaveDesk) {
            const routineList = DEPT_ROUTINE_TASKS[next.department] || DEPT_ROUTINE_TASKS.rnd;
            const nextTaskTitle = routineList[Math.floor(Math.random() * routineList.length)];
            if (next.station === homeId) {
              // Stay seated and smoothly start the next PC task
              next.task = nextTaskTitle;
              next.taskProgress = 0;
              next.taskDurationSec = 16 + Math.random() * 8;
              next.statusText = st.statusText;
              return next;
            }
            return assignAgentTask(
              next,
              {
                stationId: homeId,
                task: nextTaskTitle,
                durationSec: 18 + Math.random() * 8,
                byUser: false,
              },
              agents,
              { obstacles, stations, navGrid }
            );
          }

          const deptPool = Object.values(stations).filter(
            (s) =>
              s.id !== next.station &&
              s.kind !== 'desk' &&
              (s.department === next.department ||
                ['coffee', 'meeting', 'lounge', 'printer', 'pingpong', 'arcade', 'podcast', 'stage'].includes(s.kind))
          );
          const pick = deptPool[Math.floor(Math.random() * deptPool.length)];
          if (pick) {
            return assignAgentTask(
              next,
              {
                stationId: pick.id,
                task: `Задача: ${pick.label}`,
                durationSec: 9 + Math.random() * 5,
                byUser: false,
              },
              agents,
              { obstacles, stations, navGrid }
            );
          }
          next.taskProgress = 0;
        }
      }
    }

    return next;
  });

  // Resolve mutual body overlaps cleanly (pushing standing/walking agents around seated ones too)
  for (let pass = 0; pass < 3; pass += 1) {
    for (let i = 0; i < updated.length; i += 1) {
      for (let j = i + 1; j < updated.length; j += 1) {
        const a = updated[i];
        const b = updated[j];
        if (a.seated && b.seated) continue;
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const dist = Math.hypot(dx, dz);
        if (dist < AGENT_PERSONAL_SPACE) {
          const gap = AGENT_PERSONAL_SPACE - dist + 0.004;
          const nx = dist > 0.0001 ? dx / dist : 1;
          const nz = dist > 0.0001 ? dz / dist : 0;
          if (a.seated) {
            const safeB = pushOutOfObstacles(b.x + nx * gap, b.z + nz * gap, AGENT_RADIUS, obstacles);
            b.x = safeB.x;
            b.z = safeB.z;
          } else if (b.seated) {
            const safeA = pushOutOfObstacles(a.x - nx * gap, a.z - nz * gap, AGENT_RADIUS, obstacles);
            a.x = safeA.x;
            a.z = safeA.z;
          } else {
            const safeA = pushOutOfObstacles(a.x - nx * (gap * 0.5), a.z - nz * (gap * 0.5), AGENT_RADIUS, obstacles);
            const safeB = pushOutOfObstacles(b.x + nx * (gap * 0.5), b.z + nz * (gap * 0.5), AGENT_RADIUS, obstacles);
            a.x = safeA.x;
            a.z = safeA.z;
            b.x = safeB.x;
            b.z = safeB.z;
          }
        }
      }
    }
  }

  return updated;
}

export function applyScenarioStep(agents, step, layoutEnv = DEFAULT_COMPILED) {
  return agents.map((agent) => {
    if (agent.id !== step.agentId) return agent;
    const assigned = assignAgentStation(agent, step.station, agents, layoutEnv);
    return {
      ...assigned,
      customStatusText: step.statusText || null,
      task: step.task || agent.task,
      taskProgress: 0,
      taskDurationSec: 12,
      taskAssignedByUser: false,
    };
  });
}
