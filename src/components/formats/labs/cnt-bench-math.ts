import { countBy, filter, isEmpty, map } from "lodash-es";
import { match } from "ts-pattern";
import type { CntArrow } from "@/data/schema/cantor-lab";
import { mapReport, type MapReport } from "./fnb-function-math";

/** What the bench says about the arrows drawn from A to B (both finite). */
export type CompareVerdict = "tooMany" | "missing" | "many" | "crowded" | "equal" | "smaller";

export interface CompareReport {
  readonly report: MapReport;
  /** Members of B that receive two arrows or more (the arrows are then not one-to-one). */
  readonly crowded: string[];
  readonly isInjective: boolean;
  readonly verdict: CompareVerdict;
}

/** Members of B hit by two arrows or more (from members of A). */
export const crowdedOf = (a: string[], b: string[], arrows: CntArrow[]) => {
  const hits = countBy(filter(arrows, ({ from }) => a.includes(from)), "to");
  return filter(b, (y) => (hits[y] ?? 0) > 1);
};

/**
 * Reads the arrows A → B: a function needs exactly one arrow from each member of A, an injection never sends
 * two to the same member of B. For finite sets an injection A → B exists iff |A| ≤ |B|, and a bijection iff
 * |A| = |B|: so a drawn injection shows A ⪯ B, and with |A| < |B| even A ≺ B, while B ⪯ A fails.
 */
export function compareOf(a: string[], b: string[], arrows: CntArrow[]): CompareReport {
  const report = mapReport(a, b, arrows);
  const crowded = crowdedOf(a, b, arrows);
  const isInjective = report.isFunction && isEmpty(crowded);
  const verdict = match({ report, crowded, sizes: [a.length, b.length] })
    .when(({ sizes: [p, q] }) => p > q && !isInjective, () => "tooMany" as const)
    .when(({ report: r }) => !isEmpty(r.many), () => "many" as const)
    .when(({ report: r }) => !isEmpty(r.missing), () => "missing" as const)
    .when(({ crowded: c }) => !isEmpty(c), () => "crowded" as const)
    .when(({ sizes: [p, q] }) => p === q, () => "equal" as const)
    .otherwise(() => "smaller" as const);
  return { report, crowded, isInjective, verdict };
}

/** The arrows turned round: every arrow x → y becomes y → x (used when the bench swaps A and B). */
export const reverseArrows = (arrows: CntArrow[]): CntArrow[] => map(arrows, ({ to, from }) => ({ from: to, to: from }));
