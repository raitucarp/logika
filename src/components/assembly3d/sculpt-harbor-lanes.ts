import * as THREE from "three";
import type { HarborMats } from "./sculpt-harbor-mats";
import { JETTY_Y, makeIslet, makePerahu, makeWaterTile } from "./sculpt-harbor-islands";
import { loopRibbon, ribbonAlong } from "./sculpt-badge-ribbons";

/** Puts a perahu on a curve at parameter t, bow along the curve. */
function sailOn(mats: HarborMats, curve: THREE.Curve<THREE.Vector3>, t: number) {
  const boat = makePerahu(mats);
  const p = curve.getPointAt(t);
  const tan = curve.getTangentAt(t);
  boat.position.set(p.x, p.y - 0.035, p.z);
  boat.rotation.y = Math.atan2(-tan.z, tan.x);
  return boat;
}

/** Step 2 · one edge ⟨v₁, v₂⟩: a coral lane from the left islet to the right one, a perahu on its way. */
export function makeOneWayLane(mats: HarborMats) {
  const group = new THREE.Group();
  group.add(makeWaterTile(mats, 1.35, 0.6));
  const left = makeIslet(mats);
  left.position.set(-0.45, 0, 0);
  const right = makeIslet(mats);
  right.position.set(0.45, 0, 0);
  const from = new THREE.Vector3(-0.25, JETTY_Y, 0.04);
  const to = new THREE.Vector3(0.25, JETTY_Y, 0.04);
  const mid = new THREE.Vector3(0, JETTY_Y + 0.08, 0.16);
  const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
  group.add(left, right, ribbonAlong(curve, mats.laneCoral, 0.02), sailOn(mats, curve, 0.45));
  return group;
}

/** Step 3 · a loop ⟨v, v⟩: a teal round trip that leaves the islet and sails home again. */
export function makeRoundTrip(mats: HarborMats) {
  const group = new THREE.Group();
  group.add(makeWaterTile(mats, 0.9, 0.8));
  const islet = makeIslet(mats, 1.1);
  islet.position.set(-0.15, 0, -0.05);
  group.add(islet);
  const top = new THREE.Vector3(0.04, JETTY_Y, -0.05);
  const loop = loopRibbon(top, new THREE.Vector3(1, 0, 0.35), mats.laneTeal, 0.2);
  loop.scale.set(1, 0.35, 1);
  loop.position.y = JETTY_Y * 0.65;
  const boat = makePerahu(mats);
  boat.position.set(0.3, 0.07, 0.02);
  boat.rotation.y = -Math.PI / 2.4;
  group.add(loop, boat);
  return group;
}
