import { filter, fromPairs, map } from "lodash-es";
import type { OrderInformation, Tool } from "./order";
import { join, nextPower } from "./rules";
import type { Outcome, Work } from "./work-types";

const SUPREMUM = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];

const toSuperscriptDigit = (digit: string) => SUPREMUM[Number(digit)];

export const supremum = (exponent: number) => map(String(exponent), toSuperscriptDigit).join("");

/** The cloth's formula: R ∪ R² ∪ … ∪ Rⁿ (∪ Id). */
const clothExpression = (base: string, exponent: number, isIdentity: boolean) => {
  const writePowerTerm = (power: number) => (power === 1 ? base : `${base}${supremum(power)}`);
  const powers =
    exponent <= 3
      ? map([1, 2, 3].slice(0, exponent), writePowerTerm).join(" ∪ ")
      : `${base} ∪ … ∪ ${base}${supremum(exponent)}`;
  return isIdentity ? `${powers} ∪ Id` : powers;
};

export function closureStep(information: OrderInformation, otherWork: Work, tool: Tool): Outcome {
  const { kind, spool } = tool;
  const { current, currentChains, isIdDone } = otherWork;
  const base = information.specification.start ?? "";
  if (kind === "gabung") {
    const id = information.spools[spool ?? ""]?.relation ?? [];
    const relation = join(otherWork.relation, id);
    const work = {
      ...otherWork,
      relation,
      isIdDone: true,
      expression: clothExpression(base, otherWork.exponent, true),
      last: null,
    };
    return { kind: "done", work, note: { kind: "id", added: relation.length - otherWork.relation.length } };
  }
  const { next, chains } = nextPower(current, currentChains, information.spools[spool ?? base]?.relation ?? []);
  const isFreshPair = (pairKey: string) => !otherWork.relation.includes(pairKey);
  const fresh = filter(next, isFreshPair);
  const exponent = otherWork.exponent + 1;
  const createChainEntry = (pairKey: string): [string, string[]] => [pairKey, chains[pairKey]];
  const work = {
    ...otherWork,
    relation: join(otherWork.relation, next),
    current: next,
    currentChains: chains,
    chains: { ...fromPairs(map(fresh, createChainEntry)), ...otherWork.chains },
    exponent,
    expression: clothExpression(base, exponent, isIdDone),
    last: null,
  };
  return { kind: "done", work, note: { kind: "power", count: exponent, fresh, isEmptyCase: next.length === 0 } };
}
