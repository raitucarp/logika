import * as THREE from "three";
import { flatMap, forEach, times } from "lodash-es";
import type { MirrorMaterials } from "./sculpt-mirror-materials";
import { place } from "./sculpt-mirror-shelf";

/** Part 3: a split temple gate (candi bentar) that lets only "non-self-containing" beads through. */
export function makeSieveGate(materials: MirrorMaterials) {
  const { clay, gold, rattan, teal, coral } = materials;
  const group = new THREE.Group();
  const tiers = [0.44, 0.36, 0.28, 0.2];
  const buildSplitGateTower = (side: number) => {
    const placeTier = (tier: number, index: number) =>
      place(new THREE.BoxGeometry(tier, 0.28, tier), clay, side * 0.42, 0.14 + index * 0.28, 0);
    return [...tiers.map(placeTier), place(new THREE.ConeGeometry(0.1, 0.24, 8), gold, side * 0.42, 1.24, 0)];
  };
  group.add(...flatMap([-1, 1], buildSplitGateTower));
  group.add(place(new THREE.BoxGeometry(0.56, 0.04, 0.5), rattan, 0, 0.02, 0));
  const beadGeometry = new THREE.SphereGeometry(0.075, 18, 14);
  group.add(place(beadGeometry, teal, -0.08, 0.11, 0.32), place(beadGeometry, teal, 0.1, 0.11, -0.3));
  const bounced = place(beadGeometry, coral, 0, 0.11, 0.62);
  group.add(bounced);
  return group;
}

/** Part 4: two facing mirrors, a gold ring for R and an orb that keeps slipping in and out of it. */
export function makeTwinMirrors(materials: MirrorMaterials) {
  const { darkTeak, silver, gold, orb: orbMaterial, teal } = materials;
  const group = new THREE.Group();
  const baseGeometry = new THREE.BoxGeometry(0.22, 0.12, 1.0);
  const panelGeometry = new THREE.PlaneGeometry(0.95, 1.3);
  const buildFacingMirror = (side: number) => {
    group.add(place(baseGeometry, darkTeak, side * 0.78, 0.06, 0));
    const panel = place(panelGeometry, silver, side * 0.78, 0.8, 0);
    panel.rotation.y = -side * (Math.PI / 2);
    const frame = place(new THREE.BoxGeometry(0.05, 1.38, 1.02), gold, side * 0.81, 0.8, 0);
    group.add(panel, frame);
  };
  forEach([-1, 1], buildFacingMirror);

  const ring = place(new THREE.TorusGeometry(0.34, 0.04, 16, 56), gold, 0, 0.8, 0);
  const orb = place(new THREE.SphereGeometry(0.1, 24, 18), orbMaterial, 0, 0.8, 0);
  const helix = new THREE.Group();
  helix.position.set(0, 0.14, 0);
  const tileGeometry = new THREE.BoxGeometry(0.07, 0.012, 0.07);
  const createTile = (index: number) => {
    const angle = index * 0.42;
    const radius = 0.12 + index * 0.009;
    const tile = place(
      tileGeometry,
      index % 2 === 0 ? teal : silver,
      Math.cos(angle) * radius,
      index * 0.012,
      Math.sin(angle) * radius
    );
    tile.rotation.y = -angle;
    return tile;
  };
  helix.add(...times(44, createTile));
  orb.onBeforeRender = () => {
    const seconds = performance.now() * 0.001;
    const isOutside = Math.sin(seconds * 1.8) > 0;
    orb.position.x += ((isOutside ? 0.52 : 0) - orb.position.x) * 0.08;
    helix.rotation.y = -seconds * 1.2;
  };
  group.add(ring, orb, helix);
  return group;
}

/** Part 5: a bamboo fence around a given set A; the sifted set sits safely outside it. */
export function makeHarborFence(materials: MirrorMaterials) {
  const { rattan, teak, teal, gold, coral } = materials;
  const group = new THREE.Group();
  const postGeometry = new THREE.CylinderGeometry(0.03, 0.035, 0.42, 10);
  const placeIndex = (index: number) => {
    const angle = (index / 14) * Math.PI * 2;
    return place(postGeometry, rattan, Math.cos(angle) * 0.48, 0.21, Math.sin(angle) * 0.48);
  };
  group.add(...times(14, placeIndex));
  const band = place(new THREE.TorusGeometry(0.48, 0.022, 10, 48), rattan, 0, 0.3, 0);
  band.rotation.x = Math.PI / 2;
  const floor = place(new THREE.CylinderGeometry(0.47, 0.47, 0.03, 40), teak, 0, 0.015, 0);
  const memberGeometry = new THREE.SphereGeometry(0.08, 18, 14);
  group.add(
    band,
    floor,
    place(memberGeometry, teal, -0.15, 0.11, 0.1),
    place(memberGeometry, gold, 0.14, 0.11, -0.12),
    place(memberGeometry, coral, 0.05, 0.11, 0.2),
    place(new THREE.BoxGeometry(0.2, 0.16, 0.2), teal, 0.78, 0.08, 0.22)
  );
  return group;
}
