import * as THREE from "three";
import { forEach, range } from "lodash-es";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";
import { place } from "./sculpt-mirror-shelf";

/** Materials of the batik workshop: the badge-market bundle plus bamboo, mori cloth, wax, copper and lamp glow. */
export interface BatikMaterials extends BadgeMaterials {
  readonly bamboo: THREE.MeshStandardMaterial;
  readonly mori: THREE.MeshStandardMaterial;
  readonly wax: THREE.MeshStandardMaterial;
  readonly waxBad: THREE.MeshStandardMaterial;
  readonly copper: THREE.MeshStandardMaterial;
  readonly glow: THREE.MeshStandardMaterial;
  readonly soga: THREE.MeshStandardMaterial;
}

/** The cloth grid shared by every piece: 4 motifs j, b, h, k (columns) × 3 dyes n, s, m (rows). */
export const GRID = { columns: 4, rows: 3, cell: 0.26, hem: 0.1 };
export const CLOTH_WIDTH = GRID.columns * GRID.cell + GRID.hem * 2;
export const CLOTH_HEIGHT = GRID.rows * GRID.cell + GRID.hem * 2;
/** Babah Liong's order f(j) = n, f(b) = m, f(h) = m, f(k) = n as row indices (n lowest). */
export const VALUES = [0, 2, 2, 0];

/** Centre of cell (column i, row j) on a sheet centred at the origin, first row lowest. */
export const cellAt = (index: number, innerIndex: number) =>
  new THREE.Vector2((index - (GRID.columns - 1) / 2) * GRID.cell, (innerIndex - (GRID.rows - 1) / 2) * GRID.cell);

/** Cream mori with charcoal lines for the grid and a brown parang hem along top and bottom. */
function moriTexture() {
  const unit = 256;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(CLOTH_WIDTH * unit);
  canvas.height = Math.round(CLOTH_HEIGHT * unit);
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#f3e7cc";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "rgba(120,90,50,0.4)";
    context.lineWidth = 3;
    const height = GRID.hem * unit;
    const strokeColumnLine = (index: number) =>
      context.strokeRect(height + index * GRID.cell * unit, height, 0, canvas.height - 2 * height);
    forEach(range(GRID.columns + 1), strokeColumnLine);
    const strokeRowLine = (row: number) =>
      context.strokeRect(height, height + row * GRID.cell * unit, canvas.width - 2 * height, 0);
    forEach(range(GRID.rows + 1), strokeRowLine);
    context.strokeStyle = "rgba(122,74,42,0.6)";
    context.lineWidth = 6;
    const strokeParangPair = (x: number) => {
      const strokeParangMark = (y: number) => {
        context.beginPath();
        context.moveTo(x, y + 14);
        context.lineTo(x + 12, y);
        context.stroke();
      };
      return forEach([4, canvas.height - 18], strokeParangMark);
    };
    forEach(range(0, canvas.width, 22), strokeParangPair);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const createBatikMaterials = (surface: SharedSurfacePack): BatikMaterials => ({
  ...createBadgeMaterials(surface),
  bamboo: new THREE.MeshStandardMaterial({ color: 0xb9a35a, roughness: 0.55 }),
  mori: new THREE.MeshStandardMaterial({ map: moriTexture(), roughness: 0.92, side: THREE.DoubleSide }),
  wax: new THREE.MeshStandardMaterial({ color: 0x3b2a7a, roughness: 0.3, emissive: 0x1a1040, emissiveIntensity: 0.3 }),
  waxBad: new THREE.MeshStandardMaterial({
    color: 0xc8352b,
    roughness: 0.3,
    emissive: 0x5a120c,
    emissiveIntensity: 0.4,
  }),
  copper: new THREE.MeshStandardMaterial({ color: 0xc57a3c, roughness: 0.3, metalness: 0.8 }),
  glow: new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffc861, emissiveIntensity: 1.4 }),
  soga: new THREE.MeshStandardMaterial({ color: 0x7a4a2a, roughness: 0.6 }),
});

/** A sheet of gridded mori standing upright in the x–y plane, centred at the origin. */
export const moriSheet = ({ mori }: BatikMaterials) =>
  place(new THREE.PlaneGeometry(CLOTH_WIDTH, CLOTH_HEIGHT), mori, 0, 0, 0);

/** A wax dot on a sheet at cell (i, j), sitting just in front of the cloth. */
export function waxDot(material: THREE.Material, index: number, innerIndex: number) {
  const at = cellAt(index, innerIndex);
  const dot = place(new THREE.CylinderGeometry(0.055, 0.06, 0.02, 20), material, at.x, at.y, 0.012);
  dot.rotation.x = Math.PI / 2;
  return dot;
}

/** A bamboo pole between two points (for posts, rails and racks). */
export function pole(materials: BatikMaterials, from: THREE.Vector3, to: THREE.Vector3, radius = 0.03) {
  const length = from.distanceTo(to);
  const mesh = place(new THREE.CylinderGeometry(radius, radius * 1.1, length, 12), materials.bamboo, 0, 0, 0);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  return mesh;
}

/** A strip of the gridded mori holding columns [from, to), cut along the charcoal lines; top and bottom hems kept. */
export function moriStrip(materials: BatikMaterials, from: number, to: number) {
  const geometry = new THREE.PlaneGeometry((to - from) * GRID.cell, CLOTH_HEIGHT);
  const [textureStart, textureEnd] = [
    (GRID.hem + from * GRID.cell) / CLOTH_WIDTH,
    (GRID.hem + to * GRID.cell) / CLOTH_WIDTH,
  ];
  const textureCoordinates = geometry.attributes.uv;
  const setXIndex = (index: number) =>
    textureCoordinates.setX(index, textureCoordinates.getX(index) === 0 ? textureStart : textureEnd);
  forEach(range(textureCoordinates.count), setXIndex);
  return place(geometry, materials.mori, 0, 0, 0);
}
