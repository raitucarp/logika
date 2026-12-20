import { compact, constant, difference, every, map } from "lodash-es";
import { match } from "ts-pattern";
import { flip, hasPair, isLoop } from "./rules";
import type { Pair, Specification } from "./types";

/**
 * Pure checks of the two ledger tasks: drawing the chart from the ledger
 * (E given as pairs, or as a rule) and writing the ledger from the chart
 * (V and E read off the picture).
 */

export type ChartTry = "added" | "again" | "reverse" | "absent";

const whenDrawn = () => "again" as const;
const whenListed = () => "added" as const;
const whenBack = () => "reverse" as const;
const otherwiseAbsent = () => "absent" as const;

/** The harbour master's verdict on a lane the player draws from a to b. */
export const chartTry = ({ lanes }: Specification, charted: Pair[], pair: Pair): ChartTry =>
  match({
    isListed: hasPair(lanes, pair),
    isDrawn: hasPair(charted, pair),
    isBack: !isLoop(pair) && hasPair(lanes, flip(pair)),
  })
    .with({ isDrawn: true }, whenDrawn)
    .with({ isListed: true }, whenListed)
    .with({ isBack: true }, whenBack)
    .otherwise(otherwiseAbsent);

export const chartDone = ({ lanes }: Specification, charted: Pair[]) => {
  const hasPairCharted = (pair: Pair) => hasPair(charted, pair);
  return every(lanes, hasPairCharted);
};

/** Lanes drawn at the start of a level. */
export const startChart = ({ chart, lanes }: Specification): Pair[] => (chart ? [...(chart.known ?? [])] : [...lanes]);

export type WriteFault = "reverse" | "loop" | "absent" | "missing" | "vertex";

export interface WriteError {
  readonly fault: WriteFault;
  readonly card?: number;
  readonly harbour?: string;
}

const whenInSet = () => "missing" as const;
const whenLoop = () => "loop" as const;

/** Why a ticked card is wrong (it is not in E), or why an unticked one is missing. */
const cardFault = ({ lanes }: Specification, pair: Pair, isTicked: boolean): WriteFault | null => {
  const isInSet = hasPair(lanes, pair);
  return match({ isInSet, isTicked, isLoop: isLoop(pair), isBack: hasPair(lanes, flip(pair)) })
    .with({ isInSet: true, isTicked: true }, constant(null))
    .with({ isInSet: false, isTicked: false }, constant(null))
    .with({ isInSet: true }, whenInSet)
    .with({ isLoop: true }, whenLoop)
    .with({ isBack: true }, whenBack)
    .otherwise(otherwiseAbsent);
};

const createHarbour = (harborId: string): WriteError => ({ fault: "vertex", harbour: harborId });

/** Every mistake on the ledger page: wrong or missing pairs of E, then harbours left out of V. */
export function writeErrors(specification: Specification, ticks: boolean[], vertexDraft: string[]): WriteError[] {
  const cards = specification.write?.cards ?? [];
  const createPair = (pair: Pair, index: number): WriteError | null => {
    const fault = cardFault(specification, pair, !!ticks[index]);
    return fault ? { fault, card: index } : null;
  };
  const pairs = compact(map(cards, createPair));
  const harbours = map(difference(map(specification.harbours, "id"), vertexDraft), createHarbour);
  return [...pairs, ...harbours];
}

export const startTicks = ({ write }: Specification) => {
  const createStartTick = (pair: Pair) => hasPair(write?.draft ?? [], pair);
  return map(write?.cards ?? [], createStartTick);
};
export const startVertices = ({ harbours, write }: Specification) =>
  difference(map(harbours, "id"), write?.missing ?? []);
