import { compact, constant, join, map } from "lodash-es";
import { match } from "ts-pattern";
import { canBeDone, formationIn, type RoundInformation, type Seating } from "./round";
import { caresAbout, meets, unshown } from "./rules";
import { emptyRugs, sharedRugs, unplaced, type Formation } from "./formation";
import { contractOk, fill, howPossible, listText, whoOn, whyImpossible } from "./text";
import type { Labels } from "./types";
import type { BrokenFlaw, UnshownFlaw, FlawTextInput, WhenCallsInput, WhenUnplacedInput } from "./judge-types";

/** Judging a formation on the clap (or on Tolak), and the teaching message of each verdict. */

export type Verdict =
  | { readonly kind: "ok" }
  | { readonly kind: "refused" }
  | { readonly kind: "wrongRefuse" }
  | { readonly kind: "missedRefuse" }
  | { readonly kind: "noRefuse" }
  | { readonly kind: "unplaced"; readonly who: string[] }
  | { readonly kind: "broken"; readonly empty: string[]; readonly shared: string[] }
  | { readonly kind: "unshown"; readonly empty: string[]; readonly shared: string[] }
  | { readonly kind: "calls"; readonly left: number };

export interface Judged extends Seating {
  readonly marks: string[];
  readonly answered: number;
}

/** The verdict when the bar ends or the player claps (Tepuk). */
export function judgeClap(information: RoundInformation, judged: Judged): Verdict {
  const formation = formationIn(information, judged);
  const { specification } = information;
  if (!canBeDone(information, judged)) return { kind: "missedRefuse" };
  const whenSaksiVerdict = (): Verdict => {
    const left = unshown(formation, judged.marks);
    return left.empty.length || left.shared.length ? { kind: "unshown", ...left } : { kind: "ok" };
  };
  const whenBalik = (): Verdict =>
    judged.answered < formation.rugs.length
      ? { kind: "calls", left: formation.rugs.length - judged.answered }
      : { kind: "ok" };
  const whenAturVerdict = (): Verdict => {
    const contract = specification.contract ?? "bijektif";
    const who = unplaced(formation);
    if (who.length) return { kind: "unplaced", who };
    if (meets(contract, formation)) return { kind: "ok" };
    const care = caresAbout(contract);
    return {
      kind: "broken",
      empty: care.isEmptyCase ? emptyRugs(formation) : [],
      shared: care.isShared ? sharedRugs(formation) : [],
    };
  };
  return match(specification.kind)
    .with("saksi", whenSaksiVerdict)
    .with("balik", whenBalik)
    .with("atur", whenAturVerdict)
    .exhaustive();
}

/** The verdict of Tolak: right only when the contract cannot be kept. */
export function judgeRefuse(information: RoundInformation, judged: Judged): Verdict {
  if (information.specification.kind === "saksi") return { kind: "noRefuse" };
  return canBeDone(information, judged) ? { kind: "wrongRefuse" } : { kind: "refused" };
}

/** Mats a verdict lights up as witnesses. */
export const witnessesOf = (verdict: Verdict) =>
  verdict.kind === "broken" || verdict.kind === "unshown" ? [...verdict.empty, ...verdict.shared] : [];

/** Is the verdict a mistake (costs semangat)? Unfinished work is only late. */
export const isMistake = ({ kind }: Verdict) =>
  kind === "wrongRefuse" || kind === "missedRefuse" || kind === "broken" || kind === "unshown";

const flawText = (
  information: RoundInformation,
  labels: Labels,
  formation: Formation,
  { empty, shared }: FlawTextInput,
  keys: [string, string]
) =>
  join(
    compact([
      empty[0] ? fill(keys[0], { mat: information.name(empty[0]) }) : null,
      shared[0]
        ? fill(keys[1], { mat: information.name(shared[0]), who: whoOn(information, labels, formation, shared[0]) })
        : null,
    ]),
    " "
  );

/** The toast that explains a verdict by the concept behind it. */
export function verdictText(information: RoundInformation, labels: Labels, judged: Judged, verdict: Verdict): string {
  const {
    okSaksi,
    okSaksiNone,
    okBalik,
    refused,
    missedRefuse,
    wrongRefuse,
    noRefuse,
    unplaced,
    brokenEmpty,
    brokenShared,
    unshownEmpty,
    unshownShared,
    callsLeft,
  } = labels;
  const formation = formationIn(information, judged);
  const { specification, name } = information;
  const whenOk = () => {
    const whenAturText = () =>
      fill(contractOk(labels, specification.contract ?? "bijektif"), {
        n: formation.dancers.length,
        m: formation.rugs.length,
      });
    const whenSaksiText = () => (emptyRugs(formation).length || sharedRugs(formation).length ? okSaksi : okSaksiNone);
    return match(specification.kind)
      .with("atur", whenAturText)
      .with("saksi", whenSaksiText)
      .with("balik", constant(okBalik))
      .exhaustive();
  };
  const whenRefused = () => fill(refused, { why: whyImpossible(information, labels, formation) });
  const whenMissedRefuse = () => fill(missedRefuse, { why: whyImpossible(information, labels, formation) });
  const whenWrongRefuse = () => fill(wrongRefuse, { how: howPossible(information, labels, formation) });
  const whenUnplaced = ({ who }: WhenUnplacedInput) => fill(unplaced, { who: listText(labels, map(who, name)) });
  const whenBroken = (flaw: BrokenFlaw) => flawText(information, labels, formation, flaw, [brokenEmpty, brokenShared]);
  const whenUnshown = (flaw: UnshownFlaw) =>
    flawText(information, labels, formation, flaw, [unshownEmpty, unshownShared]);
  const whenCalls = ({ left }: WhenCallsInput) => fill(callsLeft, { n: left });
  return match(verdict)
    .with({ kind: "ok" }, whenOk)
    .with({ kind: "refused" }, whenRefused)
    .with({ kind: "missedRefuse" }, whenMissedRefuse)
    .with({ kind: "wrongRefuse" }, whenWrongRefuse)
    .with({ kind: "noRefuse" }, constant(noRefuse))
    .with({ kind: "unplaced" }, whenUnplaced)
    .with({ kind: "broken" }, whenBroken)
    .with({ kind: "unshown" }, whenUnshown)
    .with({ kind: "calls" }, whenCalls)
    .exhaustive();
}
