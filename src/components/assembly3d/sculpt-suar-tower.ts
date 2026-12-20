import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import {
  ISLAND_TOP,
  LAMP_Y,
  REPLY_GLYPHS,
  TOWER_HEIGHT,
  replyGlyph,
  type SuarMaterials,
} from "./sculpt-suar-materials";
import type { ReplyGlyph } from "./sculpt-suar-materials";

/** Granite boulders of Pulau Lengkuas: x, z, radius, height (around the tower's foot). */
const BOULDERS: [number, number, number, number][] = [
  [-0.62, 0.22, 0.24, 0.34],
  [-0.42, 0.55, 0.18, 0.22],
  [0.6, -0.3, 0.26, 0.3],
  [0.7, 0.02, 0.17, 0.2],
  [-0.25, -0.62, 0.22, 0.26],
  [0.3, 0.62, 0.14, 0.16],
  [-0.78, -0.25, 0.15, 0.16],
];

const toGalleryAngle = (postIndex: number) => (postIndex * Math.PI) / 3;

/**
 * Step 1 · the island and the tower: a sand cay crowded with rounded granite boulders, and the old
 * white cast-iron lighthouse with its gallery and dark dome. Its lantern room is still empty.
 */
export function makeSuarTower(materials: SuarMaterials) {
  const { sand, granite, paint, iron } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.78, 0.9, ISLAND_TOP, 36), sand, 0, ISLAND_TOP / 2, 0));
  const placeGraniteBoulder = ([x, z, radius, height]: [number, number, number, number], index: number) => {
    const stone = place(new THREE.DodecahedronGeometry(radius, 1), granite[index % 3], x, ISLAND_TOP + height * 0.3, z);
    stone.scale.set(1.15, height / radius, 1);
    stone.rotation.y = index * 0.8;
    group.add(stone);
  };
  forEach(BOULDERS, placeGraniteBoulder);
  group.add(
    place(new THREE.CylinderGeometry(0.15, 0.24, TOWER_HEIGHT, 20), paint, 0, ISLAND_TOP + TOWER_HEIGHT / 2, 0)
  );
  const placeTowerWindow = (y: number) =>
    group.add(place(new THREE.BoxGeometry(0.05, 0.07, 0.02), iron, 0, ISLAND_TOP + y, 0.22 - y * 0.05));
  forEach([0.4, 0.8, 1.2], placeTowerWindow);
  const top = ISLAND_TOP + TOWER_HEIGHT;
  const rail = place(new THREE.TorusGeometry(0.25, 0.01, 6, 30), iron, 0, top + 0.08, 0);
  rail.rotation.x = Math.PI / 2;
  group.add(rail, place(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 24), iron, 0, top, 0));
  const addAngle = (angle: number) =>
    group.add(
      place(
        new THREE.CylinderGeometry(0.006, 0.006, 0.08, 6),
        iron,
        0.25 * Math.cos(angle),
        top + 0.04,
        0.25 * Math.sin(angle)
      )
    );
  forEach(map([0, 1, 2, 3, 4, 5], toGalleryAngle), addAngle);
  group.add(place(new THREE.SphereGeometry(0.16, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), iron, 0, LAMP_Y + 0.12, 0));
  return group;
}

/**
 * Step 3 · the signal lamp and the replies of B: a glass lantern room with its bulb, and round the
 * gallery four small boards, one per reply, each showing the light pattern that says it: a long beam
 * (aman), three short blinks (batu), a slow sweep (singgah), two slow blinks (tunggu).
 */
export function makeSuarLamp(materials: SuarMaterials) {
  const { glass, lantern, darkTeak } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.14, 0.14, 0.22, 20, 1, true), glass, 0, 0, 0));
  group.add(place(new THREE.SphereGeometry(0.06, 16, 12), lantern, 0, 0, 0));
  const placeReplyBoard = (glyph: ReplyGlyph, index: number) => {
    const angle = Math.PI / 4 + (index * Math.PI) / 2;
    const board = new THREE.Group();
    board.add(place(new THREE.BoxGeometry(0.11, 0.07, 0.012), darkTeak, 0, 0, 0));
    const mark = replyGlyph(lantern, glyph, 0.05);
    mark.position.z = 0.01;
    board.add(mark);
    board.position.set(0.3 * Math.cos(angle), -0.06, 0.3 * Math.sin(angle));
    board.rotation.y = -angle + Math.PI / 2;
    group.add(board);
  };
  forEach(REPLY_GLYPHS, placeReplyBoard);
  group.add(new THREE.PointLight(0xffe2a8, 0.8, 2.2, 1.6));
  return group;
}
