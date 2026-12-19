import * as THREE from "three";
import { forEach, includes, map } from "lodash-es";
import { makeMarker } from "../engine";
import type { IsoStage } from "../engine";
import { LAMP_ON, makeBoat, type BoatMesh } from "./boat";
import { makeBook } from "./book";
import { rowX, SITE_TURN } from "./layout";
import { makePanel } from "./panel";
import type { Plan } from "./plan";
import { poseOf } from "./pose";
import { buildScenery } from "./scenery";
import { dropObject } from "./sprites";
import type { Boat, SessionState } from "./state";
import { boatTag } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Builds the night of one level (turned so the channels run up the
 * screen): the scenery, the watch desk with its book grid, the boats
 * drawn from the session state, the hover ring and the gold ring under
 * the boat the lamp will answer.
 */
export function buildScene(stage: IsoStage, plan: Plan, spec: Spec, labels: Labels, state: SessionState) {
  const { lanes, lamps } = spec;
  const { ui, desk, deskAt, dxLane, approach } = plan;
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);

  const scenery = buildScenery(plan, palette, lanes);
  const panel = makePanel(palette, ui, desk);
  panel.group.position.set(deskAt.x, deskAt.y, deskAt.z);
  const book = desk.grid ? makeBook(spec, labels, palette, desk, desk.grid) : null;
  if (book) panel.group.add(book.group);
  const ring = makeMarker(palette.paper, 0.6);
  ring.visible = false;
  const chosen = makeMarker(palette.gold, 0.7);
  chosen.visible = false;
  site.add(scenery.group, panel.group, ring, chosen);

  const laneX = (lane: number) => rowX(lane, lanes, dxLane);
  /** A lantern shows its signal's colour (Koh Ahong's reverse question: a plain lantern). */
  const lampOf = ({ spec }: Boat) => (spec.reverse ? LAMP_ON : (lamps?.[spec.signal] ?? LAMP_ON));
  const meshes = new Map<number, BoatMesh>();

  /** Boats appear and vanish with the state; each is posed from its own progress. */
  const syncBoats = (boats: Boat[]) => {
    const ids = map(boats, "id");
    meshes.forEach(({ group }, id) => {
      if (includes(ids, id)) return;
      dropObject(group);
      meshes.delete(id);
    });
    forEach(boats, (boat) => {
      const { id, lane } = boat;
      const made = meshes.get(id);
      const mesh = made ?? makeBoat(id, { hull: boat.spec.reverse ? "#9b3324" : palette.nila, tag: boatTag(spec, labels, boat.spec), reverse: !!boat.spec.reverse, lamp: lampOf(boat) }, palette, ui);
      if (!made) {
        meshes.set(id, mesh);
        site.add(mesh.group);
      }
      const pose = poseOf(boat, laneX(lane), approach);
      mesh.group.position.set(pose.x, pose.y, pose.z);
      mesh.group.rotation.set(0, pose.yaw, pose.tilt);
      mesh.group.scale.setScalar(pose.scale);
      mesh.tag.visible = boat.phase !== "leaving";
      mesh.setLit(boat.phase !== "leaving");
    });
  };

  /** Rings on the water: hover (paper) and the boat the lamp answers (gold). */
  const markBoat = (marker: THREE.Mesh, boat: Boat | null) => {
    const mesh = boat ? meshes.get(boat.id) : undefined;
    marker.visible = !!mesh;
    if (mesh) marker.position.set(mesh.group.position.x, 0.04, mesh.group.position.z);
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    const isAiming = !!state.flash && state.clock - state.flash.at < 1.8;
    if (state.flash && isAiming) {
      const at = scenery.light.group.position;
      scenery.light.answer(laneX(state.flash.lane) - at.x, -at.z, state.flash.isLit);
    }
    scenery.tick(deltaSeconds, elapsed, isAiming);
    meshes.forEach(({ tick }) => tick(elapsed));
    chosen.rotation.z = elapsed * 0.8;
  };

  const hovered = (boat: Boat | null) => meshes.forEach(({ setHot }, id) => setHot(!!boat && id === boat.id));

  return { site, plan, palette, scenery, panel, book, ring, chosen, syncBoats, markBoat, hovered, tick, laneX };
}

export type Scene = ReturnType<typeof buildScene>;
