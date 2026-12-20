import { match, P } from "ts-pattern";
import type { EquinumerosityMatchConfiguration, EquinumerosityRule } from "@/data/schema/equinumerosity-lab";
import { fill } from "./inverse-math-text";
import { numberText, type RuleReport } from "./equinumerosity-math";
import { type MatchReport } from "./equinumerosity-links";
import type {
  NameOfFunction,
  WhenDinerDoubledInput,
  WhenDinerMissingInput,
  WhenPlateIdleInput,
  WhenSharedInput,
  WhenWithClashInput,
  WhenWithMissInput,
} from "./equinumerosity-check-lines-types";

export type CheckTone = "ok" | "fail" | "skip";

export interface CheckLine {
  readonly id: "function" | "injective" | "surjective";
  readonly label: string;
  readonly tone: CheckTone;
  readonly text: string;
}

const line = (id: CheckLine["id"], label: string, tone: CheckTone, text: string): CheckLine => ({
  id,
  label,
  tone,
  text,
});

/** The three checks of hand-laid links, each with its first witness (names of diners and plates). */
export function finiteChecks(
  configuration: EquinumerosityMatchConfiguration,
  report: MatchReport,
  nameOf: NameOfFunction
): CheckLine[] {
  const whenDinerMissing = ({ missing }: WhenDinerMissingInput) =>
    line(
      "function",
      configuration.functionCheck.label,
      "fail",
      fill(configuration.functionCheck.fail, { a: nameOf(missing[0]) })
    );
  const whenDinerDoubled = ({ doubled }: WhenDinerDoubledInput) =>
    line(
      "function",
      configuration.functionCheck.label,
      "fail",
      fill(configuration.functionCheck.failDouble, { a: nameOf(doubled[0]) })
    );
  const otherwiseOtherLine = () =>
    line("function", configuration.functionCheck.label, "ok", configuration.functionCheck.ok);
  const otherLine = match(report)
    .with({ missing: [P.string, ...P.array()] }, whenDinerMissing)
    .with({ doubled: [P.string, ...P.array()] }, whenDinerDoubled)
    .otherwise(otherwiseOtherLine);
  const skip = (id: CheckLine["id"], label: string) => line(id, label, "skip", configuration.skippedLine);
  const whenInjectiveSkipped = () => skip("injective", configuration.injectiveCheck.label);
  const whenShared = ({ shared: [{ to, from, from2 }] }: WhenSharedInput) =>
    line(
      "injective",
      configuration.injectiveCheck.label,
      "fail",
      fill(configuration.injectiveCheck.fail, { b: nameOf(to), a: nameOf(from), a2: nameOf(from2) })
    );
  const otherwiseInjective = () =>
    line("injective", configuration.injectiveCheck.label, "ok", configuration.injectiveCheck.ok);
  const injective = match(report)
    .with({ isFunction: false }, whenInjectiveSkipped)
    .with({ shared: [P._, ...P.array()] }, whenShared)
    .otherwise(otherwiseInjective);
  const whenSurjectiveSkipped = () => skip("surjective", configuration.surjectiveCheck.label);
  const whenPlateIdle = ({ idle: [idlePlate] }: WhenPlateIdleInput) =>
    line(
      "surjective",
      configuration.surjectiveCheck.label,
      "fail",
      fill(configuration.surjectiveCheck.fail, { b: nameOf(idlePlate) })
    );
  const otherwiseSurjective = () =>
    line("surjective", configuration.surjectiveCheck.label, "ok", configuration.surjectiveCheck.ok);
  const surjective = match(report)
    .with({ isFunction: false }, whenSurjectiveSkipped)
    .with({ idle: [P.string, ...P.array()] }, whenPlateIdle)
    .otherwise(otherwiseSurjective);
  return [otherLine, injective, surjective];
}

/** The three checks of a rule between endless rows: a witness for each failure, the rule's own reason for each success. */
export function ruleChecks(
  configuration: EquinumerosityMatchConfiguration,
  report: RuleReport,
  rule: EquinumerosityRule
): CheckLine[] {
  const otherLine = report.outside
    ? line(
        "function",
        configuration.functionCheck.label,
        "fail",
        fill(configuration.functionCheck.failOutside, {
          a: numberText(report.outside.member),
          b: numberText(report.outside.image),
        })
      )
    : line("function", configuration.functionCheck.label, "ok", configuration.functionCheck.ok);
  const whenRuleInjectiveSkipped = () =>
    line("injective", configuration.injectiveCheck.label, "skip", configuration.skippedLine);
  const whenWithClash = ({ clash: { firstMember, secondMember, image } }: WhenWithClashInput) =>
    line(
      "injective",
      configuration.injectiveCheck.label,
      "fail",
      fill(configuration.injectiveCheck.fail, {
        b: numberText(image),
        a: numberText(firstMember),
        a2: numberText(secondMember),
      })
    );
  const otherwiseRuleInjective = () =>
    line("injective", configuration.injectiveCheck.label, "ok", rule.injectiveWhy ?? configuration.injectiveCheck.ok);
  const injective = match(report)
    .with({ isFunction: false }, whenRuleInjectiveSkipped)
    .with({ clash: P.nonNullable }, whenWithClash)
    .otherwise(otherwiseRuleInjective);
  const whenRuleSurjectiveSkipped = () =>
    line("surjective", configuration.surjectiveCheck.label, "skip", configuration.skippedLine);
  const whenWithMiss = ({ miss }: WhenWithMissInput) =>
    line(
      "surjective",
      configuration.surjectiveCheck.label,
      "fail",
      fill(configuration.surjectiveCheck.fail, { b: numberText(miss) })
    );
  const otherwiseRuleSurjective = () =>
    line(
      "surjective",
      configuration.surjectiveCheck.label,
      "ok",
      rule.surjectiveWhy ?? configuration.surjectiveCheck.ok
    );
  const surjective = match(report)
    .with({ isFunction: false }, whenRuleSurjectiveSkipped)
    .with({ miss: P.number }, whenWithMiss)
    .otherwise(otherwiseRuleSurjective);
  return [otherLine, injective, surjective];
}
