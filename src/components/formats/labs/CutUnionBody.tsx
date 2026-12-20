import React from "react";
import { join, map } from "lodash-es";
import type { CutUnionWords } from "@/data/schema/cuts-lab";
import { RichLine } from "./RichLine";
import { CutLevelChips } from "./CutLevelChips";
import type { Flood, UnionMode, unionView } from "./cut-union";
import { realText } from "./cut-real";
import { fractionOrDash } from "./cut-check-lines";
import { fill } from "./inverse-math-text";
import { cut } from "./CutsLabs.styles";

/** Written after the endless run's listed floods. */
const MORE = "…";

const CUT_UNION_BODY = {
  goldStep: { className: cut.step({ tone: "gold" }) },
  warnStep: { className: cut.step({ tone: "warn" }) },
  waterStep: { className: cut.step({ tone: "water" }) },
} as const;

const writeRealText = ({ level }: Flood) => realText(level);

interface CutUnionBodyProps {
  readonly words: CutUnionWords;
  readonly mode: UnionMode;
  readonly floods: Flood[];
  readonly view: ReturnType<typeof unionView>;
  readonly betaId: string;
  readonly onPickBeta: (id: string) => void;
  readonly betaLine: string | null;
}

/** Why the union is a cut, and why it is the least upper bound. */
export function CutUnionBody({ words, mode, floods, view, betaId, onPickBeta, betaLine }: CutUnionBodyProps) {
  if (!view) return <RichLine className={CUT_UNION_BODY.warnStep.className} text={words.emptyLine} />;
  const lam = realText(view.lambda);
  const alpha = realText(view.alpha);
  const lambdaText = fill(words.lambdaLine, {
    list: join([...map(floods, writeRealText), ...(mode === "endless" ? [MORE] : [])], ", "),
    lambda: lam,
  });
  const memberNote =
    mode === "endless" ? (
      <RichLine className={cut.step()} text={fill(words.endless.memberLine, { q: fractionOrDash(view.q), a: alpha })} />
    ) : null;
  const notInNote =
    mode === "endless" ? (
      <RichLine className={CUT_UNION_BODY.goldStep.className} text={fill(words.endless.notInLine, { lambda: lam })} />
    ) : null;
  const betaVerdictClassName = cut.verdict({ ok: view.beta?.kind !== "notBound" });
  const betaNote = betaLine ? <RichLine className={betaVerdictClassName} text={betaLine} /> : null;
  return (
    <div className={cut.panel()}>
      <RichLine className={CUT_UNION_BODY.waterStep.className} text={lambdaText} />
      {memberNote}
      <RichLine
        className={cut.step()}
        text={fill(words.nonEmptyLine, {
          alpha,
          member: fractionOrDash(view.member),
          outside: fractionOrDash(view.outside),
        })}
      />
      <RichLine
        className={cut.step()}
        text={fill(words.initialLine, { p: fractionOrDash(view.p), q: fractionOrDash(view.q), alpha })}
      />
      <RichLine
        className={cut.step()}
        text={fill(words.noMaxLine, { q: fractionOrDash(view.q), bigger: fractionOrDash(view.bigger), alpha })}
      />
      <RichLine className={CUT_UNION_BODY.waterStep.className} text={fill(words.upperLine, { lambda: lam })} />
      {notInNote}
      <CutLevelChips label={words.candidatesLabel} levels={words.candidates} active={[betaId]} onPick={onPickBeta} />
      {betaNote}
    </div>
  );
}
