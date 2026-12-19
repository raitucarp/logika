import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { hasPair, judgeBook, repliesOf, togglePair, type BookVerdict } from "./rules";
import { domText, fill, listOf } from "./text";

/**
 * Editing the code book before the watch: a click on a square of the grid
 * writes or strikes the pair ⟨signal, reply⟩. Closing the book checks it
 * as the concept asks (two replies for one signal is not a partial
 * function; a total night needs a reply for every signal; then tonight's
 * message); a book that passes opens the watch.
 */
export function createEdit(flow: Flow) {
  const { labels, spec, state, idle, toast, changed, mistake, deskTop } = flow;

  const toggle = (x: string, y: string) => {
    if (!idle()) return;
    if (state.phase !== "edit") return toast(labels.bookLocked, "info");
    const isAdding = !hasPair(state.book, [x, y]);
    Object.assign(state, { book: togglePair(state.book, [x, y]), edits: state.edits + 1 });
    const replies = repliesOf(state.book, x);
    const hasTwo = isAdding && replies.length > 1;
    toast(
      hasTwo ? fill(labels.inkedTwo, { x, list: listOf(labels, replies) }) : fill(isAdding ? labels.inked : labels.erased, { x, y }),
      hasTwo ? "bad" : "info"
    );
    changed();
  };

  const why = (bookVerdict: BookVerdict) =>
    match(bookVerdict)
      .with({ kind: "ok" }, () => "")
      .with({ kind: "double" }, ({ signal, replies }) => fill(labels.bookDouble, { x: signal, list: listOf(labels, replies) }))
      .with({ kind: "gap" }, ({ signals }) => fill(labels.bookGap, { list: listOf(labels, signals) }))
      .with({ kind: "missing" }, ({ signal, want }) => fill(labels.bookMissing, { x: signal, want }))
      .with({ kind: "extra" }, ({ signal, got }) => fill(labels.bookExtra, { x: signal, got }))
      .with({ kind: "other" }, ({ signal, want, got }) => fill(labels.bookOther, { x: signal, want, got }))
      .exhaustive();

  const close = () => {
    if (!idle() || state.phase !== "edit") return;
    const bookVerdict = judgeBook(spec, state.book);
    if (bookVerdict.kind !== "ok") return mistake(why(bookVerdict), deskTop(), false);
    Object.assign(state, { phase: "watch", over: state.over + Math.max(0, state.edits - state.par), nextIn: 0.8 });
    toast(fill(labels.watchIntro, { list: domText(spec, labels, state.book) }), "good");
    changed();
  };

  return { toggle, close };
}

export type Edit = ReturnType<typeof createEdit>;
