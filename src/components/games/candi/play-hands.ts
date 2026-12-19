import { includes, last, pullAt } from "lodash-es";
import { match, P } from "ts-pattern";
import { floatText } from "../engine";
import { altarVerdict, isMistake, trayVerdict } from "./rules";
import { itemName, verdictText } from "./text";
import { above, emitHud, mistake, refreshAltars, setBag, toast, type Ctx } from "./play-core";
import { gain } from "./play-move";
import type { ItemKey } from "./types";
import type { AltarState } from "./world";

const without = (bag: ItemKey[], index: number) => {
  const copy = [...bag];
  pullAt(copy, index);
  return copy;
};

/** Offer bag slot `index` to the altar or tray underfoot. */
function offer(context: Ctx, altar: AltarState, index: number) {
  const { rule, set, isLocked } = altar;
  const { state, labels, stage } = context;
  const key = state.bag[index];
  if (rule !== "kuasa" && altar.items.length) return toast(context, labels.placeFull, "info");
  const verdict =
    rule === "kuasa" ? trayVerdict(altar.items, set, key, isLocked) : altarVerdict(rule, set, key);
  const scope = match(rule)
    .when(() => rule === "kuasa", () => "tray")
    .when(() => verdict.isOk, () => `altar-${rule}`)
    .otherwise(() => "altar");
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
export function act(context: Ctx, index?: number) {
  const { state, world, labels, stage } = context;
  if (state.isDone || state.isBusy) return;
  const slot = index ?? state.bag.length - 1;
  const key = state.bag[slot];
  if (key === undefined) return toast(context, labels.nothingToDrop, "info");
  const spring = world.springAt(state.pos);
  match({ altar: world.altarAt(state.pos), isHome: spring === key, isBusyTile: Boolean(world.floorAt(state.pos) || spring) })
    .with({ altar: P.nonNullable }, ({ altar }) => offer(context, altar, slot))
    .with({ isHome: true }, () => {
      setBag(context, without(state.bag, slot));
      state.moves += 1;
      floatText(stage, above(state.pos, 1.9), `− ${itemName(labels, key)}`, stage.palette.inkSoft);
    })
    .with({ isBusyTile: true }, () => toast(context, labels.placeFull, "info"))
    .otherwise(() => {
      setBag(context, without(state.bag, slot));
      world.putFloor(state.pos, key, true);
      state.moves += 1;
    });
  refreshAltars(context);
  if (!state.isDone) emitHud(context);
}

/** Take back (Q): the last relic on the altar/tray underfoot, or a floor item. */
export function take(context: Ctx) {
  const { state, world, labels } = context;
  if (state.isDone || state.isBusy) return;
  const altar = world.altarAt(state.pos);
  const onAltar = last(altar?.items ?? []);
  const floorItem = world.floorAt(state.pos);
  const lift = (key: ItemKey, remove: () => void) => {
    if (includes(state.bag, key)) return gain(context, key, state.pos);
    remove();
    gain(context, key, state.pos);
    state.moves += 1;
  };
  match({ altar, onAltar, floorItem })
    .with({ altar: { isLocked: true }, onAltar: P.string }, () => toast(context, labels["no.tray.locked"], "info"))
    .with({ altar: P.nonNullable, onAltar: P.string }, ({ altar: a, onAltar: key }) =>
      lift(key, () => {
        a.items = a.items.slice(0, -1);
      })
    )
    .with({ floorItem: P.nonNullable }, ({ floorItem: f }) => lift(f.key, () => world.takeFloor(state.pos)))
    .otherwise(() => toast(context, labels.nothingToTake, "info"));
  refreshAltars(context);
  emitHud(context);
}
