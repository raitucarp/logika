import * as THREE from "three";

export const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
};

export const plain = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });

/** Crate colours: the blue fibre crates of fish handed in to the auction, the red ones of ice taken out of it. */
export const CRATE_TONE = { in: 0x2f6f9f, out: 0xc0533a };

/** Tag backgrounds on the stage. */
export const TAG_BACKGROUND = {
  in: "#24557a",
  out: "#9c3f2a",
  slip: "#3b2414",
  box: "#5a4128",
  boxLit: "#b7791f",
  name: "#4a5a3a",
};
