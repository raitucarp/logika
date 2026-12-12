import * as THREE from "three";
import { filter, map, some } from "lodash-es";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, ToastTone, Tweener } from "../engine";
import type { Avatar } from "./avatar";
import { distinctTrays, exitOpen, setId, starsFor } from "./rules";
import { bagText, fill } from "./text";
import type { CandiLabels, CandiSpec, Coord, ItemKey } from "./types";
import type { World } from "./world";

export interface PlayState {
  pos: Coord;
  bag: ItemKey[];
  moves: number;
  mistakes: number;
  torches: number;
  busy: boolean;
  done: boolean;
  exitOpen: boolean;
}

export interface Ctx {
  stage: IsoStage;
  world: World;
  state: PlayState;
  labels: CandiLabels;
  spec: CandiSpec;
  tween: Tweener;
  avatar: Avatar;
  emit: (event: GameEvent) => void;
}

export const above = (c: Coord, y = 1.2) => new THREE.Vector3(c.x, y, c.z);

export const toast = (ctx: Ctx, text: string, tone: ToastTone) => {
  if (text) ctx.emit({ type: "toast", text, tone });
};

export function emitHud(ctx: Ctx) {
  const { state, labels, spec, world } = ctx;
  const trays = filter(world.altars, { rule: "kuasa" });
  const items = [
    { label: labels.hudMoves, value: `${state.moves} / ${spec.par}`, tone: state.moves <= spec.par ? ("good" as const) : ("warn" as const) },
    { label: labels.hudTorches, value: `${state.torches} / ${spec.torches}`, tone: state.torches > 1 ? ("default" as const) : ("bad" as const) },
    { label: labels.hudBag, value: bagText(labels, state.bag) },
  ];
  const trayItem = { label: labels.hudTrays, value: `${distinctTrays(map(trays, "items"))} / ${trays.length}` };
  ctx.emit({ type: "hud", items: trays.length ? [...items, trayItem] : items });
}

/** Replace the bag and redraw the relics above the pilgrim. */
export function setBag(ctx: Ctx, bag: ItemKey[]) {
  ctx.state.bag = bag;
  ctx.avatar.showBag(bag);
}

/** A concept mistake: costs a torch, shakes the hall, explains why. */
export function mistake(ctx: Ctx, text: string, at: Coord) {
  const { state, stage, labels } = ctx;
  state.mistakes += 1;
  state.torches -= 1;
  shake(stage, 0.1, 0.3);
  floatText(stage, above(at, 1.4), "✗", stage.palette.soga);
  toast(ctx, text, "bad");
  if (state.torches > 0) return;
  state.done = true;
  ctx.emit({ type: "lose", reason: `${labels.loseTorches} ${text}` });
}

/** Re-evaluate altars and the exit after anything on an altar changes. */
export function refreshAltars(ctx: Ctx, announce = true) {
  const { world, state, labels, tween } = ctx;
  const trays = filter(world.altars, { rule: "kuasa" });
  world.altars.forEach((a) => {
    const id = setId(a.items);
    const alert = a.rule === "kuasa" ? some(trays, (t) => t !== a && setId(t.items) === id) : a.items.length === 0;
    a.view.show(a.items, alert);
  });
  const open = exitOpen(world.altars);
  if (open === state.exitOpen) return;
  state.exitOpen = open;
  world.exit?.setOpen(open, tween);
  if (!open || !announce) return;
  toast(ctx, trays.length ? fill(labels.traysDone, { n: trays.length }) : labels.exitOpen, "good");
  if (world.grid.exit) burst(ctx.stage, above(world.grid.exit, 0.8), ctx.stage.palette.gold, 30);
}

export function win(ctx: Ctx) {
  const { state, spec, labels, stage } = ctx;
  state.done = true;
  burst(stage, above(state.pos, 1), stage.palette.gold, 40);
  ctx.emit({
    type: "win",
    stars: starsFor(state.moves, spec.par, state.mistakes),
    note: fill(labels.winNote, { moves: state.moves, par: spec.par, mistakes: state.mistakes }),
  });
}
