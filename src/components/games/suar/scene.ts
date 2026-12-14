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
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);

  const scenery = buildScenery(plan, palette, spec.lanes);
  const panel = makePanel(palette, plan.ui, plan.desk);
  panel.group.position.set(plan.deskAt.x, plan.deskAt.y, plan.deskAt.z);
  const book = plan.desk.grid ? makeBook(spec, labels, palette, plan.desk, plan.desk.grid) : null;
  if (book) panel.group.add(book.group);
  const ring = makeMarker(palette.paper, 0.6);
  ring.visible = false;
  const chosen = makeMarker(palette.gold, 0.7);
  chosen.visible = false;
  site.add(scenery.group, panel.group, ring, chosen);

  const laneX = (lane: number) => rowX(lane, spec.lanes, plan.dxLane);
  /** A lantern shows its signal's colour (Koh Ahong's reverse question: a plain lantern). */
  const lampOf = (b: Boat) => (b.spec.reverse ? LAMP_ON : (spec.lamps?.[b.spec.signal] ?? LAMP_ON));
  const meshes = new Map<number, BoatMesh>();

  /** Boats appear and vanish with the state; each is posed from its own progress. */
  const syncBoats = (boats: Boat[]) => {
    const ids = map(boats, "id");
    meshes.forEach((m, id) => {
      if (includes(ids, id)) return;
      dropObject(m.group);
      meshes.delete(id);
    });
    forEach(boats, (b) => {
      const made = meshes.get(b.id);
      const mesh = made ?? makeBoat(b.id, { hull: b.spec.reverse ? "#9b3324" : palette.nila, tag: boatTag(spec, labels, b.spec), reverse: !!b.spec.reverse, lamp: lampOf(b) }, palette, plan.ui);
      if (!made) {
        meshes.set(b.id, mesh);
        site.add(mesh.group);
      }
      const p = poseOf(b, laneX(b.lane), plan.approach);
      mesh.group.position.set(p.x, p.y, p.z);
      mesh.group.rotation.set(0, p.yaw, p.tilt);
      mesh.group.scale.setScalar(p.scale);
      mesh.tag.visible = b.phase !== "leaving";
      mesh.setLit(b.phase !== "leaving");
    });
  };

  /** Rings on the water: hover (paper) and the boat the lamp answers (gold). */
  const markBoat = (marker: THREE.Mesh, boat: Boat | null) => {
    const mesh = boat ? meshes.get(boat.id) : undefined;
    marker.visible = !!mesh;
    if (mesh) marker.position.set(mesh.group.position.x, 0.04, mesh.group.position.z);
  };

  const tick = (dt: number, elapsed: number) => {
    const aiming = !!state.flash && state.clock - state.flash.at < 1.8;
    if (state.flash && aiming) {
      const at = scenery.light.group.position;
      scenery.light.answer(laneX(state.flash.lane) - at.x, -at.z, state.flash.lit);
    }
    scenery.tick(dt, elapsed, aiming);
    meshes.forEach((m) => m.tick(elapsed));
    chosen.rotation.z = elapsed * 0.8;
  };

  const hovered = (b: Boat | null) => meshes.forEach((m, id) => m.setHot(!!b && id === b.id));

  return { site, plan, palette, scenery, panel, book, ring, chosen, syncBoats, markBoat, hovered, tick, laneX };
}

export type Scene = ReturnType<typeof buildScene>;
