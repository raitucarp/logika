import { match } from "ts-pattern";
import { pageTo, slotOf } from "./boarding";
import type { Flow } from "./flow";
import type { KeyId } from "./keypad";
import { judgeNumber, judgeWho, oddOf, parse, rowerAt, seatOf, toSeat } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { callCount, callRule, fill, pairText, whyNumber, whyWho } from "./text";
import type { Call, Labels, Spec } from "./types";

/** Judges an answer to a call ("who sits there?" or "which seat?") and explains a wrong one. */
export function createAnswers(spec: Spec, labels: Labels, state: SessionState, flow: Flow, scene: Scene) {
  const { where } = scene;
  const { okWho, wrongNotEmptyLompat, wrongNotEmpty, wrongIsEmpty, wrongShift, wrongOdd, wrongWho, okNumber, wrongShiftUp, wrongShiftDown, wrongNumber } = labels;
  const { mistake, answered } = flow;
  const keyAt = (id: KeyId) => where({ key: id });
  const seatSpot = (seat: number) => {
    const slot = slotOf(state, scene, seat);
    return slot === null ? keyAt("ok") : where({ slot });
  };

  /** A right answer shows its seat: the page turns to it and, on our jalur, the pair is written down. */
  const reveal = (call: Call, id: string | null, seat: number) => {
    if (callRule(spec, call) !== spec.rule) return;
    if (id) state.cellSeat = { ...state.cellSeat, [id]: seat };
    state.known = [...state.known, seat];
    pageTo(state, scene, seat);
  };

  const answerWho = (call: Call, pick: string) => {
    const rule = callRule(spec, call);
    const count = callCount(call);
    const x = call.at ?? 0;
    const s = toSeat(count, x);
    const why = whyWho(labels, rule, count, x);
    const isEmptyCase = pick === "kosong";
    const at = (isEmptyCase ? null : where({ cell: pick })) ?? keyAt(isEmptyCase ? "empty" : "ok");
    const bad = (text: string) => mistake(text, { seats: [], cells: isEmptyCase ? [] : [pick], tone: "bad" }, at);
    const name = isEmptyCase ? "" : pairText(labels, pick);
    match(judgeWho(rule, count, x, pick))
      .with("ok", () => {
        reveal(call, isEmptyCase ? null : pick, s);
        void answered(fill(okWho, { why }), { seats: [s], cells: isEmptyCase ? [] : [pick], tone: "good" }, seatSpot(s));
      })
      .with("notEmpty", () => bad(fill(rule === "lompat" ? wrongNotEmptyLompat : wrongNotEmpty, { s, why })))
      .with("isEmpty", () => bad(fill(wrongIsEmpty, { s, why })))
      .with("shift", () => bad(fill(wrongShift, { pick: name, x, s, why })))
      .with("odd", () => bad(fill(wrongOdd, { o: oddOf(s), m: rowerAt(rule, s)?.[1] ?? 0, why })))
      .with("wrong", () => bad(fill(wrongWho, { pick: name, why })))
      .exhaustive();
  };

  const answerNumber = (call: Call, v: number) => {
    const rule = callRule(spec, call);
    const count = callCount(call);
    const id = call.who ?? "0,0";
    const seat = seatOf(rule, ...parse(id));
    const why = whyNumber(labels, rule, count, id);
    const bad = (text: string) => {
      state.typed = "";
      mistake(text, { seats: [], cells: [id], tone: "bad" }, keyAt("ok"));
    };
    match(judgeNumber(rule, count, id, v))
      .with("ok", () => {
        reveal(call, id, seat);
        void answered(fill(okNumber, { why }), { seats: [seat], cells: [id], tone: "good" }, seatSpot(seat));
      })
      .with("shiftUp", () => bad(fill(wrongShiftUp, { v, c: seat - 1 })))
      .with("shiftDown", () => bad(fill(wrongShiftDown, { v, e: seat })))
      .with("wrong", () => bad(fill(wrongNumber, { v, why })))
      .exhaustive();
  };

  return { answerWho, answerNumber };
}
