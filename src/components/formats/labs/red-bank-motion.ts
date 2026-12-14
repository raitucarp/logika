import type * as THREE from "three";
import { forEach, indexOf } from "lodash-es";
import type { BankRig } from "./red-bank-scene";
import type { Bit } from "./red-math";

/** The row number of the diagonal pattern inside a volley. */
export const DIAG_ROW = -1;

export interface BankView {
  /** Rows of the list fired so far (their lamps on the board stay lit). */
  recorded: number;
  /** Whether the diagonal pattern has been played. */
  diag: boolean;
  /** The last volley: a new id starts it; it plays its rows one after another (DIAG_ROW for the diagonal). */
  shot: { id: number; rows: number[] } | null;
  rows: Bit[][];
  diagBits: Bit[];
}

/** Seconds between neighbouring cannons, the life of one blast, and the length of one row's volley. */
const STAGGER = 0.2;
const LIFE = 1.3;
const RECORD = 0.35;
/** Glow of a recorded lamp: faint for a silent place (0), bright for a blast (1). */
const GLOW = [0.12, 2.4];
export const rowTime = (count: number) => count * STAGGER + LIFE * 0.7;

const bitsOf = (view: BankView, row: number) => (row === DIAG_ROW ? view.diagBits : view.rows[row]) ?? [];

/** When (seconds into the volley) place `col` of `row` reaches Kak Ros's board, or null if the volley does not play that row. */
function recordAt(view: BankView, row: number, col: number, count: number) {
  const idx = indexOf(view.shot?.rows ?? [], row);
  return idx < 0 ? null : idx * rowTime(count) + col * STAGGER + RECORD;
}

/** One frame: the cannons of the playing row blaze in turn (light, smoke, a ring of sound), and the board lamps light as Kak Ros records. */
export function stepBank(rig: BankRig | null, view: BankView, elapsed: number) {
  if (!rig) return;
  const count = rig.cannons.length;
  if (view.shot && view.shot.id !== rig.lastShot) {
    rig.lastShot = view.shot.id;
    rig.startAt = elapsed;
  }
  const t = view.shot ? elapsed - rig.startAt : Number.POSITIVE_INFINITY;
  const idx = Math.floor(t / rowTime(count));
  const playing = view.shot && idx < view.shot.rows.length ? view.shot.rows[idx] : null;
  const local = t - idx * rowTime(count);

  forEach(rig.cannons, (c, i) => {
    const u = local - i * STAGGER;
    const fires = playing !== null && bitsOf(view, playing)[i] === 1 && u >= 0 && u < LIFE;
    const k = fires ? u / LIFE : 1;
    const fade = fires ? 1 - k : 0;
    c.flash.scale.setScalar(fires ? Math.max(0.01, 1.4 * (1 - k * 1.6)) : 0.01);
    (c.flash.material as THREE.MeshBasicMaterial).opacity = fires ? Math.max(0, 1 - k * 2) : 0;
    forEach(c.puffs, (p, j) => {
      p.position.y = c.muzzleY + k * (0.5 + j * 0.18);
      p.position.z = c.flash.position.z - k * (0.25 + j * 0.12);
      p.scale.setScalar(0.4 + k * (1.2 + j * 0.4));
      (p.material as THREE.MeshStandardMaterial).opacity = 0.55 * fade;
    });
    c.ring.scale.setScalar(0.3 + k * 2.2);
    (c.ring.material as THREE.MeshBasicMaterial).opacity = 0.75 * fade * fade;
  });

  forEach(rig.lamps, (l) => {
    const diagRow = l.row === count;
    const row = diagRow ? DIAG_ROW : l.row;
    const shown = diagRow ? view.diag : l.row < view.recorded;
    const at = recordAt(view, row, l.col, count);
    const lit = shown && (at === null || t >= at);
    const goal = lit ? GLOW[l.bit] : 0;
    l.mat.emissiveIntensity += (goal - l.mat.emissiveIntensity) * 0.15;
  });
}
