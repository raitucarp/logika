import * as THREE from "three";
import { constant, forEach, join, range } from "lodash-es";
import { match } from "ts-pattern";
import { place } from "./sculpt-mirror-shelf";
import { rod } from "./sculpt-suar-materials";
import { BEATS, SONGS, TUNE, TUNE_SET } from "./sculpt-kolintang-example";
import {
  BAR_GAP,
  BAR_THICKNESS,
  BAR_WIDTH,
  OMA_Y,
  OMA_Z,
  barLength,
  barX,
  chalkBoard,
  type KolintangMaterials,
} from "./sculpt-kolintang-materials";

/** The sanggar in Tomohon: a polished wooden floor and, through the back, the blue cone of Mount Lokon. */
export function buildSanggar(root: THREE.Group, materials: KolintangMaterials, floorY: number, half: number) {
  const { darkTeak, floor: floorMaterial, teak } = materials;
  root.add(place(new THREE.BoxGeometry(half * 2 + 0.2, 0.2, half * 2 + 0.2), darkTeak, 0, floorY - 0.1, 0));
  const floor = place(new THREE.PlaneGeometry(half * 2, half * 2), floorMaterial, 0, floorY + 0.002, 0);
  floor.rotation.x = -Math.PI / 2;
  root.add(floor);
  const wall = place(new THREE.BoxGeometry(half * 2, 1.6, 0.06), teak, 0, floorY + 0.8, -half + 0.03);
  const view = place(
    new THREE.PlaneGeometry(1.8, 0.8),
    new THREE.MeshStandardMaterial({ color: 0xbfe0ea, roughness: 1 }),
    0,
    floorY + 0.95,
    -half + 0.065
  );
  const lokon = place(
    new THREE.ConeGeometry(0.5, 0.45, 24, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x4f7a8c, roughness: 1, side: THREE.DoubleSide }),
    0.3,
    floorY + 0.78,
    -half + 0.08
  );
  lokon.scale.z = 0.05;
  root.add(wall, view, lokon);
}

/**
 * Step 5 · Oma Tine's own row in front, in a teal trough: on beats 1 … SONGS the diagonal played the other way
 * (a light face where song n rests at beat n, dark where it strikes); later beats wait as ghost bars, since
 * they are fixed by songs further down the book.
 */
export function makeOmaRow(materials: KolintangMaterials) {
  const { oma, rope, darkTeak, cempaka, barDark, ghost } = materials;
  const group = new THREE.Group();
  const width = BEATS * BAR_GAP + 0.12;
  group.add(place(new THREE.BoxGeometry(width, 0.16, 0.22), oma, 0, OMA_Y - 0.1, OMA_Z));
  const placeOmaRowSide = (side: number) => {
    group.add(
      rod(
        rope,
        new THREE.Vector3(-width / 2, OMA_Y, OMA_Z + side * 0.07),
        new THREE.Vector3(width / 2, OMA_Y, OMA_Z + side * 0.07),
        0.008
      )
    );
    group.add(
      place(
        new THREE.BoxGeometry(0.05, OMA_Y - 0.18, 0.05),
        darkTeak,
        (side * width) / 2 - side * 0.04,
        (OMA_Y - 0.18) / 2,
        OMA_Z
      )
    );
  };
  forEach([-1, 1], placeOmaRowSide);
  const placeOmaBar = (beat: number) => {
    const isKnown = beat <= SONGS;
    const isStruck = TUNE[beat - 1] === 1;
    const barMaterial = match({ isKnown, isStruck })
      .with({ isKnown: false }, constant(ghost))
      .with({ isStruck: true }, constant(cempaka))
      .otherwise(constant(barDark));
    group.add(
      place(
        new THREE.BoxGeometry(BAR_WIDTH, BAR_THICKNESS, barLength(beat)),
        barMaterial,
        barX(beat),
        OMA_Y + BAR_THICKNESS / 2 + 0.005,
        OMA_Z
      )
    );
  };
  forEach(range(1, BEATS + 1), placeOmaBar);
  return group;
}

/** A kolintang mallet: a bamboo stick with a red cloth-wrapped head. */
function mallet(materials: KolintangMaterials) {
  const { felt, rattan } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.SphereGeometry(0.045, 14, 10), felt, 0, 0, 0));
  const stick = place(new THREE.CylinderGeometry(0.01, 0.01, 0.42, 8), rattan, 0.2, 0, 0);
  stick.rotation.z = Math.PI / 2;
  group.add(stick);
  return group;
}

/**
 * Step 6 · Oma's pair of mallets and Nona Grace's slate. Read as the set of beats it strikes, her tune is
 * Z̄ = {n : n ∉ Z_n}; on the songs shown, {3, 5, 6, …}.
 */
export function makeMalletsAndSlate(materials: KolintangMaterials) {
  const { darkTeak } = materials;
  const group = new THREE.Group();
  const placeMallet = (malletIndex: number) => {
    const otherGroup = mallet(materials);
    otherGroup.position.set(-0.25 + malletIndex * 0.05, 0.05, 0.12 - malletIndex * 0.12);
    otherGroup.rotation.y = 0.3 - malletIndex * 0.2;
    group.add(otherGroup);
  };
  forEach([0, 1], placeMallet);
  group.add(place(new THREE.BoxGeometry(0.7, 0.04, 0.4), darkTeak, 0, 0.02, 0));
  const board = chalkBoard(["Z̄ = {n | n ∉ Zₙ}", `Z̄ = {${join(TUNE_SET, ", ")}, …}`], 0.6, 0.36);
  board.position.set(0.12, 0.34, -0.12);
  board.rotation.x = -0.12;
  group.add(board);
  const addSide = (side: number) =>
    group.add(
      rod(
        darkTeak,
        new THREE.Vector3(0.12 + side * 0.26, 0.04, -0.05),
        new THREE.Vector3(0.12 + side * 0.26, 0.5, -0.15),
        0.012
      )
    );
  forEach([-1, 1], addSide);
  return group;
}
