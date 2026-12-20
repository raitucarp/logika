import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { judgeBook, type BookVerdict } from "./rules";
import { hasPair, repliesOf, togglePair } from "./signal-table";
import { domainText, fill, listOf } from "./text";
import { constant } from "lodash-es";

interface WhenDoubleInput {
  signal: string;
  replies: string[];
}

interface WhenGapInput {
  signals: string[];
}

interface WhenMissingPairInput {
  signal: string;
  want: string;
}

interface WhenExtraInput {
  signal: string;
  got: string;
}

interface WhenOtherInput {
  signal: string;
  want: string;
  got: string;
}

/**
 * Editing the code book before the watch: a click on a square of the grid
 * writes or strikes the pair ⟨signal, reply⟩. Closing the book checks it
 * as the concept asks (two replies for one signal is not a partial
 * function; a total night needs a reply for every signal; then tonight's
 * message); a book that passes opens the watch.
 */
export function createEdit(flow: Flow) {
  const { labels, specification, state, idle, toast, changed, mistake, deskTop } = flow;

  const toggle = (x: string, y: string) => {
    if (!idle()) return;
    if (state.phase !== "edit") return toast(labels.bookLocked, "info");
    const isAdding = !hasPair(state.book, [x, y]);
    Object.assign(state, { book: togglePair(state.book, [x, y]), edits: state.edits + 1 });
    const replies = repliesOf(state.book, x);
    const hasTwo = isAdding && replies.length > 1;
    toast(
      hasTwo
        ? fill(labels.inkedTwo, { x, list: listOf(labels, replies) })
        : fill(isAdding ? labels.inked : labels.erased, { x, y }),
      hasTwo ? "bad" : "info"
    );
    changed();
  };

  const why = (bookVerdict: BookVerdict) => {
    const whenDouble = ({ signal, replies }: WhenDoubleInput) =>
      fill(labels.bookDouble, { x: signal, list: listOf(labels, replies) });
    const whenGap = ({ signals }: WhenGapInput) => fill(labels.bookGap, { list: listOf(labels, signals) });
    const whenMissingPair = ({ signal, want }: WhenMissingPairInput) => fill(labels.bookMissing, { x: signal, want });
    const whenExtra = ({ signal, got }: WhenExtraInput) => fill(labels.bookExtra, { x: signal, got });
    const whenOther = ({ signal, want, got }: WhenOtherInput) => fill(labels.bookOther, { x: signal, want, got });
    return match(bookVerdict)
      .with({ kind: "ok" }, constant(""))
      .with({ kind: "double" }, whenDouble)
      .with({ kind: "gap" }, whenGap)
      .with({ kind: "missing" }, whenMissingPair)
      .with({ kind: "extra" }, whenExtra)
      .with({ kind: "other" }, whenOther)
      .exhaustive();
  };

  const close = () => {
    if (!idle() || state.phase !== "edit") return;
    const bookVerdict = judgeBook(specification, state.book);
    if (bookVerdict.kind !== "ok") return mistake(why(bookVerdict), deskTop(), false);
    Object.assign(state, { phase: "watch", over: state.over + Math.max(0, state.edits - state.par), nextIn: 0.8 });
    toast(fill(labels.watchIntro, { list: domainText(specification, labels, state.book) }), "good");
    changed();
  };

  return { toggle, close };
}

export type Edit = ReturnType<typeof createEdit>;
