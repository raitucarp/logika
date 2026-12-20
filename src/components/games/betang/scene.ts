import * as THREE from "three";
import type { IsometricStage } from "../engine";
import { buildBody } from "./body";
import { makeBoard } from "./board";
import { createDoors } from "./house";
import { SITE_TURN } from "./layout";
import type { Plan } from "./plan";
import { buildScenery } from "./scenery";
import { createLabelCache } from "./sprites";

/**
 * Builds the betang of one level for one canvas shape (turned so the row
 * of doors runs straight across the screen): the yard and river, the
 * house body with the stair and Tingang, the endless door row and the
 * board. `scrollTo` slides the row (and the stair with door 0) so that
 * the given door stands behind Tingang.
 */
export function buildScene(stage: IsometricStage, plan: Plan) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const cache = createLabelCache();
  const scenery = buildScenery(plan, palette);
  const body = buildBody(plan, palette);
  const doors = createDoors(plan, palette, cache);
  const board = makeBoard(plan, palette);
  site.add(scenery.group, body.group, doors.group, board.group);

  const scrollTo = (door: number) => {
    doors.scrollTo(door);
    body.place(door);
  };

  /** World position of a door (for bursts and floating words). */
  const doorWorld = (door: number) => site.localToWorld(doors.doorPosition(door));

  const tick = (deltaSeconds: number, elapsed: number) => {
    scenery.tick(deltaSeconds, elapsed);
    body.tick(deltaSeconds, elapsed);
    doors.tick(deltaSeconds);
  };

  return {
    site,
    plan,
    palette,
    body,
    doors,
    board,
    scrollTo,
    doorWorld,
    tick,
    dispose: () => {
      cache.dispose();
      doors.dispose();
      board.dispose();
    },
  };
}

export type Scene = ReturnType<typeof buildScene>;
