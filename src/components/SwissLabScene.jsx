import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const THEME_PALETTES = {
  light: {
    bg: 0xfbfaf6,
    gridColor: 0xe6e4dc,
    ambientIntensity: 0.92,
    sunIntensity: 1.55,
    amber: 0xf59e0b,
    nicheTint: 0xfff3dc,
  },
  dark: {
    bg: 0x111110,
    gridColor: 0x262622,
    ambientIntensity: 0.65,
    sunIntensity: 1.18,
    amber: 0xfbbf24,
    nicheTint: 0xffe4b5,
  },
};

function formatCompact(num) {
  const val = Number(num) || 0;
  if (val >= 1000) {
    return `${(val / 1000).toFixed(val >= 10000 ? 0 : 1)}k`;
  }
  return String(val);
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

  // Subtle architectural graphic inside each card
  ctx.fillStyle = index % 2 === 0 ? '#d8d4ca' : '#e6dfd1';
  ctx.fillRect(18, 22, 130, 88);
  ctx.fillStyle = '#bfb9ac';
  ctx.fillRect(160, 22, 78, 40);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(160, 72, 46, 8);

  ctx.fillStyle = '#1c1c1a';
  ctx.font = 'bold 18px Inter, sans-serif';
  ctx.fillText(String(project?.name || `MODULE 0${index + 1}`).slice(0, 16), 18, 142);

  ctx.fillStyle = '#5c5b56';
  ctx.font = '14px "JetBrains Mono", monospace';
  const rel = project?.latestRelease || `★ ${project?.stars ?? 0}`;
  ctx.fillText(`${rel}  ·  ${project?.platform || 'oss'}`, 18, 168);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMetricPillTexture(symbol, valueText) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fdfaf3';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#e5ded0';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 92);

  ctx.fillStyle = '#d97706';
  ctx.font = 'bold 34px Inter, sans-serif';
  ctx.fillText(symbol, 26, 60);

  ctx.fillStyle = '#1c1c1a';
  ctx.font = 'bold 38px Inter, sans-serif';
  ctx.fillText(valueText, 78, 61);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function SwissLabScene({
  theme = 'light',
  agents = [],
  feed = { projects: [], totalStars: 2410, totalDownloads: 18400 },
  selectedAgentId,
  selectedProjectSlug,
  showLabels = false,
  onSelectAgent,
  onSelectProject,
  cameraCommand,
}) {
  const containerRef = useRef(null);
  const agentsRef = useRef(agents);
  const selectedAgentRef = useRef(selectedAgentId);
  const showLabelsRef = useRef(showLabels);
  const sceneApiRef = useRef(null);
  const [labels, setLabels] = useState([]);
  const [hoveredAgent, setHoveredAgent] = useState(null);

  agentsRef.current = agents;
  selectedAgentRef.current = selectedAgentId;
  showLabelsRef.current = showLabels;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const palette = THEME_PALETTES[theme] || THEME_PALETTES.light;
    const width = container.clientWidth || 860;
    const height = container.clientHeight || 620;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(palette.bg);

    const aspect = width / height;
    const frustum = 4.95;
    const camera = new THREE.OrthographicCamera(
      -frustum * aspect,
      frustum * aspect,
      frustum,
      -frustum,
      0.1,
      100
    );
    // Exact isometric angle matching reference render
    camera.position.set(10.5, 8.2, 10.5);
    camera.lookAt(0, 0.72, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = theme === 'dark' ? 1.0 : 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minZoom = 0.65;
    controls.maxZoom = 2.2;
    controls.maxPolarAngle = Math.PI / 2.25;
    controls.minPolarAngle = Math.PI / 6;
    controls.target.set(0, 0.72, 0);

    // Architectural daylight + warm cove lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0xd9d4c7, palette.ambientIntensity);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff9ef, palette.sunIntensity);
    sun.position.set(-7.5, 11.5, 4.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0005;
    sun.shadow.camera.left = -8;
    sun.shadow.camera.right = 8;
    sun.shadow.camera.top = 8;
    sun.shadow.camera.bottom = -8;
    scene.add(sun);

    const showcaseCoveLight = new THREE.PointLight(palette.nicheTint, 2.6, 6.5);
    showcaseCoveLight.position.set(0.65, 1.55, -2.5);
    scene.add(showcaseCoveLight);

    // Infinite architectural studio ground (catches soft shadow outside the concrete slab!)
    const studioGround = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.ShadowMaterial({ opacity: theme === 'dark' ? 0.35 : 0.12 })
    );
    studioGround.rotation.x = -Math.PI / 2;
    studioGround.position.y = -0.359;
    studioGround.receiveShadow = true;
    scene.add(studioGround);

    const grid = new THREE.GridHelper(28, 28, palette.gridColor, palette.gridColor);
    grid.position.y = -0.36;
    scene.add(grid);

    const officeGroup = new THREE.Group();
    scene.add(officeGroup);

    // Showcase Wall Dynamic Project Cards + Metric Pills inside recessed niche
    const showcaseCards = [];
    const cardProjects = feed.projects || [];
    const cardPositions = [
      { x: -0.78, y: 1.72, w: 0.72, h: 0.54 },
      { x: 0.04, y: 1.72, w: 0.72, h: 0.54 },
      { x: -0.78, y: 1.10, w: 0.72, h: 0.54 },
      { x: 0.04, y: 1.10, w: 0.72, h: 0.54 },
      { x: 0.88, y: 1.42, w: 0.82, h: 1.16 },
    ];

    cardPositions.forEach((pos, idx) => {
      const proj = cardProjects[idx % Math.max(cardProjects.length, 1)];
      const tex = makeShowcaseCardTexture(proj, idx, proj?.slug === selectedProjectSlug);
      const card = new THREE.Mesh(
        new THREE.BoxGeometry(pos.w, pos.h, 0.03),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.38 })
      );
      card.position.set(pos.x, pos.y, -3.14);
      card.castShadow = true;
      if (proj?.slug) card.userData = { projectSlug: proj.slug };
      officeGroup.add(card);
      showcaseCards.push(card);
    });

    // Raised Glowing Pill Badges on the right of Showcase Wall (★ 2.4k & ↓ 18k)
    const starsPill = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.34, 0.05),
      new THREE.MeshStandardMaterial({
        map: makeMetricPillTexture('★', formatCompact(feed.totalStars)),
        emissive: 0xfff8eb,
        emissiveIntensity: 0.25,
        roughness: 0.3,
      })
    );
    starsPill.position.set(1.92, 1.72, -3.12);
    starsPill.castShadow = true;
    officeGroup.add(starsPill);

    const downloadsPill = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.34, 0.05),
      new THREE.MeshStandardMaterial({
        map: makeMetricPillTexture('↓', formatCompact(feed.totalDownloads)),
        emissive: 0xfff8eb,
        emissiveIntensity: 0.25,
        roughness: 0.3,
      })
    );
    downloadsPill.position.set(1.92, 1.24, -3.12);
    downloadsPill.castShadow = true;
    officeGroup.add(downloadsPill);

    // Load Blender GLB models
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
    agentsRef.current.forEach((agent) => {
      const holder = new THREE.Group();
      holder.position.set(agent.x, 0, agent.z);
      holder.rotation.y = agent.facing || 0;
      holder.userData = { agentId: agent.id };

      // Subtle floor ring when selected/hovered
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.28, 0.33, 28),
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

    // Raycasting for clicking & hovering agents / showcase cards
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const pickTarget = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const roots = [
        ...Array.from(agentInstances.values()).map((a) => a.holder),
        ...showcaseCards,
      ];
      const hits = raycaster.intersectObjects(roots, true);
      if (!hits.length) return null;
      let cur = hits[0].object;
      while (cur && !cur.userData?.agentId && !cur.userData?.projectSlug) {
        cur = cur.parent;
      }
      return cur?.userData || null;
    };

    const handlePointerDown = (event) => {
      const hit = pickTarget(event);
      if (hit?.agentId && onSelectAgent) onSelectAgent(hit.agentId);
      else if (hit?.projectSlug && onSelectProject) onSelectProject(hit.projectSlug);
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
      camera.left = -frustum * nextAspect;
      camera.right = frustum * nextAspect;
      camera.top = frustum;
      camera.bottom = -frustum;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    sceneApiRef.current = {
      zoomBy: (factor) => {
        camera.zoom = THREE.MathUtils.clamp(camera.zoom * factor, 0.65, 2.25);
        camera.updateProjectionMatrix();
      },
      resetCamera: () => {
        camera.position.set(10.5, 8.2, 10.5);
        camera.zoom = 1;
        camera.updateProjectionMatrix();
        controls.target.set(0, 0.72, 0);
        controls.update();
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

      agentsRef.current.forEach((agent, idx) => {
        const inst = agentInstances.get(agent.id);
        if (!inst) return;
        const { holder, ring, pivots } = inst;

        holder.position.set(agent.x, 0, agent.z);
        const diff = ((agent.facing - holder.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        holder.rotation.y += diff * 0.16;

        const isSelected = selectedAgentRef.current === agent.id;
        ring.material.opacity = isSelected ? 0.75 : 0.0;

        // Animate Blender skeletal pivots smoothly
        const { LeftArm, RightArm, LeftLeg, RightLeg, Head } = pivots;
        if (agent.state === 'walking' && !agent.seated) {
          const swing = Math.sin(t * 7.5 + idx) * 0.42;
          if (LeftLeg) LeftLeg.rotation.x = swing;
          if (RightLeg) RightLeg.rotation.x = -swing;
          if (LeftArm) LeftArm.rotation.x = (pivots.LeftArm_baseRotX || 0) - swing * 0.45;
          if (RightArm) RightArm.rotation.x = (pivots.RightArm_baseRotX || 0) + swing * 0.22;
        } else if (agent.state === 'typing') {
          if (LeftLeg) LeftLeg.rotation.x = 0;
          if (RightLeg) RightLeg.rotation.x = 0;
          if (LeftArm) LeftArm.rotation.x = (pivots.LeftArm_baseRotX || -0.9) + Math.sin(t * 14 + idx) * 0.08;
          if (RightArm) RightArm.rotation.x = (pivots.RightArm_baseRotX || -0.9) + Math.cos(t * 14 + idx) * 0.08;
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
          projected.set(agent.x, agent.seated ? 1.42 : 1.72, agent.z).project(camera);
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
  }, [theme, feed.projects, feed.totalStars, feed.totalDownloads, selectedProjectSlug]);

  useEffect(() => {
    if (!cameraCommand || !sceneApiRef.current) return;
    if (cameraCommand.type === 'in') sceneApiRef.current.zoomBy(1.18);
    if (cameraCommand.type === 'out') sceneApiRef.current.zoomBy(0.84);
    if (cameraCommand.type === 'reset') sceneApiRef.current.resetCamera();
  }, [cameraCommand]);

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
