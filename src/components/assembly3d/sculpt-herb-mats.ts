import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import type { SharedPBRPack } from "./types";
import { createBadgeMats, type BadgeMats } from "./sculpt-badge-mats";
import { place } from "./sculpt-mirror-shelf";

/** Materials of Engkong Liong's herbal shop: the teak/rattan bundle plus drawer fronts, paper, porcelain, thread and floor tiles. */
export interface HerbMats extends BadgeMats {
  readonly front: THREE.MeshStandardMaterial;
  readonly inner: THREE.MeshStandardMaterial;
  readonly paper: THREE.MeshStandardMaterial;
  readonly thread: THREE.MeshStandardMaterial;
  readonly porcelain: THREE.MeshStandardMaterial[];
  readonly tiles: THREE.MeshStandardMaterial;
  readonly bead: THREE.MeshStandardMaterial;
}

/** The cabinet: five rows and five columns of drawers, each cell this wide and tall, this deep. */
export const SIZE = 5;
export const CELL_W = 0.36;
export const CELL_H = 0.28;
export const DEPTH = 0.42;
export const PLINTH = 0.12;
export const CAB_W = SIZE * CELL_W;
export const CAB_H = SIZE * CELL_H;
/** The running example: drawer ⟨1, 2⟩ (code 7) and the four inner compartments of the ℕ³ drawer. */
export const PICK = { n: 1, m: 2 };
export const COMPARTMENTS = 4;

/** x of column m and y of row n (row 0 at the top) in cabinet coordinates, floor at y = 0, fronts at z = DEPTH / 2. */
export const cellX = (m: number) => (m - (SIZE - 1) / 2) * CELL_W;
export const cellY = (n: number) => PLINTH + (SIZE - 1 - n) * CELL_H + CELL_H / 2;
export const cells = flatMap(range(SIZE), (n) => map(range(SIZE), (m) => ({ n, m })));

const canvasTex = (w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const cells4 = flatMap(range(4), (i) => map(range(4), (j) => ({ i, j })));

/** Old Semarang floor tiles: terracotta squares with a cream diamond in each. */
const tileTexture = () =>
  canvasTex(256, 256, (ctx) => {
    ctx.fillStyle = "#9a4a32";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#6b2f1f";
    ctx.lineWidth = 4;
    ctx.fillStyle = "#e9d6b0";
    forEach(cells4, ({ i, j }) => {
      ctx.strokeRect(i * 64, j * 64, 64, 64);
      ctx.beginPath();
      ctx.moveTo(i * 64 + 32, j * 64 + 14);
      ctx.lineTo(i * 64 + 50, j * 64 + 32);
      ctx.lineTo(i * 64 + 32, j * 64 + 50);
      ctx.lineTo(i * 64 + 14, j * 64 + 32);
      ctx.closePath();
      ctx.fill();
    });
  });

export function createHerbMats(pbr: SharedPBRPack): HerbMats {
  const tiles = tileTexture();
  tiles.wrapS = THREE.RepeatWrapping;
  tiles.wrapT = THREE.RepeatWrapping;
  tiles.repeat.set(3, 3);
  return {
    ...createBadgeMats(pbr),
    front: new THREE.MeshStandardMaterial({ color: 0x8a5a33, roughness: 0.6 }),
    inner: new THREE.MeshStandardMaterial({ color: 0xc89b6a, roughness: 0.85 }),
    paper: new THREE.MeshStandardMaterial({ color: 0xf1e3c4, roughness: 0.9, side: THREE.DoubleSide }),
    thread: new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.5, emissive: 0x5a120a, emissiveIntensity: 0.3 }),
    porcelain: map([0x2f5d8a, 0x8a2f2f, 0x2f6f5a], (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.25 })),
    tiles: new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.75 }),
    bead: new THREE.MeshStandardMaterial({ color: 0x5b3a22, roughness: 0.4 }),
  };
}

/** A small paper slip with a number on it (codes and triangular numbers), facing +z. */
export function numberSlip(text: string, bg: string, w = 0.16, h = 0.09) {
  const tex = canvasTex(128, 72, (ctx) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 128, 72);
    ctx.strokeStyle = "#5b3a22";
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, 122, 66);
    ctx.fillStyle = "#2a1a10";
    ctx.font = "bold 46px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 64, 39);
  });
  return place(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), 0, 0, 0);
}

/** A thin rod between two points (threads, abacus rods). */
export function rod(mat: THREE.Material, from: THREE.Vector3, to: THREE.Vector3, r = 0.008) {
  const mesh = place(new THREE.CylinderGeometry(r, r, from.distanceTo(to), 8), mat, 0, 0, 0);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  return mesh;
}
