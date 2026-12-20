import * as THREE from "three";

export const ROOF_TOP = 0.98;

/** A guest-list ribbon from the roof of one house to the roof of another, arching over the lane's roofs. */
export function makeRibbon(fromX: number, toX: number, color: number) {
  const deltaX = Math.abs(toX - fromX);
  const lean = toX > fromX ? 0.12 : -0.12;
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(fromX, ROOF_TOP + 0.02, -0.05),
    new THREE.Vector3((fromX + toX) / 2, ROOF_TOP + 0.35 + deltaX * 0.16, -0.05 + lean),
    new THREE.Vector3(toX, ROOF_TOP + 0.02, -0.05)
  );
  const material = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.15,
    transparent: true,
    opacity: 0,
    roughness: 0.4,
  });
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.018, 6, false), material);
  tube.visible = false;
  return { mesh: tube, material, peak: ROOF_TOP + 0.35 + deltaX * 0.16 };
}
