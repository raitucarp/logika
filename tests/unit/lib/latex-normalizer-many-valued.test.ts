import { filter, split } from "lodash-es";
import { describe, expect, it } from "vitest";
import { normalizeInlineLatex, TOKEN_SPLIT_PATTERN } from "@/components/math/latex-normalizer";
import { leavesRawLatex } from "@/components/rich-math-text-parts";

/** The pieces RichMathText draws one by one: captured tokens sit at odd positions, plain text between them. */
const tokensOf = (expression: string) => split(normalizeInlineLatex(expression), TOKEN_SPLIT_PATTERN);

const isCapturedPiece = (_piece: string, pieceIndex: number) => pieceIndex % 2 === 1;

const capturedTokensOf = (expression: string) => filter(tokensOf(expression), isCapturedPiece);

describe("inline LaTeX of many-valued logic, lambda calculus and second-order logic", () => {
  it("writes the truth function of a connective with a tilde kept on its symbol", () => {
    expect(normalizeInlineLatex("$\\widetilde{\\star} \\colon V^n \\to V$")).toBe("⋆\u0303 : V^n → V");
    expect(normalizeInlineLatex("$\\widetilde{\\bot} = \\mathbb{F}$")).toBe("⊥\u0303 = 𝔽");
    expect(capturedTokensOf("$\\widetilde{\\bot} = \\mathbb{F}$")).toEqual(["⊥\u0303", "=", "𝔽"]);
  });

  it("reads the narrow tilde the same way as the wide one", () => {
    expect(normalizeInlineLatex("$\\tilde{\\star} \\colon V^n \\to V$")).toBe("⋆\u0303 : V^n → V");
    expect(normalizeInlineLatex("$\\tilde{\\neg}(\\mathbb{U}) = \\mathbb{F}$")).toBe("¬\u0303(𝕌) = 𝔽");
    expect(normalizeInlineLatex("$\\tilde{\\to}(\\mathbb{U},\\mathbb{F}) = \\mathbb{F}$")).toBe("→\u0303(𝕌,𝔽) = 𝔽");
  });

  it("drops bold text, and writes the certainty operator, the product conjunction and aleph", () => {
    expect(normalizeInlineLatex("$\\textbf{Ł}_3$")).toBe("Ł_3");
    expect(normalizeInlineLatex("$\\triangle \\varphi$")).toBe("△ φ");
    expect(normalizeInlineLatex("$\\triangleright$")).toBe("▷");
    expect(normalizeInlineLatex("$\\varphi \\odot \\psi$")).toBe("φ ⊙ ψ");
    expect(normalizeInlineLatex("$\\aleph_0$")).toBe("ℵ_0");
  });

  it("writes many-step reduction and a barred letter", () => {
    expect(normalizeInlineLatex("$M \\twoheadrightarrow_\\alpha N$")).toBe("M ↠_α N");
    expect(normalizeInlineLatex("$\\bar{\\mathbf{Q}}$")).toBe("Q\u0304");
    expect(capturedTokensOf("$\\bar x$")).toEqual(["x\u0304"]);
  });

  it("still hands KaTeX the scripts the highlighter cannot draw", () => {
    expect(leavesRawLatex("$\\textbf{Ł}_\\infty$")).toBe(true);
    expect(leavesRawLatex("$\\widetilde{\\land}_{\\mathbf{C}}$")).toBe(true);
    expect(leavesRawLatex("$\\mathbf{PA}^{2\\dagger}$")).toBe(true);
    expect(leavesRawLatex("$\\triangle \\varphi$")).toBe(false);
  });
});
