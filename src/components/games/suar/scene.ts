import * as THREE from "three";
import { forEach, includes, map } from "lodash-es";
import { makeMarker } from "../engine";
import type { IsometricStage } from "../engine";
import { LAMP_ON, makeBoat, type BoatMesh } from "./boat";
import { makeBook } from "./book";
import { rowX, SITE_TURN } from "./layout";
import { makePanel } from "./panel";
import type { Plan } from "./plan-types";
import { poseOf } from "./pose";
import { buildScenery } from "./scenery";
import { dropObject } from "./sprites";
import type { Boat, SessionState } from "./state";
import { boatTag } from "./text";
import type { Labels, Specification } from "./types";

/** Boats of the state are numbered from zero; the spare boat never is one of them. */
const SPARE_BOAT_ID = -1;

/**
 * Builds the night of one level (turned so the channels run up the
 * screen): the scenery, the watch desk with its book grid, the boats
 * drawn from the session state, the hover ring and the gold ring under
 * the boat the lamp will answer.
 */
export function buildScene(
  stage: IsometricStage,
  plan: Plan,
  specification: Specification,
  labels: Labels,
  state: SessionState
) {
  const { lanes, lamps } = specification;
  const { ui, desk, deskAt, laneSpacing, approach } = plan;
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);

  const scenery = buildScenery(plan, palette, lanes);
  const panel = makePanel(palette, ui, desk);
  panel.group.position.set(deskAt.x, deskAt.y, deskAt.z);
  const book = desk.grid ? makeBook(specification, labels, palette, desk, desk.grid) : null;
  if (book) panel.group.add(book.group);
  const ring = makeMarker(palette.paper, 0.6);
  ring.visible = false;
  const chosen = makeMarker(palette.gold, 0.7);
  chosen.visible = false;
  site.add(scenery.group, panel.group, ring, chosen);
  /*
   * Boats sail in seconds after the level starts. One spare boat is in the scene while the level is prepared, so the
   * graphics card also prepares a boat's programs then; the first frame hides it, before anything is drawn.
   */
  const [firstSignal] = specification.signals;
  const spareBoatTag = boatTag(specification, labels, { signal: firstSignal });
  const spareBoatLook = { hull: palette.nila, tag: spareBoatTag, reverse: false, lamp: LAMP_ON };
  const spareBoat = makeBoat(SPARE_BOAT_ID, spareBoatLook, palette, ui);
  site.add(spareBoat.group);

  const laneX = (lane: number) => rowX(lane, lanes, laneSpacing);
  /** A lantern shows its signal's colour (Koh Ahong's reverse question: a plain lantern). */
  const lampOf = ({ specification }: Boat) =>
    specification.reverse ? LAMP_ON : (lamps?.[specification.signal] ?? LAMP_ON);
  const meshes = new Map<number, BoatMesh>();

  /** Boats appear and vanish with the state; each is posed from its own progress. */
  const synchronizeBoats = (boats: Boat[]) => {
    const ids = map(boats, "id");
    const dropMissingBoat = ({ group }: BoatMesh, id: number) => {
      if (includes(ids, id)) return;
      dropObject(group);
      meshes.delete(id);
    };
    meshes.forEach(dropMissingBoat);
    const poseBoat = (boat: Boat) => {
      const { id, lane } = boat;
      const made = meshes.get(id);
      const mesh =
        made ??
        makeBoat(
          id,
          {
            hull: boat.specification.reverse ? "#9b3324" : palette.nila,
            tag: boatTag(specification, labels, boat.specification),
            reverse: !!boat.specification.reverse,
            lamp: lampOf(boat),
          },
          palette,
          ui
        );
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
    };
    forEach(boats, poseBoat);
  };

  /** Rings on the water: hover (paper) and the boat the lamp answers (gold). */
  const markBoat = (marker: THREE.Mesh, boat: Boat | null) => {
    const mesh = boat ? meshes.get(boat.id) : undefined;
    marker.visible = !!mesh;
    if (mesh) marker.position.set(mesh.group.position.x, 0.04, mesh.group.position.z);
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    spareBoat.group.visible = false;
    const isAiming = !!state.flash && state.clock - state.flash.at < 1.8;
    if (state.flash && isAiming) {
      const at = scenery.light.group.position;
      scenery.light.answer(laneX(state.flash.lane) - at.x, -at.z, state.flash.isLit);
    }
    scenery.tick(deltaSeconds, elapsed, isAiming);
    const tickMesh = ({ tick }: BoatMesh) => tick(elapsed);
    meshes.forEach(tickMesh);
    chosen.rotation.z = elapsed * 0.8;
  };

  const hovered = (boat: Boat | null) => {
    const setHotMesh = ({ setHot }: BoatMesh, id: number) => setHot(!!boat && id === boat.id);
    return meshes.forEach(setHotMesh);
  };

  return { site, plan, palette, scenery, panel, book, ring, chosen, synchronizeBoats, markBoat, hovered, tick, laneX };
}

export type Scene = ReturnType<typeof buildScene>;
