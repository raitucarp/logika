import { compact, join, map } from "lodash-es";
import { match } from "ts-pattern";
import { canBeDone, formationIn, type RoundInfo, type Seating } from "./round";
import { caresAbout, emptyMats, meets, sharedMats, unplaced, unshown, type Formation } from "./rules";
import { contractOk, fill, howPossible, listText, whoOn, whyImpossible } from "./text";
import type { Labels } from "./types";

/** Judging a formation on the clap (or on Tolak), and the teaching message of each verdict. */

export type Verdict =
  | { kind: "ok" }
  | { kind: "refused" }
  | { kind: "wrongRefuse" }
  | { kind: "missedRefuse" }
  | { kind: "noRefuse" }
  | { kind: "unplaced"; who: string[] }
  | { kind: "broken"; empty: string[]; shared: string[] }
  | { kind: "unshown"; empty: string[]; shared: string[] }
  | { kind: "calls"; left: number };

export interface Judged extends Seating {
  marks: string[];
  answered: number;
}

/** The verdict when the bar ends or the player claps (Tepuk). */
export function judgeClap(info: RoundInfo, s: Judged): Verdict {
  const f = formationIn(info, s);
  const r = info.spec;
  if (!canBeDone(info, s)) return { kind: "missedRefuse" };
  return match(r.kind)
    .with("saksi", (): Verdict => {
      const left = unshown(f, s.marks);
      return left.empty.length || left.shared.length ? { kind: "unshown", ...left } : { kind: "ok" };
    })
    .with("balik", (): Verdict => (s.answered < f.mats.length ? { kind: "calls", left: f.mats.length - s.answered } : { kind: "ok" }))
    .with("atur", (): Verdict => {
      const c = r.contract ?? "bijektif";
      const who = unplaced(f);
      if (who.length) return { kind: "unplaced", who };
      if (meets(c, f)) return { kind: "ok" };
      const care = caresAbout(c);
      return { kind: "broken", empty: care.empty ? emptyMats(f) : [], shared: care.shared ? sharedMats(f) : [] };
    })
    .exhaustive();
}

/** The verdict of Tolak: right only when the contract cannot be kept. */
export function judgeRefuse(info: RoundInfo, s: Judged): Verdict {
  if (info.spec.kind === "saksi") return { kind: "noRefuse" };
  return canBeDone(info, s) ? { kind: "wrongRefuse" } : { kind: "refused" };
}

/** Mats a verdict lights up as witnesses. */
export const witnessesOf = (v: Verdict) => (v.kind === "broken" || v.kind === "unshown" ? [...v.empty, ...v.shared] : []);

/** Is the verdict a mistake (costs semangat)? Unfinished work is only late. */
export const isMistake = (v: Verdict) => v.kind === "wrongRefuse" || v.kind === "missedRefuse" || v.kind === "broken" || v.kind === "unshown";

const flawText = (info: RoundInfo, labels: Labels, f: Formation, v: { empty: string[]; shared: string[] }, keys: [string, string]) =>
  join(
    compact([
      v.empty[0] ? fill(keys[0], { mat: info.name(v.empty[0]) }) : null,
      v.shared[0] ? fill(keys[1], { mat: info.name(v.shared[0]), who: whoOn(info, labels, f, v.shared[0]) }) : null,
    ]),
    " "
  );

/** The toast that explains a verdict by the concept behind it. */
export function verdictText(info: RoundInfo, labels: Labels, s: Judged, v: Verdict): string {
  const f = formationIn(info, s);
  const r = info.spec;
  return match(v)
    .with({ kind: "ok" }, () =>
      match(r.kind)
        .with("atur", () => fill(contractOk(labels, r.contract ?? "bijektif"), { n: f.dancers.length, m: f.mats.length }))
        .with("saksi", () => (emptyMats(f).length || sharedMats(f).length ? labels.okSaksi : labels.okSaksiNone))
        .with("balik", () => labels.okBalik)
        .exhaustive()
    )
    .with({ kind: "refused" }, () => fill(labels.refused, { why: whyImpossible(info, labels, f) }))
    .with({ kind: "missedRefuse" }, () => fill(labels.missedRefuse, { why: whyImpossible(info, labels, f) }))
    .with({ kind: "wrongRefuse" }, () => fill(labels.wrongRefuse, { how: howPossible(info, labels, f) }))
    .with({ kind: "noRefuse" }, () => labels.noRefuse)
    .with({ kind: "unplaced" }, ({ who }) => fill(labels.unplaced, { who: listText(labels, map(who, info.name)) }))
    .with({ kind: "broken" }, (b) => flawText(info, labels, f, b, [labels.brokenEmpty, labels.brokenShared]))
    .with({ kind: "unshown" }, (u) => flawText(info, labels, f, u, [labels.unshownEmpty, labels.unshownShared]))
    .with({ kind: "calls" }, ({ left }) => fill(labels.callsLeft, { n: left }))
    .exhaustive();
}
