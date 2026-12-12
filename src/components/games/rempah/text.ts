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

export const pathText = (labels: Labels, path: string[]) => join(path, labels.pathJoin);

const pairVars = (p: Pair) => ({ a: p[0], b: p[1], p: pairMath(p), q: pairMath([p[1], p[0]]) });

export const orderVars = (labels: Labels, o: OrderSpec) => ({ goods: goodsName(labels, o.goods), to: o.to });

/** Why the ship cannot sail from a to b (or circle a when a = b). */
export const blockText = (labels: Labels, block: SailBlock, p: Pair, spec: Spec) => {
  const season = spec.seasons?.find((s) => s.pair[0] === p[0] && s.pair[1] === p[1]);
  const vars = { ...pairVars(p), d: season?.closes ?? season?.opens ?? 0 };
  return match(block)
    .with("noLane", () => fill(labels.sailNoLane, vars))
    .with("reverse", () => fill(labels.sailReverse, vars))
    .with("closed", () => fill(labels.sailClosed, vars))
    .with("notYet", () => fill(labels.sailNotYet, vars))
    .with("loopNone", () => fill(labels.sailLoopNone, vars))
    .exhaustive();
};

/** The harbour master's word on a lane drawn on the chart. */
export const chartText = (labels: Labels, verdict: ChartTry, p: Pair) =>
  match(verdict)
    .with("added", () => fill(p[0] === p[1] ? labels.chartLoop : labels.chartAdded, pairVars(p)))
    .with("again", () => fill(labels.chartAgain, pairVars(p)))
    .with("reverse", () => fill(labels.chartReverse, pairVars(p)))
    .with("absent", () => fill(labels.chartAbsent, pairVars(p)))
    .exhaustive();

/** The harbour master's word on the first mistake of a submitted ledger page. */
export const writeText = (labels: Labels, spec: Spec, e: WriteError) => {
  const p = spec.write?.cards[e.card ?? -1] ?? (["", ""] as Pair);
  const vars = { ...pairVars(p), h: e.harbour ?? "" };
  return match(e.fault)
    .with("reverse", () => fill(labels.writeReverse, vars))
    .with("loop", () => fill(labels.writeLoop, vars))
    .with("absent", () => fill(labels.writeAbsent, vars))
    .with("missing", () => fill(labels.writeMissing, vars))
    .with("vertex", () => fill(labels.writeVertex, vars))
    .exhaustive();
};

/** "V = {Banda, Ambon, …}" for the ledger panel, split over two lines when long. */
export const vLines = (labels: Labels, ids: string[]) =>
  ids.length > 4
    ? [fill(labels.ledgerVHead, { list: join(ids.slice(0, 3), ", ") }), fill(labels.ledgerVTail, { list: join(ids.slice(3), ", ") })]
    : [fill(labels.ledgerV, { list: join(ids, ", ") })];
