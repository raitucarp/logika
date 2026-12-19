import { last } from "lodash-es";
import { match } from "ts-pattern";
import { createAnswers } from "./answers";
import type { Boarding } from "./boarding";
import type { Flow } from "./flow";
import type { KeyId } from "./keypad";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { callCount, fill } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Answers during the race (and the keypad during boarding). "Who sits
 * there?" is answered on the bank or typed as "suku,urutan" (or Kosong),
 * "which seat?" with typed digits; the helpers do the halving work. Wrong
 * answers are explained by halving, by the shift of codes, or by the empty
 * seats of the two-three rule.
 */
export function createCalls(spec: Spec, labels: Labels, state: SessionState, flow: Flow, scene: Scene, boarding: Boarding) {
  const { layer } = scene;
  const { cellIdleBoard, cellIdleWho, emptyTyped, typePair, toolIdle, halfCodeFirst, halfOdd, thirdNo, plusNotCode, plusDone, commaIdle } = labels;
  const { toast, idle, sync } = flow;
  const { answerWho, answerNumber } = createAnswers(spec, labels, state, flow, scene);
  const pickCell = (id: string) => {
    if (!idle()) return;
    const call = flow.call();
    if (state.phase === "naik" || !call) return toast(cellIdleBoard, "info");
    if (call.who !== undefined) return toast(cellIdleWho, "info");
    answerWho(call, id);
  };

  /** Digits are typed while a rower boards or a call is open; a comma only for "suku,urutan". */
  const typing = () => state.phase === "naik" || flow.call() !== undefined;

  const submit = () => {
    const call = flow.call();
    if (!state.typed) return toast(emptyTyped, "info");
    if (state.phase === "naik") return boarding.seatAt(Number(state.typed));
    if (call?.who !== undefined) return answerNumber(call, Number(state.typed));
    const pair = /^(\d+),(\d+)$/.exec(state.typed);
    if (!call || !pair) return toast(typePair, "info");
    state.typed = "";
    answerWho(call, `${Number(pair[1])},${Number(pair[2])}`);
  };

  /** The helper keys: halve, divide by 3, add 1 (a code becomes a seat), "empty seat". */
  const tool = (id: "half" | "third" | "plus" | "empty") => {
    const call = flow.call();
    if (!call || call.at === undefined) return toast(toolIdle, "info");
    const v = last(state.work) ?? call.at;
    const isCode = callCount(call) === "kode" && state.work.length === 1;
    const push = (n: number) => {
      state.work = [...state.work, n];
      sync();
    };
    const say = (text: string) => toast(fill(text, { v }), "info");
    match(id)
      .with("empty", () => answerWho(call, "kosong"))
      .with("half", () => match(isCode)
        .when(() => isCode, () => say(halfCodeFirst))
        .when(() => v % 2, () => say(halfOdd))
        .otherwise(() => push(v / 2)))
      .with("third", () => match(isCode)
        .when(() => isCode, () => say(halfCodeFirst))
        .when(() => v % 3, () => say(thirdNo))
        .otherwise(() => push(v / 3)))
      .with("plus", () => match(call)
        .when(() => callCount(call) !== "kode", () => say(plusNotCode))
        .when(() => isCode, () => push(v + 1))
        .otherwise(() => say(plusDone)))
      .exhaustive();
  };

  const type = (d: string) => {
    const hasComma = d === ",";
    if (hasComma && (flow.call()?.at === undefined || state.typed.includes(","))) return toast(commaIdle, "info");
    state.typed = (state.typed === "0" && !hasComma ? d : `${state.typed}${d}`).slice(0, 7);
    sync();
  };

  const key = (id: KeyId) => {
    const pad = layer.keypad?.byId.get(id);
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
