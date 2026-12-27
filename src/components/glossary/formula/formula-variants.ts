import { find, includes, last } from "lodash-es";
import { formulaFitOf, type FormulaLook } from "./formula-lines";
import { formulaWidthOf } from "./formula-width";
import { FORMULA_WIDTH_TIERS, type FormulaWidthTier } from "./GlossaryFormula.styles";

/** Where a way of writing the symbol is shown: everywhere, or only in a wide or a narrow frame. */
export type FormulaShows = "always" | "wide" | "narrow";

/** Whether a way of writing the symbol fades at the frame's edge: never, always, or only in a narrow frame. */
export type FormulaFades = "never" | "always" | "whenNarrow";

/** One way of writing a symbol: its lines, the width tier it is sized for, where it shows, and whether it fades. */
export interface FormulaVariant {
  readonly lines: readonly string[];
  readonly width: FormulaWidthTier;
  readonly shows: FormulaShows;
  readonly fades: FormulaFades;
}

/** About this many letters fit a narrow card (a phone) at the smallest size; a wide card (a desktop grid) holds more. */
const WIDEST_WHOLE_ON_NARROW_CARD = 8.5;
const WIDEST_WHOLE_ON_WIDE_CARD = 14;
/** Two lines, or a fraction, stand twice as tall: on a card they are sized as if this wide, so they fit its height. */
const TALL_ON_CARD_WIDTH = 14;
const FRACTION = "frac";

const fadesOf = (isTooWideWhenWide: boolean, isTooWideWhenNarrow: boolean): FormulaFades => {
  if (isTooWideWhenWide) return "always";
  return isTooWideWhenNarrow ? "whenNarrow" : "never";
};

/** The smallest width tier that holds the formula; the widest when none does. */
const widthTierOf = (width: number): FormulaWidthTier => {
  const isWideEnough = (tier: number) => tier >= width;
  return find(FORMULA_WIDTH_TIERS, isWideEnough) ?? last(FORMULA_WIDTH_TIERS) ?? FORMULA_WIDTH_TIERS[0];
};

const specimenVariantsOf = (tex: string): readonly FormulaVariant[] => {
  const { lines, width } = formulaFitOf(tex, "specimen");
  return [{ lines, width: widthTierOf(width), shows: "always", fades: "never" }];
};

/** A card writes a long symbol on one line where it is wide and on two where it is narrow; a short one, once. */
const cardVariantsOf = (tex: string): readonly FormulaVariant[] => {
  const oneLineWidth = formulaWidthOf(tex);
  const isTall = includes(tex, FRACTION);
  const oneLineTier = widthTierOf(isTall ? Math.max(oneLineWidth, TALL_ON_CARD_WIDTH) : oneLineWidth);
  const narrowFit = formulaFitOf(tex, "card");
  const isTooWideWhenWide = oneLineWidth > WIDEST_WHOLE_ON_WIDE_CARD;
  const oneLineFades = fadesOf(isTooWideWhenWide, oneLineWidth > WIDEST_WHOLE_ON_NARROW_CARD);
  if (narrowFit.lines.length === 1) return [{ lines: [tex], width: oneLineTier, shows: "always", fades: oneLineFades }];
  const wide: FormulaVariant = {
    lines: [tex],
    width: oneLineTier,
    shows: "wide",
    fades: isTooWideWhenWide ? "always" : "never",
  };
  const narrow: FormulaVariant = {
    lines: narrowFit.lines,
    width: widthTierOf(Math.max(narrowFit.width, TALL_ON_CARD_WIDTH)),
    shows: "narrow",
    fades: narrowFit.width > WIDEST_WHOLE_ON_NARROW_CARD ? "always" : "never",
  };
  return [wide, narrow];
};

/** Every way the symbol is written in this look; the frame's width picks which one shows. */
export const formulaVariantsOf = (tex: string, look: FormulaLook) =>
  look === "specimen" ? specimenVariantsOf(tex) : cardVariantsOf(tex);
