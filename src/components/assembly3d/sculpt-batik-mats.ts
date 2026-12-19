import * as THREE from "three";
import { forEach, range } from "lodash-es";
import type { SharedPBRPack } from "./types";
import { createBadgeMats, type BadgeMats } from "./sculpt-badge-mats";
import { place } from "./sculpt-mirror-shelf";

/** Materials of the batik workshop: the badge-market bundle plus bamboo, mori cloth, wax, copper and lamp glow. */
export interface BatikMats extends BadgeMats {
  readonly bamboo: THREE.MeshStandardMaterial;
  readonly mori: THREE.MeshStandardMaterial;
  readonly wax: THREE.MeshStandardMaterial;
  readonly waxBad: THREE.MeshStandardMaterial;
  readonly copper: THREE.MeshStandardMaterial;
  readonly glow: THREE.MeshStandardMaterial;
  readonly soga: THREE.MeshStandardMaterial;
}

/** The cloth grid shared by every piece: 4 motifs j, b, h, k (columns) × 3 dyes n, s, m (rows). */
export const GRID = { cols: 4, rows: 3, cell: 0.26, hem: 0.1 };
export const CLOTH_W = GRID.cols * GRID.cell + GRID.hem * 2;
export const CLOTH_H = GRID.rows * GRID.cell + GRID.hem * 2;
/** Babah Liong's order f(j) = n, f(b) = m, f(h) = m, f(k) = n as row indices (n lowest). */
export const VALUES = [0, 2, 2, 0];

/** Centre of cell (column i, row j) on a sheet centred at the origin, first row lowest. */
export const cellAt = (i: number, j: number) =>
  new THREE.Vector2((i - (GRID.cols - 1) / 2) * GRID.cell, (j - (GRID.rows - 1) / 2) * GRID.cell);

/** Cream mori with charcoal lines for the grid and a brown parang hem along top and bottom. */
function moriTexture() {
  const unit = 256;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(CLOTH_W * unit);
  canvas.height = Math.round(CLOTH_H * unit);
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#f3e7cc";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(120,90,50,0.4)";
    ctx.lineWidth = 3;
    const height = GRID.hem * unit;
    forEach(range(GRID.cols + 1), (i) => ctx.strokeRect(height + i * GRID.cell * unit, height, 0, canvas.height - 2 * height));
    forEach(range(GRID.rows + 1), (j) => ctx.strokeRect(height, height + j * GRID.cell * unit, canvas.width - 2 * height, 0));
    ctx.strokeStyle = "rgba(122,74,42,0.6)";
    ctx.lineWidth = 6;
    forEach(range(0, canvas.width, 22), (x) =>
      forEach([4, canvas.height - 18], (y) => {
        ctx.beginPath();
        ctx.moveTo(x, y + 14);
        ctx.lineTo(x + 12, y);
        ctx.stroke();
      })
    );
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const createBatikMats = (pbr: SharedPBRPack): BatikMats => ({
  ...createBadgeMats(pbr),
  bamboo: new THREE.MeshStandardMaterial({ color: 0xb9a35a, roughness: 0.55 }),
  mori: new THREE.MeshStandardMaterial({ map: moriTexture(), roughness: 0.92, side: THREE.DoubleSide }),
  wax: new THREE.MeshStandardMaterial({ color: 0x3b2a7a, roughness: 0.3, emissive: 0x1a1040, emissiveIntensity: 0.3 }),
  waxBad: new THREE.MeshStandardMaterial({ color: 0xc8352b, roughness: 0.3, emissive: 0x5a120c, emissiveIntensity: 0.4 }),
  copper: new THREE.MeshStandardMaterial({ color: 0xc57a3c, roughness: 0.3, metalness: 0.8 }),
  glow: new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffc861, emissiveIntensity: 1.4 }),
  soga: new THREE.MeshStandardMaterial({ color: 0x7a4a2a, roughness: 0.6 }),
});

/** A sheet of gridded mori standing upright in the x–y plane, centred at the origin. */
export const moriSheet = ({ mori }: BatikMats) => place(new THREE.PlaneGeometry(CLOTH_W, CLOTH_H), mori, 0, 0, 0);

/** A wax dot on a sheet at cell (i, j), sitting just in front of the cloth. */
export function waxDot(mat: THREE.Material, i: number, j: number) {
  const at = cellAt(i, j);
  const dot = place(new THREE.CylinderGeometry(0.055, 0.06, 0.02, 20), mat, at.x, at.y, 0.012);
  dot.rotation.x = Math.PI / 2;
  return dot;
}

/** A bamboo pole between two points (for posts, rails and racks). */
export function pole(mats: BatikMats, from: THREE.Vector3, to: THREE.Vector3, r = 0.03) {
  const len = from.distanceTo(to);
  const mesh = place(new THREE.CylinderGeometry(r, r * 1.1, len, 12), mats.bamboo, 0, 0, 0);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  return mesh;
}

/** A strip of the gridded mori holding columns [from, to), cut along the charcoal lines; top and bottom hems kept. */
export function moriStrip(mats: BatikMats, from: number, to: number) {
  const geo = new THREE.PlaneGeometry((to - from) * GRID.cell, CLOTH_H);
  const [u0, u1] = [(GRID.hem + from * GRID.cell) / CLOTH_W, (GRID.hem + to * GRID.cell) / CLOTH_W];
  const uv = geo.attributes.uv;
  forEach(range(uv.count), (k) => uv.setX(k, uv.getX(k) === 0 ? u0 : u1));
  return place(geo, mats.mori, 0, 0, 0);
}
