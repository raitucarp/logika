import { join } from "lodash-es";
import { match } from "ts-pattern";
import type { ChartTry, WriteError } from "./ledger";
import type { SailBlock } from "./rules";
import { goodsName } from "./state";
import type { Labels, OrderSpecification, Pair, Specification, SeasonSpecification } from "./types";

/** Turns harbour-net state into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

/** ⟨a, b⟩ in Unicode for in-world signs. */
export const pairText = ([first, second]: Pair) => `⟨${first}, ${second}⟩`;

/** ⟨a, b⟩ as inline math for toasts. */
export const pairMath = ([first, second]: Pair) => `$\\langle ${first}, ${second} \\rangle$`;

export const pathText = ({ pathJoin }: Labels, path: string[]) => join(path, pathJoin);

const pairVariables = (pair: Pair) => ({ a: pair[0], b: pair[1], p: pairMath(pair), q: pairMath([pair[1], pair[0]]) });

export const orderVariables = (labels: Labels, { goods, to }: OrderSpecification) => ({
  goods: goodsName(labels, goods),
  to,
});

/** Why the ship cannot sail from a to b (or circle a when a = b). */
export const blockText = (
  { sailNoLane, sailReverse, sailClosed, sailNotYet, sailLoopNone }: Labels,
  block: SailBlock,
  pair: Pair,
  { seasons }: Specification
) => {
  const isSeasonOfPair = (season: SeasonSpecification) => season.pair[0] === pair[0] && season.pair[1] === pair[1];
  const season = seasons?.find(isSeasonOfPair);
  const variables = { ...pairVariables(pair), d: season?.closes ?? season?.opens ?? 0 };
  const whenNoLane = () => fill(sailNoLane, variables);
  const whenSailReverse = () => fill(sailReverse, variables);
  const whenClosed = () => fill(sailClosed, variables);
  const whenNotYet = () => fill(sailNotYet, variables);
  const whenLoopNone = () => fill(sailLoopNone, variables);
  return match(block)
    .with("noLane", whenNoLane)
    .with("reverse", whenSailReverse)
    .with("closed", whenClosed)
    .with("notYet", whenNotYet)
    .with("loopNone", whenLoopNone)
    .exhaustive();
};

/** The harbour master's word on a lane drawn on the chart. */
export const chartText = (
  { chartLoop, chartAdded, chartAgain, chartReverse, chartAbsent }: Labels,
  verdict: ChartTry,
  pair: Pair
) => {
  const whenAdded = () => fill(pair[0] === pair[1] ? chartLoop : chartAdded, pairVariables(pair));
  const whenAgain = () => fill(chartAgain, pairVariables(pair));
  const whenChartReverse = () => fill(chartReverse, pairVariables(pair));
  const whenChartAbsent = () => fill(chartAbsent, pairVariables(pair));
  return match(verdict)
    .with("added", whenAdded)
    .with("again", whenAgain)
    .with("reverse", whenChartReverse)
    .with("absent", whenChartAbsent)
    .exhaustive();
};

/** The harbour master's word on the first mistake of a submitted ledger page. */
export const writeText = (
  { writeReverse, writeLoop, writeAbsent, writeMissing, writeVertex }: Labels,
  { write }: Specification,
  writeError: WriteError
) => {
  const { harbour, fault } = writeError;
  const card = write?.cards[writeError.card ?? -1] ?? ["", ""];
  const variables = { ...pairVariables(card), h: harbour ?? "" };
  const whenWriteReverse = () => fill(writeReverse, variables);
  const whenLoop = () => fill(writeLoop, variables);
  const whenWriteAbsent = () => fill(writeAbsent, variables);
  const whenWriteMissing = () => fill(writeMissing, variables);
  const whenVertex = () => fill(writeVertex, variables);
  return match(fault)
    .with("reverse", whenWriteReverse)
    .with("loop", whenLoop)
    .with("absent", whenWriteAbsent)
    .with("missing", whenWriteMissing)
    .with("vertex", whenVertex)
    .exhaustive();
};

/** "V = {Kenanga, Camar, …}" for the ledger panel, split over two lines when long. */
export const vertexLines = ({ ledgerVerticesHead, ledgerVerticesTail, ledgerVertices }: Labels, ids: string[]) =>
  ids.length > 4
    ? [
        fill(ledgerVerticesHead, { list: join(ids.slice(0, 3), ", ") }),
        fill(ledgerVerticesTail, { list: join(ids.slice(3), ", ") }),
      ]
    : [fill(ledgerVertices, { list: join(ids, ", ") })];
