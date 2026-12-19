import * as THREE from "three";
import { countBy, forEach, includes, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import type { LontaraMats } from "./sculpt-lontara-mats";

/** What one ledger board shows: signs on a leaf (left), spelling slips (right), and the threads between. */
export interface LedgerSpec {
  readonly signs: number;
  readonly slips: number;
  /** f: the slip of each sign (threads going over, rust red). */
  readonly forth?: number[];
  /** The way back: the sign of each slip, or -1 for none (threads coming under, indigo). */
  readonly back?: number[];
  /** Slip whose way back goes to the default sign (its thread is gold). */
  readonly fallback?: number;
  /** Signs that do not come home (red rim). */
  readonly lost?: number[];
}

const SIGN_X = -0.3;
const SLIP_X = 0.3;
const STEP = 0.17;

/** z of row i in a centred column of n. */
export const rowZ = (i: number, n: number) => (i - (n - 1) / 2) * STEP;

/** A thin rim around a tile: gold for a slip nobody reaches, red for a clash or a sign that is lost. */
function rim(mat: THREE.Material, x: number, z: number, w: number, d: number) {
  const group = new THREE.Group();
  forEach([-1, 1], (side) => {
    group.add(place(new THREE.BoxGeometry(w + 0.05, 0.014, 0.016), mat, x, 0.088, z + side * (d / 2 + 0.012)));
    group.add(place(new THREE.BoxGeometry(0.016, 0.014, d + 0.04), mat, x + side * (w / 2 + 0.012), 0.088, z));
  });
  return group;
}

/** A thread arching from one column to the other; `high` arches go over (f), low ones under (the way back). */
function thread(mat: THREE.Material, from: THREE.Vector3, to: THREE.Vector3, isHigh: boolean) {
  const mid = from.clone().lerp(to, 0.5);
  mid.y = isHigh ? 0.24 : 0.14;
  const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
  return place(new THREE.TubeGeometry(curve, 24, 0.008, 6, false), mat, 0, 0, 0);
}

/** The left column: a strip of lontar leaf with one carved sign tile per row. */
function signColumn(mats: LontaraMats, n: number) {
  const { leaf, signs } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(0.3, 0.012, n * STEP + 0.08), leaf, SIGN_X, 0.056, 0));
  forEach(range(n), (i) => group.add(place(new THREE.BoxGeometry(0.22, 0.02, 0.11), signs[i % signs.length], SIGN_X, 0.072, rowZ(i, n))));
  return group;
}

/** The right column: a little rattan rack holding one paper slip per row. */
function slipColumn(mats: LontaraMats, n: number) {
  const { rattan, slips } = mats;
  const group = new THREE.Group();
  forEach([-1, 1], (side) => group.add(place(new THREE.BoxGeometry(0.02, 0.03, n * STEP + 0.06), rattan, SLIP_X + side * 0.13, 0.065, 0)));
  forEach(range(n), (j) => group.add(place(new THREE.BoxGeometry(0.2, 0.012, 0.12), slips[j % slips.length], SLIP_X, 0.068, rowZ(j, n))));
  return group;
}

/**
 * One ledger board of Puang Sitti's house. Slips nobody's sign reaches get a gold rim, slips reached
 * twice a red rim, lost signs a red rim; f threads arch high, the threads back arch low.
 */
export function makeLedger(mats: LontaraMats, spec: LedgerSpec) {
  const { signs, slips, forth, back, fallback, lost } = spec;
  const { teak, emptyRim, clashRim, forthThread, fallbackThread, backThread } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(1.1, 0.05, Math.max(0.6, Math.max(signs, slips) * STEP + 0.24)), teak, 0, 0.025, 0));
  if (signs > 0) group.add(signColumn(mats, signs));
  if (slips > 0) group.add(slipColumn(mats, slips));
  const signAt = (i: number, y: number) => new THREE.Vector3(SIGN_X + 0.11, y, rowZ(i, signs));
  const slipAt = (j: number, y: number) => new THREE.Vector3(SLIP_X - 0.1, y, rowZ(j, slips));
  if (forth) {
    const crowd = countBy(forth);
    forEach(range(slips), (j) => {
      const here = crowd[j] ?? 0;
      if (here !== 1) group.add(rim(here === 0 ? emptyRim : clashRim, SLIP_X, rowZ(j, slips), 0.2, 0.12));
    });
    forEach(forth, (j, i) => group.add(thread(forthThread, signAt(i, 0.085), slipAt(j, 0.078), true)));
  }
  forEach(back ?? [], (i, j) => {
    if (i < 0) return;
    group.add(thread(j === fallback ? fallbackThread : backThread, slipAt(j, 0.078), signAt(i, 0.085), false));
  });
  forEach(range(signs), (i) => {
    if (includes(lost, i)) group.add(rim(clashRim, SIGN_X, rowZ(i, signs), 0.22, 0.11));
  });
  return group;
}
