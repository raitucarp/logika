import { last } from "lodash-es";
import { match } from "ts-pattern";
import { pageTo, slotOf, type Boarding } from "./boarding";
import type { Flow } from "./flow";
import type { KeyId } from "./keypad";
import { judgeNumber, judgeWho, oddOf, parse, rowerAt, seatOf, toSeat } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { callCount, callRule, fill, pairText, whyNumber, whyWho } from "./text";
import type { Call, Labels, Spec } from "./types";

/**
 * Answers during the race (and the keypad during boarding). "Who sits
 * there?" is answered on the bank or typed as "suku,urutan" (or Kosong),
 * "which seat?" with typed digits; the helpers do the halving work. Wrong
 * answers are explained by halving, by the shift of codes, or by the empty
 * seats of the two-three rule.
 */
export function createCalls(spec: Spec, labels: Labels, state: SessionState, flow: Flow, scene: Scene, boarding: Boarding) {
  const { toast, mistake, idle, sync } = flow;
  const keyAt = (id: KeyId) => scene.where({ key: id });
  const seatSpot = (seat: number) => {
    const slot = slotOf(state, scene, seat);
    return slot === null ? keyAt("ok") : scene.where({ slot });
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
    const empty = pick === "kosong";
    const at = (empty ? null : scene.where({ cell: pick })) ?? keyAt(empty ? "empty" : "ok");
    const bad = (text: string) => mistake(text, { seats: [], cells: empty ? [] : [pick], tone: "bad" }, at);
    const name = empty ? "" : pairText(labels, pick);
    match(judgeWho(rule, count, x, pick))
      .with("ok", () => {
        reveal(call, empty ? null : pick, s);
        void flow.answered(fill(labels.okWho, { why }), { seats: [s], cells: empty ? [] : [pick], tone: "good" }, seatSpot(s));
      })
      .with("notEmpty", () => bad(fill(rule === "lompat" ? labels.wrongNotEmptyLompat : labels.wrongNotEmpty, { s, why })))
      .with("isEmpty", () => bad(fill(labels.wrongIsEmpty, { s, why })))
      .with("shift", () => bad(fill(labels.wrongShift, { pick: name, x, s, why })))
      .with("odd", () => bad(fill(labels.wrongOdd, { o: oddOf(s), m: rowerAt(rule, s)?.[1] ?? 0, why })))
      .with("wrong", () => bad(fill(labels.wrongWho, { pick: name, why })))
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
        void flow.answered(fill(labels.okNumber, { why }), { seats: [seat], cells: [id], tone: "good" }, seatSpot(seat));
      })
      .with("shiftUp", () => bad(fill(labels.wrongShiftUp, { v, c: seat - 1 })))
      .with("shiftDown", () => bad(fill(labels.wrongShiftDown, { v, e: seat })))
      .with("wrong", () => bad(fill(labels.wrongNumber, { v, why })))
      .exhaustive();
  };

  const pickCell = (id: string) => {
    if (!idle()) return;
    const call = flow.call();
    if (state.phase === "naik" || !call) return toast(labels.cellIdleBoard, "info");
    if (call.who !== undefined) return toast(labels.cellIdleWho, "info");
    answerWho(call, id);
  };

  /** Digits are typed while a rower boards or a call is open; a comma only for "suku,urutan". */
  const typing = () => state.phase === "naik" || flow.call() !== undefined;

  const submit = () => {
    const call = flow.call();
    if (!state.typed) return toast(labels.emptyTyped, "info");
    if (state.phase === "naik") return boarding.seatAt(Number(state.typed));
    if (call?.who !== undefined) return answerNumber(call, Number(state.typed));
    const pair = /^(\d+),(\d+)$/.exec(state.typed);
    if (!call || !pair) return toast(labels.typePair, "info");
    state.typed = "";
    answerWho(call, `${Number(pair[1])},${Number(pair[2])}`);
  };

  /** The helper keys: halve, divide by 3, add 1 (a code becomes a seat), "empty seat". */
  const tool = (id: "half" | "third" | "plus" | "empty") => {
    const call = flow.call();
    if (!call || call.at === undefined) return toast(labels.toolIdle, "info");
    const v = last(state.work) ?? call.at;
    const code = callCount(call) === "kode" && state.work.length === 1;
    const push = (n: number) => {
      state.work = [...state.work, n];
      sync();
    };
    const say = (t: string) => toast(fill(t, { v }), "info");
    match(id)
      .with("empty", () => answerWho(call, "kosong"))
      .with("half", () => (code ? say(labels.halfCodeFirst) : v % 2 ? say(labels.halfOdd) : push(v / 2)))
      .with("third", () => (code ? say(labels.halfCodeFirst) : v % 3 ? say(labels.thirdNo) : push(v / 3)))
      .with("plus", () => (callCount(call) !== "kode" ? say(labels.plusNotCode) : code ? push(v + 1) : say(labels.plusDone)))
      .exhaustive();
  };

  const type = (d: string) => {
    const comma = d === ",";
    if (comma && (flow.call()?.at === undefined || state.typed.includes(","))) return toast(labels.commaIdle, "info");
    state.typed = (state.typed === "0" && !comma ? d : `${state.typed}${d}`).slice(0, 7);
    sync();
  };

  const key = (id: KeyId) => {
    const pad = scene.layer.keypad?.byId.get(id);
    // Keys this level (or this canvas) does not use are hidden, and so are their keyboard shortcuts.
    if (!idle() || !typing() || (pad && !pad.group.visible)) return;
    pad?.press();
    match(id)
      .with("half", "third", "plus", "empty", (t) => tool(t))
      .with("ok", () => submit())
      .with("back", () => {
        state.typed = state.typed.slice(0, -1);
        sync();
      })
      .with("comma", () => type(","))
      .with("prev", "next", () => undefined)
      .otherwise((d) => type(d));
  };

  return { pickCell, key };
}

export type Calls = ReturnType<typeof createCalls>;
