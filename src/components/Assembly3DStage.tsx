"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  PiArrowsClockwiseBold,
  PiCrosshairBold,
  PiHandGrabbingDuotone,
  PiSparkleFill,
} from "react-icons/pi";

export type AssemblyVariant =
  | "spice-tray"
  | "lotus-nest"
  | "bamboo-beads"
  | "twin-ponds";

interface Assembly3DStageProps {
  assembledSteps: number;
  totalSteps: number;
  variant: AssemblyVariant;
  checkedSteps?: number[];
  onToggleStep?: (stepNumber: number) => void;
}

const STAGE_TITLES: Record<AssemblyVariant, string> = {
  "spice-tray": "Baki Rempah Nusantara",
  "lotus-nest": "Kelopak Teratai Berlapis",
  "bamboo-beads": "Taman Terasering & Kalung Manik",
  "twin-ponds": "Taman Dua Kolam Teratai",
};

/* =========================================================
   1. EXPLICIT UV NORMALIZATION (Fixes Three.js ExtrudeGeometry UVs!)
   ========================================================= */
function normalizePlanarXZUVs(geo: THREE.BufferGeometry) {
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const sizeX = Math.max(0.0001, bb.max.x - bb.min.x);
  const sizeZ = Math.max(0.0001, bb.max.z - bb.min.z);
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - bb.min.x) / sizeX;
    uv[i * 2 + 1] = (pos.getZ(i) - bb.min.z) / sizeZ;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

function normalizePetalUVs(geo: THREE.BufferGeometry) {
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const sizeX = Math.max(0.0001, bb.max.x - bb.min.x);
  const sizeY = Math.max(0.0001, bb.max.y - bb.min.y);
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - bb.min.x) / sizeX;
    uv[i * 2 + 1] = (pos.getY(i) - bb.min.y) / sizeY;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

/* =========================================================
   2. 512×512 PAIRED PBR TEXTURES (Diffuse + Bump + Roughness)
   ========================================================= */
interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function createWoodPBR(baseHex = "#7c4b27", darkHex = "#3d220e", repeat = 1): PBRTextureSet {
  const size = 512;
  const cMap = document.createElement("canvas");
  const cBump = document.createElement("canvas");
  const cRough = document.createElement("canvas");
  cMap.width = cBump.width = cRough.width = size;
  cMap.height = cBump.height = cRough.height = size;

  const ctxM = cMap.getContext("2d")!;
  const ctxB = cBump.getContext("2d")!;
  const ctxR = cRough.getContext("2d")!;

  ctxM.fillStyle = baseHex;
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = "#888888";
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = "#a0a0a0";
  ctxR.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 3) {
    const shade = Math.sin(y * 0.09) * 0.5 + 0.5;
    ctxM.strokeStyle = darkHex;
    ctxM.globalAlpha = 0.14 + shade * 0.24;
    ctxM.lineWidth = 1.6 + (y % 5) * 0.35;

    ctxB.strokeStyle = shade > 0.5 ? "#555555" : "#bbbbbb";
    ctxB.globalAlpha = 0.45;
    ctxB.lineWidth = 2;

    ctxR.strokeStyle = shade > 0.5 ? "#c8c8c8" : "#787878";
    ctxR.globalAlpha = 0.35;
    ctxR.lineWidth = 2;

    const drawWave = (ctx: CanvasRenderingContext2D) => {
      ctx.beginPath();
      for (let x = 0; x <= size; x += 16) {
        const dy = Math.sin(x * 0.025 + y * 0.04) * 6 + Math.cos(x * 0.06 - y * 0.02) * 2.5;
        if (x === 0) ctx.moveTo(x, y + dy);
        else ctx.lineTo(x, y + dy);
      }
      ctx.stroke();
    };
    drawWave(ctxM);
    drawWave(ctxB);
    drawWave(ctxR);
  }

  // Subtle wood knot rings
  ctxM.globalAlpha = 0.25;
  ctxB.globalAlpha = 0.5;
  for (let r = 8; r < 52; r += 7) {
    ctxM.strokeStyle = darkHex;
    ctxM.beginPath();
    ctxM.ellipse(340, 180, r * 1.8, r * 0.65, 0.15, 0, Math.PI * 2);
    ctxM.stroke();
    ctxB.strokeStyle = "#444444";
    ctxB.beginPath();
    ctxB.ellipse(340, 180, r * 1.8, r * 0.65, 0.15, 0, Math.PI * 2);
    ctxB.stroke();
  }

  const map = new THREE.CanvasTexture(cMap);
  const bumpMap = new THREE.CanvasTexture(cBump);
  const roughnessMap = new THREE.CanvasTexture(cRough);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap, roughnessMap].forEach((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
  });
  return { map, bumpMap, roughnessMap };
}

function createRattanPBR(repeatX = 8, repeatY = 2): PBRTextureSet {
  const size = 256;
  const cMap = document.createElement("canvas");
  const cBump = document.createElement("canvas");
  const cRough = document.createElement("canvas");
  cMap.width = cBump.width = cRough.width = size;
  cMap.height = cBump.height = cRough.height = size;

  const ctxM = cMap.getContext("2d")!;
  const ctxB = cBump.getContext("2d")!;
  const ctxR = cRough.getContext("2d")!;

  ctxM.fillStyle = "#5c3e1b";
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = "#222222";
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = "#d0d0d0";
  ctxR.fillRect(0, 0, size, size);

  const cell = 32;
  for (let row = 0; row < size / cell; row++) {
    for (let col = 0; col < size / cell; col++) {
      const x = col * cell;
      const y = row * cell;
      const horiz = (row + col) % 2 === 0;
      const gradM = horiz
        ? ctxM.createLinearGradient(x, y, x + cell, y)
        : ctxM.createLinearGradient(x, y, x, y + cell);
      gradM.addColorStop(0, "#9b6d31");
      gradM.addColorStop(0.5, "#e8c481");
      gradM.addColorStop(1, "#8f622a");
      ctxM.fillStyle = gradM;

      const gradB = horiz
        ? ctxB.createLinearGradient(x, y, x + cell, y)
        : ctxB.createLinearGradient(x, y, x, y + cell);
      gradB.addColorStop(0, "#444444");
      gradB.addColorStop(0.5, "#ffffff");
      gradB.addColorStop(1, "#444444");
      ctxB.fillStyle = gradB;

      ctxR.fillStyle = "#969696";

      if (horiz) {
        ctxM.fillRect(x + 1, y + 4, cell - 2, cell - 8);
        ctxB.fillRect(x + 1, y + 4, cell - 2, cell - 8);
        ctxR.fillRect(x + 1, y + 4, cell - 2, cell - 8);
      } else {
        ctxM.fillRect(x + 4, y + 1, cell - 8, cell - 2);
        ctxB.fillRect(x + 4, y + 1, cell - 8, cell - 2);
        ctxR.fillRect(x + 4, y + 1, cell - 8, cell - 2);
      }
    }
  }

  const map = new THREE.CanvasTexture(cMap);
  const bumpMap = new THREE.CanvasTexture(cBump);
  const roughnessMap = new THREE.CanvasTexture(cRough);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap, roughnessMap].forEach((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
  });
  return { map, bumpMap, roughnessMap };
}

function createLotusLeafPBR(goldTrim = false): PBRTextureSet {
  const size = 512;
  const cMap = document.createElement("canvas");
  const cBump = document.createElement("canvas");
  const cRough = document.createElement("canvas");
  cMap.width = cBump.width = cRough.width = size;
  cMap.height = cBump.height = cRough.height = size;

  const ctxM = cMap.getContext("2d")!;
  const ctxB = cBump.getContext("2d")!;
  const ctxR = cRough.getContext("2d")!;

  const g = ctxM.createRadialGradient(256, 256, 18, 256, 256, 252);
  g.addColorStop(0, "#8cc49e");
  g.addColorStop(0.55, "#4c8b6e");
  g.addColorStop(0.88, "#31634d");
  g.addColorStop(1, goldTrim ? "#d8ae50" : "#254d3c");
  ctxM.fillStyle = g;
  ctxM.fillRect(0, 0, size, size);

  ctxB.fillStyle = "#6e6e6e";
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = "#959595";
  ctxR.fillRect(0, 0, size, size);

  // Embossed radial botanical veins + forked sub-veins
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const midR = 140;
    const endR = 242;
    const mx = 256 + Math.cos(a + 0.08) * midR;
    const my = 256 + Math.sin(a + 0.08) * midR;
    const ex = 256 + Math.cos(a) * endR;
    const ey = 256 + Math.sin(a) * endR;

    const strokeVein = (ctx: CanvasRenderingContext2D, color: string, w: number) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(256, 256);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.stroke();

      // Fork branches
      [-0.14, 0.14].forEach((da) => {
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(256 + Math.cos(a + da) * 225, 256 + Math.sin(a + da) * 225);
        ctx.stroke();
      });
    };

    strokeVein(ctxM, "rgba(218, 245, 224, 0.42)", 3);
    strokeVein(ctxB, "#e8e8e8", 4.5);
    strokeVein(ctxR, "#606060", 3);
  }

  // Glossy morning water droplets on leaf surface!
  for (let d = 0; d < 14; d++) {
    const da = d * 1.7;
    const dr = 75 + (d % 4) * 42;
    const dx = 256 + Math.cos(da) * dr;
    const dy = 256 + Math.sin(da) * dr;
    ctxB.fillStyle = "#ffffff";
    ctxB.beginPath();
    ctxB.arc(dx, dy, 6, 0, Math.PI * 2);
    ctxB.fill();
    ctxR.fillStyle = "#181818"; // mirror glossy droplet
    ctxR.beginPath();
    ctxR.arc(dx, dy, 6, 0, Math.PI * 2);
    ctxR.fill();
  }

  const map = new THREE.CanvasTexture(cMap);
  const bumpMap = new THREE.CanvasTexture(cBump);
  const roughnessMap = new THREE.CanvasTexture(cRough);
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap, roughnessMap };
}

function createPetalPBR(goldMode = false): PBRTextureSet {
  const size = 256;
  const cMap = document.createElement("canvas");
  const cBump = document.createElement("canvas");
  const cRough = document.createElement("canvas");
  cMap.width = cBump.width = cRough.width = size;
  cMap.height = cBump.height = cRough.height = size;

  const ctxM = cMap.getContext("2d")!;
  const ctxB = cBump.getContext("2d")!;
  const ctxR = cRough.getContext("2d")!;

  const grad = ctxM.createLinearGradient(0, size, 0, 0);
  if (goldMode) {
    grad.addColorStop(0, "#b87f1e");
    grad.addColorStop(0.55, "#ecc054");
    grad.addColorStop(1, "#fff1be");
  } else {
    grad.addColorStop(0, "#fff5e9");
    grad.addColorStop(0.42, "#fbd0b8");
    grad.addColorStop(0.78, "#ee8c73");
    grad.addColorStop(1, "#d95d47");
  }
  ctxM.fillStyle = grad;
  ctxM.fillRect(0, 0, size, size);

  ctxB.fillStyle = "#7c7c7c";
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = goldMode ? "#454545" : "#808080";
  ctxR.fillRect(0, 0, size, size);

  // Delicate vertical botanical striations
  for (let i = 1; i < 16; i++) {
    const x = (i / 16) * size;
    ctxM.strokeStyle = goldMode ? "rgba(255,250,210,0.35)" : "rgba(255,245,235,0.35)";
    ctxM.lineWidth = 1.6;
    ctxM.beginPath();
    ctxM.moveTo(128, size);
    ctxM.quadraticCurveTo(x, size * 0.5, x, 0);
    ctxM.stroke();

    ctxB.strokeStyle = i % 2 === 0 ? "#c8c8c8" : "#555555";
    ctxB.lineWidth = 2.4;
    ctxB.beginPath();
    ctxB.moveTo(128, size);
    ctxB.quadraticCurveTo(x, size * 0.5, x, 0);
    ctxB.stroke();
  }

  const map = new THREE.CanvasTexture(cMap);
  const bumpMap = new THREE.CanvasTexture(cBump);
  const roughnessMap = new THREE.CanvasTexture(cRough);
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap, roughnessMap };
}

function createCeramicPBR(baseHex: string, rimHex: string): PBRTextureSet {
  const size = 256;
  const cMap = document.createElement("canvas");
  const cBump = document.createElement("canvas");
  const cRough = document.createElement("canvas");
  cMap.width = cBump.width = cRough.width = size;
  cMap.height = cBump.height = cRough.height = size;

  const ctxM = cMap.getContext("2d")!;
  const ctxB = cBump.getContext("2d")!;
  const ctxR = cRough.getContext("2d")!;

  const g = ctxM.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, rimHex);
  g.addColorStop(0.5, baseHex);
  g.addColorStop(1, rimHex);
  ctxM.fillStyle = g;
  ctxM.fillRect(0, 0, size, size);

  ctxB.fillStyle = "#808080";
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = "#363636";
  ctxR.fillRect(0, 0, size, size);

  // Potter's wheel micro-rings & artisan mineral speckles
  for (let y = 0; y < size; y += 6) {
    ctxB.strokeStyle = y % 12 === 0 ? "#9c9c9c" : "#646464";
    ctxB.lineWidth = 2;
    ctxB.beginPath();
    ctxB.moveTo(0, y);
    ctxB.lineTo(size, y);
    ctxB.stroke();
  }
  for (let i = 0; i < 420; i++) {
    const sx = (i * 97) % size;
    const sy = (i * 53) % size;
    ctxM.fillStyle = i % 2 === 0 ? "rgba(255,245,230,0.16)" : "rgba(35,18,10,0.22)";
    ctxM.fillRect(sx, sy, 2, 2);
  }

  const map = new THREE.CanvasTexture(cMap);
  const bumpMap = new THREE.CanvasTexture(cBump);
  const roughnessMap = new THREE.CanvasTexture(cRough);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap, roughnessMap].forEach((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
  });
  return { map, bumpMap, roughnessMap };
}

function createWaterRipplePBR(baseHex: string, deepHex: string): PBRTextureSet {
  const size = 256;
  const cMap = document.createElement("canvas");
  const cBump = document.createElement("canvas");
  const cRough = document.createElement("canvas");
  cMap.width = cBump.width = cRough.width = size;
  cMap.height = cBump.height = cRough.height = size;

  const ctxM = cMap.getContext("2d")!;
  const ctxB = cBump.getContext("2d")!;
  const ctxR = cRough.getContext("2d")!;

  const g = ctxM.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, baseHex);
  g.addColorStop(1, deepHex);
  ctxM.fillStyle = g;
  ctxM.fillRect(0, 0, size, size);

  ctxB.fillStyle = "#808080";
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = "#1c1c1c";
  ctxR.fillRect(0, 0, size, size);

  for (let r = 14; r < 124; r += 16) {
    ctxB.strokeStyle = "#d8d8d8";
    ctxB.lineWidth = 4;
    ctxB.beginPath();
    ctxB.arc(128, 128, r, 0, Math.PI * 2);
    ctxB.stroke();

    ctxM.strokeStyle = "rgba(255,255,255,0.14)";
    ctxM.lineWidth = 2;
    ctxM.beginPath();
    ctxM.arc(128, 128, r, 0, Math.PI * 2);
    ctxM.stroke();
  }

  const map = new THREE.CanvasTexture(cMap);
  const bumpMap = new THREE.CanvasTexture(cBump);
  const roughnessMap = new THREE.CanvasTexture(cRough);
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap, roughnessMap };
}

/* =========================================================
   3. SCULPTED GEOMETRY BUILDERS WITH NORMALIZED UVS
   ========================================================= */
function createScallopedPadGeometry(radius: number, lobes = 12, thickness = 0.08) {
  const shape = new THREE.Shape();
  const steps = 120;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = radius * (1 + 0.068 * Math.sin(a * lobes));
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.032,
    bevelSegments: 4,
  });
  geo.rotateX(-Math.PI / 2);
  normalizePlanarXZUVs(geo);
  return geo;
}

function createSculptedPetalGeometry(length = 1.0, width = 0.44) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(width * 0.9, length * 0.28, width * 0.75, length * 0.78, 0, length);
  shape.bezierCurveTo(-width * 0.75, length * 0.78, -width * 0.9, length * 0.28, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.038,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 20,
  });
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = Math.max(0, Math.min(1, y / length));
    const cup = x * x * 0.48;
    const arch = Math.sin(t * Math.PI) * 0.24 - t * t * 0.14;
    pos.setZ(i, z + cup + arch);
  }
  geo.computeVertexNormals();
  normalizePetalUVs(geo);
  return geo;
}

function createBloomingLotus(scale = 1, goldMode = false, petalPBR: PBRTextureSet) {
  const group = new THREE.Group();
  const petalMat = new THREE.MeshPhysicalMaterial({
    map: petalPBR.map,
    bumpMap: petalPBR.bumpMap,
    bumpScale: 0.03,
    roughnessMap: petalPBR.roughnessMap,
    roughness: goldMode ? 0.24 : 0.44,
    metalness: goldMode ? 0.75 : 0.04,
    sheen: goldMode ? 0 : 0.5,
    sheenColor: new THREE.Color("#ffe5d4"),
    clearcoat: goldMode ? 0.4 : 0.18,
  });

  const outerGeo = createSculptedPetalGeometry(1.08 * scale, 0.44 * scale);
  const innerGeo = createSculptedPetalGeometry(0.84 * scale, 0.36 * scale);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.y = a;
    const petal = new THREE.Mesh(outerGeo, petalMat);
    petal.rotation.x = 0.88;
    petal.position.set(0, 0.04 * scale, 0.24 * scale);
    petal.castShadow = true;
    petal.receiveShadow = true;
    pivot.add(petal);
    group.add(pivot);
  }

  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.y = a;
    const petal = new THREE.Mesh(innerGeo, petalMat);
    petal.rotation.x = 0.42;
    petal.position.set(0, 0.08 * scale, 0.15 * scale);
    petal.castShadow = true;
    petal.receiveShadow = true;
    pivot.add(petal);
    group.add(pivot);
  }

  // Sculpted Golden Seed Pod
  const podPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.16 * scale, 0.06 * scale),
    new THREE.Vector2(0.32 * scale, 0.32 * scale),
    new THREE.Vector2(0.36 * scale, 0.44 * scale),
    new THREE.Vector2(0.28 * scale, 0.48 * scale),
    new THREE.Vector2(0.0, 0.44 * scale),
  ];
  const pod = new THREE.Mesh(
    new THREE.LatheGeometry(podPts, 32),
    new THREE.MeshStandardMaterial({ color: 0xe2b144, roughness: 0.25, metalness: 0.78 })
  );
  pod.castShadow = true;
  group.add(pod);

  const seedMat = new THREE.MeshStandardMaterial({ color: 0x6b4710, roughness: 0.3, metalness: 0.35 });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const r = i === 0 ? 0 : 0.16 * scale;
    const seed = new THREE.Mesh(new THREE.SphereGeometry(0.045 * scale, 14, 14), seedMat);
    seed.position.set(Math.cos(a) * r, 0.46 * scale, Math.sin(a) * r);
    group.add(seed);
  }

  return group;
}

/* =========================================================
   4. INTERACTIVE 3D PUZZLE COMPONENT (RAYCASTER DRAG-TO-SNAP!)
   ========================================================= */
interface InteractivePartSpec {
  stepNumber: number;
  label: string;
  group: THREE.Group;
  assembledPos: THREE.Vector3;
  explodedPos: THREE.Vector3;
  socketRadius: number;
  socketRing?: THREE.Mesh;
}

export function Assembly3DStage({
  assembledSteps,
  totalSteps,
  variant,
  checkedSteps = [],
  onToggleStep,
}: Assembly3DStageProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const [autoSpin, setAutoSpin] = useState(false);
  const autoSpinRef = useRef(false);
  const [hudText, setHudText] = useState<string>(
    "Arahkan kursor ke bagian 3D, lalu seret ke cincin emas (atau klik) untuk merakit langsung!"
  );
  const [holdingLabel, setHoldingLabel] = useState<string | null>(null);
  const [snapBanner, setSnapBanner] = useState<string | null>(null);

  const checkedRef = useRef<number[]>(checkedSteps);
  const onToggleRef = useRef(onToggleStep);

  useEffect(() => {
    checkedRef.current = checkedSteps;
  }, [checkedSteps]);

  useEffect(() => {
    onToggleRef.current = onToggleStep;
  }, [onToggleStep]);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const getSize = () => ({ w: Math.max(280, el.clientWidth || 740), h: 420 });
    const { w, h } = getSize();

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
    camera.position.set(5.2, 4.4, 5.8);
    camera.lookAt(0, 0.25, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "420px";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "none";
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    // Rich Studio PBR Environment + Dramatic Three-Point Lighting
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.48; // restrained so directional key & shadows stay dramatic!

    const hemi = new THREE.HemisphereLight(0xfff4e0, 0x3b2c20, 0.42);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffebd0, 2.75);
    key.position.set(6.5, 11, 5.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 25;
    key.shadow.camera.left = -4.5;
    key.shadow.camera.right = 4.5;
    key.shadow.camera.top = 4.5;
    key.shadow.camera.bottom = -4.5;
    key.shadow.bias = -0.0004;
    key.shadow.radius = 3.5;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x7fd8e8, 1.15);
    rim.position.set(-7, 5, -6);
    scene.add(rim);

    const warmBounce = new THREE.PointLight(0xf6b95b, 1.1, 10);
    warmBounce.position.set(0, 1.8, 2.5);
    scene.add(warmBounce);

    const shadowFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 20),
      new THREE.ShadowMaterial({ opacity: 0.28 })
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -0.96;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 4.4;
    controls.maxDistance = 12.5;
    controls.maxPolarAngle = Math.PI / 2.1;
    controls.target.set(0, 0.25, 0);
    controlsRef.current = controls;

    // Generate 512px Paired PBR Textures
    const teakPBR = createWoodPBR("#845129", "#3d200c", 1);
    const darkTeakPBR = createWoodPBR("#573419", "#261408", 1);
    const rattanPBR = createRattanPBR(8, 2);
    const leafOuterPBR = createLotusLeafPBR(false);
    const leafInnerPBR = createLotusLeafPBR(true);
    const coralPetalPBR = createPetalPBR(false);
    const goldPetalPBR = createPetalPBR(true);
    const clayPBR = createCeramicPBR("#be5a30", "#7c3318");
    const amberCeramicPBR = createCeramicPBR("#c96b24", "#8a4212");
    const tealCeramicPBR = createCeramicPBR("#1d6478", "#0f3d4b");
    const jadeWaterPBR = createWaterRipplePBR("#4da39a", "#1f615d");
    const amberWaterPBR = createWaterRipplePBR("#f4b24c", "#c6691d");
    const tealWaterPBR = createWaterRipplePBR("#2fa1b3", "#124c5c");

    const root = new THREE.Group();
    scene.add(root);

    const parts: InteractivePartSpec[] = [];

    function registerPart(
      stepNumber: number,
      label: string,
      group: THREE.Group,
      assembledPos: THREE.Vector3,
      explodedPos: THREE.Vector3,
      socketRadius = 1.0
    ) {
      group.userData.stepNumber = stepNumber;
      group.traverse((obj) => {
        obj.userData.stepNumber = stepNumber;
      });
      group.position.copy(
        checkedRef.current.includes(stepNumber) ? assembledPos : explodedPos
      );
      root.add(group);

      // Translucent Golden Target Socket Beacon shown while dragging!
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(socketRadius * 0.78, socketRadius, 40),
        new THREE.MeshBasicMaterial({
          color: 0xf7c95c,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.copy(assembledPos);
      ring.position.y += 0.04;
      root.add(ring);

      parts.push({ stepNumber, label, group, assembledPos, explodedPos, socketRadius, socketRing: ring });
    }

    // Celebratory golden snap particle burst
    const burstCount = 36;
    const burstGeo = new THREE.BufferGeometry();
    const burstPos = new Float32Array(burstCount * 3);
    const burstVel: THREE.Vector3[] = [];
    for (let i = 0; i < burstCount; i++) {
      burstVel.push(new THREE.Vector3());
    }
    burstGeo.setAttribute("position", new THREE.BufferAttribute(burstPos, 3));
    const burstMat = new THREE.PointsMaterial({
      color: 0xffd56b,
      size: 0.13,
      transparent: true,
      opacity: 0,
    });
    const burstPoints = new THREE.Points(burstGeo, burstMat);
    root.add(burstPoints);
    let burstLife = 0;

    function triggerBurst(origin: THREE.Vector3) {
      burstLife = 1.0;
      const arr = burstGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < burstCount; i++) {
        arr[i * 3] = origin.x;
        arr[i * 3 + 1] = origin.y + 0.2;
        arr[i * 3 + 2] = origin.z;
        const a = Math.random() * Math.PI * 2;
        const sp = 0.04 + Math.random() * 0.07;
        burstVel[i].set(Math.cos(a) * sp, 0.05 + Math.random() * 0.08, Math.sin(a) * sp);
      }
      burstGeo.attributes.position.needsUpdate = true;
    }

    /* =======================================================
       VARIANT 1: BAKI REMPAH NUSANTARA (Ekstensionalitas)
       ======================================================= */
    if (variant === "spice-tray") {
      // Static Stone Plinth
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(4.6, 0.14, 4.6),
        new THREE.MeshStandardMaterial({ color: 0xe6ddd0, roughness: 0.85 })
      );
      plinth.position.y = -0.89;
      plinth.receiveShadow = true;
      root.add(plinth);

      // Part 1: Octagonal Teakwood Tray + Braided Rattan Rim
      const tray = new THREE.Group();
      const octBase = new THREE.Mesh(
        new THREE.CylinderGeometry(2.02, 1.88, 0.28, 8),
        new THREE.MeshStandardMaterial({
          map: darkTeakPBR.map,
          bumpMap: darkTeakPBR.bumpMap,
          bumpScale: 0.045,
          roughnessMap: darkTeakPBR.roughnessMap,
          roughness: 0.65,
        })
      );
      octBase.castShadow = true;
      octBase.receiveShadow = true;
      tray.add(octBase);

      const octInset = new THREE.Mesh(
        new THREE.CylinderGeometry(1.72, 1.72, 0.06, 8),
        new THREE.MeshStandardMaterial({
          map: teakPBR.map,
          bumpMap: teakPBR.bumpMap,
          bumpScale: 0.035,
          roughness: 0.55,
        })
      );
      octInset.position.y = 0.14;
      octInset.receiveShadow = true;
      tray.add(octInset);

      const rimMesh = new THREE.Mesh(
        new THREE.TorusGeometry(1.94, 0.135, 16, 8),
        new THREE.MeshStandardMaterial({
          map: rattanPBR.map,
          bumpMap: rattanPBR.bumpMap,
          bumpScale: 0.06,
          roughnessMap: rattanPBR.roughnessMap,
          roughness: 0.75,
        })
      );
      rimMesh.rotation.x = Math.PI / 2;
      rimMesh.rotation.z = Math.PI / 8;
      rimMesh.position.y = 0.2;
      rimMesh.castShadow = true;
      tray.add(rimMesh);

      const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9ad4e, roughness: 0.26, metalness: 0.82 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.08), brassMat);
        clasp.position.set(Math.cos(a) * 1.97, 0.0, Math.sin(a) * 1.97);
        clasp.rotation.y = -a + Math.PI / 2;
        tray.add(clasp);
      }
      registerPart(1, "Baki Kayu Jati & Rotan", tray, new THREE.Vector3(0, -0.62, 0), new THREE.Vector3(0, -0.35, 0), 1.9);

      // Part 2: Spices (Cinnamon Quills, Star Anise, Veined Nutmegs)
      const spices = new THREE.Group();
      const cinMat = new THREE.MeshStandardMaterial({
        map: teakPBR.map,
        bumpMap: teakPBR.bumpMap,
        bumpScale: 0.05,
        color: 0xa65028,
        roughness: 0.72,
        side: THREE.DoubleSide,
      });
      for (let i = 0; i < 3; i++) {
        const quill = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.32, 18, 1, true), cinMat);
        quill.position.set(-0.68 + i * 0.2, 0.14 + i * 0.1, 0.3 - i * 0.22);
        quill.rotation.set(0.32 + i * 0.18, 0.4, 1.15 - i * 0.18);
        quill.castShadow = true;
        spices.add(quill);
      }
      const aniseMat = new THREE.MeshStandardMaterial({ color: 0x5c2812, roughness: 0.6 });
      [
        [0.05, 0.16, -0.32],
        [-0.2, 0.26, 0.42],
      ].forEach(([ax, ay, az]) => {
        const star = new THREE.Group();
        for (let p = 0; p < 8; p++) {
          const a = (p / 8) * Math.PI * 2;
          const pod = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 6), aniseMat);
          pod.rotation.z = -Math.PI / 2;
          pod.rotation.y = a;
          pod.position.set(Math.cos(a) * 0.16, 0, Math.sin(a) * 0.16);
          star.add(pod);
        }
        star.position.set(ax, ay, az);
        spices.add(star);
      });
      const nutMat = new THREE.MeshStandardMaterial({
        map: darkTeakPBR.map,
        bumpMap: darkTeakPBR.bumpMap,
        bumpScale: 0.055,
        color: 0x9b5d38,
        roughness: 0.6,
      });
      [
        [0.55, 0.14, 0.22],
        [0.3, 0.22, -0.18],
        [0.8, 0.12, -0.3],
      ].forEach(([nx, ny, nz]) => {
        const nut = new THREE.Mesh(new THREE.SphereGeometry(0.21, 22, 18), nutMat);
        nut.scale.set(1.25, 0.88, 0.92);
        nut.position.set(nx, ny, nz);
        nut.castShadow = true;
        spices.add(nut);
      });
      registerPart(2, "Kayu Manis, Pala & Bunga Lawang", spices, new THREE.Vector3(0, -0.34, 0), new THREE.Vector3(-0.35, 0.85, 0.2), 1.3);

      // Part 3: Woven Bamboo Sifter
      const sifter = new THREE.Group();
      const sRim = new THREE.Mesh(
        new THREE.TorusGeometry(1.06, 0.085, 16, 48),
        new THREE.MeshStandardMaterial({
          map: rattanPBR.map,
          bumpMap: rattanPBR.bumpMap,
          bumpScale: 0.05,
          roughness: 0.68,
        })
      );
      sRim.rotation.x = Math.PI / 2;
      sRim.castShadow = true;
      sifter.add(sRim);
      const sMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(1.02, 1.0, 0.025, 36),
        new THREE.MeshStandardMaterial({
          map: rattanPBR.map,
          bumpMap: rattanPBR.bumpMap,
          bumpScale: 0.04,
          transparent: true,
          opacity: 0.78,
          roughness: 0.72,
        })
      );
      sifter.add(sMesh);
      registerPart(3, "Ayakan Bambu Penyaring", sifter, new THREE.Vector3(0, 0.38, 0), new THREE.Vector3(0.45, 1.75, -0.4), 1.15);

      // Part 4 & 5: Glazed Terracotta Empty Bowl
      const bowlGroup = new THREE.Group();
      const bowlPts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.36, 0.02),
        new THREE.Vector2(0.68, 0.22),
        new THREE.Vector2(0.76, 0.52),
        new THREE.Vector2(0.68, 0.54),
        new THREE.Vector2(0.58, 0.24),
        new THREE.Vector2(0.0, 0.08),
      ];
      const clayBowl = new THREE.Mesh(
        new THREE.LatheGeometry(bowlPts, 40),
        new THREE.MeshPhysicalMaterial({
          map: clayPBR.map,
          bumpMap: clayPBR.bumpMap,
          bumpScale: 0.025,
          roughnessMap: clayPBR.roughnessMap,
          roughness: 0.22,
          clearcoat: 0.92,
          clearcoatRoughness: 0.12,
        })
      );
      clayBowl.castShadow = true;
      clayBowl.receiveShadow = true;
      bowlGroup.add(clayBowl);
      registerPart(5, "Mangkuk Gerabah Kosong", bowlGroup, new THREE.Vector3(1.55, -0.68, 0.25), new THREE.Vector3(2.25, 0.75, 0.4), 0.85);
    }

    /* =======================================================
       VARIANT 2: KELOPAK TERATAI BERLAPIS (Himpunan Bagian & Kuasa)
       ======================================================= */
    if (variant === "lotus-nest") {
      // Static Artisan Pedestal + Shimmering Jade Water Basin
      const pedPts = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(2.38, 0),
        new THREE.Vector2(2.44, 0.14),
        new THREE.Vector2(2.28, 0.42),
        new THREE.Vector2(2.12, 0.48),
        new THREE.Vector2(0, 0.48),
      ];
      const pedBase = new THREE.Mesh(
        new THREE.LatheGeometry(pedPts, 56),
        new THREE.MeshStandardMaterial({
          map: teakPBR.map,
          bumpMap: teakPBR.bumpMap,
          bumpScale: 0.04,
          roughnessMap: teakPBR.roughnessMap,
          roughness: 0.52,
        })
      );
      pedBase.position.y = -0.94;
      pedBase.castShadow = true;
      pedBase.receiveShadow = true;
      root.add(pedBase);

      const rattanBand = new THREE.Mesh(
        new THREE.CylinderGeometry(2.36, 2.4, 0.2, 56, 1, true),
        new THREE.MeshStandardMaterial({
          map: rattanPBR.map,
          bumpMap: rattanPBR.bumpMap,
          bumpScale: 0.06,
          roughness: 0.7,
        })
      );
      rattanBand.position.y = -0.72;
      root.add(rattanBand);

      const waterDisk = new THREE.Mesh(
        new THREE.CylinderGeometry(2.06, 2.06, 0.22, 56),
        new THREE.MeshPhysicalMaterial({
          map: jadeWaterPBR.map,
          bumpMap: jadeWaterPBR.bumpMap,
          bumpScale: 0.035,
          roughnessMap: jadeWaterPBR.roughnessMap,
          roughness: 0.1,
          transmission: 0.38,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06,
        })
      );
      waterDisk.position.y = -0.45;
      waterDisk.receiveShadow = true;
      root.add(waterDisk);

      // Part 1: Large Veined Scalloped Lily Pad
      const pad1Group = new THREE.Group();
      const pad1 = new THREE.Mesh(
        createScallopedPadGeometry(1.78, 12, 0.075),
        new THREE.MeshStandardMaterial({
          map: leafOuterPBR.map,
          bumpMap: leafOuterPBR.bumpMap,
          bumpScale: 0.055,
          roughnessMap: leafOuterPBR.roughnessMap,
          roughness: 0.55,
        })
      );
      pad1.castShadow = true;
      pad1.receiveShadow = true;
      pad1Group.add(pad1);
      registerPart(1, "Daun Teratai Induk", pad1Group, new THREE.Vector3(0, -0.32, 0), new THREE.Vector3(-0.6, 0.38, 0.2), 1.8);

      // Part 2: Nested Gold-Rimmed Lily Pad
      const pad2Group = new THREE.Group();
      const pad2 = new THREE.Mesh(
        createScallopedPadGeometry(1.16, 10, 0.065),
        new THREE.MeshStandardMaterial({
          map: leafInnerPBR.map,
          bumpMap: leafInnerPBR.bumpMap,
          bumpScale: 0.055,
          roughnessMap: leafInnerPBR.roughnessMap,
          roughness: 0.48,
        })
      );
      pad2.castShadow = true;
      pad2.receiveShadow = true;
      pad2Group.add(pad2);

      const goldRim = new THREE.Mesh(
        new THREE.TorusGeometry(1.16, 0.032, 14, 56),
        new THREE.MeshStandardMaterial({ color: 0xe6bc54, roughness: 0.22, metalness: 0.85 })
      );
      goldRim.rotation.x = Math.PI / 2;
      goldRim.position.y = 0.06;
      pad2Group.add(goldRim);
      registerPart(2, "Daun Muda Berbingkai Emas", pad2Group, new THREE.Vector3(0, -0.18, 0), new THREE.Vector3(0.75, 0.92, -0.25), 1.2);

      // Part 3 & 4: Sculpted Coral-Cream Blooming Lotus + Golden Seed Pod
      const lotusGroup = createBloomingLotus(1.18, false, coralPetalPBR);
      registerPart(4, "16 Kelopak Teratai & Biji Emas", lotusGroup, new THREE.Vector3(0, -0.05, 0), new THREE.Vector3(0, 1.55, 0), 1.05);
    }

    /* =======================================================
       VARIANT 3: TAMAN TERASERING & KALUNG MANIK (Himpunan Penting)
       ======================================================= */
    if (variant === "bamboo-beads") {
      // Static Turquoise Water Plinth
      const plinthWater = new THREE.Mesh(
        new THREE.BoxGeometry(4.3, 0.36, 4.3),
        new THREE.MeshPhysicalMaterial({
          map: jadeWaterPBR.map,
          bumpMap: jadeWaterPBR.bumpMap,
          bumpScale: 0.03,
          roughness: 0.12,
          transmission: 0.42,
          clearcoat: 1.0,
        })
      );
      plinthWater.position.y = -0.76;
      plinthWater.receiveShadow = true;
      root.add(plinthWater);

      const tierSpecs = [
        { step: 1, label: "Teras Dasar & Pendopo", r: 1.65, y: -0.48, ex: new THREE.Vector3(-0.6, 0.25, 0.3), col: 0x5c8964 },
        { step: 2, label: "Teras Lembah Tengah", r: 1.2, y: -0.08, ex: new THREE.Vector3(0.7, 0.78, -0.2), col: 0x6f9b60 },
        { step: 3, label: "Puncak Candi & Hamparan", r: 0.8, y: 0.32, ex: new THREE.Vector3(-0.35, 1.28, -0.35), col: 0x84ad5c },
      ];

      tierSpecs.forEach((spec, idx) => {
        const g = new THREE.Group();
        const rock = new THREE.Mesh(
          createScallopedPadGeometry(spec.r, 5 + idx, 0.24),
          new THREE.MeshStandardMaterial({
            map: teakPBR.map,
            bumpMap: teakPBR.bumpMap,
            bumpScale: 0.05,
            color: 0x9aa896,
            roughness: 0.78,
          })
        );
        rock.castShadow = true;
        rock.receiveShadow = true;
        g.add(rock);

        const moss = new THREE.Mesh(
          createScallopedPadGeometry(spec.r * 0.9, 5 + idx, 0.08),
          new THREE.MeshStandardMaterial({
            map: leafOuterPBR.map,
            bumpMap: leafOuterPBR.bumpMap,
            bumpScale: 0.04,
            color: spec.col,
            roughness: 0.82,
          })
        );
        moss.position.y = 0.22;
        moss.receiveShadow = true;
        g.add(moss);

        if (idx === 0 || idx === 2) {
          const pav = new THREE.Group();
          const roof = new THREE.Mesh(
            new THREE.ConeGeometry(idx === 2 ? 0.42 : 0.34, 0.36, 4),
            new THREE.MeshStandardMaterial({ map: teakPBR.map, bumpMap: teakPBR.bumpMap, bumpScale: 0.03, roughness: 0.55 })
          );
          roof.position.y = 0.44;
          roof.rotation.y = Math.PI / 4;
          roof.castShadow = true;
          pav.add(roof);
          const base = new THREE.Mesh(
            new THREE.BoxGeometry(0.42, 0.28, 0.42),
            new THREE.MeshStandardMaterial({ color: 0x766452, roughness: 0.78 })
          );
          base.position.y = 0.16;
          pav.add(base);
          pav.position.set(idx === 2 ? 0 : -0.95, 0.26, idx === 2 ? 0 : 0.42);
          g.add(pav);
        }

        registerPart(spec.step, spec.label, g, new THREE.Vector3(0, spec.y, 0), spec.ex, spec.r * 0.95);
      });

      // Part 4: Braided Silk Cord + 15 Glossy Artisan Beads
      const beadGroup = new THREE.Group();
      const curvePts = [
        new THREE.Vector3(-2.05, 0.42, 0.3),
        new THREE.Vector3(-1.3, 1.38, -1.05),
        new THREE.Vector3(0.0, 1.75, -1.25),
        new THREE.Vector3(1.45, 1.4, -0.68),
        new THREE.Vector3(2.05, 0.52, 0.58),
        new THREE.Vector3(0.9, 0.15, 1.58),
        new THREE.Vector3(-1.18, 0.24, 1.5),
      ];
      const cordCurve = new THREE.CatmullRomCurve3(curvePts, true);
      const cordMesh = new THREE.Mesh(
        new THREE.TubeGeometry(cordCurve, 96, 0.048, 12, true),
        new THREE.MeshStandardMaterial({
          map: rattanPBR.map,
          bumpMap: rattanPBR.bumpMap,
          bumpScale: 0.055,
          roughness: 0.65,
        })
      );
      cordMesh.castShadow = true;
      beadGroup.add(cordMesh);

      const beadColors = [0xc95230, 0xf8f0e2, 0xdda942];
      for (let i = 0; i < 15; i++) {
        const pt = cordCurve.getPoint(i / 15);
        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(0.15, 22, 22),
          new THREE.MeshPhysicalMaterial({
            color: beadColors[i % 3],
            roughness: 0.14,
            clearcoat: 0.95,
            metalness: i % 3 === 2 ? 0.72 : 0.04,
          })
        );
        bead.position.copy(pt);
        bead.castShadow = true;
        beadGroup.add(bead);
      }
      registerPart(4, "Kalung Manik Dua Warna", beadGroup, new THREE.Vector3(0, 0.12, 0), new THREE.Vector3(0, 1.15, 0), 1.85);
    }

    /* =======================================================
       VARIANT 4: TAMAN DUA KOLAM TERATAI (Gabungan dan Irisan)
       ======================================================= */
    if (variant === "twin-ponds") {
      // Static Circular Teak & Rattan Deck
      const deck = new THREE.Mesh(
        new THREE.CylinderGeometry(2.6, 2.48, 0.34, 56),
        new THREE.MeshStandardMaterial({
          map: darkTeakPBR.map,
          bumpMap: darkTeakPBR.bumpMap,
          bumpScale: 0.045,
          roughnessMap: darkTeakPBR.roughnessMap,
          roughness: 0.62,
        })
      );
      deck.position.y = -0.78;
      deck.receiveShadow = true;
      deck.castShadow = true;
      root.add(deck);

      const deckRim = new THREE.Mesh(
        new THREE.TorusGeometry(2.5, 0.12, 16, 56),
        new THREE.MeshStandardMaterial({
          map: rattanPBR.map,
          bumpMap: rattanPBR.bumpMap,
          bumpScale: 0.06,
          roughness: 0.68,
        })
      );
      deckRim.rotation.x = Math.PI / 2;
      deckRim.position.y = -0.62;
      root.add(deckRim);

      // Part 1: Left Amber-Terracotta Ceramic Pond
      const leftPond = new THREE.Group();
      const leftRim = new THREE.Mesh(
        new THREE.TorusGeometry(1.18, 0.145, 20, 56),
        new THREE.MeshPhysicalMaterial({
          map: amberCeramicPBR.map,
          bumpMap: amberCeramicPBR.bumpMap,
          bumpScale: 0.025,
          roughnessMap: amberCeramicPBR.roughnessMap,
          roughness: 0.2,
          clearcoat: 0.92,
        })
      );
      leftRim.rotation.x = Math.PI / 2;
      leftRim.castShadow = true;
      leftPond.add(leftRim);

      const leftWater = new THREE.Mesh(
        new THREE.CylinderGeometry(1.14, 1.14, 0.16, 48),
        new THREE.MeshPhysicalMaterial({
          map: amberWaterPBR.map,
          bumpMap: amberWaterPBR.bumpMap,
          bumpScale: 0.035,
          roughness: 0.08,
          transmission: 0.32,
          clearcoat: 1.0,
        })
      );
      leftWater.position.y = -0.04;
      leftPond.add(leftWater);
      registerPart(1, "Kolam Teratai Senja (Kiri)", leftPond, new THREE.Vector3(-0.78, -0.44, 0), new THREE.Vector3(-1.55, 0.18, 0.25), 1.2);

      // Part 2: Right Deep Nila-Teal Ceramic Pond
      const rightPond = new THREE.Group();
      const rightRim = new THREE.Mesh(
        new THREE.TorusGeometry(1.18, 0.145, 20, 56),
        new THREE.MeshPhysicalMaterial({
          map: tealCeramicPBR.map,
          bumpMap: tealCeramicPBR.bumpMap,
          bumpScale: 0.025,
          roughnessMap: tealCeramicPBR.roughnessMap,
          roughness: 0.2,
          clearcoat: 0.92,
        })
      );
      rightRim.rotation.x = Math.PI / 2;
      rightRim.castShadow = true;
      rightPond.add(rightRim);

      const rightWater = new THREE.Mesh(
        new THREE.CylinderGeometry(1.14, 1.14, 0.16, 48),
        new THREE.MeshPhysicalMaterial({
          map: tealWaterPBR.map,
          bumpMap: tealWaterPBR.bumpMap,
          bumpScale: 0.035,
          roughness: 0.08,
          transmission: 0.32,
          clearcoat: 1.0,
        })
      );
      rightWater.position.y = -0.02;
      rightPond.add(rightWater);
      registerPart(2, "Kolam Teratai Nila (Kanan)", rightPond, new THREE.Vector3(0.78, -0.42, 0), new THREE.Vector3(1.55, 0.25, -0.25), 1.2);

      // Part 3: Central Golden Intersection Lens + Sculpted Golden Lotus
      const centerLens = new THREE.Group();
      const lensRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.68, 0.068, 18, 48),
        new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.2, metalness: 0.85 })
      );
      lensRing.rotation.x = Math.PI / 2;
      centerLens.add(lensRing);

      const lensWater = new THREE.Mesh(
        new THREE.CylinderGeometry(0.66, 0.66, 0.18, 40),
        new THREE.MeshPhysicalMaterial({
          color: 0xf4cc64,
          roughness: 0.08,
          clearcoat: 1.0,
          emissive: 0x805a14,
          emissiveIntensity: 0.28,
        })
      );
      centerLens.add(lensWater);

      const goldLotus = createBloomingLotus(0.56, true, goldPetalPBR);
      goldLotus.position.y = 0.12;
      centerLens.add(goldLotus);
      registerPart(3, "Kuntum Teratai Emas (Irisan)", centerLens, new THREE.Vector3(0, -0.34, 0), new THREE.Vector3(0, 1.05, 0.35), 0.75);

      // Part 5: Carved Bamboo Sluice Gate Frame
      const gateGroup = new THREE.Group();
      const bamMat = new THREE.MeshStandardMaterial({
        map: rattanPBR.map,
        bumpMap: rattanPBR.bumpMap,
        bumpScale: 0.045,
        color: 0xc9a35d,
        roughness: 0.52,
      });
      const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 1.65, 16), bamMat);
      postL.position.set(-0.62, 0.72, 0);
      postL.castShadow = true;
      const postR = postL.clone();
      postR.position.x = 0.62;
      const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 1.68, 16), bamMat);
      topBar.rotation.z = Math.PI / 2;
      topBar.position.set(0, 1.46, 0);
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(1.14, 0.58, 0.09),
        new THREE.MeshStandardMaterial({
          map: teakPBR.map,
          bumpMap: teakPBR.bumpMap,
          bumpScale: 0.045,
          roughness: 0.56,
        })
      );
      panel.position.set(0, 0.92, 0);
      panel.castShadow = true;
      gateGroup.add(postL, postR, topBar, panel);
      registerPart(5, "Pintu Air Bambu Pemisah", gateGroup, new THREE.Vector3(0, -0.52, -1.05), new THREE.Vector3(0, 1.15, -1.45), 0.9);
    }

    /* =======================================================
       5. DIRECT IN-CANVAS RAYCASTER DRAG-TO-SNAP GAMEPLAY
       ======================================================= */
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const dragPlane = new THREE.Plane();
    const dragOffset = new THREE.Vector3();
    const intersectPt = new THREE.Vector3();

    let hoveredPart: InteractivePartSpec | null = null;
    let draggedPart: InteractivePartSpec | null = null;
    let pointerDownClient = { x: 0, y: 0 };

    function updatePointerNdc(e: PointerEvent) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    }

    function pickPart(e: PointerEvent): InteractivePartSpec | null {
      updatePointerNdc(e);
      raycaster.setFromCamera(pointerNdc, camera);
      const allGroups = parts.map((p) => p.group);
      const hits = raycaster.intersectObjects(allGroups, true);
      if (hits.length === 0) return null;
      const stepNum = hits[0].object.userData.stepNumber as number | undefined;
      return parts.find((p) => p.stepNumber === stepNum) ?? null;
    }

    function onPointerMove(e: PointerEvent) {
      if (draggedPart) {
        updatePointerNdc(e);
        raycaster.setFromCamera(pointerNdc, camera);
        if (raycaster.ray.intersectPlane(dragPlane, intersectPt)) {
          const localTarget = root.worldToLocal(intersectPt.clone().add(dragOffset));
          draggedPart.group.position.copy(localTarget);
          const dist = draggedPart.group.position.distanceTo(draggedPart.assembledPos);
          if (dist < 0.72) {
            setHudText(`Lepaskan sekarang untuk mengunci "${draggedPart.label}"!`);
          } else {
            setHudText(`Seret "${draggedPart.label}" menuju cincin emas bercahaya...`);
          }
        }
        return;
      }

      const hit = pickPart(e);
      hoveredPart = hit;
      if (hit) {
        const isAssembled = checkedRef.current.includes(hit.stepNumber);
        renderer.domElement.style.cursor = "grab";
        setHudText(
          isAssembled
            ? `"${hit.label}" (Terpasang) · Seret keluar atau klik untuk membedah`
            : `"${hit.label}" · Seret ke cincin emas atau klik untuk memasang`
        );
      } else {
        renderer.domElement.style.cursor = "default";
        setHudText("Seret bagian 3D langsung di kanvas untuk merakit · Seret latar untuk memutar 360°");
      }
    }

    function onPointerDown(e: PointerEvent) {
      pointerDownClient = { x: e.clientX, y: e.clientY };
      const hit = pickPart(e);
      if (!hit) return;

      draggedPart = hit;
      controls.enabled = false;
      renderer.domElement.style.cursor = "grabbing";
      renderer.domElement.setPointerCapture(e.pointerId);
      setHoldingLabel(hit.label);

      // Camera-facing drag plane passing through the grabbed part
      const worldPos = new THREE.Vector3();
      hit.group.getWorldPosition(worldPos);
      const camDir = new THREE.Vector3();
      camera.getWorldDirection(camDir);
      dragPlane.setFromNormalAndCoplanarPoint(camDir.negate(), worldPos);

      updatePointerNdc(e);
      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(dragPlane, intersectPt)) {
        dragOffset.copy(worldPos).sub(intersectPt);
      }
    }

    function onPointerUp(e: PointerEvent) {
      if (!draggedPart) return;
      const part = draggedPart;
      draggedPart = null;
      controls.enabled = true;
      renderer.domElement.style.cursor = "grab";
      setHoldingLabel(null);
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if not captured
      }

      const moveDist = Math.hypot(
        e.clientX - pointerDownClient.x,
        e.clientY - pointerDownClient.y
      );
      const isCurrentlyAssembled = checkedRef.current.includes(part.stepNumber);
      const distToSocket = part.group.position.distanceTo(part.assembledPos);

      // Clean click toggles; dragging close to socket snaps ON; dragging far out dissects OFF!
      if (moveDist < 8) {
        onToggleRef.current?.(part.stepNumber);
        if (!isCurrentlyAssembled) {
          triggerBurst(part.assembledPos);
          setSnapBanner(`"${part.label}" terpasang!`);
          setTimeout(() => setSnapBanner(null), 1800);
        }
      } else if (!isCurrentlyAssembled && distToSocket < 1.15) {
        onToggleRef.current?.(part.stepNumber);
        triggerBurst(part.assembledPos);
        setSnapBanner(`"${part.label}" terkunci pas!`);
        setTimeout(() => setSnapBanner(null), 1800);
      } else if (isCurrentlyAssembled && distToSocket > 0.85) {
        onToggleRef.current?.(part.stepNumber);
      }
    }

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const ro = new ResizeObserver(() => {
      const next = getSize();
      camera.aspect = next.w / next.h;
      camera.updateProjectionMatrix();
      renderer.setSize(next.w, next.h);
    });
    ro.observe(el);

    let rafId = 0;
    let elapsed = 0;

    function animate() {
      rafId = requestAnimationFrame(animate);
      elapsed += 0.016;

      // Animate water shimmer gently
      jadeWaterPBR.bumpMap.offset.x = Math.sin(elapsed * 0.25) * 0.03;
      amberWaterPBR.bumpMap.offset.y = Math.cos(elapsed * 0.25) * 0.03;
      tealWaterPBR.bumpMap.offset.x = -Math.sin(elapsed * 0.25) * 0.03;

      for (const p of parts) {
        const isDone = checkedRef.current.includes(p.stepNumber);
        const isDragged = draggedPart === p;
        const isHovered = hoveredPart === p;

        if (!isDragged) {
          const target = isDone ? p.assembledPos : p.explodedPos;
          const hoverBob = !isDone ? Math.sin(elapsed * 1.6 + p.stepNumber) * 0.045 : 0;
          p.group.position.x += (target.x - p.group.position.x) * 0.12;
          p.group.position.y += (target.y + hoverBob - p.group.position.y) * 0.12;
          p.group.position.z += (target.z - p.group.position.z) * 0.12;
        }

        // Show pulsing golden target socket ring when hovering or dragging an unassembled piece!
        if (p.socketRing) {
          const mat = p.socketRing.material as THREE.MeshBasicMaterial;
          const showSocket = (!isDone && (isDragged || isHovered));
          const targetOp = showSocket ? 0.55 + Math.sin(elapsed * 6) * 0.25 : 0;
          mat.opacity += (targetOp - mat.opacity) * 0.15;
          p.socketRing.rotation.z = elapsed * 0.6;
        }
      }

      // Animate golden snap spark burst
      if (burstLife > 0) {
        burstLife = Math.max(0, burstLife - 0.03);
        burstMat.opacity = burstLife;
        const arr = burstGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < burstCount; i++) {
          arr[i * 3] += burstVel[i].x;
          arr[i * 3 + 1] += burstVel[i].y;
          arr[i * 3 + 2] += burstVel[i].z;
          burstVel[i].y -= 0.003;
        }
        burstGeo.attributes.position.needsUpdate = true;
      }

      if (autoSpinRef.current && !draggedPart) {
        root.rotation.y += 0.003;
      }

      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      ro.disconnect();
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      cancelAnimationFrame(rafId);
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [variant]);

  function resetCamera() {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(5.2, 4.4, 5.8);
      controlsRef.current.target.set(0, 0.25, 0);
      controlsRef.current.update();
    }
  }

  return (
    <div
      className="relative w-full overflow-hidden rounded-3xl border"
      style={{
        background:
          "radial-gradient(ellipse 76% 68% at 50% 45%, color-mix(in srgb, var(--accent-gold) 16%, var(--bg-surface)) 0%, var(--bg-canvas) 78%)",
        borderColor: "var(--border-strong)",
      }}
    >
      {/* Clean Top 3D Game Bar (NO Concept Illustration Tab!) */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg-surface) 84%, transparent)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="flex items-center gap-2 text-xs font-bold tracking-wide" style={{ color: "var(--accent-primary)" }}>
          <PiHandGrabbingDuotone className="h-4 w-4" />
          <span>{STAGE_TITLES[variant]}</span>
          <span
            className="rounded-full px-2.5 py-0.5 text-[11px]"
            style={{
              backgroundColor: "var(--bg-canvas)",
              color: "var(--accent-secondary)",
              border: "1px solid var(--border-hairline)",
            }}
          >
            {assembledSteps}/{totalSteps} Terpasang
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={resetCamera}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer"
            style={{
              backgroundColor: "var(--bg-canvas)",
              color: "var(--ink-secondary)",
              border: "1px solid var(--border-hairline)",
            }}
          >
            <PiCrosshairBold className="h-3.5 w-3.5" /> Sudut Awal
          </button>
          <button
            type="button"
            onClick={() => setAutoSpin((s) => !s)}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer"
            style={{
              backgroundColor: autoSpin ? "var(--accent-secondary)" : "var(--bg-canvas)",
              color: autoSpin ? "#fff" : "var(--ink-secondary)",
              border: "1px solid var(--border-hairline)",
            }}
          >
            <PiArrowsClockwiseBold className="h-3.5 w-3.5" /> {autoSpin ? "Berputar" : "Putar"}
          </button>
        </div>
      </div>

      {/* Pure Full-Bleed Interactive 3D Game Canvas */}
      <div className="relative">
        <div ref={mountRef} className="w-full" style={{ height: 420 }} />

        {/* Snap Celebration Toast inside Canvas */}
        {snapBanner && (
          <div
            className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold text-white shadow-lg"
            style={{ backgroundColor: "var(--accent-secondary)" }}
          >
            <PiSparkleFill className="h-3.5 w-3.5 text-amber-300" />
            {snapBanner}
          </div>
        )}

        {/* Live In-Canvas Interactive HUD */}
        <div
          className="pointer-events-none absolute bottom-3 left-3 right-3 sm:right-auto rounded-2xl px-3.5 py-2 text-xs backdrop-blur-md flex items-center gap-2"
          style={{
            backgroundColor: "color-mix(in srgb, var(--bg-surface) 88%, transparent)",
            border: `1px solid ${holdingLabel ? "var(--accent-gold)" : "var(--border-hairline)"}`,
            color: "var(--ink-primary)",
          }}
        >
          <PiHandGrabbingDuotone className="h-4 w-4 shrink-0" style={{ color: "var(--accent-primary)" }} />
          <span>{hudText}</span>
        </div>
      </div>
    </div>
  );
}
