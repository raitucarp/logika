import * as THREE from "three";
import { makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { at, STREET_YAW } from "./layout";

/**
 * The hillside around the plaza on the slope of Gunung Inerie: a paved stone
 * terrace for the houses, an earthen lane at the front where newcomers
 * queue, a stone retaining wall up to an upper terrace with more houses and
 * trees, standing stones at the edges, a lower grassy step in front and the
 * mountain's flank rising behind (depths given from the house row). None of
 * it sets the camera framing. On portrait canvases only the plaza, the
 * queue's lane and the front step remain.
 */
export const STONE = "#cdbf9f";

export const WALL = "#9d927d";

export const EARTH = "#d2b385";

export const GRASS = "#aab979";

export const WALL_DEPTH = -1.75;

/** A street-aligned slab between s0..s1 and d0..d1 whose top sits at `top`. */
export function slab(
  streetStart: number,
  streetEnd: number,
  depthStart: number,
  depthEnd: number,
  top: number,
  height: number,
  color: string,
  hasGrid = false
) {
  const block = makeBlock(
    streetEnd - streetStart,
    height,
    depthEnd - depthStart,
    { color, halftone: 0.4, hasGrid },
    0.06
  );
  block.rotation.y = STREET_YAW;
  block.position.copy(at((streetStart + streetEnd) / 2, (depthStart + depthEnd) / 2, top - height));
  return block;
}

export function makeMountain(palette: GamePalette, streetOffset: number, depth: number) {
  const cone = shadowed(
    new THREE.Mesh(
      new THREE.ConeGeometry(5.5, 4.2, 7),
      makeRisoMaterial({ color: "#7d8f7a", halftone: 0.55, ink: palette.nila })
    ),
    false,
    true
  );
  cone.position.copy(at(streetOffset, depth, 2.1 + 0.5));
  return cone;
}
