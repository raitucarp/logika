import { filter, find, map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Edit } from "./edit";
import type { Flow } from "./flow";
import { hasPair, repliesOf } from "./rules";
import { current, sameTarget, type Target } from "./state";
import { dialValues, fill, listOf } from "./text";
import type { Watch } from "./watch";

/** Player actions (a click or a key on whatever is under the pointer) and the hover notes that explain each piece. */
export function createController(f: Flow, edit: Edit, watch: Watch) {
  const { labels, spec, state } = f;
  const reverseNow = () => !!current(state)?.spec.reverse;

  /** The value behind a lamp button `v{i}`. */
  const dialValue = (id: string) => dialValues(spec, reverseNow())[Number(id.slice(1))] ?? null;

  const tap = (t: Target | null) => {
    if (state.done) return;
    match(t ?? {})
      .with({ button: "close" }, () => edit.close())
      .with({ button: "dark" }, () => watch.answer(null))
      .with({ button: P.string }, ({ button }) => {
        const v = dialValue(button);
        if (v !== null) watch.answer(v);
      })
      .with({ cell: P.string }, ({ cell }) => {
        const [x, y] = cell.split("|");
        edit.toggle(x, y);
      })
      .with({ boat: P.number }, ({ boat }) => watch.select(boat))
      .otherwise(() => undefined);
  };

  /** A signal's column: one dot (defined), none (dark), or two (forbidden). */
  const signalNote = (x: string) => {
    const ys = repliesOf(state.book, x);
    return match(ys.length)
      .with(0, () => fill(labels.noteRowNone, { x }))
      .with(1, () => fill(labels.noteRowOne, { x, y: ys[0] }))
      .otherwise(() => fill(labels.noteRowMany, { x, list: listOf(labels, ys) }));
  };

  const boatNote = (id: number) => {
    const b = find(state.boats, { id });
    if (!b || b.phase === "leaving") return null;
    if (b.phase === "sailing") return fill(labels.noteBoatSailing, { x: b.spec.signal });
    return fill(b.spec.reverse ? labels.noteBoatReverse : labels.noteBoat, { x: b.spec.signal, y: b.spec.signal });
  };

  const buttonNote = (id: string) =>
    match(id)
      .with("close", () => labels.noteClose)
      .with("dark", () => labels.noteDark)
      .otherwise(() => fill(reverseNow() ? labels.noteDialReverse : labels.noteDial, { v: dialValue(id) ?? "" }));

  /** The long explanation of whatever the pointer reaches. */
  const noteFor = (t: Target): string | null =>
    match(t)
      .with({ cell: P.string }, ({ cell }) => {
        const [x, y] = cell.split("|");
        if (state.phase !== "edit") return signalNote(x);
        return fill(hasPair(state.book, [x, y]) ? labels.noteCellInk : labels.noteCell, { x, y });
      })
      .with({ col: P.string }, ({ col }) => signalNote(col))
      .with({ row: P.string }, ({ row }) => fill(labels.noteReply, { y: row, list: listOf(labels, map(filter(state.book, ([, y]) => y === row), 0)) }))
      .with({ button: P.string }, ({ button }) => buttonNote(button))
      .with({ boat: P.number }, ({ boat }) => boatNote(boat))
      .otherwise(() => null);

  const hoverAt = (t: Target | null) => {
    if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
    state.hover = t;
    f.view.sync();
    const note = t && !state.done ? noteFor(t) : null;
    if (note) f.note(note);
  };

  return { tap, hoverAt };
}

export type Controller = ReturnType<typeof createController>;
