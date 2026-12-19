import { includes } from "lodash-es";
import { P, match } from "ts-pattern";
import type { KidState } from "./climb-kids";
import type { PanelContent } from "./panel";
import { finiteSize, type Kid } from "./rules-climb";
import type { Target } from "./state";
import { fill, wrap } from "./text";
import type { ClimbRound, Labels } from "./types";

/** Wording of the climb: chips over the children, hover notes, and the papan. */

const countOf = ({ count }: Kid) => (typeof count === "number" ? count : 0);

export const climbChip = (labels: Labels, kid: Kid, kidState: KidState) =>
  match(kidState)
    .with("cut", () => labels.chipCut)
    .with("fog", () => labels.chipFog)
    .with("dead", () => fill(labels.chipDead, { n: countOf(kid) }))
    .otherwise(() => (kid.count === "inf" ? labels.chipInf : fill(labels.chipCount, { n: countOf(kid) })));

/** Hover note of a child (or its fog chip, or the declare button). */
export function climbNote(labels: Labels, target: Target, kids: Kid[], forcedAt: number, lit: number[], lanterns: number): string | null {
  const kidNote = (index: number) => {
    const kid = kids[index];
    if (!kid) return null;
    const isShown = !kid.isFog || includes(lit, index);
    return match({ isCut: kid.count === "cut", isShown, isInf: kid.count === "inf", isForced: forcedAt === index })
      .with({ isCut: true }, () => labels.noteCut)
      .with({ isShown: false, isForced: true }, () => labels.noteForced)
      .with({ isShown: false }, () => fill(labels.noteFog, { n: lanterns }))
      .with({ isInf: true }, () => labels.noteInf)
      .otherwise(() => fill(labels.noteFinite, { n: countOf(kid) }));
  };
  return match(target)
    .with({ kid: P.number }, ({ kid }) => kidNote(kid))
    .with({ reveal: P.number }, ({ reveal }) => (forcedAt === reveal ? labels.noteForced : fill(labels.noteLantern, { n: lanterns })))
    .with({ button: "declare" }, () => labels.noteDeclare)
    .otherwise(() => null);
}

export function climbPanel(labels: Labels, round: ClimbRound, at: string, lanterns: number): PanelContent {
  const { kind } = round;
  const here = match(kind)
    .with("konig", () => labels.hereKonig)
    .with("wide", () => labels.hereWide)
    .with("finite", () => fill(labels.hereFinite, { n: finiteSize(round) }))
    .exhaustive();
  const title = match(kind)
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
