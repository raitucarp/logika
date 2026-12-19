import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { makeLabelSprite } from "./three-label";
import { BOARD_Y, CANNON_Z, FAR_Z, GAP, LAMP_GAP, addRiverbank, cannonMats, makeCannon, makeFigure, mesh } from "./red-bank-props";
import type { Bit } from "./red-math";
import { addAll } from "@/lib/three-add";

/** Cannons drawn past the last numbered one, fading into the night. */
const MIST = 3;

export interface CannonRig {
  readonly n: number;
  readonly flash: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  readonly puffs: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>[];
  readonly ring: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  readonly hit: THREE.Mesh;
  readonly muzzleY: number;
}

export interface LampRig {
  /** Row of the record (count = the diagonal row) and place n − 1. */
  readonly row: number;
  readonly col: number;
  readonly bit: Bit;
  readonly mat: THREE.MeshStandardMaterial;
}

export interface BankRig {
  readonly cannons: CannonRig[];
  readonly lamps: LampRig[];
  lastShot: number;
  startAt: number;
}

export const FOG = 0x0d1630;

const cannonX = (count: number, n: number) => (n - (count + 1) / 2) * GAP;

/** Kak Ros's record board on the far bank: one row of lamps per set of the list, and the diagonal row under it. */
function addBoard(root: THREE.Group, rows: Bit[][], diag: Bit[], labels: string[]): LampRig[] {
  const count = diag.length;
  const w = count * LAMP_GAP + 0.5;
  const h = (count + 1) * LAMP_GAP + 0.35;
  const top = BOARD_Y + h - 0.2;
  root.add(mesh(new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.06), new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.8 }), 0.2, BOARD_Y + h / 2, FAR_Z));
  addAll(root, ...map([-1, 1], (s) => mesh(new THREE.BoxGeometry(0.06, BOARD_Y + 0.1, 0.06), new THREE.MeshStandardMaterial({ color: 0x3a2618 }), 0.2 + (s * w) / 2.2, BOARD_Y / 2, FAR_Z)));
  const rowY = (r: number) => top - r * LAMP_GAP - (r === count ? 0.1 : 0);
  const colX = (c: number) => 0.45 + (c - (count - 1) / 2) * LAMP_GAP;
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x49b6c6 });
  forEach(range(count), (k) => root.add(mesh(new THREE.TorusGeometry(0.09, 0.012, 6, 20), ringMat, colX(k), rowY(k), FAR_Z + 0.05)));
  forEach(range(count + 1), (r) => {
    const label = makeLabelSprite(labels[r] ?? "", r === count ? "#1f5c6e" : "#5b3a22");
    label.scale.set(0.3, 0.15, 1);
    label.position.set(colX(0) - 0.32, rowY(r), FAR_Z + 0.06);
    root.add(label);
  });
  return flatMap([...rows, diag], (bits, row) =>
    map(bits, (bit, col): LampRig => {
      const mat = new THREE.MeshStandardMaterial({ color: 0x2a2a30, emissive: row === count ? 0x49b6c6 : 0xffc04d, emissiveIntensity: 0, roughness: 0.4 });
      root.add(mesh(new THREE.SphereGeometry(0.065, 12, 10), mat, colX(col), rowY(row), FAR_Z + 0.05));
      return { row, col, bit, mat };
    })
  );
}

/**
 * Builds the bank of the Kapuas at night: `count` numbered log cannons (and a few fading ones past the last),
 * Wak Dolah by cannon 1, and across the river Kak Ros by her record board, whose lamps hold the patterns
 * of the list (`rows`) and the diagonal pattern (`diag`). `labels` name the board rows, the diagonal row last.
 */
export function buildBankScene(scene: THREE.Scene, root: THREE.Group, rows: Bit[][], diag: Bit[], labels: string[]): BankRig {
  const count = diag.length;
  addRiverbank(scene, root, count * GAP, FOG);
  const mats = cannonMats();
  forEach(range(count + 1, count + MIST + 1), (n) => {
    const ghost = makeCannon(mats, true);
    ghost.group.position.set(cannonX(count, n), 0, CANNON_Z);
    root.add(ghost.group);
  });
  const cannons = map(range(1, count + 1), (n): CannonRig => {
    const c = makeCannon(mats);
    c.group.position.set(cannonX(count, n), 0, CANNON_Z);
    c.hit.userData.key = n;
    const tag = makeLabelSprite(String(n), "#7a3b1e");
    tag.scale.set(0.3, 0.15, 1);
    tag.position.set(0, 0.1, 0.75);
    c.group.add(tag);
    root.add(c.group);
    return { n, flash: c.flash, puffs: c.puffs, ring: c.ring, hit: c.hit, muzzleY: c.muzzle.y };
  });
  const elder = makeFigure(0x2f5d3a, 0x1b1b1b);
  elder.position.set(cannonX(count, 0) - 0.1, 0.04, CANNON_Z + 0.5);
  elder.rotation.y = 0.6;
  const ros = makeFigure(0x8a2f5a, 0xf1e3c4);
  ros.position.set(-(count * LAMP_GAP) / 2 - 0.7, 0.05, FAR_Z + 0.25);
  root.add(elder, ros);
  return { cannons, lamps: addBoard(root, rows, diag, labels), lastShot: 0, startAt: 0 };
}
