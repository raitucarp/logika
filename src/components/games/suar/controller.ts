import { constant, filter, find, map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Edit } from "./edit";
import type { Flow } from "./flow";
import { hasPair, repliesOf } from "./signal-table";
import { current, sameTarget, type Target } from "./state";
import { dialValues, fill, listOf } from "./text";
import type { Watch } from "./watch";
import type { Pair } from "./types";

interface WhenButtonTappedInput {
  button: string;
}

interface WhenCellTappedInput {
  cell: string;
}

interface WhenBoatTappedInput {
  boat: number;
}

interface WhenWithColumnInput {
  column: string;
}

interface WhenWithRowInput {
  row: string;
}

/** Player actions (a click or a key on whatever is under the pointer) and the hover notes that explain each piece. */
export function createController(flow: Flow, edit: Edit, watch: Watch) {
  const { answer, select } = watch;
  const { close, toggle } = edit;
  const { labels, specification, state, view } = flow;
  const reverseNow = () => !!current(state)?.specification.reverse;

  /** The value behind a lamp button `v{i}`. */
  const dialValue = (id: string) => dialValues(specification, reverseNow())[Number(id.slice(1))] ?? null;

  const tap = (target: Target | null) => {
    if (state.isDone) return;
    const whenClose = () => close();
    const whenDark = () => answer(null);
    const whenButtonTapped = ({ button }: WhenButtonTappedInput) => {
      const dialReply = dialValue(button);
      if (dialReply !== null) answer(dialReply);
    };
    const whenCellTapped = ({ cell }: WhenCellTappedInput) => {
      const [x, y] = cell.split("|");
      toggle(x, y);
    };
    const whenBoatTapped = ({ boat }: WhenBoatTappedInput) => select(boat);
    match(target ?? {})
      .with({ button: "close" }, whenClose)
      .with({ button: "dark" }, whenDark)
      .with({ button: P.string }, whenButtonTapped)
      .with({ cell: P.string }, whenCellTapped)
      .with({ boat: P.number }, whenBoatTapped)
      .otherwise(constant(undefined));
  };

  /** A signal's column: one dot (defined), none (dark), or two (forbidden). */
  const signalNote = (x: string) => {
    const replies = repliesOf(state.book, x);
    const whenZero = () => fill(labels.noteRowNone, { x });
    const whenOne = () => fill(labels.noteRowOne, { x, y: replies[0] });
    const otherwiseManyReplies = () => fill(labels.noteRowMany, { x, list: listOf(labels, replies) });
    return match(replies.length).with(0, whenZero).with(1, whenOne).otherwise(otherwiseManyReplies);
  };

  const boatNote = (id: number) => {
    const boat = find(state.boats, { id });
    if (!boat || boat.phase === "leaving") return null;
    if (boat.phase === "sailing") return fill(labels.noteBoatSailing, { x: boat.specification.signal });
    return fill(boat.specification.reverse ? labels.noteBoatReverse : labels.noteBoat, {
      x: boat.specification.signal,
      y: boat.specification.signal,
    });
  };

  const buttonNote = (id: string) => {
    const otherwiseDialNote = () =>
      fill(reverseNow() ? labels.noteDialReverse : labels.noteDial, { v: dialValue(id) ?? "" });
    return match(id)
      .with("close", constant(labels.noteClose))
      .with("dark", constant(labels.noteDark))
      .otherwise(otherwiseDialNote);
  };

  /** The long explanation of whatever the pointer reaches. */
  const noteFor = (target: Target): string | null => {
    const whenCellNote = ({ cell }: WhenCellTappedInput) => {
      const [x, y] = cell.split("|");
      if (state.phase !== "edit") return signalNote(x);
      return fill(hasPair(state.book, [x, y]) ? labels.noteCellInk : labels.noteCell, { x, y });
    };
    const whenWithColumn = ({ column }: WhenWithColumnInput) => signalNote(column);
    const whenWithRow = ({ row }: WhenWithRowInput) => {
      const isPairOfReply = ([, y]: Pair) => y === row;
      return fill(labels.noteReply, { y: row, list: listOf(labels, map(filter(state.book, isPairOfReply), 0)) });
    };
    const whenButtonNote = ({ button }: WhenButtonTappedInput) => buttonNote(button);
    const whenBoatNote = ({ boat }: WhenBoatTappedInput) => boatNote(boat);
    return match(target)
      .with({ cell: P.string }, whenCellNote)
      .with({ column: P.string }, whenWithColumn)
      .with({ row: P.string }, whenWithRow)
      .with({ button: P.string }, whenButtonNote)
      .with({ boat: P.number }, whenBoatNote)
      .otherwise(constant(null));
  };

  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    state.hover = target;
    view.synchronize();
    const note = target && !state.isDone ? noteFor(target) : null;
    if (note) flow.note(note);
  };

  return { tap, hoverAt };
}

export type Controller = ReturnType<typeof createController>;
