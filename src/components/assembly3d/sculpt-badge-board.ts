import * as THREE from "three";
import { flatMap, map, times } from "lodash-es";
import type { BadgeMats } from "./sculpt-badge-mats";
import { arcRibbon } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";

/**
 * Step 5 · connected: four lanterns on poles; every two different lanterns are linked by a ribbon
 * in at least one direction.
 */
export function makeLanternWeb(mats: BadgeMats) {
  const g = new THREE.Group();
  g.add(place(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 32), mats.darkTeak, 0, 0.025, 0));
  const corners = times(4, (i) => {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    return new THREE.Vector3(Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4);
  });
  const tops = map(corners, (c, i) => c.clone().setY(0.62 + (i % 2) * 0.12));
  g.add(
    ...flatMap(corners, (c, i) => [
      place(new THREE.CylinderGeometry(0.022, 0.026, tops[i].y, 10), mats.rattan, c.x, tops[i].y / 2, c.z),
      place(new THREE.SphereGeometry(0.07, 16, 12), mats.lantern, c.x, tops[i].y + 0.05, c.z),
    ])
  );
  const links: [number, number][] = [[0, 1], [2, 1], [0, 2], [3, 0], [1, 3], [2, 3]];
  g.add(...map(links, ([x, y], i) => arcRibbon(tops[x], tops[y], i % 2 === 0 ? mats.ribbonGold : mats.ribbonTeal, 0.16, 0.04)));
  return g;
}

const MEDAL_COLORS = [0x1f8f8a, 0x2f8fc0, 0xe0a930, 0xd9543a, 0x6b5bb5, 0x8a94a6, 0xc2412b];

/** Small raised emblem on a medal: alternating loop, arrow and bar shapes. */
function emblem(mats: BadgeMats, kind: number) {
  const shapes = [
    () => new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 8, 20), mats.gold),
    () => new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 10), mats.gold),
    () => new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.016, 0.016), mats.gold),
  ];
  return shapes[kind % shapes.length]();
}

/** Step 6 · the board of seven badges: a teak signboard holding seven enamel medals (4 + 3). */
export function makeBadgeBoard(mats: BadgeMats) {
  const g = new THREE.Group();
  const postGeo = new THREE.BoxGeometry(0.06, 1.15, 0.06);
  g.add(place(postGeo, mats.darkTeak, -0.5, 0.575, 0), place(postGeo, mats.darkTeak, 0.5, 0.575, 0));
  g.add(place(new THREE.BoxGeometry(1.1, 0.62, 0.05), mats.teak, 0, 0.82, 0));
  g.add(place(new THREE.BoxGeometry(1.16, 0.05, 0.08), mats.gold, 0, 1.15, 0));
  g.add(place(new THREE.ConeGeometry(0.62, 0.22, 4), mats.clothIndigo, 0, 1.3, 0));
  const slots = [...times(4, (i) => [-0.36 + i * 0.24, 0.94]), ...times(3, (i) => [-0.24 + i * 0.24, 0.7])];
  g.add(
    ...flatMap(slots, ([x, y], i) => {
      const medal = place(new THREE.CylinderGeometry(0.085, 0.085, 0.025, 24), new THREE.MeshPhysicalMaterial({
        color: MEDAL_COLORS[i], roughness: 0.25, clearcoat: 1,
      }), x, y, 0.035);
      medal.rotation.x = Math.PI / 2;
      const rim = place(new THREE.TorusGeometry(0.085, 0.01, 8, 28), mats.gold, x, y, 0.05);
      const mark = emblem(mats, i);
      mark.position.set(x, y, 0.06);
      return [medal, rim, mark];
    })
  );
  return g;
}
