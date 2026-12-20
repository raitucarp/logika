import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { rod } from "./sculpt-suar-materials";
import { SONGS } from "./sculpt-kolintang-example";
import {
  BAR_THICKNESS,
  BAR_WIDTH,
  barLength,
  barX,
  rowY,
  rowZ,
  type KolintangMaterials,
} from "./sculpt-kolintang-materials";

const createPin = (song: number) => new THREE.Vector3(barX(song), rowY(song) + BAR_THICKNESS + 0.03, rowZ(song));

/** Step 4 · the diagonal: a glowing gold frame round bar n of song n, s₁(1), s₂(2), …, joined by a gold thread. */
export function makeDiagonalGlow(materials: KolintangMaterials) {
  const { glow, gold } = materials;
  const group = new THREE.Group();
  const pins = map(range(1, SONGS + 1), createPin);
  const frameDiagonalBar = (song: number) => {
    const y = rowY(song) + BAR_THICKNESS + 0.012;
    const length = barLength(song) + 0.03;
    const addGlowFrameSide = (side: number) => {
      group.add(
        place(
          new THREE.BoxGeometry(BAR_WIDTH + 0.04, 0.012, 0.012),
          glow,
          barX(song),
          y,
          rowZ(song) + (side * length) / 2
        )
      );
      group.add(
        place(
          new THREE.BoxGeometry(0.012, 0.012, length),
          glow,
          barX(song) + (side * (BAR_WIDTH + 0.04)) / 2,
          y,
          rowZ(song)
        )
      );
    };
    forEach([-1, 1], addGlowFrameSide);
  };
  forEach(range(1, SONGS + 1), frameDiagonalBar);
  const addSong = (song: number) => group.add(rod(gold, pins[song - 1], pins[song], 0.006));
  forEach(range(1, SONGS), addSong);
  return group;
}
