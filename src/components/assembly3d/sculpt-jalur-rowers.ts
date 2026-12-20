import * as THREE from "three";
import { forEach } from "lodash-es";
import { match } from "ts-pattern";
import { place } from "./sculpt-mirror-shelf";
import { clanShape } from "@/components/formats/labs/pairing-alternative-clans";
import { rowerAt } from "@/components/formats/labs/pairing-alternative-math";
import { FIGURE, type JalurMaterials, seatX } from "./sculpt-jalur-materials";

const whenCircle = () => new THREE.SphereGeometry(0.04, 14, 10);
const whenTriangle = () => new THREE.ConeGeometry(0.05, 0.09, 16);
const whenSquare = () => new THREE.BoxGeometry(0.075, 0.06, 0.075);
const whenDiamond = () => new THREE.OctahedronGeometry(0.05, 0);
const whenRing = () => new THREE.TorusGeometry(0.045, 0.014, 8, 20);
const whenBar = () => new THREE.BoxGeometry(0.12, 0.025, 0.05);

/** A hat in the shape of clan n (sphere, cone, box, octahedron, ring, bar), so clans differ by shape and colour. */
export function clanHat(materials: JalurMaterials, clanIndex: number) {
  const { clans } = materials;
  const material = clans[clanIndex % clans.length];
  const shape = clanShape(clanIndex);
  const geometry = match(shape)
    .with("circle", whenCircle)
    .with("triangle", whenTriangle)
    .with("square", whenSquare)
    .with("diamond", whenDiamond)
    .with("ring", whenRing)
    .with("bar", whenBar)
    .exhaustive();
  const hat = place(geometry, material, 0, 0, 0);
  if (shape === "ring") hat.rotation.x = Math.PI / 2;
  return hat;
}

type Pose = "seated" | "standing";

/** A person in a shirt of `shirt`: seated (legs forward, a paddle at one side) or standing (one arm raised). */
export function person(materials: JalurMaterials, shirt: THREE.Material, pose: Pose, side = 1) {
  const { cloth, skin, hair, teak, darkTeak } = materials;
  const group = new THREE.Group();
  const placePersonLeg = (side: number) => {
    const leg = place(new THREE.BoxGeometry(0.04, 0.17, 0.045), cloth, side * 0.035, 0.085, 0);
    if (pose === "seated") {
      leg.rotation.x = -Math.PI / 2;
      leg.position.set(side * 0.035, 0.17, 0.085);
    }
    group.add(leg);
  };
  forEach([-1, 1], placePersonLeg);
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
export function makeClanRowers(materials: JalurMaterials, seats: number[], anchorSeat: number) {
  const { clans } = materials;
  const group = new THREE.Group();
  const seatClanRower = (seat: number) => {
    const { first } = rowerAt(seat);
    const holder = new THREE.Group();
    const body = person(materials, clans[first % clans.length], "seated", seat % 2 === 0 ? 1 : -1);
    const hat = clanHat(materials, first);
    hat.position.y = 0.5 - 0.12;
    holder.add(body, hat);
    holder.scale.setScalar(FIGURE);
    holder.rotation.y = -Math.PI / 2;
    holder.position.set(seatX(seat) - seatX(anchorSeat), 0.02, 0);
    group.add(holder);
  };
  forEach(seats, seatClanRower);
  return group;
}

