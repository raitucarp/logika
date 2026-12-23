import { find, head, map } from "lodash-es";
import { equalDepots, fill, hostOf, mismatch, nameOf, praiseKey, rosterText, sameSet } from "../../dermaga/rules";
import type { DepotLike } from "../../dermaga/rules";
import { depart } from "./belt";
import { depotsOf } from "./harbour-state";
import { TIMING } from "./harbour-types";
import type { Destination, HarbourCrate, HarbourRules, HarbourState, Transition } from "./harbour-types";
import { announce, change, checkEnd, mark, mistake, settle, toast, withHud } from "./outcome";

/** A copy of the list with one entry replaced. */
function replaceAt<Value>(values: readonly Value[], index: number, value: Value): Value[] {
  const pick = (current: Value, at: number) => (at === index ? value : current);
  return map(values, pick);
}

const crateText = ({ labels }: HarbourRules, { items }: HarbourCrate) => rosterText(items, labels, labels.emptyCrate);

/** The crate lurches toward a wrong target and bounces back onto the belt where it was. */
const bumpToward = (state: HarbourState, crate: HarbourCrate, destination: Destination): HarbourState => {
  const bumped = { ...crate, busyUntil: state.now + TIMING.bump, bump: { destination, at: state.now } };
  const swap = (candidate: HarbourCrate) => (candidate === crate ? bumped : candidate);
  return { ...state, crates: map(state.crates, swap) };
};

/** Into a warehouse: allowed only when both sets have exactly the same elements. */
export function deliver(rules: HarbourRules, state: HarbourState, crate: HarbourCrate, index: number): Transition {
  const { labels, warehouses } = rules;
  const depots = depotsOf(rules, state);
  const warehouse = warehouses[hostOf(depots, index)];
  const place: Destination = { kind: "warehouse", index: warehouse.index };
  const chosen = { ...state, selected: null };
  if (!sameSet(crate.items, warehouse.set)) {
    const why = mismatch(crate.items, warehouse.set);
    const template = why.kind === "extra" ? labels.wrongExtra : labels.wrongMissing;
    const text = fill(template, { item: nameOf(labels)(why.item), sign: warehouse.sign });
    return mistake(rules, settle(bumpToward(chosen, crate, place)), text, place);
  }
  const isOtherWarehouse = ({ index: other }: DepotLike) => other !== warehouse.index;
  const twin = find(equalDepots(depots, crate.items), isOtherWarehouse);
  if (twin) {
    const blocked = fill(labels.blockedTwin, { a: warehouse.index + 1, b: twin.index + 1 });
    return announce(withHud(rules, settle(chosen)), toast(blocked, "info"));
  }
  const variables = {
    crate: crateText(rules, crate),
    set: rosterText(warehouse.set, labels, labels.emptySet),
    sign: warehouse.sign,
  };
  const praise = toast(
    fill(labels[praiseKey(crate.items, { ...warehouse, host: warehouse.index })], variables),
    "good"
  );
  return withHud(rules, announce(settle(depart(chosen, crate, "warehouse", warehouse.index)), praise));
}

/** Back aboard: right only when no warehouse holds exactly the crate's set. */
export function giveBack(rules: HarbourRules, state: HarbourState, crate: HarbourCrate): Transition {
  const { labels } = rules;
  const chosen = { ...state, selected: null };
  const equal = head(equalDepots(depotsOf(rules, state), crate.items));
  if (equal) {
    const variables = { crate: crateText(rules, crate), n: equal.index + 1, sign: rules.warehouses[equal.index].sign };
    const bumped = settle(bumpToward(chosen, crate, { kind: "boat" }));
    return mistake(rules, bumped, fill(labels.badReturn, variables), { kind: "warehouse", index: equal.index });
  }
  const returned = toast(fill(labels.okReturn, { crate: crateText(rules, crate) }), "good");
  return withHud(rules, announce(settle(depart(chosen, crate, "boat", -1)), returned));
}

/**
 * Joins warehouse `second` into `first`: legal only when their signs pick out the same set, however differently they
 * are worded.
 */
export function join(rules: HarbourRules, state: HarbourState, first: number, second: number): Transition {
  const { labels, warehouses } = rules;
  const depots = depotsOf(rules, state);
  const host = warehouses[hostOf(depots, first)];
  const joining = warehouses[hostOf(depots, second)];
  if (host === joining) return settle(state);
  const signs = { a: host.sign, b: joining.sign };
  if (!sameSet(host.set, joining.set)) {
    const why = mismatch(joining.set, host.set);
    const text = fill(labels.mergeBad, { item: nameOf(labels)(why.item), ...signs });
    return mistake(rules, settle(state), text, { kind: "warehouse", index: joining.index });
  }
  const lines = state.signLines;
  const joinedLines = replaceAt(
    replaceAt(lines, host.index, [...lines[host.index], ...lines[joining.index]]),
    joining.index,
    []
  );
  const joined = change(settle(state), {
    hosts: replaceAt(state.hosts, joining.index, host.index),
    signLines: joinedLines,
    joinedAt: replaceAt(state.joinedAt, joining.index, state.now),
  });
  const told = announce(
    mark(joined, "join", { kind: "warehouse", index: host.index }),
    toast(fill(labels.mergeOk, signs), "good")
  );
  return checkEnd(rules, withHud(rules, told));
}
