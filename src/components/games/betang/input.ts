import { P, match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Answer } from "./answer";
import type { Edit } from "./edit";
import type { Flow } from "./flow";
import type { Notes } from "./notes";
import type { Run } from "./run";
import { sameTarget, type Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => {
  fn();
  return true;
};

/**
 * Maps pointer and keyboard input to the actions. Keys: 1–9 place a piece
 * (or pick an answer: 1–3 for a question, 1 Sah and 2 Tidak sah for a
 * proposal), Enter runs, Backspace lifts the last piece, Delete clears the
 * program, the left and right arrows change the start door.
 */
export function createInput(stage: IsoStage, f: Flow, edit: Edit, run: Run, answer: Answer, notes: Notes) {
  const { state } = f;
  const targetAt = (p: StagePointer): Target | null => {
    const u = stage.pick(p.clientX, p.clientY)?.userData;
    if (!u) return null;
    const door = typeof u.doorSlot === "number" ? f.scene.doors.doorOf(u.doorSlot) : null;
    if (door !== null) return { door };
    return { tile: u.tile, slot: u.slot, start: u.start, btn: u.btn, opt: u.opt, chip: u.chip, stair: u.stair };
  };

  const tap = (t: Target | null) => {
    if (state.done || !t) return;
    if (state.busy) return f.toast(f.labels.noteBusy, "info");
    match(t)
      .with({ tile: P.string }, ({ tile }) => edit.add(tile))
      .with({ slot: P.number }, ({ slot }) => edit.removeAt(slot))
      .with({ start: true }, () => edit.cycleStart(1))
      .with({ btn: "run" }, () => void run.run())
      .with({ btn: "clear" }, () => edit.clear())
      .with({ btn: "valid" }, () => answer.judge(true))
      .with({ btn: "invalid" }, () => answer.judge(false))
      .with({ opt: P.number }, ({ opt }) => answer.pick(opt))
      .otherwise(() => {
        const text = notes.noteFor(t);
        if (text) f.toast(text, "info");
      });
  };

  const hoverAt = (t: Target | null) => {
    if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
    state.hover = t;
    f.syncHover();
    const text = t && !state.busy && !state.done ? notes.noteFor(t) : null;
    if (text) f.note(text);
  };

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    const t = targetAt(p);
    match(p.kind)
      .with("move", () => hoverAt(t))
      .with("down", () => tap(t))
      .with("up", () => undefined)
      .exhaustive();
  };

  const onKey = (key: string): boolean => {
    if (state.done) return false;
    const digit = /^[1-9]$/.test(key) ? Number(key) - 1 : -1;
    const r = f.round();
    return match(state.phase)
      .with("edit", () =>
        match(key)
          .when(() => digit >= 0, () => handled(() => edit.add(f.program()?.tiles[digit]?.id ?? "")))
          .with("Enter", () => handled(() => void run.run()))
          .with("Backspace", () => handled(edit.removeLast))
          .with("Delete", () => handled(edit.clear))
          .with("ArrowRight", () => handled(() => edit.cycleStart(1)))
          .with("ArrowLeft", () => handled(() => edit.cycleStart(-1)))
          .otherwise(() => false)
      )
      .with("ask", () => (digit >= 0 ? handled(() => answer.pick(digit)) : false))
      .with("judge", () => (r.kind === "judge" && (digit === 0 || digit === 1) ? handled(() => answer.judge(digit === 0)) : false))
      .with("run", () => false)
      .exhaustive();
  };

  return { onPointer, onKey };
}
