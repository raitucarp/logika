import * as THREE from "three";
import { filter, flatMap, forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { rod } from "./sculpt-suar-materials";
import { BEATS, BOOK, SONGS } from "./sculpt-kolintang-example";
import {
  BAR_GAP,
  BAR_THICKNESS,
  BAR_WIDTH,
  barLength,
  barX,
  rowY,
  rowZ,
  type KolintangMaterials,
} from "./sculpt-kolintang-materials";

interface AddDarkBarInput {
  song: number;
  beat: number;
}

const ROW_WIDTH = BEATS * BAR_GAP + 0.12;

const createCell = (song: number) => {
  const describeSongBeat = (beat: number) => ({ song, beat });
  return map(range(1, BEATS + 1), describeSongBeat);
};
const cells = flatMap(range(1, SONGS + 1), createCell);

/** One resonator trough of dark wood with two red rope rails on top, for a row of bars at height y and depth z. */
function trough(materials: KolintangMaterials, y: number, z: number, top: THREE.Material) {
  const { darkTeak, rope } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(ROW_WIDTH, 0.16, 0.22), darkTeak, 0, y - 0.1, z));
  group.add(place(new THREE.BoxGeometry(ROW_WIDTH + 0.02, 0.02, 0.24), top, 0, y - 0.02, z));
  const addRopeRail = (side: number) =>
    group.add(
      rod(
        rope,
        new THREE.Vector3(-ROW_WIDTH / 2, y, z + side * 0.07),
        new THREE.Vector3(ROW_WIDTH / 2, y, z + side * 0.07),
        0.008
      )
    );
  forEach([-1, 1], addRopeRail);
  return group;
}

/**
 * Step 1 · the tiered stand: one resonator trough per song of Rio's book, each row a little higher and further
 * back, on carved legs; the rows go on behind (the book never ends), so the last trough is left open.
 */
export function makeKolintangStand(materials: KolintangMaterials) {
  const { teak, darkTeak } = materials;
  const group = new THREE.Group();
  const addSongTrough = (song: number) => {
    group.add(trough(materials, rowY(song), rowZ(song), teak));
    const addTroughLeg = (side: number) => {
      const height = rowY(song) - 0.18;
      group.add(
        place(
          new THREE.BoxGeometry(0.05, height, 0.05),
          darkTeak,
          (side * ROW_WIDTH) / 2 - side * 0.04,
          height / 2,
          rowZ(song)
        )
      );
    };
    forEach([-1, 1], addTroughLeg);
  };
  forEach(range(1, SONGS + 1), addSongTrough);
  const addStandStretcher = (side: number) =>
    group.add(
      rod(
        teak,
        new THREE.Vector3((side * ROW_WIDTH) / 2, 0.12, rowZ(1)),
        new THREE.Vector3((side * ROW_WIDTH) / 2, 0.12, rowZ(SONGS)),
        0.02
      )
    );
  forEach([-1, 1], addStandStretcher);
  return group;
}

/** A bar of song row k at beat n, lying across the two rails. */
const barAt = (material: THREE.Material, song: number, beat: number, lift = 0, scale = 1) =>
  place(
    new THREE.BoxGeometry(BAR_WIDTH * scale, BAR_THICKNESS, barLength(beat) * scale),
    material,
    barX(beat),
    rowY(song) + BAR_THICKNESS / 2 + 0.005 + lift,
    rowZ(song)
  );

/** Step 2 · the bars, all of dark wood still: SONGS rows of BEATS bars, song k on row k, beat n at place n. */
export function makeKolintangBars(materials: KolintangMaterials) {
  const group = new THREE.Group();
  const addDarkBar = ({ song, beat }: AddDarkBarInput) => group.add(barAt(materials.barDark, song, beat));
  forEach(cells, addDarkBar);
  return group;
}

const isStruckBeat = ({ song, beat }: AddDarkBarInput) => BOOK[song - 1]?.[beat - 1] === 1;

/** Step 3 · Rio's songs laid on the bars: a light cempaka face on every beat the song strikes (1); rests stay dark (0). */
export function makeStrikeFaces(materials: KolintangMaterials) {
  const group = new THREE.Group();
  const addStrikeFace = ({ song, beat }: AddDarkBarInput) =>
    group.add(barAt(materials.cempaka, song, beat, 0.008, 0.98));
  forEach(filter(cells, isStruckBeat), addStrikeFace);
  return group;
}
