import { find } from "lodash-es";
import type { Flow } from "./flow";
import { fill, startValue } from "./text";

/**
 * Composing the program: a piece clicked in the tray goes to the next
 * empty step, a piece clicked in the program row is lifted (the pieces
 * after it move up), the start tile cycles through the round's choices.
 * Nothing here costs a lamp; only runs and answers are judged.
 */
export function createEdit(f: Flow) {
  const { labels, state, toast, changed } = f;
  const can = () => f.idle() && state.phase === "edit" && !!f.program();

  const add = (id: string) => {
    const r = f.program();
    if (!can() || !r) return;
    const tile = find(r.tiles, { id });
    if (!tile) return;
    if (state.program.length >= r.slots) return toast(labels.full, "info");
    state.program = [...state.program, id];
    toast(fill(labels.added, { t: tile.text, i: state.program.length }), "info");
    changed();
  };

  const removeAt = (i: number) => {
    const r = f.program();
    if (!can() || !r || i >= state.program.length) return;
    const tile = find(r.tiles, { id: state.program[i] });
    state.program = [...state.program.slice(0, i), ...state.program.slice(i + 1)];
    toast(fill(labels.removed, { t: tile?.text ?? "", i: i + 1 }), "info");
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
  const cycleStart = (dir: number) => {
    const r = f.program();
    if (!can() || !r || r.starts.length < 2) return;
    const n = r.starts.length;
    state.start = (state.start + dir + n) % n;
    const s = r.starts[state.start];
    const text = s === "last" ? labels.startLast : fill(r.startText ? labels.standSet : labels.startSet, { d: startValue(labels, s) });
    toast(text, "info");
    changed();
    if (typeof s === "number" && !r.startText) void f.glide(s, 0.45);
  };

  return { add, removeAt, removeLast, clear, cycleStart };
}

export type Edit = ReturnType<typeof createEdit>;
