import { constant, includes } from "lodash-es";
import { P, match } from "ts-pattern";
import type { KidState } from "./climb-kids";
import type { PanelContent } from "./panel";
import { finiteSize, type Kid } from "./rules-climb";
import type { Target } from "./state";
import { fill, wrap } from "./text";
import type { ClimbRound, Labels } from "./types";

interface WhenWithKidInput {
  kid: number;
}

interface WhenWithRevealInput {
  reveal: number;
}

/** Wording of the climb: chips over the children, hover notes, and the papan. */

const countOf = ({ count }: Kid) => (typeof count === "number" ? count : 0);

export const climbChip = (labels: Labels, kid: Kid, kidState: KidState) => {
  const whenDead = () => fill(labels.chipDead, { n: countOf(kid) });
  const otherwiseCountChip = () => (kid.count === "inf" ? labels.chipInf : fill(labels.chipCount, { n: countOf(kid) }));
  return match(kidState)
    .with("cut", constant(labels.chipCut))
    .with("fog", constant(labels.chipFog))
    .with("dead", whenDead)
    .otherwise(otherwiseCountChip);
};

/** Hover note of a child (or its fog chip, or the declare button). */
export function climbNote(
  labels: Labels,
  target: Target,
  kids: Kid[],
  forcedAt: number,
  lit: number[],
  lanterns: number
): string | null {
  const kidNote = (index: number) => {
    const kid = kids[index];
    if (!kid) return null;
    const isShown = !kid.isFog || includes(lit, index);
    const whenNotShown = () => fill(labels.noteFog, { n: lanterns });
    const otherwiseFiniteNote = () => fill(labels.noteFinite, { n: countOf(kid) });
    return match({ isCut: kid.count === "cut", isShown, isInf: kid.count === "inf", isForced: forcedAt === index })
      .with({ isCut: true }, constant(labels.noteCut))
      .with({ isShown: false, isForced: true }, constant(labels.noteForced))
      .with({ isShown: false }, whenNotShown)
      .with({ isInf: true }, constant(labels.noteInf))
      .otherwise(otherwiseFiniteNote);
  };
  const whenWithKid = ({ kid }: WhenWithKidInput) => kidNote(kid);
  const whenWithReveal = ({ reveal }: WhenWithRevealInput) =>
    forcedAt === reveal ? labels.noteForced : fill(labels.noteLantern, { n: lanterns });
  return match(target)
    .with({ kid: P.number }, whenWithKid)
    .with({ reveal: P.number }, whenWithReveal)
    .with({ button: "declare" }, constant(labels.noteDeclare))
    .otherwise(constant(null));
}

export function climbPanel(labels: Labels, round: ClimbRound, at: string, lanterns: number): PanelContent {
  const { kind } = round;
  const whenFinite = () => fill(labels.hereFinite, { n: finiteSize(round) });
  const here = match(kind)
    .with("konig", constant(labels.hereKonig))
    .with("wide", constant(labels.hereWide))
    .with("finite", whenFinite)
    .exhaustive();
  const whenKonig = () => (round.base === "binary" ? labels.climbBinary : labels.climbKonig);
  const title = match(kind)
    .with("konig", whenKonig)
    .with("wide", constant(labels.climbWide))
    .with("finite", constant(labels.climbFinite))
    .exhaustive();
  return {
    title,
    lines: [
      fill(labels.climbAt, { s: at }),
      ...wrap(here),
      fill(labels.climbLanterns, { n: lanterns }),
      ...wrap(labels.climbHint),
    ],
    buttons: [{ id: "declare", text: labels.btnDeclare, tone: "plain" }],
  };
}
