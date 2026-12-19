import * as THREE from "three";
import { forEach, map, times } from "lodash-es";
import { makeRisoMaterial, makeTextSprite, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { ISLAND_R, LANE_Y, LOOP_R, TEXT } from "./layout";
import { pairKey } from "./rules";
import type { Pair } from "./types";

/**
 * Sea lanes drawn flat on the water: a pale rope from island to
 * island with two chevrons pointing the way (a→b and b→a bow to opposite
 * sides, so they never overlap), and a ring round the island for a harbour
 * circuit ⟨a, a⟩. Seasonal lanes are gold with a sign; lanes still waiting
 * for their season are faint. Newly drawn lanes unroll from their harbour.
 */

const UP = new THREE.Vector3(0, 1, 0);
const LOOP_ARC = Math.PI * 1.7;
const LOOP_START = Math.PI * 0.35;

/** The course of a lane from a to b on the water (around the island for a loop). */
export function laneCurve(point: THREE.Vector3, otherPoint: THREE.Vector3): THREE.Curve<THREE.Vector3> {
  if (point.distanceTo(otherPoint) < 0.01) {
    const pts = times(25, (index) => {
      const t = LOOP_START + (LOOP_ARC * index) / 24;
      return new THREE.Vector3(point.x + Math.cos(t) * LOOP_R, LANE_Y, point.z + Math.sin(t) * LOOP_R);
    });
    return new THREE.CatmullRomCurve3(pts);
  }
  const flat = otherPoint.clone().sub(point).setY(0);
  const length = flat.length();
  const direction = flat.normalize();
  const side = new THREE.Vector3(-direction.z, 0, direction.x);
  const start = point.clone().addScaledVector(direction, ISLAND_R + 0.1).addScaledVector(side, 0.14).setY(LANE_Y);
  const end = otherPoint.clone().addScaledVector(direction, -(ISLAND_R + 0.18)).addScaledVector(side, 0.14).setY(LANE_Y);
  const mid = start.clone().lerp(end, 0.5).addScaledVector(side, 0.12 + length * 0.05);
  return new THREE.QuadraticBezierCurve3(start, mid, end);
}

export type LaneLook = "plain" | "season" | "ghost";

export interface LaneDraw {
  readonly pair: Pair;
  readonly look: LaneLook;
  /** Sign beside a seasonal lane, explained on hover. */
  readonly sign?: { readonly text: string; readonly note: string };
}

/** Where a season sign hangs over its lane. */
type SignAt = (pair: Pair) => THREE.Vector3;

export function createLanes(root: THREE.Group, palette: GamePalette, anchorOf: (id: string) => THREE.Vector3, signAt: SignAt) {
  const { paper, gold, paperDeep, ink } = palette;
  const group = new THREE.Group();
  root.add(group);
  const head = new THREE.ConeGeometry(0.1, 0.26, 8);
  const mats: Record<LaneLook, THREE.Material> = {
    plain: makeRisoMaterial({ color: paper, emissive: paper, emissiveIntensity: 0.35, halftone: 0.1 }),
    season: makeRisoMaterial({ color: gold, emissive: gold, emissiveIntensity: 0.35, metalness: 0.2, halftone: 0.1 }),
    ghost: new THREE.MeshBasicMaterial({ color: paperDeep, transparent: true, opacity: 0.3, depthWrite: false }),
  };
  const seen = { ui: 1, key: "", keys: new Set<string>() };
  const growing = new Set<{ geo: THREE.BufferGeometry; tips: THREE.Object3D[]; t: number }>();

  const chevron = (material: THREE.Material, curve: THREE.Curve<THREE.Vector3>, t: number) => {
    const tip = new THREE.Mesh(head, material);
    tip.position.copy(curve.getPoint(t)).setY(LANE_Y + 0.02);
    tip.quaternion.setFromUnitVectors(UP, curve.getTangent(t).setY(0).normalize());
    return tip;
  };

  const lane = ({ pair, look, sign }: LaneDraw, shouldGrow: boolean) => {
    const holder = new THREE.Group();
    const curve = laneCurve(anchorOf(pair[0]), anchorOf(pair[1]));
    const geometry = new THREE.TubeGeometry(curve, 40, 0.032, 6, false);
    const rope = new THREE.Mesh(geometry, mats[look]);
    const tips = [chevron(mats[look], curve, 0.5), chevron(mats[look], curve, 0.97)];
    holder.add(rope, ...tips);
    if (sign) {
      const sprite = pickable(makeTextSprite(sign.text, { color: ink, background: gold, border: ink, size: TEXT.sign * seen.ui }), { note: sign.note, pair });
      sprite.position.copy(signAt(pair));
      sprite.renderOrder = 6;
      holder.add(sprite);
    }
    if (shouldGrow) {
      geometry.setDrawRange(0, 0);
      forEach(tips, (tip) => {
        tip.visible = false;
      });
      growing.add({ geo: geometry, tips, t: 0 });
    }
    return holder;
  };

  const clear = () => {
    growing.clear();
    forEach([...group.children], (child) => {
      child.removeFromParent();
      child.traverse((node) => {
        if (node instanceof THREE.Mesh && node.geometry !== head) node.geometry.dispose();
        if (node instanceof THREE.Sprite) {
          node.material.map?.dispose();
          node.material.dispose();
        }
      });
    });
  };

  /** Rebuilds the lanes when anything changed; lanes not seen before unroll. */
  const sync = (draws: LaneDraw[]) => {
    const key = JSON.stringify(draws);
    if (key === seen.key) return;
    const isFresh = seen.key === "";
    clear();
    const built = map(draws, (laneDraw) => lane(laneDraw, !isFresh && !seen.keys.has(pairKey(laneDraw.pair))));
    if (built.length) group.add(...built);
    Object.assign(seen, { key, keys: new Set(map(draws, ({ pair }) => pairKey(pair))) });
  };

  /** New text scale: the season signs grow or shrink in place (and move to their new spots). */
  const setUi = (ui: number) => {
    group.traverse((node) => {
      const { scale, position, userData } = node;
      if (!(node instanceof THREE.Sprite)) return;
      scale.multiplyScalar(ui / seen.ui);
      position.copy(signAt(userData.pair));
    });
    seen.ui = ui;
  };

  const tick = (deltaSeconds: number) =>
    growing.forEach((entry) => {
      const { geo, tips } = entry;
      entry.t = Math.min(1, entry.t + deltaSeconds / 0.4);
      geo.setDrawRange(0, Math.floor((geo.index?.count ?? 0) * entry.t));
      if (entry.t < 1) return;
      forEach(tips, (tip) => {
        tip.visible = true;
      });
      growing.delete(entry);
    });

  return { sync, setUi, tick, group };
}

export type Lanes = ReturnType<typeof createLanes>;
