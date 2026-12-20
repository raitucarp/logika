import * as THREE from "three";
import { concat, forEach, get } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { clanSeatsOf, createJalurMaterials, seatX } from "./sculpt-jalur-materials";
import { buildKuantan, makeJalurHull, makeJalurThwarts } from "./sculpt-jalur-hull";
import { makeClanRowers } from "./sculpt-jalur-rowers";
import { makeTwoThreePosts } from "./sculpt-jalur-posts";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "jalur-seats";
const GROUND = -0.6;
/** Where the canoe floats, and where Ujang's test posts stand on the near bank. */
const BOAT = new THREE.Vector3(0, GROUND + 0.02, -0.1);
const POSTS_AT = new THREE.Vector3(0, GROUND + 0.08, 1.55);

/** Labels live in `copy/assembly3d.json` under `parts["jalur-seats"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

/** A point on the boat's deck above seat s (world). */
const onSeat = (seat: number) => BOAT.clone().add(new THREE.Vector3(seatX(seat), 0, 0));
const lift = (vector: THREE.Vector3, x: number, y: number, z: number) => vector.clone().add(new THREE.Vector3(x, y, z));

/** Pieces built in the boat's frame are re-centred on seat s, so each part has its own socket and handle. */
function anchored(group: THREE.Group, seat: number) {
  const recenterChildOnSeat = ({ position }: THREE.Object3D) => position.sub(new THREE.Vector3(seatX(seat), 0, 0));
  forEach(group.children, recenterChildOnSeat);
  return group;
}

/**
 * "Kursi Pacu Jalur": a racing canoe on the Kuantan at Teluk Kuantan, whose seats are numbered from the
 * bow and run on without end. Steps: the hull with Ujang at the bow and Sari's drum at the stern → sixteen
 * numbered thwarts → clan 0 on every other empty seat (the odd seats) → clan 1 on every other seat still
 * empty (2 × odd) → clans 2, 3, 4 (4 × odd, 8, 16): every seat full, seat 2ⁿ(2m + 1) → Ujang's
 * test posts for his two-three rule j(n, m) = 2ⁿ3ᵐ, where seats 5, 7, 10, … stay empty.
 */
export function buildJalurSeatsDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createJalurMaterials(surface);
  buildKuantan(root, materials, GROUND);

  registerPart(1, labelFor(1), makeJalurHull(materials), BOAT.clone(), lift(BOAT, -0.6, 0.9, -0.5), 1.1);
  registerPart(
    2,
    labelFor(2),
    anchored(makeJalurThwarts(materials), 8),
    onSeat(8),
    lift(onSeat(8), 0.3, 0.8, 0.9),
    0.6
  );
  registerPart(
    3,
    labelFor(3),
    makeClanRowers(materials, clanSeatsOf(0), 3),
    onSeat(3),
    lift(onSeat(3), -0.4, 1.0, 0.6),
    0.4
  );
  registerPart(
    4,
    labelFor(4),
    makeClanRowers(materials, clanSeatsOf(1), 10),
    onSeat(10),
    lift(onSeat(10), 0.3, 1.1, 0.7),
    0.4
  );
  const rest = concat(clanSeatsOf(2), clanSeatsOf(3), clanSeatsOf(4));
  registerPart(5, labelFor(5), makeClanRowers(materials, rest, 12), onSeat(12), lift(onSeat(12), 0.6, 1.0, -0.6), 0.4);
  registerPart(6, labelFor(6), makeTwoThreePosts(materials), POSTS_AT.clone(), lift(POSTS_AT, 0, 0.9, 0.6), 0.6);
}
