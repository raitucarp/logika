import * as THREE from "three";
import { flatMap, forEach, times } from "lodash-es";
import type { MirrorMats } from "./sculpt-mirror-mats";
import { place } from "./sculpt-mirror-shelf";

/** Part 3: a split temple gate (candi bentar) that lets only "non-self-containing" beads through. */
export function makeSieveGate(mats: MirrorMats) {
  const g = new THREE.Group();
  const tiers = [0.44, 0.36, 0.28, 0.2];
  g.add(
    ...flatMap([-1, 1], (side) => [
      ...tiers.map((w, i) => place(new THREE.BoxGeometry(w, 0.28, w), mats.clay, side * 0.42, 0.14 + i * 0.28, 0)),
      place(new THREE.ConeGeometry(0.1, 0.24, 8), mats.gold, side * 0.42, 1.24, 0),
    ])
  );
  g.add(place(new THREE.BoxGeometry(0.56, 0.04, 0.5), mats.rattan, 0, 0.02, 0));
  const beadGeo = new THREE.SphereGeometry(0.075, 18, 14);
  g.add(place(beadGeo, mats.teal, -0.08, 0.11, 0.32), place(beadGeo, mats.teal, 0.1, 0.11, -0.3));
  const bounced = place(beadGeo, mats.coral, 0, 0.11, 0.62);
  g.add(bounced);
  return g;
}

/** Part 4: two facing mirrors, a gold ring for R and an orb that keeps slipping in and out of it. */
export function makeTwinMirrors(mats: MirrorMats) {
  const g = new THREE.Group();
  const baseGeo = new THREE.BoxGeometry(0.22, 0.12, 1.0);
  const panelGeo = new THREE.PlaneGeometry(0.95, 1.3);
  forEach([-1, 1], (side) => {
    g.add(place(baseGeo, mats.darkTeak, side * 0.78, 0.06, 0));
    const panel = place(panelGeo, mats.silver, side * 0.78, 0.8, 0);
    panel.rotation.y = -side * (Math.PI / 2);
    const frame = place(new THREE.BoxGeometry(0.05, 1.38, 1.02), mats.gold, side * 0.81, 0.8, 0);
    g.add(panel, frame);
  });

  const ring = place(new THREE.TorusGeometry(0.34, 0.04, 16, 56), mats.gold, 0, 0.8, 0);
  const orb = place(new THREE.SphereGeometry(0.1, 24, 18), mats.orb, 0, 0.8, 0);
  const helix = new THREE.Group();
  helix.position.set(0, 0.14, 0);
  const tileGeo = new THREE.BoxGeometry(0.07, 0.012, 0.07);
  helix.add(
    ...times(44, (i) => {
      const a = i * 0.42;
      const r = 0.12 + i * 0.009;
      const tile = place(tileGeo, i % 2 === 0 ? mats.teal : mats.silver, Math.cos(a) * r, i * 0.012, Math.sin(a) * r);
      tile.rotation.y = -a;
      return tile;
    })
  );
  orb.onBeforeRender = () => {
    const t = performance.now() * 0.001;
    const outside = Math.sin(t * 1.8) > 0;
    orb.position.x += ((outside ? 0.52 : 0) - orb.position.x) * 0.08;
    helix.rotation.y = -t * 1.2;
  };
  g.add(ring, orb, helix);
  return g;
}

/** Part 5: a bamboo fence around a given set A; the sifted set sits safely outside it. */
export function makeHarborFence(mats: MirrorMats) {
  const g = new THREE.Group();
  const postGeo = new THREE.CylinderGeometry(0.03, 0.035, 0.42, 10);
  g.add(
    ...times(14, (i) => {
      const a = (i / 14) * Math.PI * 2;
      return place(postGeo, mats.rattan, Math.cos(a) * 0.48, 0.21, Math.sin(a) * 0.48);
    })
  );
  const band = place(new THREE.TorusGeometry(0.48, 0.022, 10, 48), mats.rattan, 0, 0.3, 0);
  band.rotation.x = Math.PI / 2;
  const floor = place(new THREE.CylinderGeometry(0.47, 0.47, 0.03, 40), mats.teak, 0, 0.015, 0);
  const memberGeo = new THREE.SphereGeometry(0.08, 18, 14);
  g.add(
    band,
    floor,
    place(memberGeo, mats.teal, -0.15, 0.11, 0.1),
    place(memberGeo, mats.gold, 0.14, 0.11, -0.12),
    place(memberGeo, mats.coral, 0.05, 0.11, 0.2),
    place(new THREE.BoxGeometry(0.2, 0.16, 0.2), mats.teal, 0.78, 0.08, 0.22)
  );
  return g;
}
