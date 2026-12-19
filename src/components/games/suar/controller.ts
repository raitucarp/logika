import { filter, find, map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Edit } from "./edit";
import type { Flow } from "./flow";
import { hasPair, repliesOf } from "./rules";
import { current, sameTarget, type Target } from "./state";
import { dialValues, fill, listOf } from "./text";
import type { Watch } from "./watch";

/** Player actions (a click or a key on whatever is under the pointer) and the hover notes that explain each piece. */
export function createController(flow: Flow, edit: Edit, watch: Watch) {
  const { answer, select } = watch;
  const { close, toggle } = edit;
  const { labels, spec, state, view } = flow;
  const reverseNow = () => !!current(state)?.spec.reverse;

  /** The value behind a lamp button `v{i}`. */
  const dialValue = (id: string) => dialValues(spec, reverseNow())[Number(id.slice(1))] ?? null;

  const tap = (target: Target | null) => {
    if (state.isDone) return;
    match(target ?? {})
      .with({ button: "close" }, () => close())
      .with({ button: "dark" }, () => answer(null))
      .with({ button: P.string }, ({ button }) => {
        const v = dialValue(button);
        if (v !== null) answer(v);
      })
      .with({ cell: P.string }, ({ cell }) => {
        const [x, y] = cell.split("|");
        toggle(x, y);
      })
      .with({ boat: P.number }, ({ boat }) => select(boat))
      .otherwise(() => undefined);
  };

  /** A signal's column: one dot (defined), none (dark), or two (forbidden). */
  const signalNote = (x: string) => {
    const replies = repliesOf(state.book, x);
    return match(replies.length)
      .with(0, () => fill(labels.noteRowNone, { x }))
      .with(1, () => fill(labels.noteRowOne, { x, y: replies[0] }))
      .otherwise(() => fill(labels.noteRowMany, { x, list: listOf(labels, replies) }));
  };

  const boatNote = (id: number) => {
    const boat = find(state.boats, { id });
    if (!boat || boat.phase === "leaving") return null;
    if (boat.phase === "sailing") return fill(labels.noteBoatSailing, { x: boat.spec.signal });
    return fill(boat.spec.reverse ? labels.noteBoatReverse : labels.noteBoat, { x: boat.spec.signal, y: boat.spec.signal });
  };

  const buttonNote = (id: string) =>
    match(id)
      .with("close", () => labels.noteClose)
      .with("dark", () => labels.noteDark)
      .otherwise(() => fill(reverseNow() ? labels.noteDialReverse : labels.noteDial, { v: dialValue(id) ?? "" }));

  /** The long explanation of whatever the pointer reaches. */
  const noteFor = (target: Target): string | null =>
    match(target)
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

  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    state.hover = target;
    view.sync();
    const note = target && !state.isDone ? noteFor(target) : null;
    if (note) flow.note(note);
  };

  return { tap, hoverAt };
}

export type Controller = ReturnType<typeof createController>;
