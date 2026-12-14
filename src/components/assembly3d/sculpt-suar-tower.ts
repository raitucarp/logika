import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { ISLAND_TOP, LAMP_Y, REPLY_GLYPHS, TOWER_H, replyGlyph, type SuarMats } from "./sculpt-suar-mats";

/** Granite boulders of Pulau Lengkuas: x, z, radius, height (around the tower's foot). */
const BOULDERS: [number, number, number, number][] = [
  [-0.62, 0.22, 0.24, 0.34], [-0.42, 0.55, 0.18, 0.22], [0.6, -0.3, 0.26, 0.3], [0.7, 0.02, 0.17, 0.2],
  [-0.25, -0.62, 0.22, 0.26], [0.3, 0.62, 0.14, 0.16], [-0.78, -0.25, 0.15, 0.16],
];

/**
 * Step 1 · the island and the tower: a sand cay crowded with rounded granite boulders, and the old
 * white cast-iron lighthouse with its gallery and dark dome. Its lantern room is still empty.
 */
export function makeSuarTower(mats: SuarMats) {
  const g = new THREE.Group();
  g.add(place(new THREE.CylinderGeometry(0.78, 0.9, ISLAND_TOP, 36), mats.sand, 0, ISLAND_TOP / 2, 0));
  forEach(BOULDERS, ([x, z, r, h], i) => {
    const stone = place(new THREE.DodecahedronGeometry(r, 1), mats.granite[i % 3], x, ISLAND_TOP + h * 0.3, z);
    stone.scale.set(1.15, h / r, 1);
    stone.rotation.y = i * 0.8;
    g.add(stone);
  });
  g.add(place(new THREE.CylinderGeometry(0.15, 0.24, TOWER_H, 20), mats.paint, 0, ISLAND_TOP + TOWER_H / 2, 0));
  forEach([0.4, 0.8, 1.2], (y) => g.add(place(new THREE.BoxGeometry(0.05, 0.07, 0.02), mats.iron, 0, ISLAND_TOP + y, 0.22 - y * 0.05)));
  const top = ISLAND_TOP + TOWER_H;
  const rail = place(new THREE.TorusGeometry(0.25, 0.01, 6, 30), mats.iron, 0, top + 0.08, 0);
  rail.rotation.x = Math.PI / 2;
  g.add(rail, place(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 24), mats.iron, 0, top, 0));
  forEach(map([0, 1, 2, 3, 4, 5], (k) => (k * Math.PI) / 3), (a) =>
    g.add(place(new THREE.CylinderGeometry(0.006, 0.006, 0.08, 6), mats.iron, 0.25 * Math.cos(a), top + 0.04, 0.25 * Math.sin(a)))
  );
  g.add(place(new THREE.SphereGeometry(0.16, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mats.iron, 0, LAMP_Y + 0.12, 0));
  return g;
}

/**
 * Step 3 · the signal lamp and the replies of B: a glass lantern room with its bulb, and round the
 * gallery four small boards, one per reply, each showing the light pattern that says it: a long beam
 * (aman), three short blinks (batu), a slow sweep (singgah), two slow blinks (tunggu).
 */
export function makeSuarLamp(mats: SuarMats) {
  const g = new THREE.Group();
  g.add(place(new THREE.CylinderGeometry(0.14, 0.14, 0.22, 20, 1, true), mats.glass, 0, 0, 0));
  g.add(place(new THREE.SphereGeometry(0.06, 16, 12), mats.lantern, 0, 0, 0));
  forEach(REPLY_GLYPHS, (glyph, j) => {
    const a = Math.PI / 4 + (j * Math.PI) / 2;
    const board = new THREE.Group();
    board.add(place(new THREE.BoxGeometry(0.11, 0.07, 0.012), mats.darkTeak, 0, 0, 0));
    const mark = replyGlyph(mats.lantern, glyph, 0.05);
    mark.position.z = 0.01;
    board.add(mark);
    board.position.set(0.3 * Math.cos(a), -0.06, 0.3 * Math.sin(a));
    board.rotation.y = -a + Math.PI / 2;
    g.add(board);
  });
  g.add(new THREE.PointLight(0xffe2a8, 0.8, 2.2, 1.6));
  return g;
}
