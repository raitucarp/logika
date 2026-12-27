import * as THREE from "three";
import { map, range } from "lodash-es";

/** Points sampled along the middle of a curve; a gentle arch needs few. */
const SAMPLE_COUNT = 12;

/** One shared see-through material: boards rebuild their ribbons often, and a material per tube would pile up. */
const HIDDEN = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });

/**
 * The radius of every hit tube, by mesh. The touch floor judges a thin curve by
 * its thickness on screen, not by its bounding box, which a long diagonal
 * ribbon fills from corner to corner.
 */
const TUBE_RADII = new WeakMap<THREE.Object3D, number>();

/** The radius a hit tube was built with, in its own units; undefined for any other object. */
export const hitTubeRadius = (node: THREE.Object3D) => TUBE_RADII.get(node);

export interface HitTubeShape {
  /** Tube radius in world units: the drawn ribbon stays thin, this is how far a tap may land from it. */
  readonly radius: number;
  /** Share of the curve left bare at each end, so the targets the curve joins keep their own taps. */
  readonly trim: number;
}

/**
 * Invisible but raycastable tube along the middle of a thin drawn curve (the
 * picker skips only `visible = false`); flagged `noFrame`, so framing ignores it.
 */
export function makeHitTube(curve: THREE.Curve<THREE.Vector3>, { radius, trim }: HitTubeShape) {
  const span = 1 - 2 * trim;
  const pointAlong = (sampleIndex: number) => curve.getPoint(trim + (span * sampleIndex) / SAMPLE_COUNT);
  const middle = new THREE.CatmullRomCurve3(map(range(SAMPLE_COUNT + 1), pointAlong));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(middle, SAMPLE_COUNT, radius, 6, false), HIDDEN);
  mesh.userData.noFrame = true;
  TUBE_RADII.set(mesh, radius);
  return mesh;
}
