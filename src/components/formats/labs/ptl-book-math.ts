import { filter, find, flatMap, includes, indexOf, isEmpty, join, map, size, sortBy, uniq, uniqWith } from "lodash-es";
import { match } from "ts-pattern";
import type { PtlEntry } from "@/data/schema/partial-lab";

/** Inside the labs a line of the code book is the pair ⟨x, y⟩: signal x is answered by reply y. */
export interface Entry {
  readonly x: string;
  readonly y: string;
}

/** How the book treats one signal: one reply (f(x)↓), none (f(x)↑), or two and more (no function at all). */
export type SignalStatus = "defined" | "undefined" | "clash";

export interface SignalRow {
  readonly x: string;
  readonly ys: string[];
  readonly status: SignalStatus;
}

export interface BookReading {
  readonly rows: SignalRow[];
  /** Signals with two replies or more. */
  readonly clashes: SignalRow[];
  /** Signals with no reply: the keeper stays dark. */
  readonly dark: string[];
  /** dom f: the signals with exactly one reply. */
  readonly dom: string[];
  /** At most one reply per signal. */
  readonly isPartial: boolean;
  /** A partial function with a reply for every signal. */
  readonly isTotal: boolean;
}

export const toEntries = (list: PtlEntry[]): Entry[] => map(list, ({ from, to }) => ({ x: from, y: to }));

export const entryKey = ({ x, y }: Entry) => `${x}>${y}`;

const sameEntry = ({ x, y }: Entry, q: Entry) => x === q.x && y === q.y;

export const hasEntry = (entries: Entry[], x: string, y: string) => Boolean(find(entries, { x, y }));

/** Write the line ⟨x, y⟩ into the book, or cross it out if it is already there. */
export const toggleEntry = (entries: Entry[], x: string, y: string): Entry[] =>
  hasEntry(entries, x, y) ? filter(entries, (e) => !sameEntry(e, { x, y })) : [...entries, { x, y }];

/** Lines in reading order: by signal, then by reply; duplicates dropped. */
export const sortEntries = (signals: string[], replies: string[], entries: Entry[]): Entry[] =>
  sortBy(uniqWith(entries, sameEntry), ({ x, y }) => indexOf(signals, x) * (replies.length + 1) + indexOf(replies, y));

/** The replies the book gives signal x, in the order of B. */
export const repliesOf = (replies: string[], entries: Entry[], x: string) =>
  sortBy(uniq(map(filter(entries, { x }), "y")), (y) => indexOf(replies, y));

const statusOf = (ys: string[]): SignalStatus =>
  match(size(ys))
    .with(0, () => "undefined" as const)
    .with(1, () => "defined" as const)
    .otherwise(() => "clash" as const);

/** Reads the book signal by signal: which are defined, which stay dark, which clash. */
export function readBook(signals: string[], replies: string[], entries: Entry[]): BookReading {
  const rows = map(signals, (x) => {
    const ys = repliesOf(replies, entries, x);
    return { x, ys, status: statusOf(ys) };
  });
  const clashes = filter(rows, { status: "clash" });
  const dark = map(filter(rows, { status: "undefined" }), "x");
  const isPartial = isEmpty(clashes);
  return { rows, clashes, dark, dom: map(filter(rows, { status: "defined" }), "x"), isPartial, isTotal: isPartial && isEmpty(dark) };
}

/** f(x) when the book gives x exactly one reply, otherwise null (f(x)↑ or no function). */
export const valueOf = (entries: Entry[], x: string) => {
  const ys = uniq(map(filter(entries, { x }), "y"));
  return size(ys) === 1 ? ys[0] : null;
};

/** ran f: the replies actually used, in the order of B. */
export const rangeOf = (replies: string[], entries: Entry[]) => filter(replies, (y) => Boolean(find(entries, { y })));

/** Give signal x the next reply in the order of B, then "dark", then the first reply again. */
export function cycleReply(replies: string[], entries: Entry[], x: string): Entry[] {
  const now = valueOf(entries, x);
  const next = now === null ? replies[0] : replies[indexOf(replies, now) + 1];
  const others = filter(entries, (e) => e.x !== x);
  return next === undefined ? others : [...others, { x, y: next }];
}

/** Every cell ⟨x, y⟩ of the book table, signal by signal. */
export const allCells = (signals: string[], replies: string[]): Entry[] => flatMap(signals, (x) => map(replies, (y) => ({ x, y })));

/** KaTeX of a set of members; the empty list renders as ∅. */
export const setTex = (ids: string[]) => (isEmpty(ids) ? "\\emptyset" : `\\{${join(ids, ", ")}\\}`);

/** KaTeX of a set of lines ⟨x, y⟩; the empty list renders as ∅. */
export const entriesTex = (entries: Entry[]) =>
  isEmpty(entries) ? "\\emptyset" : `\\{${join(map(entries, ({ x, y }) => `\\langle ${x}, ${y} \\rangle`), ", ")}\\}`;

/** Keep the members of `all` that are in `picked`, in the order of `all`. */
export const inOrder = (all: string[], picked: string[]) => filter(all, (id) => includes(picked, id));

/** Fills `{{key}}` slots of a template; unknown keys are left as their name. */
export const fillSlots = (template: string, slots: Record<string, string>) =>
  template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => slots[key] ?? key);
