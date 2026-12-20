import * as THREE from "three";

/**
 * A sandeq pulled up on the sand: a slender white hull with a band in the
 * boat's colour, bamboo outriggers on both sides joined by two cross beams,
 * a mast at the stern with its sail reaching over the deck behind the cargo,
 * and the cargo crates in a row on the deck, each with its label. Faded crates
 * marked "…" stand where the boat's set goes on without end. The boat's name
 * floats over the crates, clear of the mast.
 */
export const BAMBOO = "#c9a45c";

export const WOOD = "#7a4a2a";

export function hullGeometry(length: number, half: number, depth: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-length / 2, 0);
  shape.quadraticCurveTo(0, -2 * half, length / 2, 0);
  shape.quadraticCurveTo(0, 2 * half, -length / 2, 0);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 18 });
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

export function sailGeometry(width: number, height: number) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      [0, 0.12, 0, 0, height, 0, width, 0.08, 0, 0, height, 0, width * 0.88, height * 0.9, 0, width, 0.08, 0],
      3
    )
  );
  geometry.computeVertexNormals();
  return geometry;
}
