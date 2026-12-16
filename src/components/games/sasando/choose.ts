import { includes, map, without } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { allAbove, lowestLeft, mixHits, signOf, type SignClass } from "./rules";
import { limitOf, sameNote } from "./seq";
import type { SessionState } from "./state";
import { fill, numOf, strById } from "./text";
import type { Labels, MixStep, OrderStep, PairStep, SignStep } from "./types";

/**
 * Actions of the steps about whole strings. Choosing a string only shows it
 * (free to explore); a mistake is counted when a pairing, a mix, a sign or
 * an order is committed and the notes say otherwise.
 */
export function createChoosing(labels: Labels, state: SessionState, flow: Flow) {
  const pair = (s: PairStep, id: string) => {
    const [side, key] = id.split(":");
    if (id === "join") return join(s);
    if (includes(state.settled, key)) return flow.toast(labels.alreadyDone, "info");
    Object.assign(state, side === "L" ? { left: key } : { right: key });
    flow.sync();
  };

  const join = (s: PairStep) => {
    const l = strById(s, state.left);
    const r = strById(s, state.right);
    if (!l || !r) return flow.toast(labels.pickBoth, "info");
    const vars = { l: l.name, r: r.name, nl: l.note, nr: r.note };
    if (!sameNote(limitOf(l.seq), limitOf(r.seq))) return flow.mistake(fill(labels.pairWrong, vars), null);
    Object.assign(state, { settled: [...state.settled, l.id, r.id], left: null, right: null });
    const text = fill(l.first || r.first ? labels.pairFirst : labels.pairRight, vars);
    if (state.settled.length < 2 * Math.min(s.left.length, s.right.length)) return flow.good(null, text);
    void flow.finish(`${text} ${labels.pairDone}`, null);
  };

  const mix = (s: MixStep, id: string) => {
    if (id !== "listen") {
      const key = id.slice(2);
      const picks = includes(state.picks, key) ? without(state.picks, key) : [...state.picks, key].slice(-2);
      Object.assign(state, { picks });
      return flow.sync();
    }
    const [x, y] = map(state.picks, (k) => strById(s, k));
    if (!x || !y) return flow.toast(labels.pickTwo, "info");
    const op = s.op === "add" ? labels.opAdd : labels.opMul;
    const vars = { x: x.name, y: y.name, nx: x.note, ny: y.note, op, t: numOf(labels, s.target) };
    if (!mixHits(s, x, y)) return flow.mistake(fill(labels.mixWrong, vars), null);
    void flow.finish(fill(s.why, vars), null);
  };

  const sign = (s: SignStep, said: SignClass) => {
    const cur = s.strings[state.settled.length];
    if (!cur) return;
    const truth = signOf(cur);
    const vars = { name: cur.name, note: cur.note };
    if (said !== truth) {
      const trap = said === "pos" && truth === "zero" && allAbove(cur, s.turns);
      return flow.mistake(fill(trap ? labels.signTrap : labels.signWrong[truth], vars), null);
    }
    state.settled = [...state.settled, cur.id];
    const text = fill(labels.signRight[truth], vars);
    if (state.settled.length < s.strings.length) return flow.good(null, text);
    void flow.finish(`${text} ${labels.signDone}`, null);
  };

  const order = (s: OrderStep, id: string) => {
    const pick = strById(s, id.slice(2));
    if (!pick) return;
    if (includes(state.settled, pick.id)) return flow.toast(labels.alreadyDone, "info");
    const low = lowestLeft(s.strings, state.settled);
    if (low && low.id !== pick.id) return flow.mistake(fill(labels.orderWrong, { x: pick.name, y: low.name, nx: pick.note, ny: low.note }), null);
    state.settled = [...state.settled, pick.id];
    const text = fill(labels.orderRight, { name: pick.name, note: pick.note });
    if (state.settled.length < s.strings.length) return flow.good(null, text);
    void flow.finish(fill(labels.orderDone, { list: map(state.settled, (k) => strById(s, k)?.name).join(labels.orderSep) }), null);
  };

  const press = (id: string) => {
    if (!flow.idle()) return;
    match(flow.step())
      .with({ kind: "pair" }, (s) => pair(s, id))
      .with({ kind: "mix" }, (s) => mix(s, id))
      .with({ kind: "sign" }, (s) => (id === "pos" || id === "zero" || id === "neg" ? sign(s, id) : undefined))
      .with({ kind: "order" }, (s) => order(s, id))
      .otherwise(() => undefined);
  };

  return { press };
}

export type Choosing = ReturnType<typeof createChoosing>;
