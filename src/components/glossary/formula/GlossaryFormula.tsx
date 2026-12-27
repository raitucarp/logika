import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { MathTex } from "@/components/MathTex";
import { joinClassNames } from "@/lib/class-names";
import type { FormulaLook } from "./formula-lines";
import { formulaVariantsOf, type FormulaVariant } from "./formula-variants";
import { glossaryFormula as formulaStyles, type FormulaWidthTier } from "./GlossaryFormula.styles";

export type { FormulaLook } from "./formula-lines";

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

interface FormulaLinesProps {
  readonly look: FormulaLook;
  readonly variant: FormulaVariant;
}

/** One way of writing the symbol, sized from its frame's width. */
function FormulaLines({ look, variant: { lines, width, shows, fades } }: FormulaLinesProps) {
  const shapeClassName = formulaStyles.lines({ look, shows, fades });
  const linesClassName = joinClassNames(shapeClassName, sizeClassNameOf(look, width));
  const drawnLines = map(lines, renderLine);
  return <span className={linesClassName}>{drawnLines}</span>;
}

interface FormulaFrameProps {
  readonly children: React.ReactNode;
}

/** The frame measures the width the formula may fill; the lines inside are sized from it. */
const FormulaFrame = ({ children }: FormulaFrameProps) => <span className={formulaStyles.frame()}>{children}</span>;

interface GlossaryFormulaProps {
  readonly tex: string;
  readonly look: FormulaLook;
}

/** A symbol sized to fill its frame, on one line or broken once at its main relation; it never wraps on its own. */
export function GlossaryFormula({ tex, look }: GlossaryFormulaProps) {
  const renderVariant = (variant: FormulaVariant) => <FormulaLines key={variant.shows} look={look} variant={variant} />;
  const drawnVariants = map(formulaVariantsOf(tex, look), renderVariant);
  return <FormulaFrame>{drawnVariants}</FormulaFrame>;
}
