import * as THREE from "three";
import { flatMap, map } from "lodash-es";
import type { BadgeMats } from "./sculpt-badge-mats";
import { arcRibbon, loopRibbon } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";

/** A short stall post with a lantern cap; returns the post and the anchor where ribbons attach. */
function makeLanternPost(mats: BadgeMats, x: number, z: number, height = 0.62) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.add(place(new THREE.CylinderGeometry(0.07, 0.09, 0.08, 12), mats.clay, 0, 0.04, 0));
  g.add(place(new THREE.CylinderGeometry(0.025, 0.03, height, 10), mats.darkTeak, 0, height / 2 + 0.06, 0));
  g.add(place(new THREE.SphereGeometry(0.075, 16, 12), mats.lantern, 0, height + 0.1, 0));
  g.add(place(new THREE.ConeGeometry(0.08, 0.07, 10), mats.gold, 0, height + 0.2, 0));
  return { post: g, anchor: new THREE.Vector3(x, height + 0.1, z) };
}

/**
 * Step 3 · anti-symmetric / asymmetric: a split gate (candi bentar) that lets the ribbon run one way;
 * the return lane is a ghost ribbon barred by an iron bar. A loop on one post is still allowed.
 */
export function makeOneWayGate(mats: BadgeMats) {
  const g = new THREE.Group();
  g.add(place(new THREE.BoxGeometry(1.4, 0.05, 0.6), mats.darkTeak, 0, 0.025, 0));
  const tiers = [0.2, 0.16, 0.12];
  g.add(
    ...flatMap([-1, 1], (side) =>
      map(tiers, (w, i) => place(new THREE.BoxGeometry(w, 0.16, w), mats.clay, 0, 0.13 + i * 0.16, side * 0.2))
    )
  );
  const a = makeLanternPost(mats, -0.55, 0);
  const b = makeLanternPost(mats, 0.55, 0);
  g.add(a.post, b.post);
  g.add(arcRibbon(a.anchor, b.anchor, mats.ribbonCoral, 0.22, 0.08));
  g.add(arcRibbon(b.anchor, a.anchor, mats.ribbonGhost, 0.22, 0.08));
  const bar = place(new THREE.BoxGeometry(0.05, 0.05, 0.42), mats.iron, 0, 0.82, -0.08);
  bar.rotation.y = 0.5;
  g.add(bar, loopRibbon(b.anchor, new THREE.Vector3(1, 0, 0.3), mats.ribbonTeal, 0.2));
  return g;
}

/** Step 4 · transitive: posts a → b → c, and the golden shortcut a → c that the chain demands. */
export function makeChainShortcut(mats: BadgeMats) {
  const g = new THREE.Group();
  g.add(place(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 32), mats.darkTeak, 0, 0.025, 0));
  const a = makeLanternPost(mats, -0.42, 0.22, 0.5);
  const b = makeLanternPost(mats, 0, -0.32, 0.7);
  const c = makeLanternPost(mats, 0.42, 0.22, 0.5);
  g.add(a.post, b.post, c.post);
  g.add(
    arcRibbon(a.anchor, b.anchor, mats.ribbonTeal, 0.18, 0.06),
    arcRibbon(b.anchor, c.anchor, mats.ribbonTeal, 0.18, 0.06),
    arcRibbon(a.anchor, c.anchor, mats.ribbonGold, 0.5, -0.05)
  );
  return g;
}
