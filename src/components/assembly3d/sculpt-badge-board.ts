import * as THREE from "three";
import { flatMap, map, times } from "lodash-es";
import type { BadgeMaterials } from "./sculpt-badge-materials";
import { arcRibbon } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";

const createCorner = (index: number) => {
  const angle = Math.PI / 4 + (index * Math.PI) / 2;
  return new THREE.Vector3(Math.cos(angle) * 0.4, 0, Math.sin(angle) * 0.4);
};
const createTop = (corner: THREE.Vector3, index: number) => corner.clone().setY(0.62 + (index % 2) * 0.12);

/**
 * Step 5 · connected: four lanterns on poles; every two different lanterns are linked by a ribbon
 * in at least one direction.
 */
export function makeLanternWeb(materials: BadgeMaterials) {
  const { darkTeak, rattan, lantern, ribbonGold, ribbonTeal } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 32), darkTeak, 0, 0.025, 0));
  const corners = times(4, createCorner);
  const tops = map(corners, createTop);
  const placeLanternPole = ({ x, z }: THREE.Vector3, index: number) => [
    place(new THREE.CylinderGeometry(0.022, 0.026, tops[index].y, 10), rattan, x, tops[index].y / 2, z),
    place(new THREE.SphereGeometry(0.07, 16, 12), lantern, x, tops[index].y + 0.05, z),
  ];
  group.add(...flatMap(corners, placeLanternPole));
  const links: [number, number][] = [
    [0, 1],
    [2, 1],
    [0, 2],
    [3, 0],
    [1, 3],
    [2, 3],
  ];
  const createLanternRibbon = ([x, y]: [number, number], index: number) =>
    arcRibbon(tops[x], tops[y], index % 2 === 0 ? ribbonGold : ribbonTeal, 0.16, 0.04);
  group.add(...map(links, createLanternRibbon));
  return group;
}

const MEDAL_COLORS = [0x1f8f8a, 0x2f8fc0, 0xe0a930, 0xd9543a, 0x6b5bb5, 0x8a94a6, 0xc2412b];

/** Small raised emblem on a medal: alternating loop, arrow and bar shapes. */
function emblem(materials: BadgeMaterials, kind: number) {
  const { gold } = materials;
  const shapes = [
    () => new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 8, 20), gold),
    () => new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 10), gold),
    () => new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.016, 0.016), gold),
  ];
  return shapes[kind % shapes.length]();
}

const toUpperMedalSlot = (index: number) => [-0.36 + index * 0.24, 0.94];
const toLowerMedalSlot = (index: number) => [-0.24 + index * 0.24, 0.7];

/** Step 6 · the board of seven badges: a teak signboard holding seven enamel medals (4 + 3). */
export function makeBadgeBoard(materials: BadgeMaterials) {
  const { darkTeak, teak, gold, clothIndigo } = materials;
  const group = new THREE.Group();
  const postGeometry = new THREE.BoxGeometry(0.06, 1.15, 0.06);
  group.add(place(postGeometry, darkTeak, -0.5, 0.575, 0), place(postGeometry, darkTeak, 0.5, 0.575, 0));
  group.add(place(new THREE.BoxGeometry(1.1, 0.62, 0.05), teak, 0, 0.82, 0));
  group.add(place(new THREE.BoxGeometry(1.16, 0.05, 0.08), gold, 0, 1.15, 0));
  group.add(place(new THREE.ConeGeometry(0.62, 0.22, 4), clothIndigo, 0, 1.3, 0));
  const slots = [...times(4, toUpperMedalSlot), ...times(3, toLowerMedalSlot)];
  const createMedal = ([x, y]: number[], index: number) => {
    const medal = place(
      new THREE.CylinderGeometry(0.085, 0.085, 0.025, 24),
      new THREE.MeshPhysicalMaterial({
        color: MEDAL_COLORS[index],
        roughness: 0.25,
        clearcoat: 1,
      }),
      x,
      y,
      0.035
    );
    medal.rotation.x = Math.PI / 2;
    const rim = place(new THREE.TorusGeometry(0.085, 0.01, 8, 28), gold, x, y, 0.05);
    const mark = emblem(materials, index);
    mark.position.set(x, y, 0.06);
    return [medal, rim, mark];
  };
  group.add(...flatMap(slots, createMedal));
  return group;
}
