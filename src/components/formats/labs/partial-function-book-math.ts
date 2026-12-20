import { filter, find, flatMap, includes, indexOf, isEmpty, join, map, size, sortBy, uniq, uniqWith } from "lodash-es";
import { match } from "ts-pattern";
import type { PartialFunctionEntry } from "@/data/schema/partial-lab";

/** Inside the labs a line of the code book is the pair ⟨x, y⟩: signal x is answered by reply y. */
export interface Entry {
  readonly x: string;
  readonly y: string;
}

/** How the book treats one signal: one reply (f(x)↓), none (f(x)↑), or two and more (no function at all). */
export type SignalStatus = "defined" | "undefined" | "clash";

export interface SignalRow {
  readonly x: string;
  readonly replies: string[];
  readonly status: SignalStatus;
}

export interface BookReading {
  readonly rows: SignalRow[];
  /** Signals with two replies or more. */
  readonly clashes: SignalRow[];
  /** Signals with no reply: the keeper stays dark. */
  readonly dark: string[];
  /** dom f: the signals with exactly one reply. */
  readonly domain: string[];
  /** At most one reply per signal. */
  readonly isPartial: boolean;
  /** A partial function with a reply for every signal. */
  readonly isTotal: boolean;
}

export const toEntries = (list: PartialFunctionEntry[]): Entry[] => {
  const createToEntry = ({ from, to }: PartialFunctionEntry) => ({ x: from, y: to });
  return map(list, createToEntry);
};

export const entryKey = ({ x, y }: Entry) => `${x}>${y}`;

const sameEntry = ({ x, y }: Entry, entry: Entry) => x === entry.x && y === entry.y;

export const hasEntry = (entries: Entry[], x: string, y: string) => Boolean(find(entries, { x, y }));

/** Write the line ⟨x, y⟩ into the book, or cross it out if it is already there. */
export const toggleEntry = (entries: Entry[], x: string, y: string): Entry[] => {
  const isOtherEntry = (entry: Entry) => !sameEntry(entry, { x, y });
  return hasEntry(entries, x, y) ? filter(entries, isOtherEntry) : [...entries, { x, y }];
};

/** Lines in reading order: by signal, then by reply; duplicates dropped. */
export const sortEntries = (signals: string[], replies: string[], entries: Entry[]): Entry[] => {
  const measureEntryOrder = ({ x, y }: Entry) => indexOf(signals, x) * (replies.length + 1) + indexOf(replies, y);
  return sortBy(uniqWith(entries, sameEntry), measureEntryOrder);
};

/** The replies the book gives signal x, in the order of B. */
export const repliesOf = (replies: string[], entries: Entry[], x: string) => {
  const readIndex = (y: string) => indexOf(replies, y);
  return sortBy(uniq(map(filter(entries, { x }), "y")), readIndex);
};

const whenZero = () => "undefined" as const;
const whenOne = () => "defined" as const;
const otherwiseClash = () => "clash" as const;

const statusOf = (yValues: string[]): SignalStatus =>
  match(size(yValues)).with(0, whenZero).with(1, whenOne).otherwise(otherwiseClash);

/** Reads the book signal by signal: which are defined, which stay dark, which clash. */
export function readBook(signals: string[], replies: string[], entries: Entry[]): BookReading {
  const createRow = (x: string) => {
    const otherReplies = repliesOf(replies, entries, x);
    return { x, replies: otherReplies, status: statusOf(otherReplies) };
  };
  const rows = map(signals, createRow);
  const clashes = filter(rows, { status: "clash" });
  const dark = map(filter(rows, { status: "undefined" }), "x");
  const isPartial = isEmpty(clashes);
  return {
    rows,
    clashes,
    dark,
    domain: map(filter(rows, { status: "defined" }), "x"),
    isPartial,
    isTotal: isPartial && isEmpty(dark),
  };
}

/** f(x) when the book gives x exactly one reply, otherwise null (f(x)↑ or no function). */
export const valueOf = (entries: Entry[], x: string) => {
  const yValues = uniq(map(filter(entries, { x }), "y"));
  return size(yValues) === 1 ? yValues[0] : null;
};

/** ran f: the replies actually used, in the order of B. */
export const rangeOf = (replies: string[], entries: Entry[]) => {
  const isUsedReply = (y: string) => Boolean(find(entries, { y }));
  return filter(replies, isUsedReply);
};

/** Give signal x the next reply in the order of B, then "dark", then the first reply again. */
export function cycleReply(replies: string[], entries: Entry[], x: string): Entry[] {
  const now = valueOf(entries, x);
  const next = now === null ? replies[0] : replies[indexOf(replies, now) + 1];
  const isNotX = (entry: Entry) => entry.x !== x;
  const others = filter(entries, isNotX);
  return next === undefined ? others : [...others, { x, y: next }];
}

/** Every cell ⟨x, y⟩ of the book table, signal by signal. */
export const allCells = (signals: string[], replies: string[]): Entry[] => {
  const createAllCell = (x: string) => {
    const createCellForReply = (y: string) => ({ x, y });
    return map(replies, createCellForReply);
  };
  return flatMap(signals, createAllCell);
};

/** KaTeX of a set of members; the empty list renders as ∅. */
export const setTex = (ids: string[]) => (isEmpty(ids) ? "\\emptyset" : `\\{${join(ids, ", ")}\\}`);

const writeEntryTex = ({ x, y }: Entry) => `\\langle ${x}, ${y} \\rangle`;

/** KaTeX of a set of lines ⟨x, y⟩; the empty list renders as ∅. */
export const entriesTex = (entries: Entry[]) =>
  isEmpty(entries) ? "\\emptyset" : `\\{${join(map(entries, writeEntryTex), ", ")}\\}`;

/** Keep the members of `all` that are in `picked`, in the order of `all`. */
export const inOrder = (all: string[], picked: string[]) => {
  const isInPicked = (id: string) => includes(picked, id);
  return filter(all, isInPicked);
};

/** Fills `{{key}}` slots of a template; unknown keys are left as their name. */
export const fillSlots = (template: string, slots: Record<string, string>) => {
  const fillSlot = (_: string, key: string) => slots[key] ?? key;
  return template.replace(/\{\{(\w+)\}\}/g, fillSlot);
};
