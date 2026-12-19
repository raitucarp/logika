import { compact, difference, every, map } from "lodash-es";
import { match } from "ts-pattern";
import { flip, hasPair, isLoop } from "./rules";
import type { Pair, Spec } from "./types";

/**
 * Pure checks of the two ledger tasks: drawing the chart from the ledger
 * (E given as pairs, or as a rule) and writing the ledger from the chart
 * (V and E read off the picture).
 */

export type ChartTry = "added" | "again" | "reverse" | "absent";

/** The harbour master's verdict on a lane the player draws from a to b. */
export const chartTry = ({ lanes }: Spec, charted: Pair[], pair: Pair): ChartTry =>
  match({ isListed: hasPair(lanes, pair), isDrawn: hasPair(charted, pair), isBack: !isLoop(pair) && hasPair(lanes, flip(pair)) })
    .with({ isDrawn: true }, () => "again" as const)
    .with({ isListed: true }, () => "added" as const)
    .with({ isBack: true }, () => "reverse" as const)
    .otherwise(() => "absent" as const);

export const chartDone = ({ lanes }: Spec, charted: Pair[]) => every(lanes, (pair) => hasPair(charted, pair));

/** Lanes drawn at the start of a level. */
export const startChart = ({ chart, lanes }: Spec): Pair[] => (chart ? [...(chart.known ?? [])] : [...lanes]);

export type WriteFault = "reverse" | "loop" | "absent" | "missing" | "vertex";

export interface WriteError {
  readonly fault: WriteFault;
  readonly card?: number;
  readonly harbour?: string;
}

/** Why a ticked card is wrong (it is not in E), or why an unticked one is missing. */
const cardFault = ({ lanes }: Spec, pair: Pair, isTicked: boolean): WriteFault | null => {
  const isInSet = hasPair(lanes, pair);
  return match({ isInSet, isTicked, isLoop: isLoop(pair), isBack: hasPair(lanes, flip(pair)) })
    .with({ isInSet: true, isTicked: true }, () => null)
    .with({ isInSet: false, isTicked: false }, () => null)
    .with({ isInSet: true }, () => "missing" as const)
    .with({ isLoop: true }, () => "loop" as const)
    .with({ isBack: true }, () => "reverse" as const)
    .otherwise(() => "absent" as const);
};

/** Every mistake on the ledger page: wrong or missing pairs of E, then harbours left out of V. */
export function writeErrors(spec: Spec, ticks: boolean[], vDraft: string[]): WriteError[] {
  const cards = spec.write?.cards ?? [];
  const pairs = compact(
    map(cards, (pair, index): WriteError | null => {
      const fault = cardFault(spec, pair, !!ticks[index]);
      return fault ? { fault, card: index } : null;
    })
  );
  const harbours = map(difference(map(spec.harbours, "id"), vDraft), (h): WriteError => ({ fault: "vertex", harbour: h }));
  return [...pairs, ...harbours];
}

export const startTicks = ({ write }: Spec) => map(write?.cards ?? [], (pair) => hasPair(write?.draft ?? [], pair));
export const startV = ({ harbours, write }: Spec) => difference(map(harbours, "id"), write?.missing ?? []);
