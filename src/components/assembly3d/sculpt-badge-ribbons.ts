import * as THREE from "three";
import { map } from "lodash-es";

const UP = new THREE.Vector3(0, 1, 0);

/** A ribbon tube along a curve with a cone arrow-head near its end: one arrow ⟨x, y⟩ of a relation. */
export function ribbonAlong(curve: THREE.Curve<THREE.Vector3>, mat: THREE.Material, radius = 0.026) {
  const group = new THREE.Group();
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, radius, 8, false), mat);
  const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.6, radius * 6.5, 12), mat);
  head.position.copy(curve.getPointAt(0.95));
  head.quaternion.setFromUnitVectors(UP, curve.getTangentAt(0.95).normalize());
  tube.castShadow = head.castShadow = true;
  group.add(tube, head);
  return group;
}

/** An arching arrow from one point to another; it leans to the left of travel so two-way pairs part. */
export function arcRibbon(from: THREE.Vector3, to: THREE.Vector3, mat: THREE.Material, lift = 0.42, lean = 0.1) {
  const dir = to.clone().sub(from);
  const side = new THREE.Vector3().crossVectors(UP, dir).normalize().multiplyScalar(-lean);
  const mid = from.clone().add(to).multiplyScalar(0.5).add(side).add(new THREE.Vector3(0, lift, 0));
  return ribbonAlong(new THREE.QuadraticBezierCurve3(from, mid, to), mat);
}

/** A petal-shaped loop leaving `top` towards `out` and returning to the same spot: an arrow ⟨x, x⟩. */
export function loopRibbon(top: THREE.Vector3, out: THREE.Vector3, mat: THREE.Material, size = 0.34) {
  const o = out.clone().normalize();
  const s = new THREE.Vector3().crossVectors(UP, o);
  const at = ([a, u, b]: number[]) =>
    top.clone().add(o.clone().multiplyScalar(a * size)).add(new THREE.Vector3(0, u * size, 0)).add(s.clone().multiplyScalar(b * size));
  const pts = map([[0.05, 0.05, -0.3], [0.45, 1.3, -0.5], [1.4, 1.35, 0], [1.25, 0.4, 0.45], [0.35, -0.1, 0.3]], at);
  return ribbonAlong(new THREE.CatmullRomCurve3(pts), mat);
}
