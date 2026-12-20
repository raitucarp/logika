import { find } from "lodash-es";
import type { Flow } from "./flow";
import { fill, startValue } from "./text";

/**
 * Composing the program: a piece clicked in the tray goes to the next
 * empty step, a piece clicked in the program row is lifted (the pieces
 * after it move up), the start tile cycles through the round's choices.
 * Nothing here costs a lamp; only runs and answers are judged.
 */
export function createEdit(flow: Flow) {
  const { labels, state, toast, changed, idle, glide } = flow;
  const can = () => idle() && state.phase === "edit" && !!flow.program();

  const add = (id: string) => {
    const programRound = flow.program();
    if (!can() || !programRound) return;
    const tile = find(programRound.tiles, { id });
    if (!tile) return;
    if (state.program.length >= programRound.slots) return toast(labels.full, "info");
    state.program = [...state.program, id];
    toast(fill(labels.added, { t: tile.text, i: state.program.length }), "info");
    changed();
  };

  const removeAt = (index: number) => {
    const programRound = flow.program();
    if (!can() || !programRound || index >= state.program.length) return;
    const tile = find(programRound.tiles, { id: state.program[index] });
    state.program = [...state.program.slice(0, index), ...state.program.slice(index + 1)];
    toast(fill(labels.removed, { t: tile?.text ?? "", i: index + 1 }), "info");
    changed();
  };

  const removeLast = () => removeAt(state.program.length - 1);

  const clear = () => {
    if (!can() || !state.program.length) return;
    state.program = [];
    toast(labels.cleared, "info");
    changed();
  };

  /** The next (or previous) start choice; Tingang walks to a new start door. */
  const cycleStart = (direction: number) => {
    const programRound = flow.program();
    if (!can() || !programRound || programRound.starts.length < 2) return;
    const length = programRound.starts.length;
    state.start = (state.start + direction + length) % length;
    const start = programRound.starts[state.start];
    const text =
      start === "last"
        ? labels.startLast
        : fill(programRound.startText ? labels.standSet : labels.startSet, { d: startValue(labels, start) });
    toast(text, "info");
    changed();
    if (typeof start === "number" && !programRound.startText) void glide(start, 0.45);
  };

  return { add, removeAt, removeLast, clear, cycleStart };
}

export type Edit = ReturnType<typeof createEdit>;
