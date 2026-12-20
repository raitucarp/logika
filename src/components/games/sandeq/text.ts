import { constant, map } from "lodash-es";
import { match } from "ts-pattern";
import { isConstructive, SLOT_KEYS, type LawKey, type Outcome } from "./law-keys";
import { oneOf, zeroOf } from "./numbers";
import { parseElement, showElement, showRaw } from "./number-system";
import type { BoatSpecification, Labels, Specification, Step, Card } from "./types";

/** Turns boats, laws and tested cases into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and set braces such as {0, 2, 4}) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

export const boatOf = ({ boats }: Specification, { boat }: Step): BoatSpecification => boats[boat ?? 0] ?? boats[0];

/** The boat's symbols: its +, ×, order, 0 and 1. */
export function symbolsOf(labels: Labels, boat: BoatSpecification) {
  const { kind, plus, name } = boat;
  const { symbols } = labels;
  const isZig = kind === "zig";
  const one = oneOf(boat);
  return {
    plus: plus ?? symbols.plus,
    times: symbols.times,
    le: isZig ? symbols.zle : symbols.lessOrEqual,
    nle: isZig ? symbols.znle : symbols.nle,
    zero: showElement(boat, zeroOf(boat)),
    one: one ? showElement(boat, one) : "?",
    name,
  };
}

/** Cut numbers of a step as written (p, x, β's bound). */
const cutVariables = (boat: BoatSpecification, { cutPoint, x, beta }: Step) => ({
  p: cutPoint ? showRaw(boat, parseElement(cutPoint)) : "",
  x: x ? showRaw(boat, parseElement(x)) : "",
  beta: beta ? showRaw(boat, parseElement(beta)) : "",
});

/** The law sign of a check, e.g. "Komutatif: a × b = b × a". */
export const lawSign = (labels: Labels, specification: Specification, step: Step) => {
  const boat = boatOf(specification, step);
  return fill(labels.laws[step.law], { ...symbolsOf(labels, boat), ...cutVariables(boat, step) });
};

/** A member as the crew wrote it ("[3,5]", "2/4", "−2"). */
export const memberText = (boat: BoatSpecification, member: string) => showRaw(boat, parseElement(member));

/** The cargo labels of a boat as written, with "…" crates where the set goes on. */
export const cargoTexts = ({ dots }: Labels, boat: BoatSpecification) => {
  const { cargo, more } = boat;
  const createItem = (member: string) => memberText(boat, member);
  const items = map(cargo, createItem);
  const whenBoth = () => [dots, ...items, dots];
  const whenEnd = () => [...items, dots];
  return match(more).with("both", whenBoth).with("end", whenEnd).otherwise(constant(items));
};

/** A slot's sign: "a = 3", or "a = ?" while it is empty. */
export const slotSign = ({ slotText, slots, slotEmpty }: Labels, key: string, value: string | null) =>
  fill(slotText, { name: slots[key] ?? key, val: value ?? slotEmpty });

/** The two result lines of a tested case. */
export function resultLines(
  labels: Labels,
  boat: BoatSpecification,
  law: LawKey,
  outcome: Outcome,
  step: Step
): string[] {
  const { shownValues, isAgreed, isPre, isPost } = outcome;
  const { tailZero, tailClass, tailYes, tailList, tailNone } = labels;
  const symbols = symbolsOf(labels, boat);
  const mark = (isOk: boolean) => (isOk ? labels.symbols.yes : labels.symbols.no);
  const variables = {
    ...symbols,
    ...cutVariables(boat, step),
    ...shownValues,
    rel: isAgreed ? symbols.le : symbols.nle,
    pre: mark(isPre),
    post: mark(isPost),
    op: law === "invMul" ? symbols.times : symbols.plus,
  };
  const tail = match(outcome)
    .with({ unfair: "zero" }, constant(tailZero))
    .with({ unfair: "class" }, constant(tailClass))
    .with({ tail: "yes" }, constant(tailYes))
    .with({ tail: "list" }, constant(tailList))
    .with({ tail: "none" }, constant(tailNone))
    .otherwise(constant(null));
  const lines = labels.lines[law] ?? [];
  const fillLine = (line: string, index: number) => fill(index === 1 && tail ? tail : line, variables);
  return map(lines, fillLine);
}

/** The verdict word of a tested case (said in toasts). */
export const verdictOf = ({ verdict }: Labels, law: LawKey, { status }: Outcome) => {
  const isConstructiveLaw = () => isConstructive(law);
  const whenConstructiveCandidate = () => (status === "hit" ? verdict.found : verdict.notFound);
  const otherwiseStatusVerdict = () => verdict[status];
  return match(law).when(isConstructiveLaw, whenConstructiveCandidate).otherwise(otherwiseStatusVerdict);
};

const createCardPlaque = ({ sign }: Card, index: number) => ({ id: `card:${index}`, text: sign });

/** The plaques of a check in order, with the id each click reports. */
export function plaquesOf(labels: Labels, step: Step): { id: string; text: string }[] {
  const { lookPlaque, accusePlaque } = labels;
  const hasWitness = SLOT_KEYS[step.law].length > 0;
  return [
    ...(hasWitness
      ? [
          { id: "look", text: lookPlaque },
          { id: "accuse", text: accusePlaque },
        ]
      : []),
    ...map(step.cards, createCardPlaque),
  ];
}

/** The line read when a check opens: its own words first, then how to settle it. */
export function introText(labels: Labels, step: Step) {
  const { say } = step;
  const { introCut, introWitness, introReason } = labels;
  const isConstructiveStep = () => isConstructive(step.law);
  const isLengthAboveZero = () => SLOT_KEYS[step.law].length > 0;
  const general = match(step)
    .when(isConstructiveStep, constant(introCut))
    .when(isLengthAboveZero, constant(introWitness))
    .otherwise(constant(introReason));
  return say ? `${say} ${general}` : general;
}
