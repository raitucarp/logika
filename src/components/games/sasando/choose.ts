import { constant, includes, map, without } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { allAbove, lowestLeft, mixHits, signOf, type SignClass } from "./rules";
import { limitOf, sameNote } from "./sequence";
import type { SessionState } from "./state";
import { fill, numberOf, stringById } from "./text";
import type { Labels, MixStep, OrderStep, PairStep, SignStep } from "./types";

/**
 * Actions of the steps about whole strings. Choosing a string only shows it
 * (free to explore); a mistake is counted when a pairing, a mix, a sign or
 * an order is committed and the notes say otherwise.
 */
export function createChoosing(labels: Labels, state: SessionState, flow: Flow) {
  const { toast, synchronize, mistake, good, finish, idle } = flow;
  const {
    alreadyDone,
    pickBoth,
    pairWrong,
    pairFirst,
    pairRight,
    pairDone,
    pickTwo,
    operationAdd,
    operationMultiply,
    mixWrong,
    signTrap,
    signWrong,
    signRight,
    signDone,
    orderWrong,
    orderRight,
    orderDone,
    orderSeparator,
  } = labels;
  const pair = (pairStep: PairStep, id: string) => {
    const [side, key] = id.split(":");
    if (id === "join") return join(pairStep);
    if (includes(state.settled, key)) return toast(alreadyDone, "info");
    Object.assign(state, side === "L" ? { left: key } : { right: key });
    synchronize();
  };

  const join = (pairStep: PairStep) => {
    const string = stringById(pairStep, state.left);
    const currentString = stringById(pairStep, state.right);
    if (!string || !currentString) return toast(pickBoth, "info");
    const variables = { l: string.name, r: currentString.name, nl: string.note, nr: currentString.note };
    if (!sameNote(limitOf(string.sequence), limitOf(currentString.sequence)))
      return mistake(fill(pairWrong, variables), null);
    Object.assign(state, { settled: [...state.settled, string.id, currentString.id], left: null, right: null });
    const text = fill(string.first || currentString.first ? pairFirst : pairRight, variables);
    if (state.settled.length < 2 * Math.min(pairStep.left.length, pairStep.right.length)) return good(null, text);
    void finish(`${text} ${pairDone}`, null);
  };

  const mix = (mixStep: MixStep, id: string) => {
    const { target, why } = mixStep;
    if (id !== "listen") {
      const key = id.slice(2);
      const picks = includes(state.picks, key) ? without(state.picks, key) : [...state.picks, key].slice(-2);
      Object.assign(state, { picks });
      return synchronize();
    }
    const findPickedString = (pick: string) => stringById(mixStep, pick);
    const [x, y] = map(state.picks, findPickedString);
    if (!x || !y) return toast(pickTwo, "info");
    const operation = mixStep.operation === "add" ? operationAdd : operationMultiply;
    const variables = { x: x.name, y: y.name, nx: x.note, ny: y.note, op: operation, t: numberOf(labels, target) };
    if (!mixHits(mixStep, x, y)) return mistake(fill(mixWrong, variables), null);
    void finish(fill(why, variables), null);
  };

  const sign = (signStep: SignStep, said: SignClass) => {
    const { strings } = signStep;
    const current = strings[state.settled.length];
    if (!current) return;
    const truth = signOf(current);
    const variables = { name: current.name, note: current.note };
    if (said !== truth) {
      const hasTrap = said === "pos" && truth === "zero" && allAbove(current, signStep.turns);
      return mistake(fill(hasTrap ? signTrap : signWrong[truth], variables), null);
    }
    state.settled = [...state.settled, current.id];
    const text = fill(signRight[truth], variables);
    if (state.settled.length < strings.length) return good(null, text);
    void finish(`${text} ${signDone}`, null);
  };

  const order = (orderStep: OrderStep, id: string) => {
    const { strings } = orderStep;
    const pick = stringById(orderStep, id.slice(2));
    if (!pick) return;
    if (includes(state.settled, pick.id)) return toast(alreadyDone, "info");
    const low = lowestLeft(strings, state.settled);
    if (low && low.id !== pick.id)
      return mistake(fill(orderWrong, { x: pick.name, y: low.name, nx: pick.note, ny: low.note }), null);
    state.settled = [...state.settled, pick.id];
    const text = fill(orderRight, { name: pick.name, note: pick.note });
    if (state.settled.length < strings.length) return good(null, text);
    const readStringIdName = (stringId: string) => stringById(orderStep, stringId)?.name;
    void finish(fill(orderDone, { list: map(state.settled, readStringIdName).join(orderSeparator) }), null);
  };

  const press = (id: string) => {
    if (!idle()) return;
    const whenPair = (pairStep: PairStep) => pair(pairStep, id);
    const whenMix = (mixStep: MixStep) => mix(mixStep, id);
    const whenSign = (signStep: SignStep) =>
      id === "pos" || id === "zero" || id === "neg" ? sign(signStep, id) : undefined;
    const whenOrder = (orderStep: OrderStep) => order(orderStep, id);
    match(flow.step())
      .with({ kind: "pair" }, whenPair)
      .with({ kind: "mix" }, whenMix)
      .with({ kind: "sign" }, whenSign)
      .with({ kind: "order" }, whenOrder)
      .otherwise(constant(undefined));
  };

  return { press };
}

export type Choosing = ReturnType<typeof createChoosing>;
