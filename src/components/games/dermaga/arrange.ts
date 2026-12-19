import type * as THREE from "three";
import { sizeCrateText } from "./crate";
import { placeDepot } from "./depot";
import { LANE } from "./lane";
import { PLAN, TURN, depotRow, pierPlacement, shorePlacement, zAtScreen, type Plan } from "./plan";
import { placeBoard, placeSigns } from "./signs";
import { sizeText } from "./text";
import type { World } from "./types";

const place = ({ position, scale }: THREE.Object3D, at: { readonly position: [number, number, number]; readonly scale: [number, number, number] }) => {
  position.set(...at.position);
  scale.set(...at.scale);
};

/** The boat at the start of the belt, its label below the belt from the left edge. */
function placeBoat(world: World) {
  const { boat, scene, stage } = world;
  boat.position.copy(LANE.boat);
  boat.scale.setScalar(PLAN.boat.scale);
  const sign = scene.boatSign;
  stage.root.add(sign);
  sizeText(sign, PLAN.size.boat * world.plan.f);
  sign.position.set(PLAN.left + sign.scale.x / 2, 0, zAtScreen(PLAN.boatLabelY));
}

/**
 * Lay the harbour out for `plan` (see `plan.ts`). Safe to call again at any
 * time; crates on the belt follow the lane on the next frame.
 */
export function arrange(world: World, plan: Plan) {
  const { f } = plan;
  const { stage, depots, scene } = world;
  world.plan = plan;
  stage.root.rotation.y = TURN;
  place(scene.pier, pierPlacement);
  place(scene.shore, shorePlacement(plan));
  const row = depotRow(depots.length);
  depots.forEach((depot) => placeDepot(depot, { x: row.x(depot.index), z: row.z, scale: row.scale }, f));
  placeBoat(world);
  world.crates.forEach((crate) => sizeCrateText(crate, f));
  placeBoard(world);
  placeSigns(world, false);
}
