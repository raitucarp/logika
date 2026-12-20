import * as THREE from "three";

export function flat(color: string, opacity: number, y: number) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.renderOrder = 3;
  mesh.visible = false;
  return mesh;
}

export function bar(color: string) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 0.03, 0.06), new THREE.MeshBasicMaterial({ color }));
  mesh.visible = false;
  return mesh;
}

export const setMeshVisible = (mesh: THREE.Mesh<THREE.RingGeometry, THREE.ShaderMaterial>) => (mesh.visible = false);
