import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { addAll } from "@/lib/three-add";
import type { SasandoMats } from "./sculpt-sasando-mats";

/** A lontar palm: a tall ringed trunk and a crown of stiff fan leaves, each a half-disc of folded blades. */
function lontarPalm(mats: SasandoMats, h: number) {
  const { trunk, palm } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.07, 0.11, h, 12), trunk, 0, h / 2, 0));
  forEach(range(5), (i) => group.add(place(new THREE.TorusGeometry(0.085, 0.012, 6, 14), trunk, 0, 0.3 + i * (h / 6), 0).rotateX(Math.PI / 2)));
  const fans = map(range(9), (i) => {
    const angle = (i / 9) * Math.PI * 2;
    const fan = place(new THREE.CircleGeometry(0.42, 14, 0, Math.PI), palm, Math.cos(angle) * 0.3, h + 0.08, Math.sin(angle) * 0.3);
    fan.rotation.set(-0.5, -angle + Math.PI / 2, 0, "YXZ");
    return fan;
  });
  return addAll(group, ...fans);
}

/**
 * Bapa Lodo's yard on Rote (not a part): sandy ground, a round lontar mat under the workbench, two lontar palms
 * behind, and a low bench with a gula air pot on it.
 */
export function buildYard(root: THREE.Group, floorY: number, mats: SasandoMats) {
  const { sand, mat: matMat, darkTeak, clay } = mats;
  root.add(place(new THREE.BoxGeometry(6.6, 0.16, 4.8), sand, 0.2, floorY - 0.08, 0.1));
  const mat = place(new THREE.CylinderGeometry(1.25, 1.25, 0.02, 40), matMat, 0.3, floorY + 0.01, 0.1);
  const palms = map([[-2.4, -1.7, 1.9], [2.5, -1.6, 1.7]], ([x, z, h]) => {
    const p = lontarPalm(mats, h);
    p.position.set(x, floorY, z);
    return p;
  });
  const bench = new THREE.Group();
  bench.add(place(new THREE.BoxGeometry(0.9, 0.05, 0.34), darkTeak, 0, 0.3, 0));
  forEach([-0.38, 0.38], (x) => bench.add(place(new THREE.BoxGeometry(0.05, 0.3, 0.3), darkTeak, x, 0.15, 0)));
  bench.add(place(new THREE.SphereGeometry(0.13, 16, 12), clay, -0.18, 0.42, 0));
  bench.position.set(-1.9, floorY, 0.6);
  bench.rotation.y = 0.5;
  addAll(root, mat, ...palms, bench);
}
