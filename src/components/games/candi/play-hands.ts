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
function offer(ctx: Ctx, altar: AltarState, index: number) {
  const { state, labels, stage } = ctx;
  const key = state.bag[index];
  if (altar.rule !== "kuasa" && altar.items.length) return toast(ctx, labels.placeFull, "info");
  const verdict =
    altar.rule === "kuasa" ? trayVerdict(altar.items, altar.set, key, altar.locked) : altarVerdict(altar.rule, altar.set, key);
  const scope = altar.rule === "kuasa" ? "tray" : verdict.ok ? `altar-${altar.rule}` : "altar";
  const text = verdictText(labels, scope, verdict, { set: altar.set, bag: state.bag, offered: key });
  if (!verdict.ok) return isMistake(verdict.why) ? mistake(ctx, text, altar) : toast(ctx, text, "info");
  altar.items = [...altar.items, key];
  setBag(ctx, without(state.bag, index));
  state.moves += 1;
  floatText(stage, above(altar, 1.5), "✓", stage.palette.sage);
  if (altar.rule !== "kuasa") toast(ctx, text, "good");
}

/**
 * Set a relic down (Space/E, keys 1–9 or a click on the bag): onto an altar,
 * back into its spring, or onto the floor on a little mat.
 */
export function act(ctx: Ctx, index?: number) {
  const { state, world, labels, stage } = ctx;
  if (state.done || state.busy) return;
  const slot = index ?? state.bag.length - 1;
  const key = state.bag[slot];
  if (key === undefined) return toast(ctx, labels.nothingToDrop, "info");
  const spring = world.springAt(state.pos);
  match({ altar: world.altarAt(state.pos), home: spring === key, busyTile: Boolean(world.floorAt(state.pos) || spring) })
    .with({ altar: P.nonNullable }, ({ altar }) => offer(ctx, altar, slot))
    .with({ home: true }, () => {
      setBag(ctx, without(state.bag, slot));
      state.moves += 1;
      floatText(stage, above(state.pos, 1.9), `− ${itemName(labels, key)}`, stage.palette.inkSoft);
    })
    .with({ busyTile: true }, () => toast(ctx, labels.placeFull, "info"))
    .otherwise(() => {
      setBag(ctx, without(state.bag, slot));
      world.putFloor(state.pos, key, true);
      state.moves += 1;
    });
  refreshAltars(ctx);
  if (!state.done) emitHud(ctx);
}

/** Take back (Q): the last relic on the altar/tray underfoot, or a floor item. */
export function take(ctx: Ctx) {
  const { state, world, labels } = ctx;
  if (state.done || state.busy) return;
  const altar = world.altarAt(state.pos);
  const onAltar = last(altar?.items ?? []);
  const floorItem = world.floorAt(state.pos);
  const lift = (key: ItemKey, remove: () => void) => {
    if (includes(state.bag, key)) return gain(ctx, key, state.pos);
    remove();
    gain(ctx, key, state.pos);
    state.moves += 1;
  };
  match({ altar, onAltar, floorItem })
    .with({ altar: { locked: true }, onAltar: P.string }, () => toast(ctx, labels["no.tray.locked"], "info"))
    .with({ altar: P.nonNullable, onAltar: P.string }, ({ altar: a, onAltar: key }) =>
      lift(key, () => {
        a.items = a.items.slice(0, -1);
      })
    )
    .with({ floorItem: P.nonNullable }, ({ floorItem: f }) => lift(f.key, () => world.takeFloor(state.pos)))
    .otherwise(() => toast(ctx, labels.nothingToTake, "info"));
  refreshAltars(ctx);
  emitHud(ctx);
}
