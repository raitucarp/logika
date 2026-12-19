import { compact, join, map } from "lodash-es";
import { match } from "ts-pattern";
import { canBeDone, formationIn, type RoundInfo, type Seating } from "./round";
import { caresAbout, emptyMats, meets, sharedMats, unplaced, unshown, type Formation } from "./rules";
import { contractOk, fill, howPossible, listText, whoOn, whyImpossible } from "./text";
import type { Labels } from "./types";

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
export function judgeClap(info: RoundInfo, judged: Judged): Verdict {
  const formation = formationIn(info, judged);
  const { spec } = info;
  if (!canBeDone(info, judged)) return { kind: "missedRefuse" };
  return match(spec.kind)
    .with("saksi", (): Verdict => {
      const left = unshown(formation, judged.marks);
      return left.empty.length || left.shared.length ? { kind: "unshown", ...left } : { kind: "ok" };
    })
    .with("balik", (): Verdict => (judged.answered < formation.mats.length ? { kind: "calls", left: formation.mats.length - judged.answered } : { kind: "ok" }))
    .with("atur", (): Verdict => {
      const contract = spec.contract ?? "bijektif";
      const who = unplaced(formation);
      if (who.length) return { kind: "unplaced", who };
      if (meets(contract, formation)) return { kind: "ok" };
      const care = caresAbout(contract);
      return { kind: "broken", empty: care.isEmptyCase ? emptyMats(formation) : [], shared: care.isShared ? sharedMats(formation) : [] };
    })
    .exhaustive();
}

/** The verdict of Tolak: right only when the contract cannot be kept. */
export function judgeRefuse(info: RoundInfo, judged: Judged): Verdict {
  if (info.spec.kind === "saksi") return { kind: "noRefuse" };
  return canBeDone(info, judged) ? { kind: "wrongRefuse" } : { kind: "refused" };
}

/** Mats a verdict lights up as witnesses. */
export const witnessesOf = (verdict: Verdict) => (verdict.kind === "broken" || verdict.kind === "unshown" ? [...verdict.empty, ...verdict.shared] : []);

/** Is the verdict a mistake (costs semangat)? Unfinished work is only late. */
export const isMistake = ({ kind }: Verdict) => kind === "wrongRefuse" || kind === "missedRefuse" || kind === "broken" || kind === "unshown";

const flawText = (info: RoundInfo, labels: Labels, formation: Formation, { empty, shared }: { readonly empty: string[]; readonly shared: string[] }, keys: [string, string]) =>
  join(
    compact([
      empty[0] ? fill(keys[0], { mat: info.name(empty[0]) }) : null,
      shared[0] ? fill(keys[1], { mat: info.name(shared[0]), who: whoOn(info, labels, formation, shared[0]) }) : null,
    ]),
    " "
  );

/** The toast that explains a verdict by the concept behind it. */
export function verdictText(info: RoundInfo, labels: Labels, judged: Judged, verdict: Verdict): string {
  const { okSaksi, okSaksiNone, okBalik, refused, missedRefuse, wrongRefuse, noRefuse, unplaced, brokenEmpty, brokenShared, unshownEmpty, unshownShared, callsLeft } = labels;
  const formation = formationIn(info, judged);
  const { spec, name } = info;
  return match(verdict)
    .with({ kind: "ok" }, () =>
      match(spec.kind)
        .with("atur", () => fill(contractOk(labels, spec.contract ?? "bijektif"), { n: formation.dancers.length, m: formation.mats.length }))
        .with("saksi", () => (emptyMats(formation).length || sharedMats(formation).length ? okSaksi : okSaksiNone))
        .with("balik", () => okBalik)
        .exhaustive()
    )
    .with({ kind: "refused" }, () => fill(refused, { why: whyImpossible(info, labels, formation) }))
    .with({ kind: "missedRefuse" }, () => fill(missedRefuse, { why: whyImpossible(info, labels, formation) }))
    .with({ kind: "wrongRefuse" }, () => fill(wrongRefuse, { how: howPossible(info, labels, formation) }))
    .with({ kind: "noRefuse" }, () => noRefuse)
    .with({ kind: "unplaced" }, ({ who }) => fill(unplaced, { who: listText(labels, map(who, name)) }))
    .with({ kind: "broken" }, (b) => flawText(info, labels, formation, b, [brokenEmpty, brokenShared]))
    .with({ kind: "unshown" }, (u) => flawText(info, labels, formation, u, [unshownEmpty, unshownShared]))
    .with({ kind: "calls" }, ({ left }) => fill(callsLeft, { n: left }))
    .exhaustive();
}
