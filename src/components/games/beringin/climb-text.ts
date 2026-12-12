import { includes } from "lodash-es";
import { P, match } from "ts-pattern";
import type { KidState } from "./climb-kids";
import type { PanelContent } from "./panel";
import { finiteSize, type Kid } from "./rules-climb";
import type { Target } from "./state";
import { fill, wrap } from "./text";
import type { ClimbRound, Labels } from "./types";

/** Wording of the climb: chips over the children, hover notes, and the papan. */

const countOf = (k: Kid) => (typeof k.count === "number" ? k.count : 0);

export const climbChip = (labels: Labels, k: Kid, s: KidState) =>
  match(s)
    .with("cut", () => labels.chipCut)
    .with("fog", () => labels.chipFog)
    .with("dead", () => fill(labels.chipDead, { n: countOf(k) }))
    .otherwise(() => (k.count === "inf" ? labels.chipInf : fill(labels.chipCount, { n: countOf(k) })));

/** Hover note of a child (or its fog chip, or the declare button). */
export function climbNote(labels: Labels, t: Target, kids: Kid[], forcedAt: number, lit: number[], lanterns: number): string | null {
  const kidNote = (i: number) => {
    const k = kids[i];
    if (!k) return null;
    const shown = !k.fog || includes(lit, i);
    return match({ cut: k.count === "cut", shown, inf: k.count === "inf", forced: forcedAt === i })
      .with({ cut: true }, () => labels.noteCut)
      .with({ shown: false, forced: true }, () => labels.noteForced)
      .with({ shown: false }, () => fill(labels.noteFog, { n: lanterns }))
      .with({ inf: true }, () => labels.noteInf)
      .otherwise(() => fill(labels.noteFinite, { n: countOf(k) }));
  };
  return match(t)
    .with({ kid: P.number }, ({ kid }) => kidNote(kid))
    .with({ reveal: P.number }, ({ reveal }) => (forcedAt === reveal ? labels.noteForced : fill(labels.noteLantern, { n: lanterns })))
    .with({ button: "declare" }, () => labels.noteDeclare)
    .otherwise(() => null);
}

export function climbPanel(labels: Labels, round: ClimbRound, at: string, lanterns: number): PanelContent {
  const here = match(round.kind)
    .with("konig", () => labels.hereKonig)
    .with("wide", () => labels.hereWide)
    .with("finite", () => fill(labels.hereFinite, { n: finiteSize(round) }))
    .exhaustive();
  const title = match(round.kind)
    .with("konig", () => (round.base === "binary" ? labels.climbBinary : labels.climbKonig))
    .with("wide", () => labels.climbWide)
    .with("finite", () => labels.climbFinite)
    .exhaustive();
  return {
    title,
    lines: [fill(labels.climbAt, { s: at }), ...wrap(here), fill(labels.climbLanterns, { n: lanterns }), ...wrap(labels.climbHint)],
    buttons: [{ id: "declare", text: labels.btnDeclare, tone: "plain" }],
  };
}
