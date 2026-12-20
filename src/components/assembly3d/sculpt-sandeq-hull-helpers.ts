import * as THREE from "three";

export const rodMesh = (from: THREE.Vector3, to: THREE.Vector3, radius: number, material: THREE.Material) => {
  const length = from.distanceTo(to);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 10), material);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  mesh.castShadow = true;
  return mesh;
};

/** White sides with a red and yellow band along the waterline (the texture's v runs with height y). */
export function paintedSides() {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 100;
  const context = canvas.getContext("2d");
  const band = (from: number, to: number, color: string) => {
    if (!context) return;
    context.fillStyle = color;
    context.fillRect(0, 100 - to, 4, to - from);
  };
  band(0, 100, "#f7f3ea");
  band(25, 31, "#c4362b");
  band(31, 34, "#e9b949");
  band(0, 6, "#3d6f8f");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 });
}
