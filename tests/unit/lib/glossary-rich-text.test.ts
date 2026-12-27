import katex from "katex";
import { filter, flatMap, some, split, startsWith } from "lodash-es";
import { describe, expect, it } from "vitest";
import { OPENLOGIC_MACROS } from "@/components/MathTex";
import { INLINE_MATH_PATTERN } from "@/components/math/latex-normalizer";
import { leavesRawLatex } from "@/components/rich-math-text-parts";
import { GLOSSARY_ENTRIES } from "@/data/glossary";
import type { GlossaryEntry } from "@/data/glossary";
import { glossaryExtraOf } from "@/data/glossary-extras";

const STRICT_KATEX = { throwOnError: true, strict: false, macros: OPENLOGIC_MACROS };

const isOddPosition = (_part: string, partIndex: number) => partIndex % 2 === 1;
const isDollarMath = (part: string) => startsWith(part, "$");
const dollarMathOf = (text: string) => filter(filter(split(text, INLINE_MATH_PATTERN), isOddPosition), isDollarMath);

const textsOf = ({ id, meaning }: GlossaryEntry) => {
  const extra = glossaryExtraOf(id);
  return [meaning, extra?.comparison ?? "", extra?.story ?? ""];
};
const allFormulas = flatMap(flatMap(GLOSSARY_ENTRIES, textsOf), dollarMathOf);
const formulasForKatex = filter(allFormulas, leavesRawLatex);

const renderStrictly = (formula: string) => katex.renderToString(formula.slice(1, -1), STRICT_KATEX);
const isParameterTheoremFormula = (formula: string) => formula.includes("s^m_n(e");
const expectKatexToRead = (formula: string) => {
  const renderFormula = () => renderStrictly(formula);
  expect(renderFormula).not.toThrow();
};

describe("formulas in Kamus prose", () => {
  it("tells nested scripts, which the highlighter cannot draw, from simple ones", () => {
    expect(leavesRawLatex("$c^{\\mathfrak{M}}$")).toBe(true);
    expect(leavesRawLatex("$\\vDash_L$")).toBe(true);
    expect(leavesRawLatex("$x_1$")).toBe(false);
    expect(leavesRawLatex("$a_{m-1}$")).toBe(false);
    expect(leavesRawLatex("$\\varphi \\to \\psi$")).toBe(false);
  });

  it("finds the s-m-n formula among those handed to KaTeX", () => {
    expect(formulasForKatex.length).toBeGreaterThan(0);
    expect(some(formulasForKatex, isParameterTheoremFormula)).toBe(true);
  });

  it.each(formulasForKatex)("hands KaTeX only formulas it can read: %s", expectKatexToRead);
});
