import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { belanga, cord, palung, sagoLog, type SagoMats } from "./sculpt-sago-mats";

/** A small clay sempe bowl of papeda. */
function sempe(mats: SagoMats) {
  const g = new THREE.Group();
  const bowl = place(new THREE.SphereGeometry(0.07, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mats.clay, 0, 0.07, 0);
  g.add(bowl, place(new THREE.CylinderGeometry(0.06, 0.06, 0.012, 14), mats.papeda, 0, 0.062, 0));
  return g;
}

/** A pandan mat with `n` sempe bowls in rows of four, and a tally of `sticks` reed sticks at its edge. */
function feastMat(mats: SagoMats, n: number, sticks: number, x: number) {
  const g = new THREE.Group();
  g.add(place(new THREE.BoxGeometry(0.78, 0.02, 0.5), mats.rattan, 0, 0.01, 0));
  forEach(range(n), (i) => {
    const b = sempe(mats);
    b.position.set(-0.27 + (i % 4) * 0.18, 0.02, -0.1 + Math.floor(i / 4) * 0.2);
    g.add(b);
  });
  forEach(range(sticks), (i) => {
    const s = place(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6), mats.bamboo, -0.3 + i * 0.05, 0.03, 0.2);
    s.rotation.x = Math.PI / 2;
    g.add(s);
  });
  g.position.x = x;
  return g;
}

/**
 * Step 5 · order matters: two mats for three guest villages. On Mama Ruth's mat, g ∘ f: add the host village,
 * then two sempe each, 2(3 + 1) = 8 bowls. On Nelson's, f ∘ g: two each first, then one more, 2 · 3 + 1 = 7.
 */
export function makeTwoMats(mats: SagoMats) {
  const g = new THREE.Group();
  g.add(feastMat(mats, 8, 4, -0.44), feastMat(mats, 7, 3, 0.44));
  const marker = place(new THREE.SphereGeometry(0.035, 12, 8), mats.gold, -0.44, 0.06, 0.24);
  g.add(marker);
  return g;
}

/**
 * Step 6 · what carries over: the two families' line. Trunks m, t each get a trough of their own (f injective)
 * and each trough its own pot (g injective), so no two walks meet: g ∘ f is injective. The third pot w stays
 * cold and empty, so g ∘ f is not surjective; injective links guarantee no mixing, not that nothing is empty.
 */
export function makeTwoFamilies(mats: SagoMats) {
  const g = new THREE.Group();
  const zs = [-0.32, 0, 0.32];
  const logs = map([-0.16, 0.16], (z) => {
    const log = sagoLog(mats, 0.3, 0.06);
    log.position.set(-0.5, 0.06, z);
    return log;
  });
  const troughs = map(zs, (z) => {
    const t = palung(mats);
    t.scale.setScalar(0.7);
    t.position.set(0, 0, z);
    return t;
  });
  const pots = map(zs, (z, k) => {
    const pot = belanga(mats, k < 2);
    pot.scale.setScalar(0.7);
    pot.position.set(0.5, 0, z);
    return pot;
  });
  g.add(...logs, ...troughs, ...pots);
  const at = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  g.add(
    cord(mats.ribbonTeal, at(-0.35, 0.1, -0.16), at(-0.18, 0.13, zs[0]), 0.1),
    cord(mats.ribbonTeal, at(-0.35, 0.1, 0.16), at(-0.18, 0.13, zs[1]), 0.1),
    ...map(zs, (z) => cord(mats.ribbonCoral, at(0.18, 0.13, z), at(0.4, 0.2, z), 0.1))
  );
  return g;
}
