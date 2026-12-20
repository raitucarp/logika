import { includes } from "lodash-es";
import { burst, floatText } from "../engine";
import { gateVerdict } from "./rules";
import { fill, itemName, verdictText } from "./text";
import { above, emitHud, mistake, setBag, toast, win, type Context } from "./play-core";
import type { Coordinate, ItemKey } from "./types";
import type { GateState } from "./world";

/** Can the pilgrim stand here right now? (Closed gates must be tested first.) */
export const canStand = ({ world }: Context, coordinate: Coordinate) => {
  const gate = world.gateAt(coordinate);
  return !world.grid.isSolid(coordinate) && (!gate || gate.isOpen);
};

/** Put a relic into the bag unless the bag already holds it (sets have no twins). */
export function gain(context: Context, key: ItemKey, at: Coordinate) {
  const { stage, labels, state } = context;
  if (includes(state.bag, key)) {
    floatText(stage, above(at, 1.9), fill(labels.alreadyHave, { x: itemName(labels, key) }), stage.palette.inkSoft);
    return false;
  }
  setBag(context, [...state.bag, key]);
  floatText(stage, above(at, 1.9), `+ ${itemName(labels, key)}`, stage.palette.sage);
  return true;
}

/** Test the bag against a closed gate; open it or explain the refusal. */
async function passGate(context: Context, gate: GateState) {
  const { rule, set } = gate;
  const { state, labels, stage, tween, avatar } = context;
  const verdict = gateVerdict(rule, state.bag, set);
  const text = verdictText(labels, rule, verdict, { set, bag: state.bag });
  if (!verdict.isOk) {
    gate.view.bump();
    await avatar.nudge(gate);
    mistake(context, text, gate);
    return false;
  }
  gate.isOpen = true;
  toast(context, text, "good");
  floatText(stage, above(gate, 2.2), "✓", stage.palette.sage);
  burst(stage, above(gate, 1.3), stage.palette.gold, 18);
  await gate.view.open(tween);
  return true;
}

/** Things that happen on arrival: pick up relics, draw from springs, exit. */
function arrive(context: Context) {
  const { world, state, labels } = context;
  const { position } = state;
  const item = world.floorAt(position);
  if (item && !item.isDropped && !includes(state.bag, item.key)) world.takeFloor(position);
  if (item && !item.isDropped) gain(context, item.key, position);
  const spring = world.springAt(position);
  if (spring) gain(context, spring, position);
  if (world.grid.at(position) !== "X") return;
  if (state.isExitOpen) win(context);
  else toast(context, labels.exitClosed, "info");
}

/** One step onto an adjacent tile. Resolves `true` if the pilgrim moved. */
export async function tryStep(context: Context, target: Coordinate): Promise<boolean> {
  const { state, world, avatar } = context;
  if (state.isDone || state.isBusy || world.grid.isSolid(target)) return false;
  const gate = world.gateAt(target);
  state.isBusy = true;
  const hasPassed = !gate || gate.isOpen || (await passGate(context, gate));
  if (hasPassed && !state.isDone) {
    state.moves += 1;
    await avatar.move(target);
    state.position = target;
    arrive(context);
  }
  state.isBusy = false;
  if (!state.isDone || hasPassed) emitHud(context);
  return hasPassed && !state.isDone;
}
