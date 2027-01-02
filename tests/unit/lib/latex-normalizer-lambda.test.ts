import { filter, split } from "lodash-es";
import { describe, expect, it } from "vitest";
import { normalizeInlineLatex, TOKEN_SPLIT_PATTERN } from "@/components/math/latex-normalizer";
import { leavesRawLatex } from "@/components/rich-math-text-parts";

/** The pieces RichMathText draws one by one: captured tokens sit at odd positions, plain text between them. */
const tokensOf = (expression: string) => split(normalizeInlineLatex(expression), TOKEN_SPLIT_PATTERN);

const isCapturedPiece = (_piece: string, pieceIndex: number) => pieceIndex % 2 === 1;

const capturedTokensOf = (expression: string) => filter(tokensOf(expression), isCapturedPiece);

describe("inline LaTeX of the numerals of lambda calculus", () => {
  it("draws a lowered index under the line of a numeral", () => {
    expect(normalizeInlineLatex("$\\overline{n_{k-1}}$")).toBe("n\u0305ₖ\u0305₋\u0305₁\u0305");
    expect(normalizeInlineLatex("$\\overline{m_{l+1}}$")).toBe("m\u0305ₗ\u0305₊\u0305₁\u0305");
    expect(capturedTokensOf("$\\overline{n_{k-1}}$")).toEqual(["n\u0305ₖ\u0305₋\u0305₁\u0305"]);
  });

  it("covers a whole function value with one line", () => {
    expect(normalizeInlineLatex("$\\overline{f(n_0, \\dots, n_{k-1})}$")).toBe(
      "f\u0305(\u0305n\u0305₀\u0305,\u0305…\u0305,\u0305n\u0305ₖ\u0305₋\u0305₁\u0305)\u0305"
    );
    expect(normalizeInlineLatex("$\\overline{h(\\vec n)}$")).toBe("h\u0305(\u0305n\u20D7\u0305)\u0305");
    expect(normalizeInlineLatex("$\\overline{\\vec{n}}$")).toBe("n\u20D7\u0305");
    expect(normalizeInlineLatex("$\\overline{\\mathrm{pred}(n)}$")).toBe(
      "p\u0305r\u0305e\u0305d\u0305(\u0305n\u0305)\u0305"
    );
    expect(normalizeInlineLatex("$\\overline{\\ulcorner \\varphi \\urcorner}$")).toBe("⌜\u0305φ\u0305⌝\u0305");
    expect(capturedTokensOf("$\\overline{h(\\vec n)} = F$")).toEqual(["h\u0305(\u0305n\u20D7\u0305)\u0305", "=", "F"]);
  });

  it("keeps the numerals written without commands as they were", () => {
    expect(normalizeInlineLatex("$\\overline{n+1}$")).toBe("n\u0305+\u03051\u0305");
    expect(normalizeInlineLatex("$\\overline{n}_{k}$")).toBe("n\u0304_k");
  });

  it("leaves no LaTeX source behind in a numeral", () => {
    expect(leavesRawLatex("$\\overline{n_{k-1}}$")).toBe(false);
    expect(leavesRawLatex("$\\overline{g_{k-1}(\\vec n)}$")).toBe(false);
    expect(leavesRawLatex("$\\overline{f(n_0,\\ldots,n_{k-1})}$")).toBe(false);
  });
});
