import React from "react";
import { find, includes, last, map } from "lodash-es";
import { match } from "ts-pattern";
import { MathTex } from "@/components/MathTex";
import { joinClassNames } from "@/lib/class-names";
import { formulaFitOf, type FormulaLook } from "./formula-lines";
import { FORMULA_WIDTH_TIERS, glossaryFormula as formulaStyles, type FormulaWidthTier } from "./GlossaryFormula.styles";

export type { FormulaLook } from "./formula-lines";

/** The smallest width tier that holds the formula; the widest when none does. */
const widthTierOf = (width: number): FormulaWidthTier => {
  const isWideEnough = (tier: number) => tier >= width;
  return find(FORMULA_WIDTH_TIERS, isWideEnough) ?? last(FORMULA_WIDTH_TIERS) ?? FORMULA_WIDTH_TIERS[0];
};

const sizeClassNameOf = (look: FormulaLook, width: FormulaWidthTier) => {
  const sizeOnPage = () => formulaStyles.specimenSize({ width });
  const sizeOnCard = () => formulaStyles.cardSize({ width });
  return match(look).with("specimen", sizeOnPage).with("card", sizeOnCard).exhaustive();
};

interface FormulaLineProps {
  readonly tex: string;
}

const FormulaLine = ({ tex }: FormulaLineProps) => (
  <span className={formulaStyles.line()}>
    <MathTex tex={tex} />
  </span>
);

const renderLine = (line: string) => <FormulaLine key={line} tex={line} />;

/** On a phone a small card holds about this many letters beside its picture, at the smallest size. */
const WIDEST_WHOLE_ON_CARD = 8.5;
/** Two lines, or a fraction, stand twice as tall: on a small card they are sized as if this wide, so they fit its height. */
const TALL_ON_CARD_WIDTH = 10;
const FRACTION = "frac";

interface FormulaFrameProps {
  readonly isClipped: boolean;
  readonly className: string;
  readonly children: React.ReactNode;
}

/** The frame measures the width the formula may fill; the lines inside are sized from it. */
const FormulaFrame = ({ isClipped, className, children }: FormulaFrameProps) => (
  <span className={formulaStyles.frame({ clipped: isClipped })}>
    <span className={className}>{children}</span>
  </span>
);

interface GlossaryFormulaProps {
  readonly tex: string;
  readonly look: FormulaLook;
}

/** A symbol sized to fill its frame, on one line or broken once at its main relation; it never wraps on its own. */
export function GlossaryFormula({ tex, look }: GlossaryFormulaProps) {
  const { lines, width } = formulaFitOf(tex, look);
  const isTallOnCard = look === "card" && (lines.length > 1 || includes(tex, FRACTION));
  const sizedWidth = isTallOnCard ? Math.max(width, TALL_ON_CARD_WIDTH) : width;
  const linesClassName = joinClassNames(formulaStyles.lines({ look }), sizeClassNameOf(look, widthTierOf(sizedWidth)));
  const drawnLines = map(lines, renderLine);
  const isClipped = look === "card" && width > WIDEST_WHOLE_ON_CARD;
  return (
    <FormulaFrame isClipped={isClipped} className={linesClassName}>
      {drawnLines}
    </FormulaFrame>
  );
}
