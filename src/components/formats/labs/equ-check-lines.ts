import { match, P } from "ts-pattern";
import type { EquMatchConfig, EquRule } from "@/data/schema/equinumerosity-lab";
import { fill } from "./inv-math";
import { numText, type MatchReport, type RuleReport } from "./equ-math";

export type CheckTone = "ok" | "fail" | "skip";

export interface CheckLine {
  readonly id: "function" | "injective" | "surjective";
  readonly label: string;
  readonly tone: CheckTone;
  readonly text: string;
}

const line = (id: CheckLine["id"], label: string, tone: CheckTone, text: string): CheckLine => ({ id, label, tone, text });

/** The three checks of hand-laid links, each with its first witness (names of diners and plates). */
export function finiteChecks(c: EquMatchConfig, r: MatchReport, nameOf: (id: string) => string): CheckLine[] {
  const fn = match(r)
    .with({ missing: [P.string, ...P.array()] }, ({ missing }) => line("function", c.functionCheck.label, "fail", fill(c.functionCheck.fail, { a: nameOf(missing[0]) })))
    .with({ doubled: [P.string, ...P.array()] }, ({ doubled }) => line("function", c.functionCheck.label, "fail", fill(c.functionCheck.failDouble, { a: nameOf(doubled[0]) })))
    .otherwise(() => line("function", c.functionCheck.label, "ok", c.functionCheck.ok));
  const skip = (id: CheckLine["id"], label: string) => line(id, label, "skip", c.skippedLine);
  const inj = match(r)
    .with({ isFunction: false }, () => skip("injective", c.injectiveCheck.label))
    .with({ shared: [P._, ...P.array()] }, ({ shared: [{ to, from, from2 }] }) =>
      line("injective", c.injectiveCheck.label, "fail", fill(c.injectiveCheck.fail, { b: nameOf(to), a: nameOf(from), a2: nameOf(from2) }))
    )
    .otherwise(() => line("injective", c.injectiveCheck.label, "ok", c.injectiveCheck.ok));
  const sur = match(r)
    .with({ isFunction: false }, () => skip("surjective", c.surjectiveCheck.label))
    .with({ idle: [P.string, ...P.array()] }, ({ idle: [b] }) => line("surjective", c.surjectiveCheck.label, "fail", fill(c.surjectiveCheck.fail, { b: nameOf(b) })))
    .otherwise(() => line("surjective", c.surjectiveCheck.label, "ok", c.surjectiveCheck.ok));
  return [fn, inj, sur];
}

/** The three checks of a rule between endless rows: a witness for each failure, the rule's own reason for each success. */
export function ruleChecks(c: EquMatchConfig, r: RuleReport, rule: EquRule): CheckLine[] {
  const fn = r.outside
    ? line("function", c.functionCheck.label, "fail", fill(c.functionCheck.failOutside, { a: numText(r.outside.a), b: numText(r.outside.b) }))
    : line("function", c.functionCheck.label, "ok", c.functionCheck.ok);
  const inj = match(r)
    .with({ isFunction: false }, () => line("injective", c.injectiveCheck.label, "skip", c.skippedLine))
    .with({ clash: P.nonNullable }, ({ clash: { a, a2, b } }) =>
      line("injective", c.injectiveCheck.label, "fail", fill(c.injectiveCheck.fail, { b: numText(b), a: numText(a), a2: numText(a2) }))
    )
    .otherwise(() => line("injective", c.injectiveCheck.label, "ok", rule.injectiveWhy ?? c.injectiveCheck.ok));
  const sur = match(r)
    .with({ isFunction: false }, () => line("surjective", c.surjectiveCheck.label, "skip", c.skippedLine))
    .with({ miss: P.number }, ({ miss }) => line("surjective", c.surjectiveCheck.label, "fail", fill(c.surjectiveCheck.fail, { b: numText(miss) })))
    .otherwise(() => line("surjective", c.surjectiveCheck.label, "ok", rule.surjectiveWhy ?? c.surjectiveCheck.ok));
  return [fn, inj, sur];
}
