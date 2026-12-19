import * as THREE from "three";
import { filter, forEach, map } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { BOAT_AT, LAMP_Y, LANTERN_Y, REPLY_GLYPHS, TOWER_AT, VALUES, replyGlyph, rod, type SuarMats } from "./sculpt-suar-mats";

const PAGE_W = 0.2;
const PAGE_H = 0.26;
const LINE_GAP = 0.045;

/** The right-hand page: one ruled line per signal, its glass colour on the left and the reply's light pattern on the right, or nothing. */
function codePage(mats: SuarMats) {
  const { paper, glasses, iron, darkTeak } = mats;
  const page = new THREE.Group();
  page.add(place(new THREE.BoxGeometry(PAGE_W, 0.006, PAGE_H), paper, 0, 0, 0));
  forEach(VALUES, (reply, i) => {
    const z = -PAGE_H / 2 + 0.035 + i * LINE_GAP;
    page.add(place(new THREE.CylinderGeometry(0.012, 0.012, 0.006, 12), glasses[i % glasses.length], -0.065, 0.006, z));
    page.add(place(new THREE.BoxGeometry(0.15, 0.002, 0.003), iron, 0.01, 0.004, z + 0.02));
    const glyph = REPLY_GLYPHS[reply];
    if (glyph) {
      const mark = replyGlyph(darkTeak, glyph, 0.028);
      mark.rotation.x = -Math.PI / 2;
      mark.position.set(0.04, 0.007, z);
      page.add(mark);
    }
  });
  return page;
}

/**
 * Step 4 · the code book: Pak Darwis's ledger open on a teak lectern. Each line pairs a lantern colour
 * with at most one reply pattern; the lines of yellow and orange are left blank.
 */
export function makeCodeBook(mats: SuarMats) {
  const { darkTeak, teak, paper, clothIndigo } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.03, 0.05, 0.42, 10), darkTeak, 0, 0.21, 0));
  group.add(place(new THREE.BoxGeometry(0.22, 0.03, 0.18), darkTeak, 0, 0.015, 0));
  const desk = new THREE.Group();
  desk.add(place(new THREE.BoxGeometry(0.48, 0.02, 0.32), teak, 0, 0, 0));
  const left = place(new THREE.BoxGeometry(PAGE_W, 0.006, PAGE_H), paper, -PAGE_W / 2 - 0.005, 0.016, 0);
  left.rotation.z = 0.06;
  const right = codePage(mats);
  right.position.set(PAGE_W / 2 + 0.005, 0.016, 0);
  right.rotation.z = -0.06;
  desk.add(left, right, place(new THREE.BoxGeometry(0.44, 0.012, 0.28), clothIndigo, 0, 0.008, 0));
  desk.position.y = 0.44;
  desk.rotation.x = 0.45;
  group.add(desk);
  return group;
}

/**
 * Step 6 · the graph R_f as light: from the lamp a warm beam runs to every boat the book answers,
 * ending in a ring of that lantern's colour. The boats left in the dark get no beam.
 */
export function makeGraphBeams(mats: SuarMats) {
  const { beam, glasses } = mats;
  const group = new THREE.Group();
  const lamp = new THREE.Vector3(TOWER_AT.x, LAMP_Y, TOWER_AT.y);
  const lit = filter(map(VALUES, (reply, i) => ({ reply, i, at: BOAT_AT[i] })), ({ reply }) => reply >= 0);
  forEach(lit, ({ i, at }) => {
    const end = new THREE.Vector3(at.x, LANTERN_Y, at.y);
    group.add(rod(beam, lamp, end, 0.018));
    const halo = place(new THREE.TorusGeometry(0.07, 0.012, 8, 24), glasses[i % glasses.length], at.x, LANTERN_Y, at.y);
    halo.rotation.x = Math.PI / 2;
    group.add(halo);
  });
  return group;
}
