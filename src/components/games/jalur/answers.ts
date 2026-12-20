import { match } from "ts-pattern";
import { pageTo, slotOf } from "./boarding";
import type { Flow } from "./flow";
import type { KeyId } from "./keypad";
import { judgeNumber, judgeWho, oddOf, parse, rowerAt, seatOf, toSeat } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./session-types";
import { callCount, callRule, fill, pairText, whyNumber, whyWho } from "./seat-text";
import type { Call, Labels, Specification } from "./types";

/** Judges an answer to a call ("who sits there?" or "which seat?") and explains a wrong one. */
export function createAnswers(
  specification: Specification,
  labels: Labels,
  state: SessionState,
  flow: Flow,
  scene: Scene
) {
  const { where } = scene;
  const {
    okWho,
    wrongNotEmptyLompat,
    wrongNotEmpty,
    wrongIsEmpty,
    wrongShift,
    wrongOdd,
    wrongWho,
    okNumber,
    wrongShiftUp,
    wrongShiftDown,
    wrongNumber,
  } = labels;
  const { mistake, answered } = flow;
  const keyAt = (id: KeyId) => where({ key: id });
  const seatSpot = (seat: number) => {
    const slot = slotOf(state, scene, seat);
    return slot === null ? keyAt("ok") : where({ slot });
  };

  /** A right answer shows its seat: the page turns to it and, on our jalur, the pair is written down. */
  const reveal = (call: Call, id: string | null, seat: number) => {
    if (callRule(specification, call) !== specification.rule) return;
    if (id) state.cellSeat = { ...state.cellSeat, [id]: seat };
    state.known = [...state.known, seat];
    pageTo(state, scene, seat);
  };

  const answerWho = (call: Call, pick: string) => {
    const rule = callRule(specification, call);
    const count = callCount(call);
    const x = call.at ?? 0;
    const seat = toSeat(count, x);
    const why = whyWho(labels, rule, count, x);
    const isEmptyCase = pick === "kosong";
    const at = (isEmptyCase ? null : where({ cell: pick })) ?? keyAt(isEmptyCase ? "empty" : "ok");
    const bad = (text: string) => mistake(text, { seats: [], cells: isEmptyCase ? [] : [pick], tone: "bad" }, at);
    const name = isEmptyCase ? "" : pairText(labels, pick);
    const whenRowerCorrect = () => {
      reveal(call, isEmptyCase ? null : pick, seat);
      void answered(
        fill(okWho, { why }),
        { seats: [seat], cells: isEmptyCase ? [] : [pick], tone: "good" },
        seatSpot(seat)
      );
    };
    const whenNotEmpty = () => bad(fill(rule === "lompat" ? wrongNotEmptyLompat : wrongNotEmpty, { s: seat, why }));
    const whenIsEmpty = () => bad(fill(wrongIsEmpty, { s: seat, why }));
    const whenShift = () => bad(fill(wrongShift, { pick: name, x, s: seat, why }));
    const whenOdd = () => bad(fill(wrongOdd, { o: oddOf(seat), m: rowerAt(rule, seat)?.[1] ?? 0, why }));
    const whenRowerWrong = () => bad(fill(wrongWho, { pick: name, why }));
    match(judgeWho(rule, count, x, pick))
      .with("ok", whenRowerCorrect)
      .with("notEmpty", whenNotEmpty)
      .with("isEmpty", whenIsEmpty)
      .with("shift", whenShift)
      .with("odd", whenOdd)
      .with("wrong", whenRowerWrong)
      .exhaustive();
  };

  const answerNumber = (call: Call, enteredNumber: number) => {
    const rule = callRule(specification, call);
    const count = callCount(call);
    const id = call.who ?? "0,0";
    const seat = seatOf(rule, ...parse(id));
    const why = whyNumber(labels, rule, count, id);
    const bad = (text: string) => {
      state.typed = "";
      mistake(text, { seats: [], cells: [id], tone: "bad" }, keyAt("ok"));
    };
    const whenNumberCorrect = () => {
      reveal(call, id, seat);
      void answered(fill(okNumber, { why }), { seats: [seat], cells: [id], tone: "good" }, seatSpot(seat));
    };
    const whenShiftUp = () => bad(fill(wrongShiftUp, { v: enteredNumber, c: seat - 1 }));
    const whenShiftDown = () => bad(fill(wrongShiftDown, { v: enteredNumber, e: seat }));
    const whenNumberWrong = () => bad(fill(wrongNumber, { v: enteredNumber, why }));
    match(judgeNumber(rule, count, id, enteredNumber))
      .with("ok", whenNumberCorrect)
      .with("shiftUp", whenShiftUp)
      .with("shiftDown", whenShiftDown)
      .with("wrong", whenNumberWrong)
      .exhaustive();
  };

  return { answerWho, answerNumber };
}
