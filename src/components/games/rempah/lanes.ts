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
export function laneCurve(a: THREE.Vector3, b: THREE.Vector3): THREE.Curve<THREE.Vector3> {
  if (a.distanceTo(b) < 0.01) {
    const pts = times(25, (i) => {
      const t = LOOP_START + (LOOP_ARC * i) / 24;
      return new THREE.Vector3(a.x + Math.cos(t) * LOOP_R, LANE_Y, a.z + Math.sin(t) * LOOP_R);
    });
    return new THREE.CatmullRomCurve3(pts);
  }
  const flat = b.clone().sub(a).setY(0);
  const len = flat.length();
  const dir = flat.normalize();
  const side = new THREE.Vector3(-dir.z, 0, dir.x);
  const start = a.clone().addScaledVector(dir, ISLAND_R + 0.1).addScaledVector(side, 0.14).setY(LANE_Y);
  const end = b.clone().addScaledVector(dir, -(ISLAND_R + 0.18)).addScaledVector(side, 0.14).setY(LANE_Y);
  const mid = start.clone().lerp(end, 0.5).addScaledVector(side, 0.12 + len * 0.05);
  return new THREE.QuadraticBezierCurve3(start, mid, end);
}

export type LaneLook = "plain" | "season" | "ghost";

export interface LaneDraw {
  pair: Pair;
  look: LaneLook;
  /** Sign beside a seasonal lane, explained on hover. */
  sign?: { text: string; note: string };
}

/** Where a season sign hangs over its lane. */
type SignAt = (pair: Pair) => THREE.Vector3;

export function createLanes(root: THREE.Group, palette: GamePalette, anchorOf: (id: string) => THREE.Vector3, signAt: SignAt) {
  const group = new THREE.Group();
  root.add(group);
  const head = new THREE.ConeGeometry(0.1, 0.26, 8);
  const mats: Record<LaneLook, THREE.Material> = {
    plain: makeRisoMaterial({ color: palette.paper, emissive: palette.paper, emissiveIntensity: 0.35, halftone: 0.1 }),
    season: makeRisoMaterial({ color: palette.gold, emissive: palette.gold, emissiveIntensity: 0.35, metalness: 0.2, halftone: 0.1 }),
    ghost: new THREE.MeshBasicMaterial({ color: palette.paperDeep, transparent: true, opacity: 0.3, depthWrite: false }),
  };
  const seen = { ui: 1, key: "", keys: new Set<string>() };
  const growing = new Set<{ geo: THREE.BufferGeometry; tips: THREE.Object3D[]; t: number }>();

  const chevron = (material: THREE.Material, curve: THREE.Curve<THREE.Vector3>, t: number) => {
    const tip = new THREE.Mesh(head, material);
    tip.position.copy(curve.getPoint(t)).setY(LANE_Y + 0.02);
    tip.quaternion.setFromUnitVectors(UP, curve.getTangent(t).setY(0).normalize());
    return tip;
  };

  const lane = (d: LaneDraw, grow: boolean) => {
    const holder = new THREE.Group();
    const curve = laneCurve(anchorOf(d.pair[0]), anchorOf(d.pair[1]));
    const geo = new THREE.TubeGeometry(curve, 40, 0.032, 6, false);
    const rope = new THREE.Mesh(geo, mats[d.look]);
    const tips = [chevron(mats[d.look], curve, 0.5), chevron(mats[d.look], curve, 0.97)];
    holder.add(rope, ...tips);
    if (d.sign) {
      const s = pickable(makeTextSprite(d.sign.text, { color: palette.ink, background: palette.gold, border: palette.ink, size: TEXT.sign * seen.ui }), { note: d.sign.note, pair: d.pair });
      s.position.copy(signAt(d.pair));
      s.renderOrder = 6;
      holder.add(s);
    }
    if (grow) {
      geo.setDrawRange(0, 0);
      forEach(tips, (t) => {
        t.visible = false;
      });
      growing.add({ geo, tips, t: 0 });
    }
    return holder;
  };

  const clear = () => {
    growing.clear();
    forEach([...group.children], (child) => {
      child.removeFromParent();
      child.traverse((o) => {
        if (o instanceof THREE.Mesh && o.geometry !== head) o.geometry.dispose();
        if (o instanceof THREE.Sprite) {
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
    });
  };

  /** Rebuilds the lanes when anything changed; lanes not seen before unroll. */
  const sync = (draws: LaneDraw[]) => {
    const key = JSON.stringify(draws);
    if (key === seen.key) return;
    const fresh = seen.key === "";
    clear();
    const built = map(draws, (d) => lane(d, !fresh && !seen.keys.has(pairKey(d.pair))));
    if (built.length) group.add(...built);
    Object.assign(seen, { key, keys: new Set(map(draws, (d) => pairKey(d.pair))) });
  };

  /** New text scale: the season signs grow or shrink in place (and move to their new spots). */
  const setUi = (ui: number) => {
    group.traverse((o) => {
      if (!(o instanceof THREE.Sprite)) return;
      o.scale.multiplyScalar(ui / seen.ui);
      o.position.copy(signAt(o.userData.pair as Pair));
    });
    seen.ui = ui;
  };

  const tick = (dt: number) =>
    growing.forEach((g) => {
      g.t = Math.min(1, g.t + dt / 0.4);
      g.geo.setDrawRange(0, Math.floor((g.geo.index?.count ?? 0) * g.t));
      if (g.t < 1) return;
      forEach(g.tips, (t) => {
        t.visible = true;
      });
      growing.delete(g);
    });

  return { sync, setUi, tick, group };
}

export type Lanes = ReturnType<typeof createLanes>;
