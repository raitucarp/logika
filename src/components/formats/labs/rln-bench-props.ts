import * as THREE from "three";
import { forEach, map, range } from "lodash-es";

/** Everything on the bench a learner can point at. */
export type BenchKey = "floor" | "panelA" | "panelB" | "overlap" | "cornerL" | "cornerR" | "batten" | "ruler";

export const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
};

/** A material of its own (so a hover glow lights only that part). */
export const std = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra });

/**
 * A carved Toraja panel face: red ground, black and yellow bands round the edge, and rows of the pa'barre allo
 * sun disc and interlocking hooks in white, yellow and black (the four colours of passura' carving).
 */
export function carvedTexture(ground: string, accent: string) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, size, size);
    forEach([[0, "#1d1712"], [10, accent], [18, "#1d1712"]] as [number, string][], ([inset, color]) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 8;
      ctx.strokeRect(inset + 4, inset + 4, size - 2 * inset - 8, size - 2 * inset - 8);
    });
    forEach(range(3), (i) => forEach(range(3), (j) => {
      const cx = 64 + i * 64;
      const cy = 64 + j * 64;
      ctx.fillStyle = "#1d1712";
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      forEach(range(8), (k) => {
        const a = (k * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(cx + 9 * Math.cos(a), cy + 9 * Math.sin(a));
        ctx.lineTo(cx + 19 * Math.cos(a), cy + 19 * Math.sin(a));
        ctx.stroke();
      });
      ctx.fillStyle = "#f4ead6";
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
    }));
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** A square outline of four thin bars round (x, z) with side w, lying at height y. */
export function frame(w: number, mat: THREE.Material, x: number, y: number, z: number, bar = 0.025) {
  const g = new THREE.Group();
  forEach([-1, 1], (s) => {
    g.add(box(w + bar, bar, bar, mat, x, y, z + (s * w) / 2));
    g.add(box(bar, bar, w + bar, mat, x + (s * w) / 2, y, z));
  });
  return g;
}

/** A flat, nearly invisible square used only to catch the pointer over a region. */
export function hitPlane(w: number, x: number, y: number, z: number, key: BenchKey, color = 0xffffff, opacity = 0.001) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), std(color, { transparent: true, opacity, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  m.userData.key = key;
  return m;
}

/** The packed-earth yard of the carpenters, warm light, and the low stilts under the floor. */
export function addYard(scene: THREE.Scene, root: THREE.Group, floorX: number, half: number) {
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0x9a7a52, 1.7));
  const sun = new THREE.DirectionalLight(0xffe7c2, 1.5);
  sun.position.set(-3, 6, 4);
  scene.add(sun);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(14, 48), std(0xd9c29a, { roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.36;
  const post = std(0x5a3a22);
  root.add(ground, ...map([[-1, -1], [-1, 1], [1, -1], [1, 1]], ([sx, sz]) => box(0.12, 0.3, 0.12, post, floorX + sx * (half - 0.12), -0.2, sz * (half - 0.12))));
}
