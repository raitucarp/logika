import * as THREE from "three";
import { flatMap, forEach, times } from "lodash-es";
import type { MirrorMats } from "./sculpt-mirror-mats";
import { place } from "./sculpt-mirror-shelf";

/** Part 3: a split temple gate (candi bentar) that lets only "non-self-containing" beads through. */
export function makeSieveGate(mats: MirrorMats) {
  const { clay, gold, rattan, teal, coral } = mats;
  const group = new THREE.Group();
  const tiers = [0.44, 0.36, 0.28, 0.2];
  group.add(
    ...flatMap([-1, 1], (side) => [
      ...tiers.map((w, i) => place(new THREE.BoxGeometry(w, 0.28, w), clay, side * 0.42, 0.14 + i * 0.28, 0)),
      place(new THREE.ConeGeometry(0.1, 0.24, 8), gold, side * 0.42, 1.24, 0),
    ])
  );
  group.add(place(new THREE.BoxGeometry(0.56, 0.04, 0.5), rattan, 0, 0.02, 0));
  const beadGeo = new THREE.SphereGeometry(0.075, 18, 14);
  group.add(place(beadGeo, teal, -0.08, 0.11, 0.32), place(beadGeo, teal, 0.1, 0.11, -0.3));
  const bounced = place(beadGeo, coral, 0, 0.11, 0.62);
  group.add(bounced);
  return group;
}

/** Part 4: two facing mirrors, a gold ring for R and an orb that keeps slipping in and out of it. */
export function makeTwinMirrors(mats: MirrorMats) {
  const { darkTeak, silver, gold, orb: orbMat, teal } = mats;
  const group = new THREE.Group();
  const baseGeo = new THREE.BoxGeometry(0.22, 0.12, 1.0);
  const panelGeo = new THREE.PlaneGeometry(0.95, 1.3);
  forEach([-1, 1], (side) => {
    group.add(place(baseGeo, darkTeak, side * 0.78, 0.06, 0));
    const panel = place(panelGeo, silver, side * 0.78, 0.8, 0);
    panel.rotation.y = -side * (Math.PI / 2);
    const frame = place(new THREE.BoxGeometry(0.05, 1.38, 1.02), gold, side * 0.81, 0.8, 0);
    group.add(panel, frame);
  });

  const ring = place(new THREE.TorusGeometry(0.34, 0.04, 16, 56), gold, 0, 0.8, 0);
  const orb = place(new THREE.SphereGeometry(0.1, 24, 18), orbMat, 0, 0.8, 0);
  const helix = new THREE.Group();
  helix.position.set(0, 0.14, 0);
  const tileGeo = new THREE.BoxGeometry(0.07, 0.012, 0.07);
  helix.add(
    ...times(44, (i) => {
      const a = i * 0.42;
      const r = 0.12 + i * 0.009;
      const tile = place(tileGeo, i % 2 === 0 ? teal : silver, Math.cos(a) * r, i * 0.012, Math.sin(a) * r);
      tile.rotation.y = -a;
      return tile;
    })
  );
  orb.onBeforeRender = () => {
    const t = performance.now() * 0.001;
    const isOutside = Math.sin(t * 1.8) > 0;
    orb.position.x += ((isOutside ? 0.52 : 0) - orb.position.x) * 0.08;
    helix.rotation.y = -t * 1.2;
  };
  group.add(ring, orb, helix);
  return group;
}

/** Part 5: a bamboo fence around a given set A; the sifted set sits safely outside it. */
export function makeHarborFence(mats: MirrorMats) {
  const { rattan, teak, teal, gold, coral } = mats;
  const group = new THREE.Group();
  const postGeo = new THREE.CylinderGeometry(0.03, 0.035, 0.42, 10);
  group.add(
    ...times(14, (i) => {
      const angle = (i / 14) * Math.PI * 2;
      return place(postGeo, rattan, Math.cos(angle) * 0.48, 0.21, Math.sin(angle) * 0.48);
    })
  );
  const band = place(new THREE.TorusGeometry(0.48, 0.022, 10, 48), rattan, 0, 0.3, 0);
  band.rotation.x = Math.PI / 2;
  const floor = place(new THREE.CylinderGeometry(0.47, 0.47, 0.03, 40), teak, 0, 0.015, 0);
  const memberGeo = new THREE.SphereGeometry(0.08, 18, 14);
  group.add(
    band,
    floor,
    place(memberGeo, teal, -0.15, 0.11, 0.1),
    place(memberGeo, gold, 0.14, 0.11, -0.12),
    place(memberGeo, coral, 0.05, 0.11, 0.2),
    place(new THREE.BoxGeometry(0.2, 0.16, 0.2), teal, 0.78, 0.08, 0.22)
  );
  return group;
}
