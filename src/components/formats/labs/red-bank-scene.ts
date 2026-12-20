import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { makeLabelSprite } from "./three-label";
import {
  BOARD_Y,
  CANNON_Z,
  FAR_Z,
  GAP,
  LAMP_GAP,
  addRiverbank,
  cannonMaterials,
  makeCannon,
  makeFigure,
  mesh,
} from "./red-bank-props";
import type { Bit } from "./red-math";
import { addAll } from "@/lib/three-add";
import type { BankRig, CannonRig, LampRig } from "./red-bank-scene-types";

/** Cannons drawn past the last numbered one, fading into the night. */
const MIST = 3;

export const FOG = 0x0d1630;

const cannonX = (count: number, cannonNumber: number) => (cannonNumber - (count + 1) / 2) * GAP;

/** Kak Ros's record board on the far bank: one row of lamps per set of the list, and the diagonal row under it. */
function addBoard(root: THREE.Group, rows: Bit[][], diagonal: Bit[], labels: string[]): LampRig[] {
  const count = diagonal.length;
  const width = count * LAMP_GAP + 0.5;
  const height = (count + 1) * LAMP_GAP + 0.35;
  const top = BOARD_Y + height - 0.2;
  root.add(
    mesh(
      new THREE.BoxGeometry(width + 0.1, height + 0.1, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.8 }),
      0.2,
      BOARD_Y + height / 2,
      FAR_Z
    )
  );
  const createBoardPost = (side: number) =>
    mesh(
      new THREE.BoxGeometry(0.06, BOARD_Y + 0.1, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x3a2618 }),
      0.2 + (side * width) / 2.2,
      BOARD_Y / 2,
      FAR_Z
    );
  addAll(root, ...map([-1, 1], createBoardPost));
  const rowY = (row: number) => top - row * LAMP_GAP - (row === count ? 0.1 : 0);
  const columnX = (column: number) => 0.45 + (column - (count - 1) / 2) * LAMP_GAP;
  const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x49b6c6 });
  const addRoot = (index: number) =>
    root.add(
      mesh(new THREE.TorusGeometry(0.09, 0.012, 6, 20), ringMaterial, columnX(index), rowY(index), FAR_Z + 0.05)
    );
  forEach(range(count), addRoot);
  const addBoardRowLabel = (index: number) => {
    const label = makeLabelSprite(labels[index] ?? "", index === count ? "#1f5c6e" : "#5b3a22");
    label.scale.set(0.3, 0.15, 1);
    label.position.set(columnX(0) - 0.32, rowY(index), FAR_Z + 0.06);
    root.add(label);
  };
  forEach(range(count + 1), addBoardRowLabel);
  const createLampRow = (bits: Bit[], row: number) => {
    const createLamp = (bit: Bit, column: number): LampRig => {
      const material = new THREE.MeshStandardMaterial({
        color: 0x2a2a30,
        emissive: row === count ? 0x49b6c6 : 0xffc04d,
        emissiveIntensity: 0,
        roughness: 0.4,
      });
      root.add(mesh(new THREE.SphereGeometry(0.065, 12, 10), material, columnX(column), rowY(row), FAR_Z + 0.05));
      return { row, column, bit, material };
    };
    return map(bits, createLamp);
  };
  return flatMap([...rows, diagonal], createLampRow);
}

/**
 * Builds the bank of the Kapuas at night: `count` numbered log cannons (and a few fading ones past the last),
 * Wak Dolah by cannon 1, and across the river Kak Ros by her record board, whose lamps hold the patterns
 * of the list (`rows`) and the diagonal pattern (`diag`). `labels` name the board rows, the diagonal row last.
 */
export function buildBankScene(
  scene: THREE.Scene,
  root: THREE.Group,
  rows: Bit[][],
  diagonal: Bit[],
  labels: string[]
): BankRig {
  const count = diagonal.length;
  addRiverbank(scene, root, count * GAP, FOG);
  const materials = cannonMaterials();
  const addGhostCannon = (index: number) => {
    const ghost = makeCannon(materials, true);
    ghost.group.position.set(cannonX(count, index), 0, CANNON_Z);
    root.add(ghost.group);
  };
  forEach(range(count + 1, count + MIST + 1), addGhostCannon);
  const createCannon = (index: number): CannonRig => {
    const cannon = makeCannon(materials);
    cannon.group.position.set(cannonX(count, index), 0, CANNON_Z);
    cannon.hit.userData.key = index;
    const tag = makeLabelSprite(String(index), "#7a3b1e");
    tag.scale.set(0.3, 0.15, 1);
    tag.position.set(0, 0.1, 0.75);
    cannon.group.add(tag);
    root.add(cannon.group);
    return {
      cannonNumber: index,
      flash: cannon.flash,
      puffs: cannon.puffs,
      ring: cannon.ring,
      hit: cannon.hit,
      muzzleY: cannon.muzzle.y,
    };
  };
  const cannons = map(range(1, count + 1), createCannon);
  const elder = makeFigure(0x2f5d3a, 0x1b1b1b);
  elder.position.set(cannonX(count, 0) - 0.1, 0.04, CANNON_Z + 0.5);
  elder.rotation.y = 0.6;
  const ros = makeFigure(0x8a2f5a, 0xf1e3c4);
  ros.position.set(-(count * LAMP_GAP) / 2 - 0.7, 0.05, FAR_Z + 0.25);
  root.add(elder, ros);
  return { cannons, lamps: addBoard(root, rows, diagonal, labels), lastShot: 0, startAt: 0 };
}
