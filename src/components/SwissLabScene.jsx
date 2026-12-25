import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DEPARTMENTS } from '../lib/officeSimulation';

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
    rnd: '01 // R&D & OPEN SOURCE',
    content: '02 // CONTENT & MEDIA LAB',
    bots: '03 // TELEGRAM BOTS FLEET',
    ops: '04 // REVENUE & INFRA OPS',
  };

  ctx.fillStyle = '#fbfaf6';
  ctx.font = 'bold 21px "JetBrains Mono", monospace';
  ctx.fillText(titles[deptId] || deptId.toUpperCase(), 32, 48);

  // Mode badge
  ctx.fillStyle = isMock ? '#57534e' : '#15803d';
  ctx.fillRect(466, 26, 142, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px "JetBrains Mono", monospace';
  ctx.fillText(isMock ? 'MOCK DEMO' : '● LIVE OWNER', 480, 46);

  const drawKpi = (x, y, w, label, val, accent = '#1c1c1a') => {
    ctx.fillStyle = '#eae6dc';
    ctx.fillRect(x, y, w, 74);
    ctx.fillStyle = accent;
    ctx.fillRect(x, y, 5, 74);
    ctx.fillStyle = '#686660';
    ctx.font = 'bold 13px "JetBrains Mono", monospace';
    ctx.fillText(label, x + 16, y + 24);
    ctx.fillStyle = '#1c1c1a';
    ctx.font = 'bold 28px Inter, sans-serif';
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
      ctx.font = 'bold 16px Inter, sans-serif';
      ctx.fillText(String(row.left || '').slice(0, 28), 46, y + 23);
      ctx.fillStyle = '#5c5b56';
      ctx.font = '15px "JetBrains Mono", monospace';
      ctx.fillText(String(row.right || '').slice(0, 24), 390, y + 23);
    });
  };

  if (deptId === 'rnd') {
    const rnd = depts.rnd || {};
    drawKpi(18, 82, 192, 'GITHUB STARS', `★ ${formatCompact(rnd.totalStars ?? feed?.totalStars)}`, '#d97706');
    drawKpi(224, 82, 192, 'DOWNLOADS', `↓ ${formatCompact(rnd.totalDownloads ?? feed?.totalDownloads)}`, '#0b5d94');
    drawKpi(430, 82, 192, 'OSS REPOS', `${rnd.repoCount ?? (rnd.items?.length || 0)}`, '#1c1c1a');

    const rows = (rnd.items || []).map((item) => ({
      left: item.name,
      right: `${item.latestRelease || 'v1.0'}  ★${formatCompact(item.stars)}`,
      dot: item.lastStatus === 'up' ? '#16a34a' : '#d97706',
    }));
    if (rnd.mynotch) {
      rows.unshift({
        left: rnd.mynotch.name,
        right: `${rnd.mynotch.users} inst · +${rnd.mynotch.new7d} 7d`,
        dot: '#0b5d94',
      });
    }
    drawListRows(rows);
  } else if (deptId === 'content') {
    const c = depts.content || {};
    drawKpi(18, 82, 192, 'CHANNEL VIEWS', formatCompact(c.totalViews ?? feed?.totalViews), '#0284c7');
    drawKpi(224, 82, 192, 'SUBSCRIBERS', formatCompact(c.totalSubscribers ?? 0), '#d97706');
    drawKpi(430, 82, 192, 'SITE 7D', formatCompact(c.siteViews7d ?? 0), '#15803d');

    const rows = (c.channels || []).map((ch) => ({
      left: `${String(ch.platform || '').toUpperCase()} · ${ch.channelName}`,
      right: `${formatCompact(ch.subscribers)} subs`,
      dot: '#0284c7',
    }));
    if (c.runs?.[0]) {
      rows.push({
        left: `RUN: ${c.runs[0].topic || c.runs[0].kind}`,
        right: String(c.runs[0].status || 'queued').toUpperCase(),
        dot: '#d97706',
      });
    }
    drawListRows(rows);
  } else if (deptId === 'bots') {
    const b = depts.bots || {};
    const totals = b.totals || {};
    drawKpi(18, 82, 192, 'FLEET USERS', formatCompact(totals.totalUsers ?? 0), '#7c3aed');
    drawKpi(224, 82, 192, 'ACTIONS / 24H', formatCompact(totals.actions24h ?? 0), '#d97706');
    drawKpi(430, 82, 192, 'TG STARS', `★ ${formatCompact(totals.totalStars ?? 0)}`, '#15803d');

    const rows = (b.items || []).map((bot) => ({
      left: bot.name,
      right: `${formatCompact(bot.users)} usr · +${bot.new7d} 7d`,
      dot: '#7c3aed',
    }));
    drawListRows(rows);
  } else {
    const ops = depts.ops || {};
    const rev = ops.revenue || {};
    const srv = ops.servicesSummary || {};
    drawKpi(18, 82, 192, 'REVENUE 30D', `$${formatCompact(rev.revenue30d ?? 0)}`, '#15803d');
    drawKpi(224, 82, 192, 'LEADS / SALES', `${rev.leads30d ?? 0} / ${rev.sales30d ?? 0}`, '#d97706');
    drawKpi(430, 82, 192, 'SERVICES UP', `${srv.up ?? 0} / ${srv.total ?? 0}`, '#0b5d94');

    const rows = (ops.services || []).map((s) => ({
      left: s.name || s.slug,
      right: `${String(s.lastStatus || 'up').toUpperCase()} · ${s.lastLatencyMs ? `${s.lastLatencyMs}ms` : `${formatCompact(s.dau)} dau`}`,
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

export default function SwissLabScene({
  theme = 'light',
  agents = [],
  feed = { projects: [], departments: {}, isMock: true },
  activeDepartment = 'all',
  selectedAgentId,
  selectedProjectSlug,
  showLabels = false,
  onSelectAgent,
  onSelectProject,
  onSelectDepartment,
  cameraCommand,
}) {
  const containerRef = useRef(null);
  const agentsRef = useRef(agents);
  const selectedAgentRef = useRef(selectedAgentId);
  const showLabelsRef = useRef(showLabels);
  const activeDeptRef = useRef(activeDepartment);
  const callbacksRef = useRef({ onSelectAgent, onSelectProject, onSelectDepartment });
  const sceneApiRef = useRef(null);

  const [labels, setLabels] = useState([]);
  const [hoveredAgent, setHoveredAgent] = useState(null);

  agentsRef.current = agents;
  selectedAgentRef.current = selectedAgentId;
  showLabelsRef.current = showLabels;
  activeDeptRef.current = activeDepartment;
  callbacksRef.current = { onSelectAgent, onSelectProject, onSelectDepartment };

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
    sun.position.set(-11.5, 16.5, 7.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0005;
    sun.shadow.camera.left = -12;
    sun.shadow.camera.right = 12;
    sun.shadow.camera.top = 12;
    sun.shadow.camera.bottom = -12;
    scene.add(sun);

    const coveRnd = new THREE.PointLight(palette.nicheTint, 2.2, 6.5);
    coveRnd.position.set(-2.9, 1.55, -5.0);
    scene.add(coveRnd);

    const coveContent = new THREE.PointLight(palette.nicheTint, 2.2, 6.5);
    coveContent.position.set(3.2, 1.55, -5.0);
    scene.add(coveContent);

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

    const boardMeshes = deptBoards.map((spec) => {
      const mat = new THREE.MeshStandardMaterial({
        map: makeDepartmentBoardTexture(spec.id, feed, activeDeptRef.current === spec.id),
        emissive: 0xfff8eb,
        emissiveIntensity: 0.18,
        roughness: 0.32,
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(spec.w, spec.h, 0.04), mat);
      mesh.position.set(...spec.pos);
      mesh.rotation.y = spec.rotY;
      mesh.castShadow = true;
      mesh.userData = { departmentId: spec.id };
      officeGroup.add(mesh);
      return { id: spec.id, mesh };
    });

    // Showcase project cards inside Content bay right side
    const cardSpecs = [
      { x: 4.30, y: 1.84, w: 0.82, h: 0.60 },
      { x: 5.18, y: 1.84, w: 0.82, h: 0.60 },
      { x: 4.30, y: 1.14, w: 0.82, h: 0.60 },
      { x: 5.18, y: 1.14, w: 0.82, h: 0.60 },
    ];
    const showcaseCards = cardSpecs.map((pos, idx) => {
      const proj = (feed.projects || [])[idx];
      const mat = new THREE.MeshStandardMaterial({
        map: makeShowcaseCardTexture(proj, idx, proj?.slug === selectedProjectSlug),
        roughness: 0.36,
      });
      const card = new THREE.Mesh(new THREE.BoxGeometry(pos.w, pos.h, 0.03), mat);
      card.position.set(pos.x, pos.y, -5.94);
      card.castShadow = true;
      if (proj?.slug) card.userData = { projectSlug: proj.slug };
      officeGroup.add(card);
      return card;
    });

    const loader = new GLTFLoader();
    let disposed = false;

    loader.load('/models/swiss_office_room.glb', (gltf) => {
      if (disposed) return;
      const room = gltf.scene;
      room.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      officeGroup.add(room);
    });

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
            if (['LeftArm', 'RightArm', 'LeftLeg', 'RightLeg', 'Head', 'Hips'].includes(node.name)) {
              entry.pivots[node.name] = node;
              entry.pivots[`${node.name}_baseRotX`] = node.rotation.x;
              entry.pivots[`${node.name}_baseRotY`] = node.rotation.y;
            }
          });
          holder.add(model);
        });
      });
    };

    syncAgents(agentsRef.current);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const interactableBoards = boardMeshes.map((b) => b.mesh);

    const pickTarget = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const roots = [
        ...Array.from(agentInstances.values()).map((a) => a.holder),
        ...interactableBoards,
        ...showcaseCards,
      ];
      const hits = raycaster.intersectObjects(roots, true);
      if (!hits.length) return null;
      let cur = hits[0].object;
      while (cur && !cur.userData?.agentId && !cur.userData?.projectSlug && !cur.userData?.departmentId) {
        cur = cur.parent;
      }
      return cur?.userData || null;
    };

    const handlePointerDown = (event) => {
      const hit = pickTarget(event);
      if (hit?.agentId && callbacksRef.current.onSelectAgent) {
        callbacksRef.current.onSelectAgent(hit.agentId);
      } else if (hit?.departmentId && callbacksRef.current.onSelectDepartment) {
        callbacksRef.current.onSelectDepartment(hit.departmentId);
      } else if (hit?.projectSlug && callbacksRef.current.onSelectProject) {
        callbacksRef.current.onSelectProject(hit.projectSlug);
      }
    };

    const handlePointerMove = (event) => {
      const hit = pickTarget(event);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      setHoveredAgent(hit?.agentId || null);
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);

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
          mesh.material.map = makeDepartmentBoardTexture(id, nextFeed, nextDeptId === id);
          mesh.material.needsUpdate = true;
          if (oldTex) oldTex.dispose();
        });
        showcaseCards.forEach((card, idx) => {
          const proj = (nextFeed?.projects || [])[idx];
          const oldTex = card.material.map;
          card.material.map = makeShowcaseCardTexture(proj, idx, proj?.slug === nextProjectSlug);
          card.material.needsUpdate = true;
          card.userData = proj?.slug ? { projectSlug: proj.slug } : {};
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

      agentsRef.current.forEach((agent, idx) => {
        const inst = agentInstances.get(agent.id);
        if (!inst) return;
        const { holder, ring, pivots } = inst;

        holder.position.set(agent.x, 0, agent.z);
        const diff = ((agent.facing - holder.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        holder.rotation.y += diff * 0.16;

        const isSelected = selectedAgentRef.current === agent.id;
        ring.material.opacity = isSelected ? 0.78 : 0.0;

        const { LeftArm, RightArm, LeftLeg, RightLeg, Head } = pivots;
        if (agent.state === 'walking') {
          const swing = Math.sin(t * 7.5 + idx) * 0.42;
          if (LeftLeg) LeftLeg.rotation.x = swing;
          if (RightLeg) RightLeg.rotation.x = -swing;
          if (LeftArm) LeftArm.rotation.x = (pivots.LeftArm_baseRotX || 0) - swing * 0.45;
          if (RightArm) RightArm.rotation.x = (pivots.RightArm_baseRotX || 0) + swing * 0.22;
        } else if (agent.state === 'typing') {
          if (LeftLeg) LeftLeg.rotation.x = 0;
          if (RightLeg) RightLeg.rotation.x = 0;
          if (LeftArm) LeftArm.rotation.x = (pivots.LeftArm_baseRotX || -0.75) + Math.sin(t * 14 + idx) * 0.08;
          if (RightArm) RightArm.rotation.x = (pivots.RightArm_baseRotX || -0.75) + Math.cos(t * 14 + idx) * 0.08;
          if (Head) Head.rotation.y = Math.sin(t * 1.4 + idx) * 0.08;
        } else if (agent.state === 'collab' || agent.state === 'inspecting') {
          if (LeftLeg) LeftLeg.rotation.x = 0;
          if (RightLeg) RightLeg.rotation.x = 0;
          if (RightArm) RightArm.rotation.x = (pivots.RightArm_baseRotX || -0.35) + Math.sin(t * 2.5 + idx) * 0.14;
          if (Head) Head.rotation.y = Math.sin(t * 1.1 + idx) * 0.18;
        } else {
          if (LeftLeg) LeftLeg.rotation.x = 0;
          if (RightLeg) RightLeg.rotation.x = 0;
          if (Head) Head.rotation.y = Math.sin(t * 0.8 + idx) * 0.06;
        }

        if (showLabelsRef.current || isSelected) {
          projected.set(agent.x, 1.72, agent.z).project(camera);
          if (projected.z < 1) {
            nextLabels.push({
              id: agent.id,
              name: agent.name,
              stateText: agent.statusText || agent.state.toUpperCase(),
              accent: agent.accent,
              selected: isSelected,
              x: (projected.x * 0.5 + 0.5) * w,
              y: (-projected.y * 0.5 + 0.5) * h,
            });
          }
        }
      });

      if (t - lastLabelSync > 0.05) {
        lastLabelSync = t;
        setLabels(nextLabels);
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
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      controls.dispose();
      renderer.dispose();
    };
  }, [theme]);

  const agentSignature = agents.map((a) => `${a.id}:${a.modelUrl}`).join('|');

  useEffect(() => {
    sceneApiRef.current?.syncAgents?.(agentsRef.current);
  }, [agentSignature, theme]);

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

  return (
    <div className="viewport-stage">
      <div ref={containerRef} className="three-canvas-host" />
      <div className="agent-overlay-layer" aria-hidden="true">
        {labels
          .filter((item) => showLabels || item.id === hoveredAgent || item.selected)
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
    </div>
  );
}
