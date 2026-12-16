import { map } from "lodash-es";
import { match } from "ts-pattern";
import { isConstructive, SLOT_KEYS, type LawKey, type Outcome } from "./laws";
import { oneOf, parseEl, showEl, showRaw, zeroOf } from "./numbers";
import type { BoatSpec, Labels, Spec, Step } from "./types";

/** Turns boats, laws and tested cases into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and set braces such as {0, 2, 4}) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const boatOf = (spec: Spec, step: Step): BoatSpec => spec.boats[step.boat ?? 0] ?? spec.boats[0];

/** The boat's symbols: its +, ×, order, 0 and 1. */
export function symbolsOf(labels: Labels, boat: BoatSpec) {
  const zig = boat.kind === "zig";
  const one = oneOf(boat);
  return {
    plus: boat.plus ?? labels.sym.plus,
    times: labels.sym.times,
    le: zig ? labels.sym.zle : labels.sym.le,
    nle: zig ? labels.sym.znle : labels.sym.nle,
    zero: showEl(boat, zeroOf(boat)),
    one: one ? showEl(boat, one) : "?",
    name: boat.name,
  };
}

/** Cut numbers of a step as written (p, x, β's bound). */
const cutVars = (boat: BoatSpec, step: Step) => ({
  p: step.p ? showRaw(boat, parseEl(step.p)) : "",
  x: step.x ? showRaw(boat, parseEl(step.x)) : "",
  beta: step.beta ? showRaw(boat, parseEl(step.beta)) : "",
});

/** The law sign of a check, e.g. "Komutatif: a × b = b × a". */
export const lawSign = (labels: Labels, spec: Spec, step: Step) => {
  const boat = boatOf(spec, step);
  return fill(labels.laws[step.law], { ...symbolsOf(labels, boat), ...cutVars(boat, step) });
};

/** A member as the crew wrote it ("[3,5]", "2/4", "−2"). */
export const memberText = (boat: BoatSpec, member: string) => showRaw(boat, parseEl(member));

/** The cargo labels of a boat as written, with "…" crates where the set goes on. */
export const cargoTexts = (labels: Labels, boat: BoatSpec) => {
  const items = map(boat.cargo, (c) => memberText(boat, c));
  return boat.more === "both" ? [labels.dots, ...items, labels.dots] : boat.more === "end" ? [...items, labels.dots] : items;
};

/** A slot's sign: "a = 3", or "a = ?" while it is empty. */
export const slotSign = (labels: Labels, key: string, value: string | null) =>
  fill(labels.slotText, { name: labels.slots[key] ?? key, val: value ?? labels.slotEmpty });

/** The two result lines of a tested case. */
export function resultLines(labels: Labels, boat: BoatSpec, law: LawKey, o: Outcome, step: Step): string[] {
  const sym = symbolsOf(labels, boat);
  const mark = (ok: boolean) => (ok ? labels.sym.yes : labels.sym.no);
  const vars = {
    ...sym,
    ...cutVars(boat, step),
    ...o.vals,
    rel: o.agree ? sym.le : sym.nle,
    pre: mark(o.pre),
    post: mark(o.post),
    op: law === "invMul" ? sym.times : sym.plus,
  };
  const tail = match(o)
    .with({ unfair: "zero" }, () => labels.tailZero)
    .with({ unfair: "class" }, () => labels.tailClass)
    .with({ tail: "yes" }, () => labels.tailYes)
    .with({ tail: "list" }, () => labels.tailList)
    .with({ tail: "none" }, () => labels.tailNone)
    .otherwise(() => null);
  const lines = labels.lines[law] ?? [];
  return map(lines, (line, i) => fill(i === 1 && tail ? tail : line, vars));
}

/** The verdict word of a tested case (said in toasts). */
export const verdictOf = (labels: Labels, law: LawKey, o: Outcome) =>
  isConstructive(law) ? (o.status === "hit" ? labels.verdict.found : labels.verdict.notFound) : labels.verdict[o.status];

/** The plaques of a check in order, with the id each click reports. */
export function plaquesOf(labels: Labels, step: Step): { id: string; text: string }[] {
  const witness = SLOT_KEYS[step.law].length > 0;
  return [
    ...(witness ? [{ id: "look", text: labels.lookPlaque }, { id: "accuse", text: labels.accusePlaque }] : []),
    ...map(step.cards, (c, i) => ({ id: `card:${i}`, text: c.sign })),
  ];
}

/** The line read when a check opens: its own words first, then how to settle it. */
export function introText(labels: Labels, step: Step) {
  const general = isConstructive(step.law) ? labels.introCut : SLOT_KEYS[step.law].length > 0 ? labels.introWitness : labels.introReason;
  return step.say ? `${step.say} ${general}` : general;
}
