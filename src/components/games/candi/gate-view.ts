import * as THREE from "three";
import { match } from "ts-pattern";
import { EASE, makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette, Tweener } from "../engine";
import { labelSprite } from "./item-view";
import { fill, setText } from "./text";
import type { CandiLabels, Coord, GateRule, ItemKey } from "./types";

const PILLAR = "#9b917f";

/** Each gate rule has its own ink *and* emblem shape (colour-blind safe). */
export function gateStyle(rule: GateRule, palette: GamePalette) {
  const { nila, gold, soga, sage } = palette;
  return match(rule)
    .with("bagian", () => ({ color: nila, emblem: () => new THREE.TorusGeometry(0.12, 0.045, 8, 20) }))
    .with("kunci", () => ({ color: gold, emblem: () => new THREE.BoxGeometry(0.2, 0.2, 0.08) }))
    .with("sejati", () => ({ color: soga, emblem: () => new THREE.ConeGeometry(0.15, 0.22, 3) }))
    .with("kembar", () => ({ color: sage, emblem: () => new THREE.OctahedronGeometry(0.14) }))
    .exhaustive();
}

export interface GateView {
  readonly group: THREE.Group;
  readonly open: (tween: Tweener) => Promise<void>;
  readonly bump: () => void;
}

/**
 * Carved gate: two pillars, a lintel with the rule emblem, two stone leaves
 * and a sign with its rule (`tas ⊆ {pala, cengkih}`). Leaves span the wall
 * line; `alongZ` turns the gate when the wall runs along z.
 */
export function makeGate(
  at: Coord,
  isAlongZ: boolean,
  rule: GateRule,
  set: ItemKey[],
  labels: CandiLabels,
  palette: GamePalette
): GateView {
  const style = gateStyle(rule, palette);
  const frame = new THREE.Group();
  const stone = { color: PILLAR, halftone: 0.42 };
  const pillars = [-0.42, 0.42].map((x) => {
    const block = makeBlock(0.2, 1.22, 0.3, stone, 0.04);
    block.position.x = x;
    return block;
  });
  const lintel = makeBlock(1.1, 0.2, 0.34, stone, 0.05);
  lintel.position.y = 1.22;
  const emblemMat = makeRisoMaterial({ color: style.color, emissive: style.color, emissiveIntensity: 0.25 });
  const emblem = shadowed(new THREE.Mesh(style.emblem(), emblemMat));
  emblem.position.set(0, 1.33, 0.2);
  const leafMat = { color: style.color, halftone: 0.5 };
  const leaves = [-0.2, 0.2].map((x) => {
    const leaf = makeBlock(0.4, 1.02, 0.12, leafMat, 0.03);
    leaf.position.x = x;
    return leaf;
  });
  frame.add(...pillars, lintel, emblem, ...leaves);
  frame.rotation.y = isAlongZ ? Math.PI / 2 : 0;
  const group = new THREE.Group();
  group.position.set(at.x, 0, at.z);
  const sign = labelSprite(fill(labels[`sign.${rule}`] ?? "", { G: setText(labels, set) }), palette, style.color, 0.27, "gate");
  sign.position.y = (at.x + at.z) % 4 >= 2 ? 2.2 : 1.8;
  group.add(frame, sign);
  const spin = { t: 0 };

  return {
    group,
    open: async ({ to }) => {
      void to(emblem.rotation, { y: Math.PI * 2 }, 0.8, EASE.outCubic);
      await Promise.all(
        leaves.map(({ position }, index) => to(position, { y: -1.08, x: (index ? 1 : -1) * 0.34 }, 0.45, EASE.inOutCubic))
      );
      leaves.forEach((leaf) => (leaf.visible = false));
      emblemMat.emissiveIntensity = 0.9;
    },
    bump: () => {
      spin.t += 1;
      emblem.rotation.z = spin.t % 2 ? 0.25 : -0.25;
    },
  };
}
