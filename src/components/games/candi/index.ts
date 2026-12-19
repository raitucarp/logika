import * as THREE from "three";
import { isNumber, map } from "lodash-es";
import { match } from "ts-pattern";
import { createTweener, makeMarker } from "../engine";
import type { GameModule, IsoStage } from "../engine";
import { makeAvatar } from "./avatar";
import { add, frameFor } from "./grid";
import { keyAction, routeTo } from "./input";
import { createLook } from "./look";
import { act, take } from "./play-hands";
import { emitHud, refreshAltars, type Ctx, type PlayState } from "./play-core";
import { tryStep } from "./play-move";
import { turnStep } from "./framing";
import type { CandiLabels, CandiSpec, Coord } from "./types";
import { buildWorld } from "./world";

interface WalkerState {
  queue: Array<() => Coord>;
  isRunning: boolean;
}

/**
 * Candi Seribu Pintu: a grid puzzle-adventure through a stone temple. The
 * pilgrim's bag is a set of relics; carved gates open only when the bag stands
 * in the right subset relation to their set, and altar halls ask for elements,
 * pouches (subsets), or every subset of a set exactly once (the power set).
 */
export const candiGame: GameModule<CandiSpec, CandiLabels> = ({ stage: shared, level, labels, emit }) => {
  const { spec } = level;
  // The whole courtyard lives on one board that portrait phones turn to face the screen.
  const board = new THREE.Group();
  shared.root.add(board);
  const stage: IsoStage = {
    ...shared,
    root: board,
    pickTile: (clientX, clientY) => {
      const point = shared.pickGround(clientX, clientY);
      const otherPoint = point && board.worldToLocal(point);
      return otherPoint ? { x: Math.round(otherPoint.x), z: Math.round(otherPoint.z) } : null;
    },
  };
  const tween = createTweener(stage);
  const world = buildWorld(stage, spec, labels);
  const avatar = makeAvatar(stage, tween);
  const start = { x: world.grid.start.x, z: world.grid.start.z };
  const state: PlayState = {
    pos: start,
    bag: [],
    moves: 0,
    mistakes: 0,
    torches: spec.torches,
    isBusy: false,
    isDone: false,
    isExitOpen: false,
  };
  const context: Ctx = { stage, world, state, labels, spec, tween, avatar, emit };
  avatar.place(start);
  avatar.showBag([]);
  refreshAltars(context, false);
  const view = frameFor(world.grid);
  stage.setView(view.center, view.halfHeight);
  const trays = map(world.altars, ({ rule }) => rule === "kuasa");
  const look = createLook(stage, board, world.grid, spec.map, trays);
  look.frame();

  const hover = makeMarker(stage.palette.nila, 0.44);
  hover.visible = false;
  stage.root.add(hover);
  const unsubscribe = stage.onFrame((_, elapsed) => {
    look.frame();
    world.frame(elapsed);
    avatar.frame(elapsed, look.bagScale());
  });
  emitHud(context);

  /** Queued steps; each entry resolves its target when it is its turn. */
  const walker: WalkerState = { queue: [], isRunning: false };
  const pump = async (): Promise<void> => {
    const next = walker.isRunning ? undefined : walker.queue.shift();
    if (!next) return;
    walker.isRunning = true;
    const hasMoved = await tryStep(context, next());
    walker.isRunning = false;
    if (!hasMoved) walker.queue = [];
    return pump();
  };
  const walkTo = (targets: Coord[]) => {
    walker.queue = map(targets, (coord) => () => coord);
    void pump();
  };

  const onKey = (key: string) => {
    const action = keyAction(key);
    if (!action || state.isDone) return Boolean(action);
    match(action)
      .with({ kind: "move" }, ({ dir }) => {
        const proj = look.proj();
        const step = proj === null ? dir : turnStep(proj, dir);
        walker.queue = [() => add(state.pos, step)];
        void pump();
      })
      .with({ kind: "act" }, ({ index }) => act(context, index))
      .with({ kind: "take" }, () => take(context))
      .exhaustive();
    return true;
  };

  return {
    dispose: () => {
      unsubscribe();
      tween.dispose();
      walker.queue = [];
    },
    onKey,
    onPointer: ({ clientX, clientY, kind }) => {
      if (state.isDone) return;
      // A label sends the click to its own tile, not to the floor behind it.
      const hit = stage.pick(clientX, clientY, look.labels()) ?? stage.pick(clientX, clientY);
      const tile: Coord | null = hit?.userData.tile ?? stage.pickTile(clientX, clientY);
      const route = tile ? routeTo(context, tile) : [];
      if (kind === "move") {
        hover.visible = route.length > 0;
        if (tile) hover.position.set(tile.x, 0.03, tile.z);
        return;
      }
      if (kind !== "down") return;
      const bagIndex = hit?.userData.bagIndex;
      if (isNumber(bagIndex)) return act(context, bagIndex);
      const isOwnTile = tile && tile.x === state.pos.x && tile.z === state.pos.z;
      const takeable = world.floorAt(state.pos) || world.altarAt(state.pos)?.items.length;
      if (isOwnTile) return takeable ? take(context) : undefined;
      if (route.length) walkTo(route);
    },
  };
};
