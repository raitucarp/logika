import { ceil, floor } from "lodash-es";
import { BufferAttribute, PlaneGeometry } from "three";

const AXES = 3;
const COORDINATE_PARTS = 2;
/** One wave of zinc sheet, crest to crest, in metres: wider than real zinc, so it reads at isometric distance. */
const WAVE_LENGTH = 0.24;
const WAVE_DEPTH = 0.03;
const STEPS_PER_WAVE = 6;

/**
 * A corrugated zinc sheet facing +z: waves run along its height, as on a kampung wall or a roof sloping to its
 * eave. An old sheet sags: `sag` metres lower at the middle of its width than at its sides. Its texture coordinates are in tiles of `metresPerTile`, so the paint keeps one size on every sheet.
 */
export function createCorrugatedSheet(width: number, height: number, metresPerTile: number, sag = 0): PlaneGeometry {
  const geometry = new PlaneGeometry(width, height, ceil((width / WAVE_LENGTH) * STEPS_PER_WAVE), 1);
  const flat = geometry.getAttribute("position").array;
  const wavedPart = (value: number, index: number) => {
    if (index % AXES !== 2) return value;
    const across = flat[floor(index / AXES) * AXES];
    const fromMiddle = (across * 2) / width;
    const droop = sag * (1 - fromMiddle * fromMiddle);
    return Math.sin((across / WAVE_LENGTH) * Math.PI * 2) * WAVE_DEPTH - droop;
  };
  const spans = [width, height];
  const scaledCoordinate = (value: number, index: number) => (value * spans[index % COORDINATE_PARTS]) / metresPerTile;
  geometry.setAttribute("position", new BufferAttribute(Float32Array.from(flat, wavedPart), AXES));
  geometry.setAttribute(
    "uv",
    new BufferAttribute(Float32Array.from(geometry.getAttribute("uv").array, scaledCoordinate), COORDINATE_PARTS)
  );
  geometry.computeVertexNormals();
  return geometry;
}
