import { compact, constant, join, map, take } from "lodash-es";
import { match } from "ts-pattern";
import type { CardText } from "./card";
import { type OrderInformation } from "./order";
import { pairOf } from "./rules";
import type { Verdict } from "./verdict";
import { type Work } from "./work-types";
import type { Labels } from "./types";
import { chainText, fill, keysText, ordered, pairText, pegsText, rowsOf } from "./peg-text";

interface WrongVerdict {
  readonly kind: "wrong";
  readonly miss: string[];
  readonly extra: string[];
  readonly isSwapped: boolean;
  readonly hasNotation: boolean;
  readonly isIdNeeded: boolean;
  readonly chain: string[] | null;
}

/** Turns workshop state into in-world Unicode text and teaching messages. */

/** The sign over the workbench: the formula of what it holds and how much. */
export function benchText(information: OrderInformation, labels: Labels, work: Work) {
  const { isLoaded, set, expression, relation } = work;
  const { benchEmpty, benchSet, benchSign, countThreads } = labels;
  if (!isLoaded) return benchEmpty;
  if (set) return fill(benchSet, { expr: expression, set: pegsText(information, set) });
  return fill(benchSign, { expr: expression, count: fill(countThreads, { n: relation.length }) });
}

/** The order card: title, formula on hint levels, and the wanted threads (listed when few). */
export function cardText(information: OrderInformation, labels: Labels, hasHints: boolean): CardText {
  const { cardSet, listJoin, countThreads, cardTitle, cardWho } = labels;
  const { target, specification } = information;
  const want = target.relation ?? [];
  const wantRows = () => {
    const writePairOfKey = (pairKey: string) => pairText(information, pairOf(pairKey));
    return want.length <= 6
      ? rowsOf(map(ordered(information, want), writePairOfKey), listJoin)
      : [fill(countThreads, { n: want.length })];
  };
  const rows = target.set ? [fill(cardSet, { set: pegsText(information, target.set) })] : wantRows();
  return {
    title: fill(cardTitle, { customer: specification.customer, title: specification.title }),
    who: fill(cardWho, { customer: specification.customer }),
    what: specification.title,
    formula: hasHints ? specification.formula : null,
    rows,
  };
}

/** Why a delivered product does not match the card (the concept behind the mismatch). */
export function verdictText(information: OrderInformation, labels: Labels, verdict: Verdict) {
  const {
    wrongEmpty,
    wantSet,
    wantRelation,
    wrongChain,
    wrongMiss,
    wrongExtra,
    wrongSwap,
    wrongNotation,
    wrongNeedId,
  } = labels;
  const { target, specification } = information;
  const whenWrong = (wrongVerdict: WrongVerdict) => {
    const { miss, extra, isSwapped, hasNotation, isIdNeeded } = wrongVerdict;
    const list = (indices: string[]) =>
      target.set
        ? pegsText(information, indices)
        : keysText(information, labels, take(indices, 4)) + (indices.length > 4 ? "…" : "");
    const chain = wrongVerdict.chain
      ? fill(wrongChain, {
          pair: pairText(information, [wrongVerdict.chain[0], wrongVerdict.chain[wrongVerdict.chain.length - 1]]),
          chain: chainText(information, wrongVerdict.chain),
          n: wrongVerdict.chain.length - 1,
        })
      : null;
    return join(
      compact([
        miss.length ? fill(wrongMiss, { list: list(miss) }) : null,
        extra.length ? fill(wrongExtra, { list: list(extra) }) : null,
        isSwapped ? wrongSwap : null,
        hasNotation ? wrongNotation : null,
        isIdNeeded ? wrongNeedId : null,
        chain,
      ]),
      " "
    );
  };
  const why = match(verdict)
    .with({ kind: "ok" }, constant(""))
    .with({ kind: "empty" }, constant(wrongEmpty))
    .with({ kind: "wantSet" }, constant(wantSet))
    .with({ kind: "wantRel" }, constant(wantRelation))
    .with({ kind: "wrong" }, whenWrong)
    .exhaustive();
  return `${why} ${specification.hint}`.trim();
}

/** Hover note of a bench thread: its jetties, and on the cloth the chain it was spliced from. */
export function threadNote(information: OrderInformation, labels: Labels, work: Work, key: string) {
  const { noteChain, noteThread } = labels;
  const { isClosure, name } = information;
  const [x, y] = pairOf(key);
  const chain = isClosure ? work.chains[key] : undefined;
  if (chain && chain.length > 2)
    return fill(noteChain, {
      pair: pairText(information, [x, y]),
      chain: chainText(information, chain),
      n: chain.length - 1,
    });
  return fill(noteThread, { pair: pairText(information, [x, y]), from: name(x), to: name(y) });
}

/** Hover note of a spool on the rack. */
export function spoolNote(information: OrderInformation, labels: Labels, id: string) {
  const { noteSpool, noteSpoolEmpty } = labels;
  const spool = information.spools[id];
  const pairs = spool ? keysText(information, labels, spool.relation) : "";
  return fill(pairs ? noteSpool : noteSpoolEmpty, { s: id, note: spool?.note ?? "", pairs });
}
