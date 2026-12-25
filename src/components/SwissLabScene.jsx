import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DEPARTMENTS } from '../lib/officeSimulation';
import {
  DEPARTMENT_VISUALS,
  formatCompactNumber,
  getDepartmentPreviewSummary,
} from '../lib/departmentViewModel';
import { buildFurnitureGroup } from '../lib/officeFurniture';
import { INTERIOR_STYLES, isFurniturePlacementValid } from '../lib/officeLayout';

const THEME_PALETTES = {
  light: {
    bg: 0xfbfaf6,
    gridColor: 0xe6e4dc,
    ambientIntensity: 0.96,
    sunIntensity: 1.52,
    amber: 0xd97706,
    nicheTint: 0xfff3dc,
  },
  dark: {
    bg: 0x111110,
    gridColor: 0x262622,
    ambientIntensity: 0.68,
    sunIntensity: 1.18,
    amber: 0xfbbf24,
    nicheTint: 0xffe4b5,
  },
};

function formatCompact(num) {
  const val = Number(num) || 0;
  if (Math.abs(val) >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (Math.abs(val) >= 1000) return `${(val / 1000).toFixed(val >= 10000 ? 0 : 1)}k`;
  return String(val);
}

function makeDepartmentBoardTexture(deptId, feed, isSelected) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');

  const isMock = feed?.isMock !== false;
  const depts = feed?.departments || {};

  // Swiss architectural drafting card background
  ctx.fillStyle = isSelected ? '#fffdf7' : '#f5f3ec';
  ctx.fillRect(0, 0, 640, 360);

  ctx.strokeStyle = isSelected ? '#d97706' : '#c9c5ba';
  ctx.lineWidth = isSelected ? 8 : 4;
  ctx.strokeRect(4, 4, 632, 352);

  // Header strip
  ctx.fillStyle = '#1c1c1a';
  ctx.fillRect(18, 18, 604, 46);

  const titles = {
    rnd: '01 // R&D И OPEN SOURCE',
    content: '02 // КОНТЕНТ И МЕДИА',
    bots: '03 // ФЛОТИЛИЯ TG-БОТОВ',
    ops: '04 // ВЫРУЧКА И СЕРВИСЫ',
  };

  ctx.fillStyle = '#fbfaf6';
  ctx.font = 'bold 20px Inter, -apple-system, sans-serif';
  ctx.fillText(titles[deptId] || deptId.toUpperCase(), 32, 48);

  // Mode badge
  ctx.fillStyle = isMock ? '#57534e' : '#15803d';
  ctx.fillRect(442, 26, 166, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px Inter, -apple-system, sans-serif';
  ctx.fillText(isMock ? 'ДЕМО-ДАННЫЕ' : '● ДАННЫЕ ВЛАДЕЛЬЦА', 454, 46);

  const drawKpi = (x, y, w, label, val, accent = '#1c1c1a') => {
    ctx.fillStyle = '#eae6dc';
    ctx.fillRect(x, y, w, 74);
    ctx.fillStyle = accent;
    ctx.fillRect(x, y, 5, 74);
    ctx.fillStyle = '#686660';
    ctx.font = 'bold 12px Inter, -apple-system, sans-serif';
    ctx.fillText(label, x + 16, y + 24);
    ctx.fillStyle = '#1c1c1a';
    ctx.font = 'bold 26px Inter, -apple-system, sans-serif';
    ctx.fillText(String(val), x + 16, y + 58);
  };

  const drawListRows = (rows, startY = 172) => {
    rows.slice(0, 4).forEach((row, i) => {
      const y = startY + i * 42;
      ctx.fillStyle = i % 2 === 0 ? '#edeae0' : '#f7f5ef';
      ctx.fillRect(18, y, 604, 34);
      ctx.fillStyle = row.dot || '#d97706';
      ctx.fillRect(26, y + 11, 10, 10);
      ctx.fillStyle = '#1c1c1a';
      ctx.font = 'bold 15px Inter, -apple-system, sans-serif';
      ctx.fillText(String(row.left || '').slice(0, 28), 46, y + 23);
      ctx.fillStyle = '#5c5b56';
      ctx.font = '14px Inter, -apple-system, sans-serif';
      ctx.fillText(String(row.right || '').slice(0, 24), 390, y + 23);
    });
  };

  if (deptId === 'rnd') {
    const rnd = depts.rnd || {};
    drawKpi(18, 82, 192, 'ЗВЁЗДЫ GITHUB', `★ ${formatCompact(rnd.totalStars ?? feed?.totalStars)}`, '#d97706');
    drawKpi(224, 82, 192, 'СКАЧИВАНИЯ', `↓ ${formatCompact(rnd.totalDownloads ?? feed?.totalDownloads)}`, '#0b5d94');
    drawKpi(430, 82, 192, 'ПРОЕКТЫ OSS', `${rnd.repoCount ?? (rnd.items?.length || 0)}`, '#1c1c1a');

    const rows = (rnd.items || []).map((item) => ({
      left: item.name,
      right: `${item.latestRelease || 'v1.0'}  ★${formatCompact(item.stars)}`,
      dot: item.lastStatus === 'up' ? '#16a34a' : '#d97706',
    }));
    if (rnd.mynotch) {
      rows.unshift({
        left: rnd.mynotch.name,
        right: `${rnd.mynotch.users} уст. · +${rnd.mynotch.new7d} (7д)`,
        dot: '#0b5d94',
      });
    }
    drawListRows(rows);
  } else if (deptId === 'content') {
    const c = depts.content || {};
    drawKpi(18, 82, 192, 'ПРОСМОТРЫ', formatCompact(c.totalViews ?? feed?.totalViews), '#0284c7');
    drawKpi(224, 82, 192, 'ПОДПИСЧИКИ', formatCompact(c.totalSubscribers ?? 0), '#d97706');
    drawKpi(430, 82, 192, 'САЙТ ЗА 7Д', formatCompact(c.siteViews7d ?? 0), '#15803d');

    const rows = (c.channels || []).map((ch) => ({
      left: `${String(ch.platform || '').toUpperCase()} · ${ch.channelName}`,
      right: `${formatCompact(ch.subscribers)} подп.`,
      dot: '#0284c7',
    }));
    if (c.runs?.[0]) {
      rows.push({
        left: `ПАЙПЛАЙН: ${c.runs[0].topic || c.runs[0].kind}`,
        right: String(c.runs[0].status || 'queued').toUpperCase(),
        dot: '#d97706',
      });
    }
    drawListRows(rows);
  } else if (deptId === 'bots') {
    const b = depts.bots || {};
    const totals = b.totals || {};
    drawKpi(18, 82, 192, 'ПОЛЬЗОВАТЕЛИ', formatCompact(totals.totalUsers ?? 0), '#7c3aed');
    drawKpi(224, 82, 192, 'ОПЕРАЦИИ / 24Ч', formatCompact(totals.actions24h ?? 0), '#d97706');
    drawKpi(430, 82, 192, 'TG STARS', `★ ${formatCompact(totals.totalStars ?? 0)}`, '#15803d');

    const rows = (b.items || []).map((bot) => ({
      left: bot.name,
      right: `${formatCompact(bot.users)} пол. · +${bot.new7d} (7д)`,
      dot: '#7c3aed',
    }));
    drawListRows(rows);
  } else {
    const ops = depts.ops || {};
    const rev = ops.revenue || {};
    const srv = ops.servicesSummary || {};
    drawKpi(18, 82, 192, 'ВЫРУЧКА 30Д', `$${formatCompact(rev.revenue30d ?? 0)}`, '#15803d');
    drawKpi(224, 82, 192, 'ЛИДЫ / ПРОДАЖИ', `${rev.leads30d ?? 0} / ${rev.sales30d ?? 0}`, '#d97706');
    drawKpi(430, 82, 192, 'СЕРВИСЫ В СТРОЮ', `${srv.up ?? 0} / ${srv.total ?? 0}`, '#0b5d94');

    const rows = (ops.services || []).map((s) => ({
      left: s.name || s.slug,
      right: `${s.lastStatus === 'down' ? 'СБОЙ' : s.lastStatus === 'degraded' ? 'ЛАГ' : 'В СТРОЮ'} · ${s.lastLatencyMs ? `${s.lastLatencyMs}мс` : `${formatCompact(s.dau)} DAU`}`,
      dot: s.lastStatus === 'down' ? '#dc2626' : s.lastStatus === 'degraded' ? '#d97706' : '#16a34a',
    }));
    drawListRows(rows);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeShowcaseCardTexture(project, index, isSelected) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = isSelected ? '#fffaf0' : '#f4f2ec';
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = isSelected ? '#d97706' : '#d2cfc6';
  ctx.lineWidth = isSelected ? 6 : 3;
  ctx.strokeRect(3, 3, 250, 186);

  ctx.fillStyle = index % 2 === 0 ? '#d8d4ca' : '#e6dfd1';
  ctx.fillRect(18, 20, 130, 84);
  ctx.fillStyle = '#bfb9ac';
  ctx.fillRect(160, 20, 78, 38);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(160, 68, 46, 8);

  ctx.fillStyle = '#1c1c1a';
  ctx.font = 'bold 17px Inter, sans-serif';
  ctx.fillText(String(project?.name || `MODULE 0${index + 1}`).slice(0, 16), 18, 138);

  ctx.fillStyle = '#5c5b56';
  ctx.font = '13px "JetBrains Mono", monospace';
  const rel = project?.latestRelease || `★ ${project?.stars ?? 0}`;
  ctx.fillText(`${rel}  ·  ${project?.platform || 'oss'}`, 18, 166);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlowHaloTexture(accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 256, 160);
  ctx.save();
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 14;
  ctx.shadowColor = accentHex;
  ctx.shadowBlur = 24;
  ctx.strokeRect(18, 18, 220, 124);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function deoverlapLabels(items) {
  const placed = [];
  const sorted = [...items].sort((a, b) => a.y - b.y);
  for (const item of sorted) {
    let x = item.x;
    let y = item.y;
    for (let guard = 0; guard < 6; guard += 1) {
      const hit = placed.find((p) => Math.abs(p.x - x) < 110 && Math.abs(p.y - y) < 28);
      if (!hit) break;
      y = hit.y - 29;
    }
    placed.push({ ...item, x, y });
  }
  return placed;
}

export default function SwissLabScene({
  theme = 'light',
  agents = [],
  feed = { projects: [], departments: {}, isMock: true },
  layoutItems = [],
  interiorStyle = 'swiss',
  editLayoutMode = false,
  selectedFurnitureId = null,
  activeDepartment = 'all',
  selectedAgentId,
  selectedProjectSlug,
  showLabels = false,
  onSelectAgent,
  onSelectProject,
  onSelectDepartment,
  onOpenDepartmentBoard,
  onOpenProjectBoard,
  onSelectFurniture,
  onMoveFurniture,
  cameraCommand,
}) {
  const containerRef = useRef(null);
  const agentsRef = useRef(agents);
  const feedRef = useRef(feed);
  const layoutItemsRef = useRef(layoutItems);
  const interiorStyleRef = useRef(interiorStyle);
  const editLayoutModeRef = useRef(editLayoutMode);
  const selectedFurnitureRef = useRef(selectedFurnitureId);
  const selectedAgentRef = useRef(selectedAgentId);
  const selectedProjectRef = useRef(selectedProjectSlug);
  const showLabelsRef = useRef(showLabels);
  const activeDeptRef = useRef(activeDepartment);
  const hoveredTargetRef = useRef(null);
  const callbacksRef = useRef({
    onSelectAgent,
    onSelectProject,
    onSelectDepartment,
    onOpenDepartmentBoard,
    onOpenProjectBoard,
    onSelectFurniture,
    onMoveFurniture,
  });
  const sceneApiRef = useRef(null);

  const [labels, setLabels] = useState([]);
  const [hoveredAgent, setHoveredAgent] = useState(null);
  const [hoveredBoard, setHoveredBoard] = useState(null);

  agentsRef.current = agents;
  feedRef.current = feed;
  layoutItemsRef.current = layoutItems;
  interiorStyleRef.current = interiorStyle;
  editLayoutModeRef.current = editLayoutMode;
  selectedFurnitureRef.current = selectedFurnitureId;
  selectedAgentRef.current = selectedAgentId;
  selectedProjectRef.current = selectedProjectSlug;
  showLabelsRef.current = showLabels;
  activeDeptRef.current = activeDepartment;
  callbacksRef.current = {
    onSelectAgent,
    onSelectProject,
    onSelectDepartment,
    onOpenDepartmentBoard,
    onOpenProjectBoard,
    onSelectFurniture,
    onMoveFurniture,
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const palette = THEME_PALETTES[theme] || THEME_PALETTES.light;
    const width = container.clientWidth || 860;
    const height = container.clientHeight || 620;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(palette.bg);

    const aspect = width / height;
    const initDept = DEPARTMENTS[activeDeptRef.current] || DEPARTMENTS.all;
    let currentFrustum = initDept.frustum;
    let targetFrustum = initDept.frustum;
    const desiredCamPos = new THREE.Vector3(...initDept.cameraPos);
    const desiredTarget = new THREE.Vector3(...initDept.cameraTarget);
    let animatingCamera = false;

    const camera = new THREE.OrthographicCamera(
      -currentFrustum * aspect,
      currentFrustum * aspect,
      currentFrustum,
      -currentFrustum,
      0.1,
      120
    );
    camera.position.copy(desiredCamPos);
    camera.lookAt(desiredTarget);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = theme === 'dark' ? 1.0 : 1.06;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minZoom = 0.55;
    controls.maxZoom = 2.6;
    controls.maxPolarAngle = Math.PI / 2.2;
    controls.minPolarAngle = Math.PI / 6;
    controls.target.copy(desiredTarget);
    controls.addEventListener('start', () => {
      animatingCamera = false;
    });

    const hemi = new THREE.HemisphereLight(0xffffff, 0xd9d4c7, palette.ambientIntensity);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff9ef, palette.sunIntensity);
    sun.position.set(-10.5, 17.5, 8.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0005;
    sun.shadow.camera.left = -14;
    sun.shadow.camera.right = 16;
    sun.shadow.camera.top = 14;
    sun.shadow.camera.bottom = -14;
    scene.add(sun);

    const coveRnd = new THREE.PointLight(palette.nicheTint, 2.2, 6.5);
    coveRnd.position.set(-2.9, 1.55, -5.0);
    scene.add(coveRnd);

    const coveContent = new THREE.PointLight(palette.nicheTint, 2.2, 6.5);
    coveContent.position.set(3.2, 1.55, -5.0);
    scene.add(coveContent);

    const coveAtriumNorth = new THREE.PointLight(palette.nicheTint, 1.9, 7.5);
    coveAtriumNorth.position.set(8.2, 2.1, -3.5);
    scene.add(coveAtriumNorth);

    const coveAtriumSouth = new THREE.PointLight(palette.nicheTint, 1.8, 7.5);
    coveAtriumSouth.position.set(8.2, 2.1, 2.5);
    scene.add(coveAtriumSouth);

    const studioGround = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.ShadowMaterial({ opacity: theme === 'dark' ? 0.35 : 0.12 })
    );
    studioGround.rotation.x = -Math.PI / 2;
    studioGround.position.y = -0.359;
    studioGround.receiveShadow = true;
    scene.add(studioGround);

    const grid = new THREE.GridHelper(44, 44, palette.gridColor, palette.gridColor);
    grid.position.y = -0.36;
    scene.add(grid);

    const officeGroup = new THREE.Group();
    scene.add(officeGroup);

    // 4 Department Wall/Stand 3D Dashboards (clickable to focus department!)
    const deptBoards = [
      {
        id: 'rnd',
        w: 3.32,
        h: 1.48,
        pos: [-2.90, 1.50, -5.94],
        rotY: 0,
      },
      {
        id: 'content',
        w: 2.65,
        h: 1.46,
        pos: [2.42, 1.50, -5.94],
        rotY: 0,
      },
      {
        id: 'bots',
        w: 2.66,
        h: 1.38,
        pos: [-5.84, 1.52, 2.85],
        rotY: Math.PI / 2,
      },
      {
        id: 'ops',
        w: 2.02,
        h: 1.18,
        pos: [4.65, 1.48, 0.30],
        rotY: 0,
      },
    ];

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy?.() || 4, 8);

    const boardMeshes = deptBoards.map((spec) => {
      const visual = DEPARTMENT_VISUALS[spec.id] || DEPARTMENT_VISUALS.rnd;
      const accentColor = new THREE.Color(visual.accentInt);

      const boardGroup = new THREE.Group();
      boardGroup.position.set(...spec.pos);
      boardGroup.rotation.y = spec.rotY;
      boardGroup.userData = { departmentId: spec.id };

      const tex = makeDepartmentBoardTexture(spec.id, feedRef.current, activeDeptRef.current === spec.id);
      tex.anisotropy = maxAnisotropy;
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        emissive: 0xfff8eb,
        emissiveIntensity: 0.22,
        roughness: 0.3,
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(spec.w, spec.h, 0.04), mat);
      mesh.castShadow = true;
      mesh.userData = { departmentId: spec.id };
      boardGroup.add(mesh);

      // Glowing colored perimeter frame (4 bevelled neon bars + crisp outline)
      const rimThickness = 0.055;
      const rimDepth = 0.068;
      const rimMat = new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 1.25,
        roughness: 0.2,
        metalness: 0.15,
      });
      const topBar = new THREE.Mesh(
        new THREE.BoxGeometry(spec.w + rimThickness * 2, rimThickness, rimDepth),
        rimMat
      );
      topBar.position.set(0, spec.h / 2 + rimThickness / 2, 0.004);
      const botBar = new THREE.Mesh(
        new THREE.BoxGeometry(spec.w + rimThickness * 2, rimThickness, rimDepth),
        rimMat
      );
      botBar.position.set(0, -spec.h / 2 - rimThickness / 2, 0.004);
      const leftBar = new THREE.Mesh(
        new THREE.BoxGeometry(rimThickness, spec.h, rimDepth),
        rimMat
      );
      leftBar.position.set(-spec.w / 2 - rimThickness / 2, 0, 0.004);
      const rightBar = new THREE.Mesh(
        new THREE.BoxGeometry(rimThickness, spec.h, rimDepth),
        rimMat
      );
      rightBar.position.set(spec.w / 2 + rimThickness / 2, 0, 0.004);
      [topBar, botBar, leftBar, rightBar].forEach((bar) => {
        bar.userData = { departmentId: spec.id };
        boardGroup.add(bar);
      });

      const edgeMat = new THREE.LineBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.85,
      });
      const edgeOutline = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(spec.w + rimThickness * 2 + 0.04, spec.h + rimThickness * 2 + 0.04, rimDepth + 0.02)),
        edgeMat
      );
      edgeOutline.userData = { departmentId: spec.id };
      boardGroup.add(edgeOutline);

      // Soft colored glow halo floating around the board contour
      const haloMat = new THREE.MeshBasicMaterial({
        map: makeGlowHaloTexture(visual.accentHex),
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const haloPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(spec.w + 0.56, spec.h + 0.44),
        haloMat
      );
      haloPlane.position.set(0, 0, 0.032);
      boardGroup.add(haloPlane);

      // Subtle local glow light casting colored rim onto adjacent wall/deck
      const glowLight = new THREE.PointLight(visual.accentInt, 0.45, 2.8);
      glowLight.position.set(0, 0, 0.48);
      boardGroup.add(glowLight);

      officeGroup.add(boardGroup);
      return {
        id: spec.id,
        group: boardGroup,
        mesh,
        rimMat,
        edgeMat,
        haloMat,
        glowLight,
      };
    });

    // Showcase project cards inside Content bay right side (with glowing rim too!)
    const cardSpecs = [
      { x: 4.30, y: 1.84, w: 0.82, h: 0.60 },
      { x: 5.18, y: 1.84, w: 0.82, h: 0.60 },
      { x: 4.30, y: 1.14, w: 0.82, h: 0.60 },
      { x: 5.18, y: 1.14, w: 0.82, h: 0.60 },
    ];
    const showcaseCards = cardSpecs.map((pos, idx) => {
      const proj = (feedRef.current.projects || [])[idx];
      const tex = makeShowcaseCardTexture(proj, idx, proj?.slug === selectedProjectRef.current);
      tex.anisotropy = maxAnisotropy;
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        emissive: 0xfff8eb,
        emissiveIntensity: 0.14,
        roughness: 0.36,
      });
      const card = new THREE.Mesh(new THREE.BoxGeometry(pos.w, pos.h, 0.03), mat);
      card.position.set(pos.x, pos.y, -5.94);
      card.castShadow = true;

      const cardRimMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.75,
        roughness: 0.25,
      });
      const cardFrame = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(pos.w + 0.05, pos.h + 0.05, 0.05)),
        new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.7 })
      );
      card.add(cardFrame);
      card.userData = proj?.slug ? { projectSlug: proj.slug, cardIndex: idx, cardRimMat } : { cardIndex: idx, cardRimMat };
      officeGroup.add(card);
      return card;
    });

    const loader = new GLTFLoader();
    let disposed = false;
    let roomFloorMesh = null;

    const applyStyleToRoom = (styleId) => {
      const style = INTERIOR_STYLES[styleId] || INTERIOR_STYLES.swiss;
      if (roomFloorMesh && roomFloorMesh.material) {
        roomFloorMesh.material.color.setHex(style.floorBg);
        roomFloorMesh.material.needsUpdate = true;
      }
    };

    loader.load('/models/swiss_office_room.glb', (gltf) => {
      if (disposed) return;
      const room = gltf.scene;
      room.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          if (child.name === 'FloorSlab') {
            roomFloorMesh = child;
            child.material = child.material.clone();
          }
        }
      });
      applyStyleToRoom(interiorStyleRef.current);
      officeGroup.add(room);
    });

    const furnitureGroup = new THREE.Group();
    officeGroup.add(furnitureGroup);
    const furnitureMeshes = new Map();

    const syncFurniture = (items = [], styleId = 'swiss', isEditMode = false, selectedId = null) => {
      while (furnitureGroup.children.length > 0) {
        furnitureGroup.remove(furnitureGroup.children[0]);
      }
      furnitureMeshes.clear();
      items.forEach((item) => {
        const isSel = isEditMode && selectedId === item.id;
        const valid = isSel ? isFurniturePlacementValid(item, items) : true;
        const grp = buildFurnitureGroup(item, styleId, {
          isSelected: isSel,
          isValid: valid,
          editMode: isEditMode,
        });
        furnitureGroup.add(grp);
        furnitureMeshes.set(item.id, grp);
      });
      applyStyleToRoom(styleId);
    };

    syncFurniture(
      layoutItemsRef.current,
      interiorStyleRef.current,
      editLayoutModeRef.current,
      selectedFurnitureRef.current
    );

    const agentInstances = new Map();

    const syncAgents = (agentList = []) => {
      const wantedIds = new Set(agentList.map((a) => a.id));
      for (const [existingId, entry] of agentInstances.entries()) {
        if (!wantedIds.has(existingId)) {
          officeGroup.remove(entry.holder);
          agentInstances.delete(existingId);
        }
      }

      agentList.forEach((agent) => {
        if (agentInstances.has(agent.id)) return;
        const holder = new THREE.Group();
        holder.position.set(agent.x, 0, agent.z);
        holder.rotation.y = agent.facing || 0;
        holder.userData = { agentId: agent.id };

        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.28, 0.34, 28),
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(agent.accent || '#d97706'),
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.0,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.012;
        holder.add(ring);
        officeGroup.add(holder);

        const entry = { holder, ring, pivots: {} };
        agentInstances.set(agent.id, entry);

        const url = agent.modelUrl || '/models/agent_runner.glb';
        loader.load(url, (gltf) => {
          if (disposed) return;
          const model = gltf.scene;
          model.traverse((node) => {
            if (node.isMesh) {
              node.castShadow = true;
              node.receiveShadow = true;
              node.userData.agentId = agent.id;
            }
            if (
              [
                'LeftArm',
                'RightArm',
                'LeftLeg',
                'RightLeg',
                'LeftKnee',
                'RightKnee',
                'Head',
                'Hips',
                'TabletProp',
              ].includes(node.name)
            ) {
              entry.pivots[node.name] = node;
              entry.pivots[`${node.name}_baseRotX`] = node.rotation.x;
              entry.pivots[`${node.name}_baseRotY`] = node.rotation.y;
              entry.pivots[`${node.name}_basePosY`] = node.position.y;
            }
          });
          holder.add(model);
        });
      });
    };

    syncAgents(agentsRef.current);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const floorIntersect = new THREE.Vector3();
    const interactableBoards = boardMeshes.map((b) => b.group);
    let pointerDownClient = null;
    let dragState = null;

    const projectToFloor = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.ray.intersectPlane(floorPlane, floorIntersect)) {
        return { x: floorIntersect.x, z: floorIntersect.z };
      }
      return null;
    };

    const pickTarget = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const roots = editLayoutModeRef.current
        ? [furnitureGroup]
        : [
            ...Array.from(agentInstances.values()).map((a) => a.holder),
            ...interactableBoards,
            ...showcaseCards,
          ];
      const hits = raycaster.intersectObjects(roots, true);
      if (!hits.length) return null;
      let cur = hits[0].object;
      while (
        cur &&
        !cur.userData?.furnitureId &&
        !cur.userData?.agentId &&
        !cur.userData?.projectSlug &&
        !cur.userData?.departmentId
      ) {
        cur = cur.parent;
      }
      if (!cur?.userData) return null;
      return {
        ...cur.userData,
        clientX: event.clientX - rect.left,
        clientY: event.clientY - rect.top,
        stageWidth: rect.width,
        stageHeight: rect.height,
      };
    };

    const handlePointerDown = (event) => {
      pointerDownClient = { x: event.clientX, y: event.clientY };

      if (editLayoutModeRef.current) {
        const hit = pickTarget(event);
        if (hit?.furnitureId) {
          const item = layoutItemsRef.current.find((f) => f.id === hit.furnitureId);
          const floorPt = projectToFloor(event);
          if (item && floorPt) {
            controls.enabled = false;
            dragState = {
              id: item.id,
              offsetX: item.x - floorPt.x,
              offsetZ: item.z - floorPt.z,
              lastValidX: item.x,
              lastValidZ: item.z,
              moved: false,
            };
            callbacksRef.current.onSelectFurniture?.(item.id);
          }
        }
      }
    };

    const handlePointerUp = (event) => {
      if (dragState) {
        controls.enabled = true;
        const finished = dragState;
        dragState = null;
        pointerDownClient = null;
        if (finished.moved) {
          callbacksRef.current.onMoveFurniture?.(finished.id, finished.lastValidX, finished.lastValidZ);
        }
        return;
      }

      if (!pointerDownClient) return;
      const moveDist = Math.hypot(
        event.clientX - pointerDownClient.x,
        event.clientY - pointerDownClient.y
      );
      pointerDownClient = null;
      if (moveDist > 6) return;

      const hit = pickTarget(event);
      if (editLayoutModeRef.current) {
        if (hit?.furnitureId) callbacksRef.current.onSelectFurniture?.(hit.furnitureId);
        return;
      }

      if (hit?.agentId && callbacksRef.current.onSelectAgent) {
        callbacksRef.current.onSelectAgent(hit.agentId);
      } else if (hit?.departmentId) {
        if (callbacksRef.current.onOpenDepartmentBoard) {
          callbacksRef.current.onOpenDepartmentBoard(hit.departmentId);
        } else if (callbacksRef.current.onSelectDepartment) {
          callbacksRef.current.onSelectDepartment(hit.departmentId);
        }
      } else if (hit?.projectSlug) {
        if (callbacksRef.current.onOpenProjectBoard) {
          callbacksRef.current.onOpenProjectBoard(hit.projectSlug);
        } else if (callbacksRef.current.onSelectProject) {
          callbacksRef.current.onSelectProject(hit.projectSlug);
        }
      }
    };

    const handlePointerMove = (event) => {
      if (dragState && editLayoutModeRef.current) {
        const floorPt = projectToFloor(event);
        const item = layoutItemsRef.current.find((f) => f.id === dragState.id);
        const grp = furnitureMeshes.get(dragState.id);
        if (floorPt && item && grp) {
          const snapX = Math.round((floorPt.x + dragState.offsetX) * 4) / 4;
          const snapZ = Math.round((floorPt.z + dragState.offsetZ) * 4) / 4;
          grp.position.set(snapX, 0, snapZ);
          dragState.moved = true;
          const candidate = { ...item, x: snapX, z: snapZ };
          if (isFurniturePlacementValid(candidate, layoutItemsRef.current)) {
            dragState.lastValidX = snapX;
            dragState.lastValidZ = snapZ;
          }
        }
        renderer.domElement.style.cursor = 'grabbing';
        return;
      }

      const hit = pickTarget(event);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      setHoveredAgent(hit?.agentId || null);

      if (!editLayoutModeRef.current && hit?.departmentId) {
        const nextHover = {
          type: 'dept',
          id: hit.departmentId,
          x: hit.clientX,
          y: hit.clientY,
          w: hit.stageWidth,
          h: hit.stageHeight,
        };
        hoveredTargetRef.current = nextHover;
        setHoveredBoard(nextHover);
      } else if (!editLayoutModeRef.current && hit?.projectSlug) {
        const nextHover = {
          type: 'project',
          slug: hit.projectSlug,
          x: hit.clientX,
          y: hit.clientY,
          w: hit.stageWidth,
          h: hit.stageHeight,
        };
        hoveredTargetRef.current = nextHover;
        setHoveredBoard(nextHover);
      } else if (hoveredTargetRef.current) {
        hoveredTargetRef.current = null;
        setHoveredBoard(null);
      }
    };

    const handlePointerLeave = () => {
      if (dragState) {
        controls.enabled = true;
        dragState = null;
      }
      renderer.domElement.style.cursor = 'grab';
      setHoveredAgent(null);
      if (hoveredTargetRef.current) {
        hoveredTargetRef.current = null;
        setHoveredBoard(null);
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 860;
      const h = container.clientHeight || 620;
      const nextAspect = w / h;
      camera.left = -currentFrustum * nextAspect;
      camera.right = currentFrustum * nextAspect;
      camera.top = currentFrustum;
      camera.bottom = -currentFrustum;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    sceneApiRef.current = {
      syncAgents,
      syncFurniture,
      zoomBy: (factor) => {
        camera.zoom = THREE.MathUtils.clamp(camera.zoom * factor, 0.55, 2.6);
        camera.updateProjectionMatrix();
      },
      focusDepartment: (deptId) => {
        const spec = DEPARTMENTS[deptId] || DEPARTMENTS.all;
        desiredCamPos.set(...spec.cameraPos);
        desiredTarget.set(...spec.cameraTarget);
        targetFrustum = spec.frustum;
        camera.zoom = 1;
        animatingCamera = true;
      },
      updateBoards: (nextFeed, nextDeptId, nextProjectSlug) => {
        boardMeshes.forEach(({ id, mesh }) => {
          const oldTex = mesh.material.map;
          const nextTex = makeDepartmentBoardTexture(id, nextFeed, nextDeptId === id);
          nextTex.anisotropy = maxAnisotropy;
          mesh.material.map = nextTex;
          mesh.material.needsUpdate = true;
          if (oldTex) oldTex.dispose();
        });
        showcaseCards.forEach((card, idx) => {
          const proj = (nextFeed?.projects || [])[idx];
          const oldTex = card.material.map;
          const nextTex = makeShowcaseCardTexture(proj, idx, proj?.slug === nextProjectSlug);
          nextTex.anisotropy = maxAnisotropy;
          card.material.map = nextTex;
          card.material.needsUpdate = true;
          card.userData = {
            ...card.userData,
            ...(proj?.slug ? { projectSlug: proj.slug } : { projectSlug: undefined }),
          };
          if (oldTex) oldTex.dispose();
        });
      },
    };

    let rafId = 0;
    let lastLabelSync = 0;
    const clock = new THREE.Clock();
    const projected = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const nextLabels = [];
      const w = container.clientWidth || 860;
      const h = container.clientHeight || 620;

      if (animatingCamera) {
        camera.position.lerp(desiredCamPos, 0.12);
        controls.target.lerp(desiredTarget, 0.12);
        currentFrustum += (targetFrustum - currentFrustum) * 0.12;
        const curAspect = w / h;
        camera.left = -currentFrustum * curAspect;
        camera.right = currentFrustum * curAspect;
        camera.top = currentFrustum;
        camera.bottom = -currentFrustum;
        camera.updateProjectionMatrix();
        if (
          camera.position.distanceTo(desiredCamPos) < 0.04 &&
          Math.abs(targetFrustum - currentFrustum) < 0.03
        ) {
          animatingCamera = false;
        }
      }

      // Pulse and amplify glowing outline on the 4 department dashboards
      const hoveredDeptId =
        hoveredTargetRef.current?.type === 'dept' ? hoveredTargetRef.current.id : null;
      const hoveredProjectSlug =
        hoveredTargetRef.current?.type === 'project' ? hoveredTargetRef.current.slug : null;

      boardMeshes.forEach(({ id, group, mesh, rimMat, edgeMat, haloMat, glowLight }, idx) => {
        const isHovered = hoveredDeptId === id;
        const isSelected = activeDeptRef.current === id;
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.8 + idx * 1.1);

        const targetScale = isHovered ? 1.045 : isSelected ? 1.02 : 1.0;
        group.scale.x += (targetScale - group.scale.x) * 0.18;
        group.scale.y += (targetScale - group.scale.y) * 0.18;
        group.scale.z += (targetScale - group.scale.z) * 0.18;

        rimMat.emissiveIntensity = isHovered
          ? 2.8 + pulse * 0.5
          : isSelected
            ? 2.0 + pulse * 0.35
            : 1.2 + pulse * 0.25;
        haloMat.opacity = isHovered ? 0.88 : isSelected ? 0.65 : 0.42 + pulse * 0.1;
        edgeMat.opacity = isHovered ? 1.0 : isSelected ? 0.92 : 0.78;
        mesh.material.emissiveIntensity = isHovered ? 0.34 : isSelected ? 0.28 : 0.2;
        glowLight.intensity = isHovered ? 1.35 : isSelected ? 0.85 : 0.42 + pulse * 0.12;
      });

      showcaseCards.forEach((card) => {
        const slug = card.userData?.projectSlug;
        const isHovered = Boolean(slug && hoveredProjectSlug === slug);
        const isSelected = Boolean(slug && selectedProjectRef.current === slug);
        const targetScale = isHovered ? 1.08 : isSelected ? 1.04 : 1.0;
        card.scale.x += (targetScale - card.scale.x) * 0.18;
        card.scale.y += (targetScale - card.scale.y) * 0.18;
        card.material.emissiveIntensity = isHovered ? 0.36 : isSelected ? 0.26 : 0.14;
      });

      agentsRef.current.forEach((agent, idx) => {
        const inst = agentInstances.get(agent.id);
        if (!inst) return;
        const { holder, ring, pivots } = inst;

        holder.position.set(agent.x, 0, agent.z);
        const diff = ((agent.facing - holder.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        holder.rotation.y += diff * 0.16;

        const isSelected = selectedAgentRef.current === agent.id;
        ring.material.opacity = isSelected ? 0.78 : 0.0;

        const { LeftArm, RightArm, LeftLeg, RightLeg, LeftKnee, RightKnee, Head, Hips, TabletProp } = pivots;
        const targetHipY = agent.seated ? 0.50 : (pivots.Hips_basePosY ?? 0.78);
        if (Hips) {
          Hips.position.y += (targetHipY - Hips.position.y) * 0.22;
        }
        if (TabletProp) {
          TabletProp.visible = !agent.seated;
        }

        if (agent.state === 'walking') {
          const swing = Math.sin(t * 7.5 + idx) * 0.42;
          if (LeftLeg) LeftLeg.rotation.x = swing;
          if (RightLeg) RightLeg.rotation.x = -swing;
          if (LeftKnee) LeftKnee.rotation.x = 0;
          if (RightKnee) RightKnee.rotation.x = 0;
          if (LeftArm) LeftArm.rotation.x = (pivots.LeftArm_baseRotX || 0) - swing * 0.45;
          if (RightArm) RightArm.rotation.x = (pivots.RightArm_baseRotX || 0) + swing * 0.22;
        } else if (agent.seated) {
          // Realistic seated pose on ergonomic office chair / sofa: thighs forward (-81 deg), shins vertical (+81 deg)
          if (LeftLeg) LeftLeg.rotation.x = -1.42;
          if (RightLeg) RightLeg.rotation.x = -1.42;
          if (LeftKnee) LeftKnee.rotation.x = 1.42;
          if (RightKnee) RightKnee.rotation.x = 1.42;
          if (agent.state === 'typing') {
            if (LeftArm) LeftArm.rotation.x = -1.04 + Math.sin(t * 15 + idx) * 0.08;
            if (RightArm) RightArm.rotation.x = -1.04 + Math.cos(t * 15 + idx) * 0.08;
            if (Head) {
              Head.rotation.y = Math.sin(t * 1.1 + idx) * 0.14;
              Head.rotation.x = 0.08;
            }
          } else {
            if (LeftArm) LeftArm.rotation.x = -0.62 + Math.sin(t * 1.8 + idx) * 0.05;
            if (RightArm) RightArm.rotation.x = -0.62 + Math.cos(t * 1.8 + idx) * 0.05;
            if (Head) {
              Head.rotation.y = Math.sin(t * 0.9 + idx) * 0.22;
              Head.rotation.x = 0;
            }
          }
        } else if (agent.state === 'collab' || agent.state === 'inspecting') {
          if (LeftLeg) LeftLeg.rotation.x = 0;
          if (RightLeg) RightLeg.rotation.x = 0;
          if (LeftKnee) LeftKnee.rotation.x = 0;
          if (RightKnee) RightKnee.rotation.x = 0;
          const stKey = String(agent.station || '');
          if (stKey.includes('pingpong') || stKey.includes('arcade')) {
            // Energetic game-break rally motion
            if (RightArm) RightArm.rotation.x = -0.85 + Math.sin(t * 7.2 + idx) * 0.42;
            if (LeftArm) LeftArm.rotation.x = -0.55 + Math.cos(t * 5.4 + idx) * 0.25;
            if (Head) {
              Head.rotation.y = Math.sin(t * 4.2 + idx) * 0.28;
              Head.rotation.x = 0.06;
            }
          } else if (stKey.includes('stage')) {
            // Presentation gesture at Atrium Demo Stage
            if (RightArm) RightArm.rotation.x = -0.78 + Math.sin(t * 3.4 + idx) * 0.30;
            if (LeftArm) LeftArm.rotation.x = -0.40 + Math.cos(t * 2.2 + idx) * 0.14;
            if (Head) {
              Head.rotation.y = Math.sin(t * 1.4 + idx) * 0.32;
              Head.rotation.x = -0.04;
            }
          } else {
            if (RightArm) RightArm.rotation.x = (pivots.RightArm_baseRotX || -0.35) + Math.sin(t * 2.5 + idx) * 0.14;
            if (Head) {
              Head.rotation.y = Math.sin(t * 1.1 + idx) * 0.18;
              Head.rotation.x = 0;
            }
          }
        } else {
          if (LeftLeg) LeftLeg.rotation.x = 0;
          if (RightLeg) RightLeg.rotation.x = 0;
          if (LeftKnee) LeftKnee.rotation.x = 0;
          if (RightKnee) RightKnee.rotation.x = 0;
          if (Head) {
            Head.rotation.y = Math.sin(t * 0.8 + idx) * 0.06;
            Head.rotation.x = 0;
          }
        }

        const showActiveBubble = Boolean(agent.taskAssignedByUser);
        if (showLabelsRef.current || isSelected || showActiveBubble) {
          projected.set(agent.x, agent.seated ? 1.46 : 1.72, agent.z).project(camera);
          if (projected.z < 1) {
            nextLabels.push({
              id: agent.id,
              name: agent.name,
              stateText: agent.statusText || agent.state.toUpperCase(),
              accent: agent.accent,
              selected: isSelected,
              activeBubble: showActiveBubble,
              x: (projected.x * 0.5 + 0.5) * w,
              y: (-projected.y * 0.5 + 0.5) * h,
            });
          }
        }
      });

      if (t - lastLabelSync > 0.05) {
        lastLabelSync = t;
        setLabels(deoverlapLabels(nextLabels));
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      controls.dispose();
      renderer.dispose();
    };
  }, [theme]);

  const agentSignature = agents.map((a) => `${a.id}:${a.modelUrl}`).join('|');

  useEffect(() => {
    sceneApiRef.current?.syncAgents?.(agentsRef.current);
  }, [agentSignature, theme]);

  useEffect(() => {
    sceneApiRef.current?.syncFurniture?.(
      layoutItems,
      interiorStyle,
      editLayoutMode,
      selectedFurnitureId
    );
  }, [layoutItems, interiorStyle, editLayoutMode, selectedFurnitureId, theme]);

  useEffect(() => {
    sceneApiRef.current?.updateBoards?.(feed, activeDepartment, selectedProjectSlug);
  }, [feed, activeDepartment, selectedProjectSlug]);

  useEffect(() => {
    sceneApiRef.current?.focusDepartment?.(activeDepartment);
  }, [activeDepartment]);

  useEffect(() => {
    if (!cameraCommand || !sceneApiRef.current) return;
    if (cameraCommand.type === 'in') sceneApiRef.current.zoomBy(1.18);
    if (cameraCommand.type === 'out') sceneApiRef.current.zoomBy(0.84);
    if (cameraCommand.type === 'reset') sceneApiRef.current.focusDepartment(activeDepartment);
  }, [cameraCommand, activeDepartment]);

  const hoverDeptSummary =
    hoveredBoard?.type === 'dept' ? getDepartmentPreviewSummary(hoveredBoard.id, feed) : null;
  const hoverProject =
    hoveredBoard?.type === 'project'
      ? (feed?.projects || []).find((p) => p.slug === hoveredBoard.slug) || null
      : null;

  const hoverPosStyle = hoveredBoard
    ? {
        left: `${Math.min(Math.max(hoveredBoard.x + 18, 14), Math.max(14, (hoveredBoard.w || 760) - 320))}px`,
        top: `${Math.min(Math.max(hoveredBoard.y - 24, 54), Math.max(54, (hoveredBoard.h || 540) - 240))}px`,
      }
    : null;

  return (
    <div className="viewport-stage">
      <div ref={containerRef} className="three-canvas-host" />
      <div className="agent-overlay-layer" aria-hidden="true">
        {labels
          .filter((item) => showLabels || item.id === hoveredAgent || item.selected || item.activeBubble)
          .map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectAgent && onSelectAgent(item.id)}
              className={`agent-pill ${item.selected ? 'is-selected' : ''}`}
              style={{
                transform: `translate(${Math.round(item.x)}px, ${Math.round(item.y)}px) translate(-50%, -100%)`,
                '--pill-accent': item.accent,
              }}
            >
              <span className="pill-dot" />
              <span className="pill-name">{item.name}</span>
              <span className="pill-state">{item.stateText}</span>
            </button>
          ))}
      </div>

      {hoverDeptSummary && hoverPosStyle && (
        <div
          className="board-hover-card"
          style={{ ...hoverPosStyle, '--hover-accent': hoverDeptSummary.accentHex }}
          role="status"
          aria-live="polite"
        >
          <div className="board-hover-head">
            <span className="board-hover-code">
              <span className="board-hover-dot" />
              {hoverDeptSummary.code}
            </span>
            <span className={`dept-mode-badge ${hoverDeptSummary.isMock ? '' : 'is-live'}`}>
              {hoverDeptSummary.isMock ? 'ДЕМО' : 'ЖИВЫЕ'}
            </span>
          </div>
          <div className="board-hover-kpis">
            {hoverDeptSummary.kpis.map((k) => (
              <div key={k.label} className="board-hover-kpi">
                <span>{k.label}</span>
                <strong>{k.value}</strong>
              </div>
            ))}
          </div>
          <ul className="board-hover-rows">
            {hoverDeptSummary.rows.slice(0, 3).map((r, i) => (
              <li key={`${r.name}-${i}`}>
                <span className="board-hover-row-name">{r.name}</span>
                <span className="board-hover-row-metric">{r.metric}</span>
              </li>
            ))}
          </ul>
          <div className="board-hover-cta">Кликните по стенду, чтобы открыть проекты и статистику ↗</div>
        </div>
      )}

      {hoverProject && hoverPosStyle && (
        <div
          className="board-hover-card"
          style={{ ...hoverPosStyle, '--hover-accent': '#f59e0b' }}
          role="status"
          aria-live="polite"
        >
          <div className="board-hover-head">
            <span className="board-hover-code">
              <span className="board-hover-dot" />
              ВИТРИНА ПРОЕКТА
            </span>
            <span className="badge-pill">{hoverProject.latestRelease || 'v1.0'}</span>
          </div>
          <div className="board-hover-proj-title">{hoverProject.name}</div>
          <div className="board-hover-proj-desc">{hoverProject.description}</div>
          <div className="board-hover-proj-stats mono-num">
            <span>★ {hoverProject.stars || 0} звёзд</span>
            <span>↓ {formatCompactNumber(hoverProject.downloads || 0)} скач.</span>
            <span>{hoverProject.platform || 'oss'}</span>
          </div>
          <div className="board-hover-cta">Кликните, чтобы открыть карточку проекта ↗</div>
        </div>
      )}
    </div>
  );
}
