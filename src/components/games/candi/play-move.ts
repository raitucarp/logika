import { includes } from "lodash-es";
import { burst, floatText } from "../engine";
import { gateVerdict } from "./rules";
import { fill, itemName, verdictText } from "./text";
import { above, emitHud, mistake, setBag, toast, win, type Ctx } from "./play-core";
import type { Coord, ItemKey } from "./types";
import type { GateState } from "./world";

/** Can the pilgrim stand here right now? (Closed gates must be tested first.) */
export const canStand = (ctx: Ctx, c: Coord) => {
  const gate = ctx.world.gateAt(c);
  return !ctx.world.grid.isSolid(c) && (!gate || gate.open);
};

/** Put a relic into the bag unless the bag already holds it (sets have no twins). */
export function gain(ctx: Ctx, key: ItemKey, at: Coord) {
  const { stage, labels, state } = ctx;
  if (includes(state.bag, key)) {
    floatText(stage, above(at, 1.9), fill(labels.alreadyHave, { x: itemName(labels, key) }), stage.palette.inkSoft);
    return false;
  }
  setBag(ctx, [...state.bag, key]);
  floatText(stage, above(at, 1.9), `+ ${itemName(labels, key)}`, stage.palette.sage);
  return true;
}

/** Test the bag against a closed gate; open it or explain the refusal. */
async function passGate(ctx: Ctx, gate: GateState) {
  const { state, labels, stage, tween, avatar } = ctx;
  const verdict = gateVerdict(gate.rule, state.bag, gate.set);
  const text = verdictText(labels, gate.rule, verdict, { set: gate.set, bag: state.bag });
  if (!verdict.ok) {
    gate.view.bump();
    await avatar.nudge(gate);
    mistake(ctx, text, gate);
    return false;
  }
  gate.open = true;
  toast(ctx, text, "good");
  floatText(stage, above(gate, 2.2), "✓", stage.palette.sage);
  burst(stage, above(gate, 1.3), stage.palette.gold, 18);
  await gate.view.open(tween);
  return true;
}

/** Things that happen on arrival: pick up relics, draw from springs, exit. */
function arrive(ctx: Ctx) {
  const { world, state, labels } = ctx;
  const c = state.pos;
  const item = world.floorAt(c);
  if (item && !item.dropped && !includes(state.bag, item.key)) world.takeFloor(c);
  if (item && !item.dropped) gain(ctx, item.key, c);
  const spring = world.springAt(c);
  if (spring) gain(ctx, spring, c);
  if (world.grid.at(c) !== "X") return;
  if (state.exitOpen) win(ctx);
  else toast(ctx, labels.exitClosed, "info");
}

/** One step onto an adjacent tile. Resolves `true` if the pilgrim moved. */
export async function tryStep(ctx: Ctx, target: Coord): Promise<boolean> {
  const { state, world, avatar } = ctx;
  if (state.done || state.busy || world.grid.isSolid(target)) return false;
  const gate = world.gateAt(target);
  state.busy = true;
  const passed = !gate || gate.open || (await passGate(ctx, gate));
  if (passed && !state.done) {
    state.moves += 1;
    await avatar.move(target);
    state.pos = target;
    arrive(ctx);
  }
  state.busy = false;
  if (!state.done || passed) emitHud(ctx);
  return passed && !state.done;
}
