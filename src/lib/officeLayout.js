export const FLOOR_BOUNDS = {
  minX: -5.75,
  maxX: 9.85,
  minZ: -5.75,
  maxZ: 5.75,
};

// Fixed architectural shell (walls, glazed dividers, portals, stairs, built-in ops stand)
export const STATIC_WALL_OBSTACLES = [
  // Vertical central divider (x = 0) with Portal_North (-3.65..-1.85) & Portal_South (+1.55..+3.35)
  { id: 'wall_ns_north', minX: -0.11, maxX: 0.11, minZ: -5.98, maxZ: -3.65 },
  { id: 'wall_ns_mid', minX: -0.11, maxX: 0.11, minZ: -1.85, maxZ: 1.55 },
  { id: 'wall_ns_south', minX: -0.11, maxX: 0.11, minZ: 3.35, maxZ: 5.98 },

  // Horizontal central divider (z = 0) with Portal_West (-3.75..-1.95) & Portal_East (+1.75..+3.55)
  { id: 'wall_we_west', minX: -5.98, maxX: -3.75, minZ: -0.11, maxZ: 0.11 },
  { id: 'wall_we_mid', minX: -1.95, maxX: 1.75, minZ: -0.11, maxZ: 0.11 },
  { id: 'wall_we_east', minX: 3.55, maxX: 5.98, minZ: -0.11, maxZ: 0.11 },

  // East Atrium / Terrace glass divider (x = 6.08) with Portal_Atrium_N (-3.65..-1.85) & Portal_Atrium_S (+1.55..+3.35)
  { id: 'wall_atrium_north', minX: 5.97, maxX: 6.19, minZ: -5.98, maxZ: -3.65 },
  { id: 'wall_atrium_mid', minX: 5.97, maxX: 6.19, minZ: -1.85, maxZ: 1.55 },
  { id: 'wall_atrium_south', minX: 5.97, maxX: 6.19, minZ: 3.35, maxZ: 5.98 },

  // Architectural stairs (NW) & freestanding Ops board frame (SE)
  { id: 'stairs_rnd', minX: -5.98, maxX: -5.18, minZ: -3.45, maxZ: -0.56 },
  { id: 'ops_board_stand', minX: 3.55, maxX: 5.76, minZ: 0.08, maxZ: 0.48 },
];

export const INTERIOR_STYLES = {
  swiss: {
    id: 'swiss',
    label: 'Swiss Lab (Бетон)',
    floorBg: 0xcfcfcb,
    deskTop: 0xdedcd6,
    metal: 0x6f7276,
    darkMetal: 0x242628,
    upholstery: 0x2d3035,
    sofa: 0x5c6470,
    rug: 0xd9d5ca,
    screenGlow: 0xffe4b3,
    accent: 0xd97706,
  },
  nordic: {
    id: 'nordic',
    label: 'Тёплый дуб',
    floorBg: 0xd8cbb8,
    deskTop: 0xc89d6c,
    metal: 0x52524e,
    darkMetal: 0x2b2926,
    upholstery: 0x3b4d3e,
    sofa: 0x5c725e,
    rug: 0xe6dfd3,
    screenGlow: 0xfff0cc,
    accent: 0x15803d,
  },
  cyber: {
    id: 'cyber',
    label: 'Кибер-студия',
    floorBg: 0x1e2024,
    deskTop: 0x2a2d34,
    metal: 0x4b5563,
    darkMetal: 0x111317,
    upholstery: 0x1f2937,
    sofa: 0x312e81,
    rug: 0x282b33,
    screenGlow: 0x7dd3fc,
    accent: 0x0284c7,
  },
  minimal: {
    id: 'minimal',
    label: 'Минимал + Латунь',
    floorBg: 0xf0ede6,
    deskTop: 0xf8f7f3,
    metal: 0xb5945b,
    darkMetal: 0x36322b,
    upholstery: 0x44403c,
    sofa: 0xb4846c,
    rug: 0xe4dfd5,
    screenGlow: 0xfef3c7,
    accent: 0xb45309,
  },
};

export const FURNITURE_CATALOG = {
  workstation: {
    type: 'workstation',
    label: 'Рабочее место (2 монитора + кресло)',
    shortLabel: 'ПК-место',
    width: 1.56,
    depth: 0.86,
    footprintDepth: 1.24,
    walkable: false,
    stationKind: 'desk',
    state: 'typing',
    statusText: 'РАБОТА ЗА ПК',
    isSeated: true,
    // In local coords (rotY = 0 faces -Z toward monitors, chair sits behind desk at +Z)
    seatLocal: { x: 0, z: 0.65 },
    approachLocal: { x: 0, z: 1.04 },
    facingOffset: Math.PI,
  },
  meeting_table: {
    type: 'meeting_table',
    label: 'Переговорный стол + 4 кресла',
    shortLabel: 'Переговорка',
    width: 1.66,
    depth: 0.98,
    footprintDepth: 1.56,
    walkable: false,
    stationKind: 'meeting',
    state: 'collab',
    statusText: 'СОЗВОН / ПЕРЕГОВОРЫ',
    isSeated: true,
    seatLocal: { x: -0.42, z: 0.71 },
    approachLocal: { x: -0.42, z: 1.06 },
    facingOffset: Math.PI,
  },
  sofa: {
    type: 'sofa',
    label: 'Диван-лаунж и столик',
    shortLabel: 'Диван',
    width: 1.72,
    depth: 0.84,
    footprintDepth: 1.15,
    walkable: false,
    stationKind: 'lounge',
    state: 'collab',
    statusText: 'ЛАУНЖ / ОТДЫХ',
    isSeated: true,
    // Sofa backrest at -Z, sits facing +Z
    seatLocal: { x: 0, z: 0.14 },
    approachLocal: { x: 0, z: 0.72 },
    facingOffset: 0,
  },
  coffee_bar: {
    type: 'coffee_bar',
    label: 'Кофе-бар и кулер',
    shortLabel: 'Кофе-бар',
    width: 0.98,
    depth: 0.68,
    footprintDepth: 0.72,
    walkable: false,
    stationKind: 'coffee',
    state: 'collab',
    statusText: 'КОФЕ-БРЕЙК',
    isSeated: false,
    approachLocal: { x: 0, z: 0.74 },
    facingOffset: Math.PI,
  },
  fridge_zone: {
    type: 'fridge_zone',
    label: 'Мини-кухня и холодильник',
    shortLabel: 'Мини-кухня',
    width: 0.66,
    depth: 0.68,
    footprintDepth: 0.70,
    walkable: false,
    stationKind: 'kitchen',
    state: 'collab',
    statusText: 'ПЕРЕКУС / КУХНЯ',
    isSeated: false,
    approachLocal: { x: 0, z: 0.74 },
    facingOffset: Math.PI,
  },
  server_rack: {
    type: 'server_rack',
    label: 'Серверный кластер (2 стойки)',
    shortLabel: 'Серверная',
    width: 1.04,
    depth: 0.74,
    footprintDepth: 0.76,
    walkable: false,
    stationKind: 'server',
    state: 'inspecting',
    statusText: 'СЕРВЕРНЫЙ КЛАСТЕР',
    isSeated: false,
    approachLocal: { x: 0, z: 0.80 },
    facingOffset: Math.PI,
  },
  printer_station: {
    type: 'printer_station',
    label: 'Офисное МФУ и архив',
    shortLabel: 'МФУ / Принтер',
    width: 0.78,
    depth: 0.64,
    footprintDepth: 0.66,
    walkable: false,
    stationKind: 'printer',
    state: 'inspecting',
    statusText: 'ПЕЧАТЬ / ДОКУМЕНТЫ',
    isSeated: false,
    approachLocal: { x: 0, z: 0.72 },
    facingOffset: Math.PI,
  },
  whiteboard: {
    type: 'whiteboard',
    label: 'Маркерная доска (Whiteboard)',
    shortLabel: 'Доска схем',
    width: 1.32,
    depth: 0.34,
    footprintDepth: 0.38,
    walkable: false,
    stationKind: 'whiteboard',
    state: 'inspecting',
    statusText: 'СХЕМЫ И ПЛАНЫ',
    isSeated: false,
    approachLocal: { x: 0, z: 0.62 },
    facingOffset: Math.PI,
  },
  proto_bench: {
    type: 'proto_bench',
    label: 'Верстак и 3D-принтер',
    shortLabel: 'Верстак R&D',
    width: 0.96,
    depth: 1.08,
    footprintDepth: 1.10,
    walkable: false,
    stationKind: 'bench',
    state: 'inspecting',
    statusText: 'R&D / ПРОТОТИП',
    isSeated: false,
    approachLocal: { x: 0.92, z: 0 },
    facingOffset: -Math.PI / 2,
  },
  softbox: {
    type: 'softbox',
    label: 'Софтбокс и камера',
    shortLabel: 'Студия / Свет',
    width: 0.80,
    depth: 0.80,
    footprintDepth: 0.80,
    walkable: false,
    stationKind: 'studio',
    state: 'inspecting',
    statusText: 'СЪЁМКА КОНТЕНТА',
    isSeated: false,
    approachLocal: { x: -0.78, z: 0.45 },
    facingOffset: Math.PI / 3,
  },
  podcast_booth: {
    type: 'podcast_booth',
    label: 'Подкаст / Стрим-студия ON AIR',
    shortLabel: 'Подкаст-зона',
    width: 1.48,
    depth: 0.86,
    footprintDepth: 1.24,
    walkable: false,
    stationKind: 'podcast',
    state: 'typing',
    statusText: 'ЗАПИСЬ ПОДКАСТА',
    isSeated: true,
    seatLocal: { x: 0, z: 0.65 },
    approachLocal: { x: 0, z: 1.04 },
    facingOffset: Math.PI,
  },
  demo_stage: {
    type: 'demo_stage',
    label: 'Демо-подиум и питч-экран',
    shortLabel: 'Demo-сцена',
    width: 1.48,
    depth: 0.92,
    footprintDepth: 0.96,
    walkable: false,
    stationKind: 'stage',
    state: 'inspecting',
    statusText: 'ПИТЧ / ДЕМО',
    isSeated: false,
    approachLocal: { x: 0, z: 0.84 },
    facingOffset: Math.PI,
  },
  pingpong_table: {
    type: 'pingpong_table',
    label: 'Стол для пинг-понга',
    shortLabel: 'Пинг-понг',
    width: 1.66,
    depth: 0.96,
    footprintDepth: 1.04,
    walkable: false,
    stationKind: 'pingpong',
    state: 'collab',
    statusText: 'ПИНГ-ПОНГ ПАУЗА',
    isSeated: false,
    approachLocal: { x: 1.04, z: 0 },
    facingOffset: -Math.PI / 2,
  },
  arcade_kiosk: {
    type: 'arcade_kiosk',
    label: 'Ретро-аркада и AI-киоск',
    shortLabel: 'Аркада',
    width: 0.74,
    depth: 0.68,
    footprintDepth: 0.74,
    walkable: false,
    stationKind: 'arcade',
    state: 'collab',
    statusText: 'АРКАДНЫЙ РЕЛАКС',
    isSeated: false,
    approachLocal: { x: 0, z: 0.72 },
    facingOffset: Math.PI,
  },
  plant: {
    type: 'plant',
    label: 'Фикус в дизайнерском кашпо',
    shortLabel: 'Растение',
    width: 0.56,
    depth: 0.56,
    footprintDepth: 0.56,
    walkable: false,
    stationKind: null,
  },
  rug: {
    type: 'rug',
    label: 'Зональный ковёр',
    shortLabel: 'Ковёр',
    width: 2.30,
    depth: 1.70,
    footprintDepth: 1.70,
    walkable: true,
    stationKind: null,
  },
};

export const DEFAULT_OFFICE_LAYOUT = [
  // Dept 1 (NW: R&D / OSS)
  { id: 'ws_rnd_1', type: 'workstation', department: 'rnd', label: 'Стол R&D #1', x: -2.85, z: -3.10, rotY: 0 },
  { id: 'ws_rnd_2', type: 'workstation', department: 'rnd', label: 'Стол R&D #2', x: -3.95, z: -1.65, rotY: Math.PI / 2 },
  { id: 'proto_bench', type: 'proto_bench', department: 'rnd', label: 'Верстак 3D-печати', x: -4.90, z: -4.45, rotY: 0 },
  { id: 'plant_rnd', type: 'plant', department: 'rnd', label: 'Фикус R&D', x: -0.75, z: -5.20, rotY: 0 },

  // Dept 2 (NE: Content & Media Lab)
  { id: 'ws_content_1', type: 'workstation', department: 'content', label: 'Студийный ПК #1', x: 2.25, z: -3.15, rotY: 0 },
  { id: 'ws_content_2', type: 'workstation', department: 'content', label: 'Монтажный ПК #2', x: 4.35, z: -3.15, rotY: 0 },
  { id: 'softbox_content', type: 'softbox', department: 'content', label: 'Свет и камера', x: 5.10, z: -4.85, rotY: 0 },
  { id: 'coffee_bar', type: 'coffee_bar', department: 'content', label: 'Кофе-бар и кулер', x: 0.78, z: -1.40, rotY: Math.PI / 2 },
  { id: 'fridge_content', type: 'fridge_zone', department: 'content', label: 'Мини-кухня', x: 0.78, z: -0.52, rotY: Math.PI / 2 },
  { id: 'rug_lounge', type: 'rug', department: 'content', label: 'Ковёр лаунжа', x: 4.45, z: -1.25, rotY: 0 },
  { id: 'sofa_lounge', type: 'sofa', department: 'content', label: 'Диван-лаунж', x: 4.45, z: -0.82, rotY: Math.PI },

  // Dept 3 (SW: Telegram Bots Fleet)
  { id: 'ws_bots_1', type: 'workstation', department: 'bots', label: 'Пульт ботов #1', x: -3.55, z: 4.15, rotY: 0 },
  { id: 'ws_bots_2', type: 'workstation', department: 'bots', label: 'Пульт ботов #2', x: -1.45, z: 4.15, rotY: 0 },
  { id: 'rug_meeting', type: 'rug', department: 'bots', label: 'Ковёр переговорной', x: -2.95, z: 1.85, rotY: 0 },
  { id: 'meeting_bots', type: 'meeting_table', department: 'bots', label: 'Переговорный стол', x: -2.95, z: 1.85, rotY: 0 },
  { id: 'whiteboard_bots', type: 'whiteboard', department: 'bots', label: 'Доска архитектуры', x: -4.85, z: 0.56, rotY: 0 },
  { id: 'plant_bots_1', type: 'plant', department: 'bots', label: 'Агава SW', x: -5.25, z: 5.25, rotY: 0 },

  // Dept 4 (SE: Revenue & Infra Ops)
  { id: 'ws_ops_1', type: 'workstation', department: 'ops', label: 'ПК Аналитика #1', x: 2.25, z: 3.45, rotY: 0 },
  { id: 'ws_ops_2', type: 'workstation', department: 'ops', label: 'ПК SRE #2', x: 4.35, z: 3.45, rotY: 0 },
  { id: 'server_cluster', type: 'server_rack', department: 'ops', label: 'Серверный кластер', x: 0.90, z: 1.02, rotY: 0 },
  { id: 'printer_ops', type: 'printer_station', department: 'ops', label: 'МФУ и архив', x: 0.78, z: 4.85, rotY: Math.PI / 2 },
  { id: 'whiteboard_ops', type: 'whiteboard', department: 'ops', label: 'Доска метрик', x: 2.95, z: 5.30, rotY: Math.PI },
  { id: 'plant_ops', type: 'plant', department: 'ops', label: 'Фикус SE', x: 5.25, z: 5.25, rotY: 0 },

  // Wing 5 (East Atrium & Terrace Extension, x: +6.2 .. +9.8)
  { id: 'podcast_atrium', type: 'podcast_booth', department: 'terrace', label: 'ON AIR Подкаст-студия', x: 8.15, z: -4.45, rotY: 0 },
  { id: 'stage_atrium', type: 'demo_stage', department: 'terrace', label: 'Демо-сцена Атриума', x: 8.20, z: -1.65, rotY: 0 },
  { id: 'rug_terrace', type: 'rug', department: 'terrace', label: 'Ковёр игровой зоны', x: 8.10, z: 2.10, rotY: 0 },
  { id: 'pingpong_terrace', type: 'pingpong_table', department: 'terrace', label: 'Пинг-понг клуб', x: 8.10, z: 2.10, rotY: 0 },
  { id: 'arcade_terrace', type: 'arcade_kiosk', department: 'terrace', label: 'Ретро-аркада', x: 6.95, z: 4.80, rotY: Math.PI / 2 },
  { id: 'sofa_terrace', type: 'sofa', department: 'terrace', label: 'Диван на террасе', x: 8.85, z: 4.95, rotY: Math.PI },
  { id: 'plant_terrace_1', type: 'plant', department: 'terrace', label: 'Растение Атриума #1', x: 6.75, z: -5.20, rotY: 0 },
  { id: 'plant_terrace_2', type: 'plant', department: 'terrace', label: 'Растение Атриума #2', x: 9.40, z: -0.05, rotY: 0 },
];

export const TASK_PRESETS = [
  {
    id: 'code_pc',
    label: 'Работать за ПК (код / аналитика)',
    useHomeDesk: true,
    task: 'Разработка фич и проверка PR за ПК',
    statusText: 'КОДИТ ЗА ПК',
    durationSec: 22,
  },
  {
    id: 'check_board',
    label: 'Проверить стенд своего отдела',
    useDeptBoard: true,
    task: 'Аудит метрик и проектов на дашборде отдела',
    statusText: 'АНАЛИЗ СТЕНДА',
    durationSec: 12,
  },
  {
    id: 'meeting',
    label: 'Синк / созвон в переговорной',
    stationKind: 'meeting',
    task: 'Командный созвон и разбор спринта',
    statusText: 'В ПЕРЕГОВОРНОЙ',
    durationSec: 16,
  },
  {
    id: 'podcast',
    label: 'Записать подкаст (ON AIR)',
    stationKind: 'podcast',
    task: 'Запись выпуска и стрима в подкаст-студии',
    statusText: 'ON AIR / ПОДКАСТ',
    durationSec: 18,
  },
  {
    id: 'stage',
    label: 'Выступить на Demo-сцене',
    stationKind: 'stage',
    task: 'Демонстрация релизов на сцене Атриума',
    statusText: 'ПИТЧ НА СЦЕНЕ',
    durationSec: 15,
  },
  {
    id: 'servers',
    label: 'Диагностика серверного кластера',
    stationKind: 'server',
    task: 'Проверка нод, D1 и телеметрии воркеров',
    statusText: 'СЕРВЕРНЫЙ АУДИТ',
    durationSec: 14,
  },
  {
    id: 'pingpong',
    label: 'Партия в пинг-понг',
    stationKind: 'pingpong',
    task: 'Короткий матч в пинг-понг на террасе',
    statusText: 'ПИНГ-ПОНГ ПАУЗА',
    durationSec: 12,
  },
  {
    id: 'coffee',
    label: 'Сделать кофе у кофе-бара',
    stationKind: 'coffee',
    task: 'Эспрессо-пауза у кофе-станции',
    statusText: 'КОФЕ-ПАУЗА',
    durationSec: 9,
  },
  {
    id: 'lounge',
    label: 'Отдохнуть в лаунже / аркаде',
    stationKind: 'arcade',
    task: 'Перезагрузка у аркадного автомата',
    statusText: 'ЛАУНЖ-ПАУЗА',
    durationSec: 12,
  },
];

export function rotateLocalPoint(lx, lz, rotY = 0) {
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  return {
    x: lx * c + lz * s,
    z: -lx * s + lz * c,
  };
}

export function getRotatedBoxSize(width, depth, rotY = 0) {
  const c = Math.abs(Math.cos(rotY));
  const s = Math.abs(Math.sin(rotY));
  return {
    w: width * c + depth * s,
    d: width * s + depth * c,
  };
}

export function inferDepartmentFromCoords(x, z) {
  if (x >= 6.0) return 'terrace';
  if (x < 0 && z < 0) return 'rnd';
  if (x >= 0 && z < 0) return 'content';
  if (x < 0 && z >= 0) return 'bots';
  return 'ops';
}

export const STATIC_BOARD_STATIONS = {
  board_rnd: {
    id: 'board_rnd',
    kind: 'board',
    department: 'rnd',
    label: 'Стенд R&D',
    x: -2.90,
    z: -5.12,
    facing: Math.PI,
    state: 'inspecting',
    statusText: 'СТЕНА R&D',
    isSeated: false,
  },
  board_content: {
    id: 'board_content',
    kind: 'board',
    department: 'content',
    label: 'Стенд Контента',
    x: 2.42,
    z: -5.12,
    facing: Math.PI,
    state: 'inspecting',
    statusText: 'СТЕНА КОНТЕНТА',
    isSeated: false,
  },
  board_bots: {
    id: 'board_bots',
    kind: 'board',
    department: 'bots',
    label: 'Стенд TG-ботов',
    x: -5.00,
    z: 2.85,
    facing: -Math.PI / 2,
    state: 'inspecting',
    statusText: 'СТЕНА БОТОВ',
    isSeated: false,
  },
  board_ops: {
    id: 'board_ops',
    kind: 'board',
    department: 'ops',
    label: 'Стенд Выручки и Ops',
    x: 4.65,
    z: 1.38,
    facing: Math.PI,
    state: 'inspecting',
    statusText: 'СТЕНА OPS',
    isSeated: false,
  },
};

export function compileOfficeLayout(layoutItems = DEFAULT_OFFICE_LAYOUT) {
  const obstacles = STATIC_WALL_OBSTACLES.map((o) => ({ ...o }));
  const stations = { ...STATIC_BOARD_STATIONS };

  // Legacy alias support for existing tests & scripts
  for (const item of layoutItems) {
    const spec = FURNITURE_CATALOG[item.type];
    if (!spec) continue;

    const dept = item.department || inferDepartmentFromCoords(item.x, item.z);

    if (!spec.walkable) {
      const { w, d } = getRotatedBoxSize(spec.width, spec.depth, item.rotY || 0);
      obstacles.push({
        id: item.id,
        itemId: item.id,
        minX: item.x - w / 2,
        maxX: item.x + w / 2,
        minZ: item.z - d / 2,
        maxZ: item.z + d / 2,
      });
    }

    if (spec.stationKind && spec.approachLocal) {
      const appOff = rotateLocalPoint(spec.approachLocal.x, spec.approachLocal.z, item.rotY || 0);
      const seatOff = spec.seatLocal
        ? rotateLocalPoint(spec.seatLocal.x, spec.seatLocal.z, item.rotY || 0)
        : appOff;
      const facing = ((item.rotY || 0) + (spec.facingOffset || 0) + Math.PI * 3) % (Math.PI * 2) - Math.PI;

      const stationObj = {
        id: item.id,
        itemId: item.id,
        kind: spec.stationKind,
        department: dept,
        label: item.label || spec.shortLabel,
        x: Number((item.x + appOff.x).toFixed(3)),
        z: Number((item.z + appOff.z).toFixed(3)),
        seatX: Number((item.x + seatOff.x).toFixed(3)),
        seatZ: Number((item.z + seatOff.z).toFixed(3)),
        facing,
        state: spec.state || 'inspecting',
        statusText: spec.statusText || 'АКТИВЕН',
        isSeated: Boolean(spec.isSeated),
      };
      stations[item.id] = stationObj;
    }
  }

  return { obstacles, stations };
}

export function isFurniturePlacementValid(candidate, allItems = DEFAULT_OFFICE_LAYOUT) {
  const spec = FURNITURE_CATALOG[candidate.type];
  if (!spec) return false;
  const { w, d } = getRotatedBoxSize(spec.width, spec.depth, candidate.rotY || 0);
  const pad = 0.08;
  const minX = candidate.x - w / 2;
  const maxX = candidate.x + w / 2;
  const minZ = candidate.z - d / 2;
  const maxZ = candidate.z + d / 2;

  if (
    minX < FLOOR_BOUNDS.minX + 0.05 ||
    maxX > FLOOR_BOUNDS.maxX - 0.05 ||
    minZ < FLOOR_BOUNDS.minZ + 0.05 ||
    maxZ > FLOOR_BOUNDS.maxZ - 0.05
  ) {
    return false;
  }

  if (spec.walkable) return true;

  for (const wall of STATIC_WALL_OBSTACLES) {
    if (
      minX < wall.maxX + pad &&
      maxX > wall.minX - pad &&
      minZ < wall.maxZ + pad &&
      maxZ > wall.minZ - pad
    ) {
      return false;
    }
  }

  for (const other of allItems) {
    if (other.id === candidate.id) continue;
    const oSpec = FURNITURE_CATALOG[other.type];
    if (!oSpec || oSpec.walkable) continue;
    const oSize = getRotatedBoxSize(oSpec.width, oSpec.depth, other.rotY || 0);
    const oMinX = other.x - oSize.w / 2;
    const oMaxX = other.x + oSize.w / 2;
    const oMinZ = other.z - oSize.d / 2;
    const oMaxZ = other.z + oSize.d / 2;
    if (
      minX < oMaxX + 0.04 &&
      maxX > oMinX - 0.04 &&
      minZ < oMaxZ + 0.04 &&
      maxZ > oMinZ - 0.04
    ) {
      return false;
    }
  }

  return true;
}

export function findFreePlacementSpot(type, preferredDept = 'rnd', allItems = DEFAULT_OFFICE_LAYOUT) {
  const centers = {
    rnd: { x: -2.8, z: -2.8 },
    content: { x: 2.8, z: -2.6 },
    bots: { x: -2.8, z: 2.8 },
    ops: { x: 2.8, z: 2.8 },
    terrace: { x: 8.1, z: 0.2 },
  };
  const base = centers[preferredDept] || centers.terrace;

  for (let ring = 0; ring <= 8; ring += 1) {
    const step = ring * 0.5;
    for (let dx = -ring; dx <= ring; dx += 1) {
      for (let dz = -ring; dz <= ring; dz += 1) {
        const candidate = {
          id: '__probe__',
          type,
          x: Math.round((base.x + dx * 0.5) * 4) / 4,
          z: Math.round((base.z + dz * 0.5) * 4) / 4,
          rotY: 0,
        };
        if (isFurniturePlacementValid(candidate, allItems)) {
          return { x: candidate.x, z: candidate.z };
        }
      }
    }
    if (step > 4) break;
  }
  return { x: base.x, z: base.z };
}
