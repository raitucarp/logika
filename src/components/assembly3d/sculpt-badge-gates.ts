import * as THREE from "three";
import { flatMap, map } from "lodash-es";
import type { BadgeMaterials } from "./sculpt-badge-materials";
import { arcRibbon, loopRibbon } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";

/** A short stall post with a lantern cap; returns the post and the anchor where ribbons attach. */
function makeLanternPost(materials: BadgeMaterials, x: number, z: number, height = 0.62) {
  const { clay, darkTeak, lantern, gold } = materials;
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.add(place(new THREE.CylinderGeometry(0.07, 0.09, 0.08, 12), clay, 0, 0.04, 0));
  group.add(place(new THREE.CylinderGeometry(0.025, 0.03, height, 10), darkTeak, 0, height / 2 + 0.06, 0));
  group.add(place(new THREE.SphereGeometry(0.075, 16, 12), lantern, 0, height + 0.1, 0));
  group.add(place(new THREE.ConeGeometry(0.08, 0.07, 10), gold, 0, height + 0.2, 0));
  return { post: group, anchor: new THREE.Vector3(x, height + 0.1, z) };
}

/**
 * Step 3 · anti-symmetric / asymmetric: a split gate (candi bentar) that lets the ribbon run one way;
 * the return lane is a ghost ribbon barred by an iron bar. A loop on one post is still allowed.
 */
export function makeOneWayGate(materials: BadgeMaterials) {
  const { darkTeak, clay, ribbonCoral, ribbonGhost, iron, ribbonTeal } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(1.4, 0.05, 0.6), darkTeak, 0, 0.025, 0));
  const tiers = [0.2, 0.16, 0.12];
  const stackGateTower = (side: number) => {
    const placeTier = (tier: number, index: number) =>
      place(new THREE.BoxGeometry(tier, 0.16, tier), clay, 0, 0.13 + index * 0.16, side * 0.2);
    return map(tiers, placeTier);
  };
  group.add(...flatMap([-1, 1], stackGateTower));
  const first = makeLanternPost(materials, -0.55, 0);
  const second = makeLanternPost(materials, 0.55, 0);
  group.add(first.post, second.post);
  group.add(arcRibbon(first.anchor, second.anchor, ribbonCoral, 0.22, 0.08));
  group.add(arcRibbon(second.anchor, first.anchor, ribbonGhost, 0.22, 0.08));
  const bar = place(new THREE.BoxGeometry(0.05, 0.05, 0.42), iron, 0, 0.82, -0.08);
  bar.rotation.y = 0.5;
  group.add(bar, loopRibbon(second.anchor, new THREE.Vector3(1, 0, 0.3), ribbonTeal, 0.2));
  return group;
}

/** Step 4 · transitive: posts a → b → c, and the golden shortcut a → c that the chain demands. */
export function makeChainShortcut(materials: BadgeMaterials) {
  const { darkTeak, ribbonTeal, ribbonGold } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 32), darkTeak, 0, 0.025, 0));
  const first = makeLanternPost(materials, -0.42, 0.22, 0.5);
  const second = makeLanternPost(materials, 0, -0.32, 0.7);
  const third = makeLanternPost(materials, 0.42, 0.22, 0.5);
  group.add(first.post, second.post, third.post);
  group.add(
    arcRibbon(first.anchor, second.anchor, ribbonTeal, 0.18, 0.06),
    arcRibbon(second.anchor, third.anchor, ribbonTeal, 0.18, 0.06),
    arcRibbon(first.anchor, third.anchor, ribbonGold, 0.5, -0.05)
  );
  return group;
}
