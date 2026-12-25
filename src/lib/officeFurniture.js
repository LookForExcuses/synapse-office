import * as THREE from 'three';
import { FURNITURE_CATALOG, INTERIOR_STYLES, getRotatedBoxSize } from './officeLayout.js';

let cachedScreenTex = null;
let cachedWhiteboardTex = null;

function getMonitorScreenTexture() {
  if (cachedScreenTex || typeof document === 'undefined') return cachedScreenTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 144;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#181a1f';
  ctx.fillRect(0, 0, 256, 144);
  ctx.fillStyle = '#252a33';
  ctx.fillRect(0, 0, 52, 144);
  // Code & telemetry bars
  const colors = ['#f59e0b', '#38bdf8', '#4ade80', '#e2e8f0', '#a78bfa'];
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(64 + (i % 3) * 14, 16 + i * 12, 48 + ((i * 29) % 100), 6);
  }
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(68, 126);
  ctx.lineTo(110, 108);
  ctx.lineTo(148, 118);
  ctx.lineTo(192, 92);
  ctx.lineTo(238, 84);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedScreenTex = tex;
  return tex;
}

function getWhiteboardTexture() {
  if (cachedWhiteboardTex || typeof document === 'undefined') return cachedWhiteboardTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 160);
  // Sticky notes
  ctx.fillStyle = '#fde047';
  ctx.fillRect(20, 22, 36, 30);
  ctx.fillStyle = '#93c5fd';
  ctx.fillRect(66, 22, 36, 30);
  ctx.fillStyle = '#86efac';
  ctx.fillRect(20, 62, 36, 30);
  // Flowchart boxes
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3;
  ctx.strokeRect(122, 24, 48, 28);
  ctx.strokeRect(190, 24, 48, 28);
  ctx.strokeRect(154, 88, 56, 32);
  ctx.beginPath();
  ctx.moveTo(146, 52);
  ctx.lineTo(174, 88);
  ctx.moveTo(214, 52);
  ctx.lineTo(190, 88);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedWhiteboardTex = tex;
  return tex;
}

function addBox(parent, w, h, d, x, y, z, mat, rotY = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.rotation.y = rotY;
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addCyl(parent, rTop, rBot, h, x, y, z, mat, seg = 16) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function buildErgonomicChair(parent, cx, cz, rotY, seatMat, metalMat) {
  const chair = new THREE.Group();
  chair.position.set(cx, 0, cz);
  chair.rotation.y = rotY;

  // 5-star caster base
  for (let i = 0; i < 5; i += 1) {
    const ang = (i / 5) * Math.PI * 2;
    addBox(chair, 0.24, 0.028, 0.032, Math.cos(ang) * 0.11, 0.03, Math.sin(ang) * 0.11, metalMat, -ang);
  }
  addCyl(chair, 0.028, 0.028, 0.40, 0, 0.23, 0, metalMat, 12);
  // Seat cushion (y=0.45)
  addBox(chair, 0.44, 0.07, 0.42, 0, 0.45, 0, seatMat);
  // Backrest stem & curved backrest
  addBox(chair, 0.05, 0.40, 0.04, 0, 0.65, 0.20, metalMat);
  addBox(chair, 0.40, 0.42, 0.05, 0, 0.80, 0.19, seatMat);
  // Armrests
  addBox(chair, 0.045, 0.03, 0.28, -0.22, 0.60, 0.02, seatMat);
  addBox(chair, 0.045, 0.03, 0.28, 0.22, 0.60, 0.02, seatMat);
  addBox(chair, 0.03, 0.15, 0.03, -0.22, 0.52, 0.06, metalMat);
  addBox(chair, 0.03, 0.15, 0.03, 0.22, 0.52, 0.06, metalMat);

  parent.add(chair);
  return chair;
}

export function buildFurnitureGroup(item, styleId = 'swiss', options = {}) {
  const { isSelected = false, isValid = true, editMode = false } = options;
  const style = INTERIOR_STYLES[styleId] || INTERIOR_STYLES.swiss;
  const spec = FURNITURE_CATALOG[item.type] || FURNITURE_CATALOG.plant;

  const group = new THREE.Group();
  group.position.set(item.x, 0, item.z);
  group.rotation.y = item.rotY || 0;
  group.userData = { furnitureId: item.id, furnitureType: item.type };

  const deskMat = new THREE.MeshStandardMaterial({ color: style.deskTop, roughness: 0.46 });
  const metalMat = new THREE.MeshStandardMaterial({ color: style.metal, roughness: 0.34, metalness: 0.68 });
  const darkMat = new THREE.MeshStandardMaterial({ color: style.darkMetal, roughness: 0.42, metalness: 0.55 });
  const seatMat = new THREE.MeshStandardMaterial({ color: style.upholstery, roughness: 0.62 });
  const sofaMat = new THREE.MeshStandardMaterial({ color: style.sofa, roughness: 0.72 });
  const accentMat = new THREE.MeshStandardMaterial({
    color: style.accent,
    emissive: style.accent,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  const screenMat = new THREE.MeshStandardMaterial({
    map: getMonitorScreenTexture(),
    emissive: style.screenGlow,
    emissiveIntensity: 0.28,
    roughness: 0.25,
  });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1efe9, roughness: 0.52 });

  if (item.type === 'workstation') {
    // Desk top + U-frame legs
    addBox(group, 1.56, 0.045, 0.78, 0, 0.72, 0, deskMat);
    for (const lx of [-0.72, 0.72]) {
      addBox(group, 0.04, 0.70, 0.04, lx, 0.35, -0.32, metalMat);
      addBox(group, 0.04, 0.70, 0.04, lx, 0.35, 0.32, metalMat);
      addBox(group, 0.04, 0.035, 0.68, lx, 0.018, 0, metalMat);
    }
    // Dual monitors facing +Z (where the agent sits!)
    for (const [mx, myRot] of [
      [-0.31, 0.10],
      [0.25, -0.10],
    ]) {
      addBox(group, 0.16, 0.015, 0.12, mx, 0.75, -0.16, metalMat, myRot);
      addBox(group, 0.05, 0.20, 0.025, mx, 0.85, -0.18, metalMat, myRot);
      addBox(group, 0.54, 0.34, 0.028, mx, 1.02, -0.17, darkMat, myRot);
      addBox(group, 0.50, 0.30, 0.01, mx, 1.02, -0.15, screenMat, myRot);
    }
    // Keyboard, mouse & pad
    addBox(group, 0.52, 0.006, 0.24, -0.02, 0.746, 0.14, darkMat);
    addBox(group, 0.30, 0.012, 0.10, -0.06, 0.754, 0.15, whiteMat);
    addBox(group, 0.055, 0.016, 0.085, 0.16, 0.756, 0.15, whiteMat);
    // Desk lamp + mug + PC tower under desk + trash bin
    addCyl(group, 0.065, 0.065, 0.02, 0.62, 0.75, -0.18, darkMat, 14);
    addBox(group, 0.02, 0.34, 0.02, 0.62, 0.91, -0.20, metalMat);
    addBox(group, 0.10, 0.035, 0.06, 0.58, 1.07, -0.14, accentMat);
    addCyl(group, 0.04, 0.036, 0.08, -0.62, 0.78, 0.14, accentMat, 12);
    addBox(group, 0.20, 0.42, 0.42, 0.54, 0.22, -0.10, darkMat);
    addCyl(group, 0.11, 0.09, 0.26, -0.60, 0.13, 0.18, metalMat, 14);
    // Ergonomic chair at seatLocal (0, 0.65) facing monitors (-Z => rotY = 0)
    buildErgonomicChair(group, 0, 0.65, 0, seatMat, metalMat);
  } else if (item.type === 'meeting_table') {
    addBox(group, 1.66, 0.05, 0.98, 0, 0.73, 0, deskMat);
    addCyl(group, 0.08, 0.11, 0.71, -0.45, 0.355, 0, metalMat, 16);
    addCyl(group, 0.08, 0.11, 0.71, 0.45, 0.355, 0, metalMat, 16);
    // Speakerphone puck + notebooks
    addCyl(group, 0.11, 0.12, 0.03, 0, 0.77, 0, darkMat, 18);
    addBox(group, 0.18, 0.015, 0.24, -0.42, 0.765, 0.26, whiteMat);
    addBox(group, 0.18, 0.015, 0.24, 0.42, 0.765, -0.26, whiteMat);
    // 4 meeting chairs around the table
    buildErgonomicChair(group, -0.42, 0.71, 0, seatMat, metalMat);
    buildErgonomicChair(group, 0.42, 0.71, 0, seatMat, metalMat);
    buildErgonomicChair(group, -0.42, -0.71, Math.PI, seatMat, metalMat);
    buildErgonomicChair(group, 0.42, -0.71, Math.PI, seatMat, metalMat);
  } else if (item.type === 'sofa') {
    // Modern lounge sofa + low coffee table
    addBox(group, 1.68, 0.16, 0.78, 0, 0.18, 0, sofaMat);
    addBox(group, 1.68, 0.50, 0.18, 0, 0.46, -0.30, sofaMat);
    addBox(group, 0.18, 0.38, 0.78, -0.75, 0.36, 0, sofaMat);
    addBox(group, 0.18, 0.38, 0.78, 0.75, 0.36, 0, sofaMat);
    // Legs
    for (const [lx, lz] of [[-0.76, -0.32], [0.76, -0.32], [-0.76, 0.32], [0.76, 0.32]]) {
      addCyl(group, 0.025, 0.02, 0.10, lx, 0.05, lz, metalMat, 8);
    }
    // Accent cushions
    addBox(group, 0.26, 0.24, 0.10, -0.52, 0.40, -0.14, accentMat, 0.25);
    addBox(group, 0.26, 0.24, 0.10, 0.52, 0.40, -0.14, whiteMat, -0.25);
    // Coffee table in front
    addBox(group, 0.90, 0.035, 0.46, 0, 0.34, 0.74, deskMat);
    addBox(group, 0.04, 0.32, 0.04, -0.38, 0.16, 0.74, metalMat);
    addBox(group, 0.04, 0.32, 0.04, 0.38, 0.16, 0.74, metalMat);
    addBox(group, 0.24, 0.015, 0.18, 0.12, 0.368, 0.74, darkMat, 0.2);
  } else if (item.type === 'coffee_bar') {
    addBox(group, 0.96, 0.84, 0.64, -0.02, 0.42, 0, darkMat);
    addBox(group, 0.98, 0.045, 0.68, -0.02, 0.86, 0, deskMat);
    // Espresso machine + mugs + water cooler next to it
    addBox(group, 0.34, 0.32, 0.36, -0.24, 1.04, -0.05, metalMat);
    addBox(group, 0.08, 0.04, 0.02, -0.24, 1.08, 0.14, accentMat);
    addCyl(group, 0.045, 0.04, 0.09, 0.04, 0.93, 0.10, whiteMat, 12);
    addCyl(group, 0.045, 0.04, 0.09, 0.16, 0.93, 0.05, accentMat, 12);
    // Water cooler
    addBox(group, 0.30, 0.94, 0.32, 0.34, 0.47, 0, whiteMat);
    const bottleMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
      roughness: 0.15,
    });
    addCyl(group, 0.12, 0.12, 0.36, 0.34, 1.12, 0, bottleMat, 16);
  } else if (item.type === 'fridge_zone') {
    // Tall stainless steel refrigerator + microwave cabinet
    addBox(group, 0.64, 1.66, 0.64, 0, 0.83, 0, metalMat);
    addBox(group, 0.62, 0.02, 0.04, 0, 1.06, 0.32, darkMat);
    addBox(group, 0.025, 0.42, 0.03, 0.24, 1.32, 0.335, darkMat);
    addBox(group, 0.025, 0.32, 0.03, 0.24, 0.76, 0.335, darkMat);
  } else if (item.type === 'server_rack') {
    addBox(group, 1.04, 1.98, 0.74, 0, 0.99, 0, darkMat);
    const greenLed = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.8,
    });
    const amberLed = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.0,
    });
    for (const colDx of [-0.25, 0.25]) {
      for (let u = 0; u < 7; u += 1) {
        const uy = 0.26 + u * 0.24;
        addBox(group, 0.42, 0.15, 0.04, colDx, uy, 0.36, metalMat);
        addBox(group, 0.11, 0.025, 0.02, colDx - 0.10, uy, 0.385, (u + (colDx > 0 ? 1 : 0)) % 2 === 0 ? amberLed : greenLed);
      }
    }
  } else if (item.type === 'printer_station') {
    addBox(group, 0.76, 0.68, 0.60, 0, 0.34, 0, deskMat);
    addBox(group, 0.56, 0.44, 0.48, 0, 0.90, 0, whiteMat);
    addBox(group, 0.54, 0.04, 0.46, 0, 1.14, 0, darkMat);
    addBox(group, 0.22, 0.02, 0.18, 0.16, 0.70, 0.12, accentMat);
  } else if (item.type === 'whiteboard') {
    addBox(group, 1.28, 0.05, 0.32, 0, 0.04, 0, metalMat);
    addBox(group, 0.04, 1.82, 0.04, -0.58, 0.92, 0, metalMat);
    addBox(group, 0.04, 1.82, 0.04, 0.58, 0.92, 0, metalMat);
    addBox(group, 1.20, 0.92, 0.04, 0, 1.34, 0, darkMat);
    const boardFaceMat = new THREE.MeshStandardMaterial({
      map: getWhiteboardTexture(),
      roughness: 0.28,
    });
    addBox(group, 1.14, 0.86, 0.012, 0, 1.34, 0.025, boardFaceMat);
  } else if (item.type === 'proto_bench') {
    addBox(group, 0.94, 0.76, 1.08, 0, 0.38, 0, deskMat);
    addBox(group, 0.44, 0.48, 0.42, 0, 1.00, -0.14, darkMat);
    addBox(group, 0.20, 0.18, 0.20, 0, 0.88, -0.14, accentMat);
    addBox(group, 0.34, 0.22, 0.24, 0, 0.87, 0.30, metalMat);
  } else if (item.type === 'softbox') {
    addCyl(group, 0.26, 0.30, 0.04, 0, 0.02, 0, darkMat, 16);
    addCyl(group, 0.025, 0.025, 1.82, 0, 0.92, 0, metalMat, 10);
    const head = addBox(group, 0.56, 0.42, 0.16, -0.08, 1.80, 0.10, darkMat);
    head.rotation.set(0.28, -0.55, 0);
    const glow = addBox(group, 0.50, 0.36, 0.02, -0.12, 1.78, 0.18, new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff3d1,
      emissiveIntensity: 1.5,
    }));
    glow.rotation.set(0.28, -0.55, 0);
  } else if (item.type === 'podcast_booth') {
    // Podcast / Live Stream Studio Desk + Dual Boom Mics + Mixer + Ergonomic Chair + ON AIR Neon
    addBox(group, 1.46, 0.045, 0.78, 0, 0.74, 0, deskMat);
    addBox(group, 0.05, 0.72, 0.64, -0.66, 0.36, 0, metalMat);
    addBox(group, 0.05, 0.72, 0.64, 0.66, 0.36, 0, metalMat);
    addBox(group, 1.40, 0.36, 0.06, 0, 0.94, -0.34, darkMat);
    // Glowing red ON AIR sign mounted on studio backdrop
    const onAirMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 1.9,
      roughness: 0.2,
    });
    addBox(group, 0.44, 0.14, 0.05, 0, 1.24, -0.33, darkMat);
    addBox(group, 0.38, 0.09, 0.02, 0, 1.24, -0.30, onAirMat);
    // Mixer console & acoustic foam pads
    addBox(group, 0.36, 0.05, 0.24, 0, 0.78, 0.05, darkMat);
    addBox(group, 0.10, 0.015, 0.14, -0.08, 0.81, 0.06, accentMat);
    addBox(group, 0.10, 0.015, 0.14, 0.08, 0.81, 0.06, new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.2,
    }));
    // Boom arms & condenser mics
    for (const mx of [-0.42, 0.42]) {
      addCyl(group, 0.015, 0.018, 0.38, mx, 0.93, -0.18, metalMat, 8);
      addBox(group, 0.025, 0.025, 0.26, mx * 0.85, 1.09, -0.04, darkMat);
      addCyl(group, 0.035, 0.035, 0.11, mx * 0.80, 1.05, 0.08, metalMat, 12);
    }
    buildErgonomicChair(group, 0, 0.65, 0, seatMat, metalMat);
  } else if (item.type === 'demo_stage') {
    // Architectural Pitch / Demo Stage + Glowing Presentation Display + Lectern
    addBox(group, 1.48, 0.10, 0.92, 0, 0.05, 0, darkMat);
    addBox(group, 1.40, 0.02, 0.84, 0, 0.11, 0, deskMat);
    addBox(group, 1.38, 0.015, 0.04, 0, 0.125, 0.39, accentMat);
    // Vertical glowing telemetry backdrop behind lectern
    addBox(group, 1.30, 1.34, 0.08, 0, 0.82, -0.34, darkMat);
    addBox(group, 1.20, 0.78, 0.02, 0, 1.02, -0.29, screenMat);
    // Sleek angled lectern
    addBox(group, 0.44, 0.88, 0.28, -0.24, 0.54, 0.10, metalMat);
    addBox(group, 0.48, 0.04, 0.34, -0.24, 1.00, 0.10, darkMat);
  } else if (item.type === 'pingpong_table') {
    // Pro Slate-Blue Ping-Pong Table with crisp court lines, net & 2 paddles
    const courtMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.42 });
    addBox(group, 1.62, 0.05, 0.92, 0, 0.74, 0, courtMat);
    addBox(group, 1.58, 0.008, 0.018, 0, 0.77, 0.43, whiteMat);
    addBox(group, 1.58, 0.008, 0.018, 0, 0.77, -0.43, whiteMat);
    addBox(group, 0.018, 0.008, 0.88, -0.78, 0.77, 0, whiteMat);
    addBox(group, 0.018, 0.008, 0.88, 0.78, 0.77, 0, whiteMat);
    addBox(group, 1.56, 0.008, 0.012, 0, 0.77, 0, whiteMat);
    // Legs
    for (const [lx, lz] of [[-0.64, -0.34], [0.64, -0.34], [-0.64, 0.34], [0.64, 0.34]]) {
      addBox(group, 0.05, 0.72, 0.05, lx, 0.36, lz, darkMat);
    }
    // Center Net & posts
    addBox(group, 0.025, 0.14, 0.96, 0, 0.83, 0, metalMat);
    // 2 Paddles & ping-pong ball
    addCyl(group, 0.075, 0.075, 0.016, -0.52, 0.775, 0.16, accentMat, 14);
    addCyl(group, 0.075, 0.075, 0.016, 0.50, 0.775, -0.14, darkMat, 14);
  } else if (item.type === 'arcade_kiosk') {
    // Sleek Retro Arcade / AI Kiosk Cabinet with glowing screen & joystick
    addBox(group, 0.68, 1.62, 0.58, 0, 0.81, -0.02, darkMat);
    addBox(group, 0.72, 0.14, 0.44, 0, 0.92, 0.12, metalMat);
    const arcadeScreenMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    });
    const marqueeMat = new THREE.MeshStandardMaterial({
      color: style.accent,
      emissive: style.accent,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });
    addBox(group, 0.58, 0.46, 0.03, 0, 1.24, 0.25, arcadeScreenMat);
    addBox(group, 0.60, 0.14, 0.04, 0, 1.56, 0.28, marqueeMat);
    // Joystick & neon buttons
    addCyl(group, 0.018, 0.018, 0.08, -0.12, 1.02, 0.24, metalMat, 10);
    addCyl(group, 0.028, 0.028, 0.02, 0.08, 1.00, 0.24, marqueeMat, 10);
    addCyl(group, 0.028, 0.028, 0.02, 0.18, 1.00, 0.22, arcadeScreenMat, 10);
  } else if (item.type === 'plant') {
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f6b3b, roughness: 0.65 });
    addBox(group, 0.48, 0.38, 0.48, 0, 0.19, 0, whiteMat);
    addCyl(group, 0.03, 0.04, 0.42, 0, 0.52, 0, darkMat, 8);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), leafMat);
      leaf.scale.set(1.1, 0.65, 0.9);
      leaf.position.set(Math.cos(a) * 0.14, 0.64 + (i % 3) * 0.09, Math.sin(a) * 0.14);
      leaf.castShadow = true;
      group.add(leaf);
    }
  } else if (item.type === 'rug') {
    const rugMat = new THREE.MeshStandardMaterial({ color: style.rug, roughness: 0.92 });
    const rug = new THREE.Mesh(new THREE.BoxGeometry(spec.width, 0.014, spec.depth), rugMat);
    rug.position.set(0, 0.008, 0);
    rug.receiveShadow = true;
    group.add(rug);
  }

  // Selection / placement indicator on floor when editMode is active
  if (editMode && isSelected) {
    const { w, d } = getRotatedBoxSize(spec.width, spec.footprintDepth || spec.depth, 0);
    const frameColor = isValid ? 0x16a34a : 0xdc2626;
    const outline = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.12, 0.06, d + 0.12)),
      new THREE.LineBasicMaterial({ color: frameColor })
    );
    outline.position.set(0, 0.04, 0);
    group.add(outline);
  }

  // Tag every child mesh with furnitureId for raycasting in Layout Edit mode
  group.traverse((node) => {
    node.userData.furnitureId = item.id;
  });

  return group;
}
