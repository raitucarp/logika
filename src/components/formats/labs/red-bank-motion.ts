import { forEach, indexOf } from "lodash-es";
import type { BankRig, CannonRig, LampRig } from "./red-bank-scene-types";
import type { Bit } from "./red-math";
import type * as THREE from "three";

/** The row number of the diagonal pattern inside a volley. */
export const DIAGONAL_ROW = -1;

export interface BankView {
  /** Rows of the list fired so far (their lamps on the board stay lit). */
  readonly recorded: number;
  /** Whether the diagonal pattern has been played. */
  readonly isDiagonalShown: boolean;
  /** The last volley: a new id starts it; it plays its rows one after another (DIAG_ROW for the diagonal). */
  readonly shot: { id: number; rows: number[] } | null;
  readonly rows: Bit[][];
  readonly diagonalBits: Bit[];
}

/** Seconds between neighbouring cannons, the life of one blast, and the length of one row's volley. */
const STAGGER = 0.2;
const LIFE = 1.3;
const RECORD = 0.35;
/** Glow of a recorded lamp: faint for a silent place (0), bright for a blast (1). */
const GLOW = [0.12, 2.4];
export const rowTime = (count: number) => count * STAGGER + LIFE * 0.7;

const bitsOf = ({ diagonalBits, rows }: BankView, row: number) =>
  (row === DIAGONAL_ROW ? diagonalBits : rows[row]) ?? [];

/** When (seconds into the volley) place `col` of `row` reaches Kak Ros's board, or null if the volley does not play that row. */
function recordAt(view: BankView, row: number, column: number, count: number) {
  const index = indexOf(view.shot?.rows ?? [], row);
  return index < 0 ? null : index * rowTime(count) + column * STAGGER + RECORD;
}

/** One frame: the cannons of the playing row blaze in turn (light, smoke, a ring of sound), and the board lamps light as Kak Ros records. */
export function stepBank(rig: BankRig | null, view: BankView, elapsed: number) {
  if (!rig) return;
  const count = rig.cannons.length;
  if (view.shot && view.shot.id !== rig.lastShot) {
    rig.lastShot = view.shot.id;
    rig.startAt = elapsed;
  }
  const shotTime = view.shot ? elapsed - rig.startAt : Number.POSITIVE_INFINITY;
  const index = Math.floor(shotTime / rowTime(count));
  const playing = view.shot && index < view.shot.rows.length ? view.shot.rows[index] : null;
  const local = shotTime - index * rowTime(count);
  const fireCannon = ({ flash, puffs, muzzleY, ring }: CannonRig, index: number) => {
    const cannonTime = local - index * STAGGER;
    const isFiring = playing !== null && bitsOf(view, playing)[index] === 1 && cannonTime >= 0 && cannonTime < LIFE;
    const progress = isFiring ? cannonTime / LIFE : 1;
    const fade = isFiring ? 1 - progress : 0;
    flash.scale.setScalar(isFiring ? Math.max(0.01, 1.4 * (1 - progress * 1.6)) : 0.01);
    flash.material.opacity = isFiring ? Math.max(0, 1 - progress * 2) : 0;
    const driftPuff = (
      { position, scale, material }: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>,
      index: number
    ) => {
      position.y = muzzleY + progress * (0.5 + index * 0.18);
      position.z = flash.position.z - progress * (0.25 + index * 0.12);
      scale.setScalar(0.4 + progress * (1.2 + index * 0.4));
      material.opacity = 0.55 * fade;
    };
    forEach(puffs, driftPuff);
    ring.scale.setScalar(0.3 + progress * 2.2);
    ring.material.opacity = 0.75 * fade * fade;
  };

  forEach(rig.cannons, fireCannon);
  const easeLamp = (lamp: LampRig) => {
    const isDiagonalRow = lamp.row === count;
    const row = isDiagonalRow ? DIAGONAL_ROW : lamp.row;
    const isShown = isDiagonalRow ? view.isDiagonalShown : lamp.row < view.recorded;
    const at = recordAt(view, row, lamp.column, count);
    const isLit = isShown && (at === null || shotTime >= at);
    const goal = isLit ? GLOW[lamp.bit] : 0;
    lamp.material.emissiveIntensity += (goal - lamp.material.emissiveIntensity) * 0.15;
  };

  forEach(rig.lamps, easeLamp);
}
