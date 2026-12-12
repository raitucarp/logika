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
export const chartTry = (spec: Spec, charted: Pair[], p: Pair): ChartTry =>
  match({ listed: hasPair(spec.lanes, p), drawn: hasPair(charted, p), back: !isLoop(p) && hasPair(spec.lanes, flip(p)) })
    .with({ drawn: true }, () => "again" as const)
    .with({ listed: true }, () => "added" as const)
    .with({ back: true }, () => "reverse" as const)
    .otherwise(() => "absent" as const);

export const chartDone = (spec: Spec, charted: Pair[]) => every(spec.lanes, (p) => hasPair(charted, p));

/** Lanes drawn at the start of a level. */
export const startChart = (spec: Spec): Pair[] => (spec.chart ? [...(spec.chart.known ?? [])] : [...spec.lanes]);

export type WriteFault = "reverse" | "loop" | "absent" | "missing" | "vertex";

export interface WriteError {
  fault: WriteFault;
  card?: number;
  harbour?: string;
}

/** Why a ticked card is wrong (it is not in E), or why an unticked one is missing. */
const cardFault = (spec: Spec, p: Pair, ticked: boolean): WriteFault | null => {
  const inE = hasPair(spec.lanes, p);
  return match({ inE, ticked, loop: isLoop(p), back: hasPair(spec.lanes, flip(p)) })
    .with({ inE: true, ticked: true }, () => null)
    .with({ inE: false, ticked: false }, () => null)
    .with({ inE: true }, () => "missing" as const)
    .with({ loop: true }, () => "loop" as const)
    .with({ back: true }, () => "reverse" as const)
    .otherwise(() => "absent" as const);
};

/** Every mistake on the ledger page: wrong or missing pairs of E, then harbours left out of V. */
export function writeErrors(spec: Spec, ticks: boolean[], vDraft: string[]): WriteError[] {
  const cards = spec.write?.cards ?? [];
  const pairs = compact(
    map(cards, (p, i): WriteError | null => {
      const fault = cardFault(spec, p, !!ticks[i]);
      return fault ? { fault, card: i } : null;
    })
  );
  const harbours = map(difference(map(spec.harbours, "id"), vDraft), (h): WriteError => ({ fault: "vertex", harbour: h }));
  return [...pairs, ...harbours];
}

export const startTicks = (spec: Spec) => map(spec.write?.cards ?? [], (p) => hasPair(spec.write?.draft ?? [], p));
export const startV = (spec: Spec) => difference(map(spec.harbours, "id"), spec.write?.missing ?? []);
