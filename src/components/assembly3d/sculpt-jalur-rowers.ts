import * as THREE from "three";
import { forEach } from "lodash-es";
import { match } from "ts-pattern";
import { place } from "./sculpt-mirror-shelf";
import { clanShape } from "@/components/formats/labs/pal-clans";
import { rowerAt } from "@/components/formats/labs/pal-math";
import { FIGURE, type JalurMats, seatX } from "./sculpt-jalur-mats";

/** A hat in the shape of clan n (sphere, cone, box, octahedron, ring, bar), so clans differ by shape and colour. */
export function clanHat(mats: JalurMats, n: number) {
  const { clans } = mats;
  const mat = clans[n % clans.length];
  const shape = clanShape(n);
  const geo = match(shape)
    .with("circle", () => new THREE.SphereGeometry(0.04, 14, 10))
    .with("triangle", () => new THREE.ConeGeometry(0.05, 0.09, 16))
    .with("square", () => new THREE.BoxGeometry(0.075, 0.06, 0.075))
    .with("diamond", () => new THREE.OctahedronGeometry(0.05, 0))
    .with("ring", () => new THREE.TorusGeometry(0.045, 0.014, 8, 20))
    .with("bar", () => new THREE.BoxGeometry(0.12, 0.025, 0.05))
    .exhaustive();
  const hat = place(geo, mat, 0, 0, 0);
  if (shape === "ring") hat.rotation.x = Math.PI / 2;
  return hat;
}

/** A person in a shirt of `shirt`: seated (legs forward, a paddle at one side) or standing (one arm raised). */
export function person(mats: JalurMats, shirt: THREE.Material, pose: "seated" | "standing", side = 1) {
  const { cloth, skin, hair, teak, darkTeak } = mats;
  const group = new THREE.Group();
  forEach([-1, 1], (s) => {
    const leg = place(new THREE.BoxGeometry(0.04, 0.17, 0.045), cloth, s * 0.035, 0.085, 0);
    if (pose === "seated") {
      leg.rotation.x = -Math.PI / 2;
      leg.position.set(s * 0.035, 0.17, 0.085);
    }
    group.add(leg);
  });
  group.add(place(new THREE.BoxGeometry(0.13, 0.17, 0.08), shirt, 0, 0.26, 0));
  group.add(place(new THREE.SphereGeometry(0.055, 14, 10), skin, 0, 0.4, 0));
  group.add(place(new THREE.SphereGeometry(0.058, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), hair, 0, 0.41, -0.005));
  const arm = place(new THREE.BoxGeometry(0.03, 0.16, 0.03), skin, side * 0.085, 0.3, 0);
  group.add(arm);
  if (pose === "standing") {
    arm.position.set(side * 0.1, 0.42, 0);
    arm.rotation.z = side * 0.5;
  } else {
    const paddle = new THREE.Group();
    paddle.add(place(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 6), teak, 0, -0.12, 0));
    paddle.add(place(new THREE.BoxGeometry(0.012, 0.12, 0.06), darkTeak, 0, -0.34, 0));
    paddle.position.set(side * 0.1, 0.3, 0.02);
    paddle.rotation.set(-0.35, 0, side * 0.35);
    group.add(paddle);
  }
  group.position.y = pose === "seated" ? -0.12 : 0;
  return group;
}

/**
 * Steps 3–5 · the rowers of a set of seats: each sits on seat 2ⁿ(2m + 1) facing the bow, in the shirt and
 * hat of their clan n. Built around seat `anchorSeat` so the part has its own socket.
 */
export function makeClanRowers(mats: JalurMats, seats: number[], anchorSeat: number) {
  const { clans } = mats;
  const group = new THREE.Group();
  forEach(seats, (seat) => {
    const { n } = rowerAt(seat);
    const holder = new THREE.Group();
    const body = person(mats, clans[n % clans.length], "seated", seat % 2 === 0 ? 1 : -1);
    const hat = clanHat(mats, n);
    hat.position.y = 0.5 - 0.12;
    holder.add(body, hat);
    holder.scale.setScalar(FIGURE);
    holder.rotation.y = -Math.PI / 2;
    holder.position.set(seatX(seat) - seatX(anchorSeat), 0.02, 0);
    group.add(holder);
  });
  return group;
}

