import { map } from "lodash-es";
import { match } from "ts-pattern";
import { isConstructive, SLOT_KEYS, type LawKey, type Outcome } from "./laws";
import { oneOf, parseEl, showEl, showRaw, zeroOf } from "./numbers";
import type { BoatSpec, Labels, Spec, Step } from "./types";

/** Turns boats, laws and tested cases into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and set braces such as {0, 2, 4}) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const boatOf = ({ boats }: Spec, { boat }: Step): BoatSpec => boats[boat ?? 0] ?? boats[0];

/** The boat's symbols: its +, ×, order, 0 and 1. */
export function symbolsOf(labels: Labels, boat: BoatSpec) {
  const { kind, plus, name } = boat;
  const { sym } = labels;
  const isZig = kind === "zig";
  const one = oneOf(boat);
  return {
    plus: plus ?? sym.plus,
    times: sym.times,
    le: isZig ? sym.zle : sym.le,
    nle: isZig ? sym.znle : sym.nle,
    zero: showEl(boat, zeroOf(boat)),
    one: one ? showEl(boat, one) : "?",
    name,
  };
}

/** Cut numbers of a step as written (p, x, β's bound). */
const cutVars = (boat: BoatSpec, { p, x, beta }: Step) => ({
  p: p ? showRaw(boat, parseEl(p)) : "",
  x: x ? showRaw(boat, parseEl(x)) : "",
  beta: beta ? showRaw(boat, parseEl(beta)) : "",
});

/** The law sign of a check, e.g. "Komutatif: a × b = b × a". */
export const lawSign = (labels: Labels, spec: Spec, step: Step) => {
  const boat = boatOf(spec, step);
  return fill(labels.laws[step.law], { ...symbolsOf(labels, boat), ...cutVars(boat, step) });
};

/** A member as the crew wrote it ("[3,5]", "2/4", "−2"). */
export const memberText = (boat: BoatSpec, member: string) => showRaw(boat, parseEl(member));

/** The cargo labels of a boat as written, with "…" crates where the set goes on. */
export const cargoTexts = ({ dots }: Labels, boat: BoatSpec) => {
  const { cargo, more } = boat;
  const items = map(cargo, (c) => memberText(boat, c));
  return match(more)
    .with("both", () => [dots, ...items, dots])
    .with("end", () => [...items, dots])
    .otherwise(() => items);
};

/** A slot's sign: "a = 3", or "a = ?" while it is empty. */
export const slotSign = ({ slotText, slots, slotEmpty }: Labels, key: string, value: string | null) =>
  fill(slotText, { name: slots[key] ?? key, val: value ?? slotEmpty });

/** The two result lines of a tested case. */
export function resultLines(labels: Labels, boat: BoatSpec, law: LawKey, outcome: Outcome, step: Step): string[] {
  const { vals, isAgreed, isPre, isPost } = outcome;
  const { tailZero, tailClass, tailYes, tailList, tailNone } = labels;
  const sym = symbolsOf(labels, boat);
  const mark = (isOk: boolean) => (isOk ? labels.sym.yes : labels.sym.no);
  const vars = {
    ...sym,
    ...cutVars(boat, step),
    ...vals,
    rel: isAgreed ? sym.le : sym.nle,
    pre: mark(isPre),
    post: mark(isPost),
    op: law === "invMul" ? sym.times : sym.plus,
  };
  const tail = match(outcome)
    .with({ unfair: "zero" }, () => tailZero)
    .with({ unfair: "class" }, () => tailClass)
    .with({ tail: "yes" }, () => tailYes)
    .with({ tail: "list" }, () => tailList)
    .with({ tail: "none" }, () => tailNone)
    .otherwise(() => null);
  const lines = labels.lines[law] ?? [];
  return map(lines, (line, index) => fill(index === 1 && tail ? tail : line, vars));
}

/** The verdict word of a tested case (said in toasts). */
export const verdictOf = ({ verdict }: Labels, law: LawKey, { status }: Outcome) =>
  match(law)
    .when(() => isConstructive(law), () => status === "hit" ? verdict.found : verdict.notFound)
    .otherwise(() => verdict[status]);

/** The plaques of a check in order, with the id each click reports. */
export function plaquesOf(labels: Labels, step: Step): { id: string; text: string }[] {
  const { lookPlaque, accusePlaque } = labels;
  const hasWitness = SLOT_KEYS[step.law].length > 0;
  return [
    ...(hasWitness ? [{ id: "look", text: lookPlaque }, { id: "accuse", text: accusePlaque }] : []),
    ...map(step.cards, ({ sign }, index) => ({ id: `card:${index}`, text: sign })),
  ];
}

/** The line read when a check opens: its own words first, then how to settle it. */
export function introText(labels: Labels, step: Step) {
  const { say } = step;
  const { introCut, introWitness, introReason } = labels;
  const general = match(step)
    .when(() => isConstructive(step.law), () => introCut)
    .when(() => SLOT_KEYS[step.law].length > 0, () => introWitness)
    .otherwise(() => introReason);
  return say ? `${say} ${general}` : general;
}
