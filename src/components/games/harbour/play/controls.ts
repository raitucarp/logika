import { constant, filter, find, findIndex, sortBy } from "lodash-es";
import { match, P } from "ts-pattern";
import type { StepDirection } from "../../engine/types";
import { fill, hostOf } from "../../dermaga/rules";
import { callNext } from "./belt";
import { deliver, giveBack, join } from "./delivery";
import { depotsOf, isBusy } from "./harbour-state";
import type { HarbourCrate, HarbourRules, HarbourState, Transition } from "./harbour-types";
import { announce, change, settle, toast, withHud } from "./outcome";

/**
 * The harbour master's controls. Pointer: a crate, then a warehouse (or the boat). Keys: arrows choose a crate, 1–9 a
 * warehouse, 0 or K the boat, Space calls the next crate, Esc lets go.
 */

interface PressedWarehouse {
  readonly crate: HarbourCrate | undefined;
  readonly canJoin: boolean;
  readonly picked: number | null;
}

/** The chosen crate, unless it is still hopping on or bouncing back. */
export function chosenCrate({ crates, selected, now }: HarbourState) {
  const isChosen = (crate: HarbourCrate) => crate.id === selected && !isBusy(crate, now);
  return find(crates, isChosen);
}

/** The opening of a level: the chips, then the level's tip if it has one. */
export function begin(rules: HarbourRules, state: HarbourState): Transition {
  const { hint } = rules.specification;
  const opened = withHud(rules, settle(state));
  return hint ? announce(opened, toast(hint, "info")) : opened;
}

export const select = (rules: HarbourRules, state: HarbourState, id: number | null) =>
  withHud(rules, change(settle(state), { selected: id, picked: null }));

/** A crate clicked: chosen, or let go when it already was. */
export const pressCrate = (rules: HarbourRules, state: HarbourState, id: number) =>
  select(rules, state, state.selected === id ? null : id);

/** Anything else clicked lets the crate go. */
export const pressNothing = (rules: HarbourRules, state: HarbourState) => select(rules, state, null);

/** A warehouse: the chosen crate goes in; with none chosen, join levels pick two twins to join. */
export function pressWarehouse(rules: HarbourRules, state: HarbourState, index: number): Transition {
  const crate = chosenCrate(state);
  const host = hostOf(depotsOf(rules, state), index);
  const { labels } = rules;
  const whenCrate = ({ crate: chosen }: PressedWarehouse) =>
    chosen ? deliver(rules, state, chosen, host) : settle(state);
  const whenNoJoins = () => announce(settle(state), toast(labels.pickCrateFirst, "info"));
  const whenFirstPick = () =>
    announce(change(settle(state), { picked: host }), toast(fill(labels.pickDepot, { n: host + 1 }), "info"));
  const whenSamePick = () => change(settle(state), { picked: null });
  const whenSecondPick = ({ picked }: PressedWarehouse) =>
    join(rules, { ...state, picked: null }, picked ?? host, host);
  return match<PressedWarehouse, Transition>({
    crate,
    canJoin: Boolean(rules.specification.merge),
    picked: state.picked,
  })
    .with({ crate: P.nonNullable }, whenCrate)
    .with({ canJoin: false }, whenNoJoins)
    .with({ picked: P.nullish }, whenFirstPick)
    .with({ picked: host }, whenSamePick)
    .otherwise(whenSecondPick);
}

/** The boat takes the chosen crate back, or with none chosen unloads the next one. */
export function pressBoat(rules: HarbourRules, state: HarbourState): Transition {
  const crate = chosenCrate(state);
  return crate ? giveBack(rules, state, crate) : callNext(rules, state);
}

const frontFirst = ({ x }: HarbourCrate) => -x;

/** Steps through the crates from the front of the belt backwards. */
export function cycle(rules: HarbourRules, state: HarbourState, direction: StepDirection): Transition {
  const isFree = (crate: HarbourCrate) => !isBusy(crate, state.now);
  const order = sortBy(filter(state.crates, isFree), frontFirst);
  if (order.length === 0) return settle(state);
  const isChosen = ({ id }: HarbourCrate) => id === state.selected;
  const at = findIndex(order, isChosen);
  const next = at < 0 ? 0 : (at + direction + order.length) % order.length;
  return select(rules, state, order[next].id);
}

const isWarehouseDigit = (count: number) => (key: string) => /^[1-9]$/.test(key) && Number(key) <= count;

/** A key while playing; null when the key means nothing here, so the page may use it. */
export function pressKey(rules: HarbourRules, state: HarbourState, key: string): Transition | null {
  if (state.isOver) return null;
  const forward = () => cycle(rules, state, 1);
  const backward = () => cycle(rules, state, -1);
  const toBoat = () => pressBoat(rules, state);
  const nextCrate = () => callNext(rules, state);
  const letGo = () => select(rules, state, null);
  const toWarehouse = (digit: string) => pressWarehouse(rules, state, Number(digit) - 1);
  return match<string, Transition | null>(key)
    .with("ArrowRight", "ArrowDown", forward)
    .with("ArrowLeft", "ArrowUp", backward)
    .with("0", "k", "K", toBoat)
    .with(" ", nextCrate)
    .with("Escape", letGo)
    .when(isWarehouseDigit(rules.warehouses.length), toWarehouse)
    .otherwise(constant(null));
}
