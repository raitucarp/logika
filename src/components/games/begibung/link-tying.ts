import type * as THREE from "three";
import { every, some } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { wordsOf } from "./words";
import { attempt, type End } from "./rules";
import { type Link, type LinkStep, type Spot } from "./links";
import { keyOf, type SessionState } from "./state";
import { fill } from "./text";
import type { Labels, Row, Item } from "./types";

interface WhenOkInput {
  link: Link;
}

interface WhenBukanSendiriInput {
  first: string;
  second: string;
}

interface DoubledLink {
  readonly kind: "ganda";
  readonly spot: Spot;
  readonly id: string;
  readonly other: string;
}

interface WhenSalahRantaiInput {
  first: string;
  mid: string;
  end: string;
  second: string;
}

export interface LinkTyingContext {
  rows: () => Row[];
  state: SessionState;
  lstep: () => LinkStep;
  labels: Labels;
  mistake: Flow["mistake"];
  at: (end: End) => THREE.Vector3 | null;
  hop: (end: End) => number | undefined;
  good: Flow["good"];
  floatOk: Labels["floatOk"];
  finish: Flow["finish"];
  chainDone: Labels["chainDone"];
  toast: Flow["toast"];
  chainOnly: Labels["chainOnly"];
  notAdjacent: Labels["notAdjacent"];
  synchronize: Flow["synchronize"];
  chainFirst: Labels["chainFirst"];
  alreadyLinked: Labels["alreadyLinked"];
  ownWrong: Labels["ownWrong"];
  name: (end: End) => string;
  doubled: Labels["doubled"];
  spotName: (spot: Spot) => string;
  chainWrong: Labels["chainWrong"];
}

export const createLinkTying = ({
  rows,
  state,
  lstep,
  labels,
  mistake,
  at,
  hop,
  good,
  floatOk,
  finish,
  chainDone,
  toast,
  chainOnly,
  notAdjacent,
  synchronize,
  chainFirst,
  alreadyLinked,
  ownWrong,
  name,
  doubled,
  spotName,
  chainWrong,
}: LinkTyingContext) => {
  const allChained = () => {
    const tops = rows()[0].items;
    const isTopItemChained = ({ id }: Item) => some(state.links, { up: 0, lower: 2, first: id });
    return every(tops, isTopItemChained);
  };

  const tie = (end: End, otherEnd: End) => {
    const { row } = end;
    const linkStep = lstep();
    const currentAttempt = attempt(linkStep, state.links, end, otherEnd, state.chained);
    const [firstWord, , thirdWord] = wordsOf(labels, linkStep);
    const bad = (why: string) => mistake(why, { keys: [keyOf(end), keyOf(otherEnd)], tone: "bad" }, at(otherEnd));
    const whenOk = ({ link }: WhenOkInput) => {
      state.links = [...state.links, link];
      state.selected = null;
      [end, otherEnd].forEach(hop);
      good(at(otherEnd), floatOk, { keys: [keyOf(end), keyOf(otherEnd)], tone: "good" });
      if (linkStep.kind === "rantai" && state.chained && allChained())
        void finish(linkStep.done ?? fill(chainDone, { wa: firstWord, wc: thirdWord }), null, at(otherEnd));
    };
    const whenBaris = () => {
      state.selected = otherEnd;
      toast(state.chained ? fill(chainOnly, { wa: firstWord, wc: thirdWord }) : notAdjacent, "info");
      synchronize();
    };
    const whenBelumSambung = () => toast(fill(chainFirst, { wa: firstWord, wc: thirdWord }), "info");
    const whenSudah = () => toast(alreadyLinked, "info");
    const whenBukanSendiri = ({ first, second }: WhenBukanSendiriInput) =>
      bad(fill(ownWrong, { a: name({ row: 0, id: first }), b: name({ row: 1, id: second }) }));
    const whenGanda = (doubledLink: DoubledLink) => {
      const { spot } = doubledLink;
      const other =
        spot.row === Math.min(row, otherEnd.row) ? Math.max(row, otherEnd.row) : Math.min(row, otherEnd.row);
      bad(fill(doubled, { x: spotName(spot), other: name({ row: other, id: doubledLink.other }) }));
    };
    const whenSalahRantai = ({ first, mid, end, second }: WhenSalahRantaiInput) =>
      bad(
        fill(chainWrong, {
          a: name({ row: 0, id: first }),
          mid: name({ row: 1, id: mid }),
          end: name({ row: 2, id: end }),
          b: name({ row: 2, id: second }),
        })
      );
    match(currentAttempt)
      .with({ kind: "ok" }, whenOk)
      .with({ kind: "baris" }, whenBaris)
      .with({ kind: "belumSambung" }, whenBelumSambung)
      .with({ kind: "sudah" }, whenSudah)
      .with({ kind: "bukanSendiri" }, whenBukanSendiri)
      .with({ kind: "ganda" }, whenGanda)
      .with({ kind: "salahRantai" }, whenSalahRantai)
      .exhaustive();
  };

  return { tie };
};
