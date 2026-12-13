import type * as THREE from "three";
import { sizeCrateText } from "./crate";
import { placeDepot } from "./depot";
import { LANE } from "./lane";
import { PLAN, TURN, depotRow, pierPlacement, shorePlacement, zAtScreen, type Plan } from "./plan";
import { placeBoard, placeSigns } from "./signs";
import { sizeText } from "./text";
import type { World } from "./types";

const place = (o: THREE.Object3D, at: { position: [number, number, number]; scale: [number, number, number] }) => {
  o.position.set(...at.position);
  o.scale.set(...at.scale);
};

/** The boat at the start of the belt, its label below the belt from the left edge. */
function placeBoat(w: World) {
  const { boat, scene, stage } = w;
  boat.position.copy(LANE.boat);
  boat.scale.setScalar(PLAN.boat.scale);
  const sign = scene.boatSign;
  stage.root.add(sign);
  sizeText(sign, PLAN.size.boat * w.plan.f);
  sign.position.set(PLAN.left + sign.scale.x / 2, 0, zAtScreen(PLAN.boatLabelY));
}

/**
 * Lay the harbour out for `plan` (see `plan.ts`). Safe to call again at any
 * time; crates on the belt follow the lane on the next frame.
 */
export function arrange(w: World, plan: Plan) {
  const { stage, depots, scene } = w;
  w.plan = plan;
  stage.root.rotation.y = TURN;
  place(scene.pier, pierPlacement);
  place(scene.shore, shorePlacement(plan));
  const row = depotRow(depots.length);
  depots.forEach((d) => placeDepot(d, { x: row.x(d.index), z: row.z, scale: row.scale }, plan.f));
  placeBoat(w);
  w.crates.forEach((c) => sizeCrateText(c, plan.f));
  placeBoard(w);
  placeSigns(w, false);
}
