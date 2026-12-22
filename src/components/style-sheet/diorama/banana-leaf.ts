import { clamp, floor } from "lodash-es";
import { BufferAttribute, PlaneGeometry } from "three";

const ACROSS_SEGMENTS = 4;
const ALONG_SEGMENTS = 14;
const AXES = 3;
/** How far the tip hangs below a straight leaf, in metres. */
const DROOP = 0.55;
/** How deep the two halves fold up from the midrib, per metre out from it. */
const FOLD = 0.22;

/**
 * A banana leaf, base at the origin and pointing up its own y axis: narrow at the stalk, widest past the middle,
 * pointed at the tip, folded along the midrib and drooping toward its tip (toward +z, the side it leans to).
 */
export function createBananaLeaf(length: number, width: number): PlaneGeometry {
  const geometry = new PlaneGeometry(width, length, ACROSS_SEGMENTS, ALONG_SEGMENTS);
  geometry.translate(0, length / 2, 0);
  const flat = geometry.getAttribute("position").array;
  const shapedPart = (value: number, index: number) => {
    const corner = floor(index / AXES) * AXES;
    const across = flat[corner];
    const along = clamp(flat[corner + 1] / length, 0, 1);
    const taper = Math.pow(Math.sin(Math.PI * clamp(along * 1.08, 0, 1)), 0.6);
    const axis = index % AXES;
    if (axis === 0) return across * taper;
    if (axis === 1) return value;
    return DROOP * along * along - Math.abs(across * taper) * FOLD;
  };
  geometry.setAttribute("position", new BufferAttribute(Float32Array.from(flat, shapedPart), AXES));
  geometry.computeVertexNormals();
  return geometry;
}
