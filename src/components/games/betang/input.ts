import { P, match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Answer } from "./answer";
import type { Edit } from "./edit";
import type { Flow } from "./flow";
import type { Notes } from "./notes";
import type { Run } from "./run";
import { sameTarget, type Target } from "./state";
import { constant } from "lodash-es";
import type { GuardedAction } from "../engine/types";
import type { WhenWithOptionIndexInput, WhenWithSlotInput, WhenWithTileInput } from "./input-types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => {
  action();
  return true;
};

/**
 * Maps pointer and keyboard input to the actions. Keys: 1–9 place a piece
 * (or pick an answer: 1–3 for a question, 1 Sah and 2 Tidak sah for a
 * proposal), Enter runs, Backspace lifts the last piece, Delete clears the
 * program, the left and right arrows change the start door.
 */
export function createInput(stage: IsometricStage, flow: Flow, edit: Edit, run: Run, answer: Answer, notes: Notes) {
  const { noteFor } = notes;
  const { judge, pick } = answer;
  const { add, removeAt, cycleStart, clear, removeLast } = edit;
  const { state, scene, toast, labels, synchronizeHover, note } = flow;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const userData = stage.pick(clientX, clientY)?.userData;
    if (!userData) return null;
    const door = typeof userData.doorSlot === "number" ? scene.doors.doorOf(userData.doorSlot) : null;
    if (door !== null) return { door };
    return {
      tile: userData.tile,
      slot: userData.slot,
      start: userData.start,
      button: userData.button,
      optionIndex: userData.optionIndex,
      chip: userData.chip,
      stair: userData.stair,
    };
  };

  const tap = (target: Target | null) => {
    if (state.isDone || !target) return;
    if (state.isBusy) return toast(labels.noteBusy, "info");
    const whenWithTile = ({ tile }: WhenWithTileInput) => add(tile);
    const whenWithSlot = ({ slot }: WhenWithSlotInput) => removeAt(slot);
    const whenStart = () => cycleStart(1);
    const whenButtonRun = () => void run.run();
    const whenClear = () => clear();
    const whenValid = () => judge(true);
    const whenInvalid = () => judge(false);
    const whenWithOptionIndex = ({ optionIndex }: WhenWithOptionIndexInput) => pick(optionIndex);
    const otherwiseShowNote = () => {
      const text = noteFor(target);
      if (text) toast(text, "info");
    };
    match(target)
      .with({ tile: P.string }, whenWithTile)
      .with({ slot: P.number }, whenWithSlot)
      .with({ start: true }, whenStart)
      .with({ button: "run" }, whenButtonRun)
      .with({ button: "clear" }, whenClear)
      .with({ button: "valid" }, whenValid)
      .with({ button: "invalid" }, whenInvalid)
      .with({ optionIndex: P.number }, whenWithOptionIndex)
      .otherwise(otherwiseShowNote);
  };

  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    state.hover = target;
    synchronizeHover();
    const text = target && !state.isBusy && !state.isDone ? noteFor(target) : null;
    if (text) note(text);
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => hoverAt(target);
    const whenDown = () => tap(target);
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  const onKey = (key: string): boolean => {
    if (state.isDone) return false;
    const digit = /^[1-9]$/.test(key) ? Number(key) - 1 : -1;
    const round = flow.round();
    const whenEdit = () => {
      const whenDigitAboveZero = () => {
        const addDigitTile = () => add(flow.program()?.tiles[digit]?.id ?? "");
        return handled(addDigitTile);
      };
      const whenEnter = () => {
        const runProgramNow = () => void run.run();
        return handled(runProgramNow);
      };
      const whenBackspace = () => handled(removeLast);
      const whenDelete = () => handled(clear);
      const whenArrowRight = () => {
        const cycleStartForward = () => cycleStart(1);
        return handled(cycleStartForward);
      };
      const whenArrowLeft = () => {
        const cycleStartBackward = () => cycleStart(-1);
        return handled(cycleStartBackward);
      };
      return match(key)
        .when(constant(digit >= 0), whenDigitAboveZero)
        .with("Enter", whenEnter)
        .with("Backspace", whenBackspace)
        .with("Delete", whenDelete)
        .with("ArrowRight", whenArrowRight)
        .with("ArrowLeft", whenArrowLeft)
        .otherwise(constant(false));
    };
    const whenAsk = () => {
      const pickDigitOption = () => pick(digit);
      return digit >= 0 ? handled(pickDigitOption) : false;
    };
    const whenJudge = () => {
      const judgeByDigit = () => judge(digit === 0);
      return round.kind === "judge" && (digit === 0 || digit === 1) ? handled(judgeByDigit) : false;
    };
    return match(state.phase)
      .with("edit", whenEdit)
      .with("ask", whenAsk)
      .with("judge", whenJudge)
      .with("run", constant(false))
      .exhaustive();
  };

  return { onPointer, onKey };
}
