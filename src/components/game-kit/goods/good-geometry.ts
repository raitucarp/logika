import { map } from "lodash-es";
import { Euler, Matrix4, Quaternion, Vector3, type BufferGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { StandardLook } from "@/components/daluang/InkMaterial";

export type Triple = readonly [number, number, number];

/** Where a piece of a good sits inside it: moved, turned and stretched, all optional. */
export interface Placing {
  readonly at?: Triple;
  readonly turn?: Triple;
  readonly stretch?: Triple;
}

/** One colour of a good: every piece painted that colour, merged into a single geometry. */
export interface GoodPart {
  readonly geometry: BufferGeometry;
  readonly look: StandardLook;
}

/**
 * A good modelled to sit in a crate or on a shelf: about one unit across, standing on y = 0, so the same model serves
 * at any size. Few parts, one per colour, so a crate of goods stays a handful of draws.
 */
export interface GoodModel {
  readonly parts: readonly GoodPart[];
}

export interface Piece extends Placing {
  readonly geometry: BufferGeometry;
}

const NO_MOVE: Triple = [0, 0, 0];
const NO_STRETCH: Triple = [1, 1, 1];

/** A piece's own copy of its geometry, moved into place; merging needs every piece unindexed. */
function placedCopy({ geometry, at = NO_MOVE, turn = NO_MOVE, stretch = NO_STRETCH }: Piece): BufferGeometry {
  const rotation = new Quaternion().setFromEuler(new Euler(...turn));
  const placing = new Matrix4().compose(new Vector3(...at), rotation, new Vector3(...stretch));
  const copy = geometry.index ? geometry.toNonIndexed() : geometry.clone();
  return copy.applyMatrix4(placing);
}

/** Merges the pieces of one colour into one geometry. */
export function partOf(look: StandardLook, pieces: readonly Piece[]): GoodPart {
  const geometry = mergeGeometries(map(pieces, placedCopy));
  return { geometry, look };
}

/** A painted look: goods are matte, a little waxier for fruit skins. */
export const paintOf = (color: string, roughness = 0.82): StandardLook => ({ color, roughness, metalness: 0 });

/** A ring of `count` turns, each a full circle divided evenly. */
export const turnsAround = (count: number) => (index: number) => (index / count) * Math.PI * 2;
