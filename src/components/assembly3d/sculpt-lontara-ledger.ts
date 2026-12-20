import * as THREE from "three";
import { countBy, forEach, includes, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import type { LontaraMaterials } from "./sculpt-lontara-materials";

/** What one ledger board shows: signs on a leaf (left), spelling slips (right), and the threads between. */
export interface LedgerSpecification {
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
export const rowZ = (index: number, rowCount: number) => (index - (rowCount - 1) / 2) * STEP;

/** A thin rim around a tile: gold for a slip nobody reaches, red for a clash or a sign that is lost. */
function rim(material: THREE.Material, x: number, z: number, width: number, depth: number) {
  const group = new THREE.Group();
  const placeRimEdges = (side: number) => {
    group.add(
      place(new THREE.BoxGeometry(width + 0.05, 0.014, 0.016), material, x, 0.088, z + side * (depth / 2 + 0.012))
    );
    group.add(
      place(new THREE.BoxGeometry(0.016, 0.014, depth + 0.04), material, x + side * (width / 2 + 0.012), 0.088, z)
    );
  };
  forEach([-1, 1], placeRimEdges);
  return group;
}

/** A thread arching from one column to the other; `high` arches go over (f), low ones under (the way back). */
function thread(material: THREE.Material, from: THREE.Vector3, to: THREE.Vector3, isHigh: boolean) {
  const mid = from.clone().lerp(to, 0.5);
  mid.y = isHigh ? 0.24 : 0.14;
  const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
  return place(new THREE.TubeGeometry(curve, 24, 0.008, 6, false), material, 0, 0, 0);
}

/** The left column: a strip of lontar leaf with one carved sign tile per row. */
function signColumn(materials: LontaraMaterials, rowCount: number) {
  const { leaf, signs } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(0.3, 0.012, rowCount * STEP + 0.08), leaf, SIGN_X, 0.056, 0));
  const placeSignTile = (index: number) =>
    group.add(
      place(new THREE.BoxGeometry(0.22, 0.02, 0.11), signs[index % signs.length], SIGN_X, 0.072, rowZ(index, rowCount))
    );
  forEach(range(rowCount), placeSignTile);
  return group;
}

/** The right column: a little rattan rack holding one paper slip per row. */
function slipColumn(materials: LontaraMaterials, rowCount: number) {
  const { rattan, slips } = materials;
  const group = new THREE.Group();
  const addSide = (side: number) =>
    group.add(place(new THREE.BoxGeometry(0.02, 0.03, rowCount * STEP + 0.06), rattan, SLIP_X + side * 0.13, 0.065, 0));
  forEach([-1, 1], addSide);
  const placePaperSlip = (index: number) =>
    group.add(
      place(new THREE.BoxGeometry(0.2, 0.012, 0.12), slips[index % slips.length], SLIP_X, 0.068, rowZ(index, rowCount))
    );
  forEach(range(rowCount), placePaperSlip);
  return group;
}

/**
 * One ledger board of Puang Sitti's house. Slips nobody's sign reaches get a gold rim, slips reached
 * twice a red rim, lost signs a red rim; f threads arch high, the threads back arch low.
 */
export function makeLedger(materials: LontaraMaterials, specification: LedgerSpecification) {
  const { signs, slips, forth, back, fallback, lost } = specification;
  const { teak, emptyRim, clashRim, forthThread, fallbackThread, backThread } = materials;
  const group = new THREE.Group();
  group.add(
    place(new THREE.BoxGeometry(1.1, 0.05, Math.max(0.6, Math.max(signs, slips) * STEP + 0.24)), teak, 0, 0.025, 0)
  );
  if (signs > 0) group.add(signColumn(materials, signs));
  if (slips > 0) group.add(slipColumn(materials, slips));
  const signAt = (index: number, y: number) => new THREE.Vector3(SIGN_X + 0.11, y, rowZ(index, signs));
  const slipAt = (index: number, y: number) => new THREE.Vector3(SLIP_X - 0.1, y, rowZ(index, slips));
  if (forth) {
    const crowd = countBy(forth);
    const rimMiscountedSlip = (slipIndex: number) => {
      const here = crowd[slipIndex] ?? 0;
      if (here !== 1) group.add(rim(here === 0 ? emptyRim : clashRim, SLIP_X, rowZ(slipIndex, slips), 0.2, 0.12));
    };
    forEach(range(slips), rimMiscountedSlip);
    const addSlipIndex = (slipIndex: number, index: number) =>
      group.add(thread(forthThread, signAt(index, 0.085), slipAt(slipIndex, 0.078), true));
    forEach(forth, addSlipIndex);
  }
  const threadSlipBack = (signIndex: number, innerIndex: number) => {
    if (signIndex < 0) return;
    group.add(
      thread(
        innerIndex === fallback ? fallbackThread : backThread,
        slipAt(innerIndex, 0.078),
        signAt(signIndex, 0.085),
        false
      )
    );
  };
  forEach(back ?? [], threadSlipBack);
  const rimLostSign = (signIndex: number) => {
    if (includes(lost, signIndex)) group.add(rim(clashRim, SIGN_X, rowZ(signIndex, signs), 0.22, 0.11));
  };
  forEach(range(signs), rimLostSign);
  return group;
}
