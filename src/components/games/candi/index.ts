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

/**
 * Candi Seribu Pintu: a grid puzzle-adventure through a stone temple. The
 * pilgrim's bag is a set of relics; carved gates open only when the bag stands
 * in the right subset relation to their set, and altar halls ask for elements,
 * pouches (subsets), or every subset of a set exactly once (the power set).
 */
export const candiGame: GameModule<CandiSpec, CandiLabels> = ({ stage: shared, level, labels, emit }) => {
  const spec = level.spec;
  // The whole courtyard lives on one board that portrait phones turn to face the screen.
  const board = new THREE.Group();
  shared.root.add(board);
  const stage: IsoStage = {
    ...shared,
    root: board,
    pickTile: (clientX, clientY) => {
      const p = shared.pickGround(clientX, clientY);
      const q = p && board.worldToLocal(p);
      return q ? { x: Math.round(q.x), z: Math.round(q.z) } : null;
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
    busy: false,
    done: false,
    exitOpen: false,
  };
  const ctx: Ctx = { stage, world, state, labels, spec, tween, avatar, emit };
  avatar.place(start);
  avatar.showBag([]);
  refreshAltars(ctx, false);
  const view = frameFor(world.grid);
  stage.setView(view.center, view.halfHeight);
  const trays = map(world.altars, (a) => a.rule === "kuasa");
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
  emitHud(ctx);

  /** Queued steps; each entry resolves its target when it is its turn. */
  const walker = { queue: [] as Array<() => Coord>, running: false };
  const pump = async (): Promise<void> => {
    const next = walker.running ? undefined : walker.queue.shift();
    if (!next) return;
    walker.running = true;
    const moved = await tryStep(ctx, next());
    walker.running = false;
    if (!moved) walker.queue = [];
    return pump();
  };
  const walkTo = (targets: Coord[]) => {
    walker.queue = map(targets, (t) => () => t);
    void pump();
  };

  const onKey = (key: string) => {
    const action = keyAction(key);
    if (!action || state.done) return Boolean(action);
    match(action)
      .with({ kind: "move" }, ({ dir }) => {
        const proj = look.proj();
        const step = proj === null ? dir : turnStep(proj, dir);
        walker.queue = [() => add(state.pos, step)];
        void pump();
      })
      .with({ kind: "act" }, ({ index }) => act(ctx, index))
      .with({ kind: "take" }, () => take(ctx))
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
    onPointer: (p) => {
      if (state.done) return;
      // A label sends the click to its own tile, not to the floor behind it.
      const hit = stage.pick(p.clientX, p.clientY, look.labels()) ?? stage.pick(p.clientX, p.clientY);
      const tile = (hit?.userData.tile as Coord | undefined) ?? stage.pickTile(p.clientX, p.clientY);
      const route = tile ? routeTo(ctx, tile) : [];
      if (p.kind === "move") {
        hover.visible = route.length > 0;
        if (tile) hover.position.set(tile.x, 0.03, tile.z);
        return;
      }
      if (p.kind !== "down") return;
      const bagIndex = hit?.userData.bagIndex;
      if (isNumber(bagIndex)) return act(ctx, bagIndex);
      const ownTile = tile && tile.x === state.pos.x && tile.z === state.pos.z;
      const takeable = world.floorAt(state.pos) || world.altarAt(state.pos)?.items.length;
      if (ownTile) return takeable ? take(ctx) : undefined;
      if (route.length) walkTo(route);
    },
  };
};
