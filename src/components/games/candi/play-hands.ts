import { constant, includes, last, pullAt } from "lodash-es";
import { match, P } from "ts-pattern";
import { floatText } from "../engine";
import { altarVerdict, isMistake, trayVerdict } from "./rules";
import { itemName, verdictText } from "./text";
import { above, emitHud, mistake, refreshAltars, setBag, toast, type Context } from "./play-core";
import { gain } from "./play-move";
import type { ItemKey } from "./types";
import type { AltarState, FloorItem } from "./world";

interface WhenWithAltarInput {
  altar: AltarState;
}

interface WhenWithAltarAndWithOnAltarInput {
  altar: AltarState;
  onAltar: string;
}

interface WhenWithFloorItemInput {
  floorItem: FloorItem;
}

const without = (bag: ItemKey[], index: number) => {
  const copy = [...bag];
  pullAt(copy, index);
  return copy;
};

/** Offer bag slot `index` to the altar or tray underfoot. */
function offer(context: Context, altar: AltarState, index: number) {
  const { rule, set, isLocked } = altar;
  const { state, labels, stage } = context;
  const key = state.bag[index];
  if (rule !== "kuasa" && altar.items.length) return toast(context, labels.placeFull, "info");
  const verdict = rule === "kuasa" ? trayVerdict(altar.items, set, key, isLocked) : altarVerdict(rule, set, key);
  const scope = match(rule)
    .when(constant(rule === "kuasa"), constant("tray"))
    .when(constant(verdict.isOk), constant(`altar-${rule}`))
    .otherwise(constant("altar"));
  const text = verdictText(labels, scope, verdict, { set, bag: state.bag, offered: key });
  if (!verdict.isOk) return isMistake(verdict.why) ? mistake(context, text, altar) : toast(context, text, "info");
  altar.items = [...altar.items, key];
  setBag(context, without(state.bag, index));
  state.moves += 1;
  floatText(stage, above(altar, 1.5), "✓", stage.palette.sage);
  if (rule !== "kuasa") toast(context, text, "good");
}

/**
 * Set a relic down (Space/E, keys 1–9 or a click on the bag): onto an altar,
 * back into its spring, or onto the floor on a little mat.
 */
export function otherAction(context: Context, index?: number) {
  const { state, world, labels, stage } = context;
  if (state.isDone || state.isBusy) return;
  const slot = index ?? state.bag.length - 1;
  const key = state.bag[slot];
  if (key === undefined) return toast(context, labels.nothingToDrop, "info");
  const spring = world.springAt(state.position);
  const whenWithAltar = ({ altar }: WhenWithAltarInput) => offer(context, altar, slot);
  const whenHome = () => {
    setBag(context, without(state.bag, slot));
    state.moves += 1;
    floatText(stage, above(state.position, 1.9), `− ${itemName(labels, key)}`, stage.palette.inkSoft);
  };
  const whenBusyTile = () => toast(context, labels.placeFull, "info");
  const otherwisePutOnFloor = () => {
    setBag(context, without(state.bag, slot));
    world.putFloor(state.position, key, true);
    state.moves += 1;
  };
  match({
    altar: world.altarAt(state.position),
    isHome: spring === key,
    isBusyTile: Boolean(world.floorAt(state.position) || spring),
  })
    .with({ altar: P.nonNullable }, whenWithAltar)
    .with({ isHome: true }, whenHome)
    .with({ isBusyTile: true }, whenBusyTile)
    .otherwise(otherwisePutOnFloor);
  refreshAltars(context);
  if (!state.isDone) emitHud(context);
}

/** Take back (Q): the last relic on the altar/tray underfoot, or a floor item. */
export function take(context: Context) {
  const { state, world, labels } = context;
  if (state.isDone || state.isBusy) return;
  const altar = world.altarAt(state.position);
  const onAltar = last(altar?.items ?? []);
  const floorItem = world.floorAt(state.position);
  const lift = (key: ItemKey, remove: VoidFunction) => {
    if (includes(state.bag, key)) return gain(context, key, state.position);
    remove();
    gain(context, key, state.position);
    state.moves += 1;
  };
  const whenLockedAndWithOnAltar = () => toast(context, labels["no.tray.locked"], "info");
  const whenWithAltarAndWithOnAltar = ({ altar: altarState, onAltar: key }: WhenWithAltarAndWithOnAltarInput) => {
    const removeLastItem = () => {
      altarState.items = altarState.items.slice(0, -1);
    };
    return lift(key, removeLastItem);
  };
  const whenWithFloorItem = ({ floorItem: item }: WhenWithFloorItemInput) => {
    const takeFloorItem = () => world.takeFloor(state.position);
    return lift(item.key, takeFloorItem);
  };
  const otherwiseNothingToTake = () => toast(context, labels.nothingToTake, "info");
  match({ altar, onAltar, floorItem })
    .with({ altar: { isLocked: true }, onAltar: P.string }, whenLockedAndWithOnAltar)
    .with({ altar: P.nonNullable, onAltar: P.string }, whenWithAltarAndWithOnAltar)
    .with({ floorItem: P.nonNullable }, whenWithFloorItem)
    .otherwise(otherwiseNothingToTake);
  refreshAltars(context);
  emitHud(context);
}
