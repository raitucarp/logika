import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { makeRisoMaterial, makeTextSprite, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { LANE_Y, TEXT } from "./layout";
import { pairKey } from "./rules";
import type { Pair } from "./types";
import { laneCurve } from "./lane-curve";

interface Entry {
  geometry: THREE.BufferGeometry;
  tips: THREE.Object3D[];
  progress: number;
}

/**
 * Sea lanes drawn flat on the water: a pale rope from island to
 * island with two chevrons pointing the way (a→b and b→a bow to opposite
 * sides, so they never overlap), and a ring round the island for a harbour
 * circuit ⟨a, a⟩. Seasonal lanes are gold with a sign; lanes still waiting
 * for their season are faint. Newly drawn lanes unroll from their harbour.
 */

const UP = new THREE.Vector3(0, 1, 0);

export type LaneLook = "plain" | "season" | "ghost";

export interface LaneDraw {
  readonly pair: Pair;
  readonly look: LaneLook;
  /** Sign beside a seasonal lane, explained on hover. */
  readonly sign?: { readonly text: string; readonly note: string };
}

/** Where a season sign hangs over its lane. */
type SignAt = (pair: Pair) => THREE.Vector3;

const hideTip = (tip: THREE.Mesh<THREE.ConeGeometry, THREE.Material>) => {
  tip.visible = false;
};
const readPairKey = ({ pair }: LaneDraw) => pairKey(pair);
const showTip = (tip: THREE.Object3D) => {
  tip.visible = true;
};

type AnchorOfFunction = (id: string) => THREE.Vector3;

export function createLanes(root: THREE.Group, palette: GamePalette, anchorOf: AnchorOfFunction, signAt: SignAt) {
  const { paper, gold, paperDeep, ink } = palette;
  const group = new THREE.Group();
  root.add(group);
  const head = new THREE.ConeGeometry(0.1, 0.26, 8);
  const materials: Record<LaneLook, THREE.Material> = {
    plain: makeRisoMaterial({ color: paper, emissive: paper, emissiveIntensity: 0.35, halftone: 0.1 }),
    season: makeRisoMaterial({ color: gold, emissive: gold, emissiveIntensity: 0.35, metalness: 0.2, halftone: 0.1 }),
    ghost: new THREE.MeshBasicMaterial({ color: paperDeep, transparent: true, opacity: 0.3, depthWrite: false }),
  };
  const seen = { ui: 1, key: "", keys: new Set<string>() };
  const growing = new Set<{ geometry: THREE.BufferGeometry; tips: THREE.Object3D[]; progress: number }>();

  const chevron = (material: THREE.Material, curve: THREE.Curve<THREE.Vector3>, progress: number) => {
    const tip = new THREE.Mesh(head, material);
    tip.position.copy(curve.getPoint(progress)).setY(LANE_Y + 0.02);
    tip.quaternion.setFromUnitVectors(UP, curve.getTangent(progress).setY(0).normalize());
    return tip;
  };

  const lane = ({ pair, look, sign }: LaneDraw, shouldGrow: boolean) => {
    const holder = new THREE.Group();
    const curve = laneCurve(anchorOf(pair[0]), anchorOf(pair[1]));
    const geometry = new THREE.TubeGeometry(curve, 40, 0.032, 6, false);
    const rope = new THREE.Mesh(geometry, materials[look]);
    const tips = [chevron(materials[look], curve, 0.5), chevron(materials[look], curve, 0.97)];
    holder.add(rope, ...tips);
    if (sign) {
      const sprite = pickable(
        makeTextSprite(sign.text, { color: ink, background: gold, border: ink, size: TEXT.sign * seen.ui }),
        { note: sign.note, pair }
      );
      sprite.position.copy(signAt(pair));
      sprite.renderOrder = 6;
      holder.add(sprite);
    }
    if (shouldGrow) {
      geometry.setDrawRange(0, 0);
      forEach(tips, hideTip);
      growing.add({ geometry, tips, progress: 0 });
    }
    return holder;
  };

  const clear = () => {
    growing.clear();
    const discardLane = (child: THREE.Object3D) => {
      child.removeFromParent();
      const disposeNode = (node: THREE.Object3D) => {
        if (node instanceof THREE.Mesh && node.geometry !== head) node.geometry.dispose();
        if (node instanceof THREE.Sprite) {
          node.material.map?.dispose();
          node.material.dispose();
        }
      };
      child.traverse(disposeNode);
    };
    forEach([...group.children], discardLane);
  };

  /** Rebuilds the lanes when anything changed; lanes not seen before unroll. */
  const synchronize = (draws: LaneDraw[]) => {
    const key = JSON.stringify(draws);
    if (key === seen.key) return;
    const isFresh = seen.key === "";
    clear();
    const createDrawnLane = (laneDraw: LaneDraw) => lane(laneDraw, !isFresh && !seen.keys.has(pairKey(laneDraw.pair)));
    const built = map(draws, createDrawnLane);
    if (built.length) group.add(...built);
    Object.assign(seen, { key, keys: new Set(map(draws, readPairKey)) });
  };

  /** New text scale: the season signs grow or shrink in place (and move to their new spots). */
  const setUi = (ui: number) => {
    const rescaleSeasonSign = (node: THREE.Object3D) => {
      const { scale, position, userData } = node;
      if (!(node instanceof THREE.Sprite)) return;
      scale.multiplyScalar(ui / seen.ui);
      position.copy(signAt(userData.pair));
    };
    group.traverse(rescaleSeasonSign);
    seen.ui = ui;
  };

  const tick = (deltaSeconds: number) => {
    const unrollLane = (entry: Entry) => {
      const { geometry, tips } = entry;
      entry.progress = Math.min(1, entry.progress + deltaSeconds / 0.4);
      geometry.setDrawRange(0, Math.floor((geometry.index?.count ?? 0) * entry.progress));
      if (entry.progress < 1) return;
      forEach(tips, showTip);
      growing.delete(entry);
    };
    return growing.forEach(unrollLane);
  };

  return { synchronize, setUi, tick, group };
}

export type Lanes = ReturnType<typeof createLanes>;
