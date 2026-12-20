import { fromPairs, map } from "lodash-es";
import { match } from "ts-pattern";
import type { OrderInformation, Tool } from "./order";
import { keyOf, pairsOf, type Pair } from "./rules";
import type { Outcome, Work } from "./work-types";
import { closureStep } from "./closure-step";
import { craftStep } from "./craft-step";
type LabelFunction = (id: string) => string;

export const setText = (ids: string[], label: LabelFunction) => (ids.length ? `{${map(ids, label).join(", ")}}` : "∅");

const blank: Work = {
  isLoaded: false,
  relation: [],
  set: null,
  expression: "",
  isAtomic: true,
  isPure: true,
  current: [],
  exponent: 0,
  isIdDone: false,
  chains: {},
  currentChains: {},
  last: null,
};

/** A spool freshly loaded on the bench (or, in closure orders, R¹ on the cloth). */
export function loadWork(information: OrderInformation, id: string): Work {
  const relation = information.spools[id]?.relation ?? [];
  const createChain = ([x, y]: Pair): [string, string[]] => [keyOf(x, y), [x, y]];
  const chains = fromPairs(map(pairsOf(relation), createChain));
  return {
    ...blank,
    isLoaded: true,
    relation,
    expression: id,
    current: relation,
    exponent: 1,
    chains,
    currentChains: chains,
  };
}

export const startWork = (information: OrderInformation): Work =>
  information.specification.start ? loadWork(information, information.specification.start) : blank;

const whenNotLoaded = (): Outcome => ({ kind: "empty" });
const whenSet = (): Outcome => ({ kind: "onSet" });
const whenMarkedSetMissing = (): Outcome => ({ kind: "needA" });

/** Applies tool `t` with the marked peg set `a` (its text `aText`). */
export function applyTool(
  information: OrderInformation,
  work: Work,
  tool: Tool,
  markedPegs: string[],
  markedSetText: string
): Outcome {
  const { kind } = tool;
  const { isLoaded, set } = work;
  const whenClosure = () => closureStep(information, work, tool);
  const otherwiseCraft = () => craftStep(information, work, tool, markedPegs, markedSetText);
  return match({
    isLoaded,
    isSet: set !== null,
    isNoA: (kind === "pangkas" || kind === "sorot") && markedPegs.length === 0,
    isClosure: information.isClosure,
  })
    .with({ isLoaded: false }, whenNotLoaded)
    .with({ isSet: true }, whenSet)
    .with({ isClosure: true }, whenClosure)
    .with({ isNoA: true }, whenMarkedSetMissing)
    .otherwise(otherwiseCraft);
}
