import { P, match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Answer } from "./answer";
import type { Edit } from "./edit";
import type { Flow } from "./flow";
import type { Notes } from "./notes";
import type { Run } from "./run";
import { sameTarget, type Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => {
  action();
  return true;
};

/**
 * Maps pointer and keyboard input to the actions. Keys: 1–9 place a piece
 * (or pick an answer: 1–3 for a question, 1 Sah and 2 Tidak sah for a
 * proposal), Enter runs, Backspace lifts the last piece, Delete clears the
 * program, the left and right arrows change the start door.
 */
export function createInput(stage: IsoStage, flow: Flow, edit: Edit, run: Run, answer: Answer, notes: Notes) {
  const { noteFor } = notes;
  const { judge, pick } = answer;
  const { add, removeAt, cycleStart, clear, removeLast } = edit;
  const { state, scene, toast, labels, syncHover, note } = flow;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const userData = stage.pick(clientX, clientY)?.userData;
    if (!userData) return null;
    const door = typeof userData.doorSlot === "number" ? scene.doors.doorOf(userData.doorSlot) : null;
    if (door !== null) return { door };
    return { tile: userData.tile, slot: userData.slot, start: userData.start, btn: userData.btn, opt: userData.opt, chip: userData.chip, stair: userData.stair };
  };

  const tap = (target: Target | null) => {
    if (state.isDone || !target) return;
    if (state.isBusy) return toast(labels.noteBusy, "info");
    match(target)
      .with({ tile: P.string }, ({ tile }) => add(tile))
      .with({ slot: P.number }, ({ slot }) => removeAt(slot))
      .with({ start: true }, () => cycleStart(1))
      .with({ btn: "run" }, () => void run.run())
      .with({ btn: "clear" }, () => clear())
      .with({ btn: "valid" }, () => judge(true))
      .with({ btn: "invalid" }, () => judge(false))
      .with({ opt: P.number }, ({ opt }) => pick(opt))
      .otherwise(() => {
        const text = noteFor(target);
        if (text) toast(text, "info");
      });
  };

  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    state.hover = target;
    syncHover();
    const text = target && !state.isBusy && !state.isDone ? noteFor(target) : null;
    if (text) note(text);
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    match(pointer.kind)
      .with("move", () => hoverAt(target))
      .with("down", () => tap(target))
      .with("up", () => undefined)
      .exhaustive();
  };

  const onKey = (key: string): boolean => {
    if (state.isDone) return false;
    const digit = /^[1-9]$/.test(key) ? Number(key) - 1 : -1;
    const round = flow.round();
    return match(state.phase)
      .with("edit", () =>
        match(key)
          .when(() => digit >= 0, () => handled(() => add(flow.program()?.tiles[digit]?.id ?? "")))
          .with("Enter", () => handled(() => void run.run()))
          .with("Backspace", () => handled(removeLast))
          .with("Delete", () => handled(clear))
          .with("ArrowRight", () => handled(() => cycleStart(1)))
          .with("ArrowLeft", () => handled(() => cycleStart(-1)))
          .otherwise(() => false)
      )
      .with("ask", () => (digit >= 0 ? handled(() => pick(digit)) : false))
      .with("judge", () => (round.kind === "judge" && (digit === 0 || digit === 1) ? handled(() => judge(digit === 0)) : false))
      .with("run", () => false)
      .exhaustive();
  };

  return { onPointer, onKey };
}
