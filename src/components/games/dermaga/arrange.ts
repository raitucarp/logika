import type * as THREE from "three";
import { BOAT_SIGN } from "./boat";
import { setCrateTall } from "./crate";
import { placeDepot } from "./depot";
import { depotX } from "./layout";
import { LAND_LANE, TALL_LANE } from "./lane";
import { placeSigns } from "./signs";
import { TALL, TURN, depotRow, tallPier, tallShore, zAtScreen } from "./tall";
import { sizeText } from "./text";
import type { World } from "./types";

const place = (o: THREE.Object3D, at?: { position: [number, number, number]; scale: [number, number, number] }) => {
  o.position.set(...(at?.position ?? [0, 0, 0]));
  o.scale.set(...(at?.scale ?? [1, 1, 1]));
};

/** The boat and its label: on the boat in landscape; in portrait, below the belt from the left edge. */
function placeBoat(w: World) {
  const { boat, tall, scene, stage } = w;
  boat.position.copy(w.lane.boat);
  boat.scale.setScalar(tall ? TALL.boat.scale : 1);
  const sign = scene.boatSign;
  (tall ? stage.root : boat).add(sign);
  sizeText(sign, tall ? TALL.size.boat : BOAT_SIGN.size);
  if (tall) sign.position.set(TALL.left + sign.scale.x / 2, 0, zAtScreen(TALL.boatLabelY));
  else sign.position.copy(BOAT_SIGN.at);
}

/**
 * Lay the harbour out for the screen shape: the landscape diorama as built,
 * or the portrait one (root turned, see `tall.ts`). Safe to call again at any
 * time; crates on the belt follow the lane on the next frame.
 */
export function arrange(w: World, tall: boolean) {
  const { stage, depots, scene } = w;
  const count = depots.length;
  w.tall = tall;
  w.lane = tall ? TALL_LANE : LAND_LANE;
  stage.root.rotation.y = tall ? TURN : 0;
  place(scene.pier, tall ? tallPier : undefined);
  place(scene.shore, tall ? tallShore(count) : undefined);
  scene.extras.visible = !tall;
  scene.gulls.visible = !tall;
  scene.board.visible = tall;
  const row = depotRow(count);
  depots.forEach((d) =>
    placeDepot(d, tall ? { x: row.x(d.index), z: row.z, scale: row.scale } : { x: depotX(d.index, count), z: 0, scale: 1 }, tall)
  );
  placeBoat(w);
  w.crates.forEach((c) => setCrateTall(c, tall));
  placeSigns(w, false);
}
