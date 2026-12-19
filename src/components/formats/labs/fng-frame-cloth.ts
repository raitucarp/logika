import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import type { FngMember } from "@/data/schema/function-graphs-lab";
import { makeLabelSprite } from "./three-label";

/** Size of one cell of the cloth and the hem round the grid (scene units). */
export const CELL = 0.52;
export const HEM = 0.22;
/** Height of the lowest row's centre above the floor of the frame. */
export const BASE_Y = 0.95;

export interface CellRig {
  readonly key: string;
  readonly x: string;
  readonly y: string;
  readonly hit: THREE.Mesh;
  readonly dot: THREE.Mesh;
  /** Eased dot size 0 → 1. */
  s: number;
}

export interface ColumnRig {
  readonly x: string;
  readonly tag: THREE.Mesh;
  readonly mat: THREE.MeshStandardMaterial;
  /** Eased tag size 0 → 1 (shown only in the light test). */
  s: number;
}

export interface ClothRig {
  readonly cells: CellRig[];
  readonly columns: ColumnRig[];
  readonly clothMat: THREE.MeshStandardMaterial;
  readonly waxMat: THREE.MeshStandardMaterial;
  readonly width: number;
}

export const cellX = (cols: number, i: number) => (i - (cols - 1) / 2) * CELL;
export const cellY = (j: number) => BASE_Y + j * CELL;

/** Mori cloth: cream cotton with faint pencil lines along every column and row, and a parang hem. */
function moriTexture(cols: number, rows: number) {
  const px = 64;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round((cols * CELL + HEM * 2) * px * 2);
  canvas.height = Math.round((rows * CELL + HEM * 2) * px * 2);
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const unit = px * 2;
    ctx.fillStyle = "#f3e7cc";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(120,90,50,0.35)";
    ctx.lineWidth = 2;
    forEach(range(cols + 1), (i) => {
      const x = (HEM + i * CELL) * unit;
      ctx.beginPath();
      ctx.moveTo(x, HEM * unit);
      ctx.lineTo(x, canvas.height - HEM * unit);
      ctx.stroke();
    });
    forEach(range(rows + 1), (j) => {
      const y = (HEM + j * CELL) * unit;
      ctx.beginPath();
      ctx.moveTo(HEM * unit, y);
      ctx.lineTo(canvas.width - HEM * unit, y);
      ctx.stroke();
    });
    ctx.strokeStyle = "rgba(122,74,42,0.55)";
    ctx.lineWidth = 5;
    forEach(range(0, canvas.width, 26), (x) => {
      forEach([8, canvas.height - 30], (y) => {
        ctx.beginPath();
        ctx.moveTo(x, y + 22);
        ctx.lineTo(x + 18, y);
        ctx.stroke();
      });
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** The cloth hanging in the frame: a cell (pick target) and a hidden wax dot for every pair ⟨x, y⟩, plus a tag under each column. */
export function buildCloth(root: THREE.Group, domain: FngMember[], codomain: FngMember[]): ClothRig {
  const cols = domain.length;
  const rows = codomain.length;
  const width = cols * CELL + HEM * 2;
  const height = rows * CELL + HEM * 2;
  const clothMat = new THREE.MeshStandardMaterial({
    map: moriTexture(cols, rows), roughness: 0.92, side: THREE.DoubleSide, emissive: 0xffe2a8, emissiveIntensity: 0,
  });
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(width, height, 12, 12), clothMat);
  cloth.position.set(0, BASE_Y - CELL / 2 - HEM + height / 2, 0);
  root.add(cloth);

  const waxMat = new THREE.MeshStandardMaterial({ color: 0x9a5b22, roughness: 0.35, emissive: 0xffb347, emissiveIntensity: 0 });
  const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  const hitGeo = new THREE.PlaneGeometry(CELL * 0.94, CELL * 0.94);
  const dotGeo = new THREE.CylinderGeometry(0.11, 0.12, 0.04, 24);
  const cells = flatMap(domain, ({ id }, i) =>
    map(codomain, (cy, j) => {
      const key = `${id}>${cy.id}`;
      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.position.set(cellX(cols, i), cellY(j), 0.02);
      hit.userData.key = key;
      const dot = new THREE.Mesh(dotGeo, waxMat);
      dot.rotation.x = Math.PI / 2;
      dot.position.set(cellX(cols, i), cellY(j), 0.025);
      dot.scale.setScalar(0.001);
      root.add(hit, dot);
      return { key, x: id, y: cy.id, hit, dot, s: 0 };
    })
  );

  const tagGeo = new THREE.BoxGeometry(CELL * 0.7, 0.12, 0.12);
  const columns = map(domain, ({ id }, i) => {
    const mat = new THREE.MeshStandardMaterial({ color: 0x2bb3a3, roughness: 0.4, emissive: 0x2bb3a3, emissiveIntensity: 0.5 });
    const tag = new THREE.Mesh(tagGeo, mat);
    tag.position.set(cellX(cols, i), BASE_Y - CELL / 2 - HEM - 0.22, 0.08);
    tag.scale.setScalar(0.001);
    const label = makeLabelSprite(id, "#1f5c6e");
    label.scale.set(0.5, 0.25, 1);
    label.position.set(cellX(cols, i), BASE_Y - CELL / 2 - HEM - 0.48, 0.1);
    root.add(tag, label);
    return { x: id, tag, mat, s: 0 };
  });
  forEach(codomain, ({ id }, j) => {
    const label = makeLabelSprite(id, "#7a4a2a");
    label.scale.set(0.5, 0.25, 1);
    label.position.set(-width / 2 - 0.34, cellY(j), 0.05);
    root.add(label);
  });
  return { cells, columns, clothMat, waxMat, width };
}
