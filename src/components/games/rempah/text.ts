import { join } from "lodash-es";
import { match } from "ts-pattern";
import type { ChartTry, WriteError } from "./ledger";
import type { SailBlock } from "./rules";
import { goodsName } from "./state";
import type { Labels, OrderSpec, Pair, Spec } from "./types";

/** Turns harbour-net state into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** ⟨a, b⟩ in Unicode for in-world signs. */
export const pairText = ([a, b]: Pair) => `⟨${a}, ${b}⟩`;

/** ⟨a, b⟩ as inline math for toasts. */
export const pairMath = ([a, b]: Pair) => `$\\langle ${a}, ${b} \\rangle$`;

export const pathText = ({ pathJoin }: Labels, path: string[]) => join(path, pathJoin);

const pairVars = (pair: Pair) => ({ a: pair[0], b: pair[1], p: pairMath(pair), q: pairMath([pair[1], pair[0]]) });

export const orderVars = (labels: Labels, { goods, to }: OrderSpec) => ({ goods: goodsName(labels, goods), to });

/** Why the ship cannot sail from a to b (or circle a when a = b). */
export const blockText = ({ sailNoLane, sailReverse, sailClosed, sailNotYet, sailLoopNone }: Labels, block: SailBlock, pair: Pair, { seasons }: Spec) => {
  const season = seasons?.find((season) => season.pair[0] === pair[0] && season.pair[1] === pair[1]);
  const vars = { ...pairVars(pair), d: season?.closes ?? season?.opens ?? 0 };
  return match(block)
    .with("noLane", () => fill(sailNoLane, vars))
    .with("reverse", () => fill(sailReverse, vars))
    .with("closed", () => fill(sailClosed, vars))
    .with("notYet", () => fill(sailNotYet, vars))
    .with("loopNone", () => fill(sailLoopNone, vars))
    .exhaustive();
};

/** The harbour master's word on a lane drawn on the chart. */
export const chartText = ({ chartLoop, chartAdded, chartAgain, chartReverse, chartAbsent }: Labels, verdict: ChartTry, pair: Pair) =>
  match(verdict)
    .with("added", () => fill(pair[0] === pair[1] ? chartLoop : chartAdded, pairVars(pair)))
    .with("again", () => fill(chartAgain, pairVars(pair)))
    .with("reverse", () => fill(chartReverse, pairVars(pair)))
    .with("absent", () => fill(chartAbsent, pairVars(pair)))
    .exhaustive();

/** The harbour master's word on the first mistake of a submitted ledger page. */
export const writeText = ({ writeReverse, writeLoop, writeAbsent, writeMissing, writeVertex }: Labels, { write }: Spec, writeError: WriteError) => {
  const { harbour, fault } = writeError;
  const card = write?.cards[writeError.card ?? -1] ?? (["", ""]);
  const vars = { ...pairVars(card), h: harbour ?? "" };
  return match(fault)
    .with("reverse", () => fill(writeReverse, vars))
    .with("loop", () => fill(writeLoop, vars))
    .with("absent", () => fill(writeAbsent, vars))
    .with("missing", () => fill(writeMissing, vars))
    .with("vertex", () => fill(writeVertex, vars))
    .exhaustive();
};

/** "V = {Banda, Ambon, …}" for the ledger panel, split over two lines when long. */
export const vLines = ({ ledgerVHead, ledgerVTail, ledgerV }: Labels, ids: string[]) =>
  ids.length > 4
    ? [fill(ledgerVHead, { list: join(ids.slice(0, 3), ", ") }), fill(ledgerVTail, { list: join(ids.slice(3), ", ") })]
    : [fill(ledgerV, { list: join(ids, ", ") })];
