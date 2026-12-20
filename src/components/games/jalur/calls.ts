import { constant, last } from "lodash-es";
import { match } from "ts-pattern";
import { createAnswers } from "./answers";
import type { Boarding } from "./boarding";
import type { Flow } from "./flow";
import type { KeyId } from "./keypad";
import type { Scene } from "./scene";
import type { SessionState } from "./session-types";
import { callCount, fill } from "./seat-text";
import type { Labels, Specification } from "./types";
import type { ToolId, ToolIdChoice } from "./calls-types";

/**
 * Answers during the race (and the keypad during boarding). "Who sits
 * there?" is answered on the bank or typed as "suku,urutan" (or Kosong),
 * "which seat?" with typed digits; the helpers do the halving work. Wrong
 * answers are explained by halving, by the shift of codes, or by the empty
 * seats of the two-three rule.
 */
export function createCalls(
  specification: Specification,
  labels: Labels,
  state: SessionState,
  flow: Flow,
  scene: Scene,
  boarding: Boarding
) {
  const { layer } = scene;
  const {
    cellIdleBoard,
    cellIdleWho,
    emptyTyped,
    typePair,
    toolIdle,
    halfCodeFirst,
    halfOdd,
    thirdNo,
    plusNotCode,
    plusDone,
    commaIdle,
  } = labels;
  const { toast, idle, synchronize } = flow;
  const { answerWho, answerNumber } = createAnswers(specification, labels, state, flow, scene);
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
  const tool = (id: ToolIdChoice) => {
    const call = flow.call();
    if (!call || call.at === undefined) return toast(toolIdle, "info");
    const currentNumber = last(state.work) ?? call.at;
    const isCode = callCount(call) === "kode" && state.work.length === 1;
    const push = (nextNumber: number) => {
      state.work = [...state.work, nextNumber];
      synchronize();
    };
    const say = (text: string) => toast(fill(text, { v: currentNumber }), "info");
    const whenEmpty = () => answerWho(call, "kosong");
    const whenHalf = () => {
      const whenHalvingCode = () => say(halfCodeFirst);
      const whenHalvingOdd = () => say(halfOdd);
      const otherwiseHalve = () => push(currentNumber / 2);
      return match(isCode)
        .when(constant(isCode), whenHalvingCode)
        .when(constant(currentNumber % 2), whenHalvingOdd)
        .otherwise(otherwiseHalve);
    };
    const whenThird = () => {
      const whenHalvingCode = () => say(halfCodeFirst);
      const whenNotDivisible = () => say(thirdNo);
      const otherwiseDivideByThree = () => push(currentNumber / 3);
      return match(isCode)
        .when(constant(isCode), whenHalvingCode)
        .when(constant(currentNumber % 3), whenNotDivisible)
        .otherwise(otherwiseDivideByThree);
    };
    const whenPlus = () => {
      const isNotKode = () => callCount(call) !== "kode";
      const whenNotKode = () => say(plusNotCode);
      const whenAddingToCode = () => push(currentNumber + 1);
      const otherwisePlusDone = () => say(plusDone);
      return match(call)
        .when(isNotKode, whenNotKode)
        .when(constant(isCode), whenAddingToCode)
        .otherwise(otherwisePlusDone);
    };
    match(id)
      .with("empty", whenEmpty)
      .with("half", whenHalf)
      .with("third", whenThird)
      .with("plus", whenPlus)
      .exhaustive();
  };

  const type = (character: string) => {
    const hasComma = character === ",";
    if (hasComma && (flow.call()?.at === undefined || state.typed.includes(","))) return toast(commaIdle, "info");
    state.typed = (state.typed === "0" && !hasComma ? character : `${state.typed}${character}`).slice(0, 7);
    synchronize();
  };

  const key = (id: KeyId) => {
    const pad = layer.keypad?.byId.get(id);
    // Keys this level (or this canvas) does not use are hidden, and so are their keyboard shortcuts.
    if (!idle() || !typing() || (pad && !pad.group.visible)) return;
    pad?.press();
    const whenHalfOrThirdOrPlus = (toolId: ToolId) => tool(toolId);
    const whenOk = () => submit();
    const whenBack = () => {
      state.typed = state.typed.slice(0, -1);
      synchronize();
    };
    const whenComma = () => type(",");
    const otherwiseTypeDigit = (digit: `${number}`) => type(digit);
    match(id)
      .with("half", "third", "plus", "empty", whenHalfOrThirdOrPlus)
      .with("ok", whenOk)
      .with("back", whenBack)
      .with("comma", whenComma)
      .with("prev", "next", constant(undefined))
      .otherwise(otherwiseTypeDigit);
  };

  return { pickCell, key };
}

export type Calls = ReturnType<typeof createCalls>;
