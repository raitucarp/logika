import { filter, includes, join, map, take } from "lodash-es";
import { match } from "ts-pattern";
import { type OrderInformation } from "./order";
import { type Pair } from "./rules";
import { supremum } from "./closure-step";
import { type Note } from "./work-types";
import type { Labels } from "./types";
import type { Relation } from "./rules";
import { fill, keysText, markedSetText, pairText, pegsText } from "./peg-text";

interface WhenBalikInput {
  isTwice: boolean;
  count: number;
}

interface SpliceNote {
  readonly kind: "sambung";
  readonly spool: string;
  readonly links: [string, string, string][];
  readonly count: number;
}

interface WhenPangkasInput {
  cut: Pair[];
}

interface WhenSorotInput {
  set: string[];
}

interface WhenGabungInput {
  spool: string;
  added: number;
}

interface WhenBuangInput {
  removed: Pair[];
  spool: string;
}

interface WhenPowerInput {
  count: number;
  isEmptyCase: boolean;
  fresh: Relation;
}

interface WhenIdInput {
  added: number;
}

const cutText = ({ label }: OrderInformation, { cutText, listJoin }: Labels, markedPegs: string[], [x, y]: Pair) => {
  const isUnmarkedPeg = (peg: string) => !includes(markedPegs, peg);
  return fill(cutText, {
    x: label(x),
    y: label(y),
    out: join(map(filter(x === y ? [x] : [x, y], isUnmarkedPeg), label), listJoin),
  });
};

/** The teaching toast after a tool was used. */
export function noteText(information: OrderInformation, labels: Labels, note: Note, markedPegs: string[]) {
  const {
    doneBalikTwice,
    doneBalik,
    doneSambungNone,
    linkText,
    doneSambung,
    listJoin,
    donePangkasNone,
    donePangkas,
    doneSorot,
    doneSorotNone,
    doneGabung,
    doneBuang,
    doneBuangNone,
    donePowerEmpty,
    donePowerNone,
    donePower,
    doneId,
    doneIdNone,
  } = labels;
  const { label, specification } = information;
  const labelOf = label;
  const whenBalik = ({ isTwice, count }: WhenBalikInput) => (isTwice ? doneBalikTwice : fill(doneBalik, { n: count }));
  const whenSambung = (spliceNote: SpliceNote) => {
    const { count, spool } = spliceNote;
    if (count === 0) return fill(doneSambungNone, { s: spool });
    const fillLink = ([x, y, z]: [string, string, string]) =>
      fill(linkText, { x: labelOf(x), y: labelOf(y), z: labelOf(z) });
    const links = map(spliceNote.links, fillLink);
    return fill(doneSambung, { links: join(links, listJoin) + (count > spliceNote.links.length ? "…" : ""), n: count });
  };
  const whenPangkas = ({ cut }: WhenPangkasInput) => {
    const cutTextPair = (pair: Pair) => cutText(information, labels, markedPegs, pair);
    return cut.length === 0
      ? donePangkasNone
      : fill(donePangkas, { cut: join(map(take(cut, 3), cutTextPair), listJoin) });
  };
  const whenSorot = ({ set }: WhenSorotInput) =>
    fill(set.length ? doneSorot : doneSorotNone, {
      a: markedSetText(information, markedPegs),
      set: pegsText(information, set),
    });
  const whenGabung = ({ spool, added }: WhenGabungInput) => fill(doneGabung, { s: spool, n: added });
  const whenBuang = ({ removed, spool }: WhenBuangInput) => {
    const writeRemovedPair = (pair: Pair) => pairText(information, pair);
    return removed.length
      ? fill(doneBuang, { s: spool, list: join(map(removed, writeRemovedPair), listJoin) })
      : fill(doneBuangNone, { s: spool });
  };
  const whenPower = ({ count, isEmptyCase, fresh }: WhenPowerInput) => {
    const power = `${specification.start ?? ""}${supremum(count)}`;
    if (isEmptyCase) return fill(donePowerEmpty, { pow: power, n: count });
    if (fresh.length === 0) return fill(donePowerNone, { pow: power });
    return fill(donePower, {
      pow: power,
      n: fresh.length,
      list: keysText(information, labels, take(fresh, 4)) + (fresh.length > 4 ? "…" : ""),
    });
  };
  const whenId = ({ added }: WhenIdInput) => (added ? doneId : doneIdNone);
  return match(note)
    .with({ kind: "balik" }, whenBalik)
    .with({ kind: "sambung" }, whenSambung)
    .with({ kind: "pangkas" }, whenPangkas)
    .with({ kind: "sorot" }, whenSorot)
    .with({ kind: "gabung" }, whenGabung)
    .with({ kind: "buang" }, whenBuang)
    .with({ kind: "power" }, whenPower)
    .with({ kind: "id" }, whenId)
    .exhaustive();
}
