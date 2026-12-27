import { filter, split } from "lodash-es";
import { describe, expect, it } from "vitest";
import { normalizeInlineLatex, TOKEN_SPLIT_PATTERN } from "@/components/math/latex-normalizer";

/** The pieces RichMathText draws one by one: captured tokens sit at odd positions, plain text between them. */
const tokensOf = (expression: string) => split(normalizeInlineLatex(expression), TOKEN_SPLIT_PATTERN);

const isCapturedPiece = (_piece: string, pieceIndex: number) => pieceIndex % 2 === 1;

const capturedTokensOf = (expression: string) => filter(tokensOf(expression), isCapturedPiece);

describe("inline LaTeX of Turing machines", () => {
  it("turns a control space into a plain space without touching a line break", () => {
    expect(normalizeInlineLatex("$\\forall x\\ s(x) \\neq 0$")).toBe("∀ x s(x) ≠ 0");
    expect(normalizeInlineLatex("$\\mathbb{T}{\\forall}\\ 2$")).toBe("𝕋∀ 2");
    expect(normalizeInlineLatex("$a \\\\ b$")).toBe("a \\\\ b");
  });

  it("writes labelled arrows, the two-way arrow and hats", () => {
    expect(normalizeInlineLatex("$q \\xrightarrow{\\sigma,\\,\\sigma',\\,D} q'$")).toBe("q —σ, σ', D→ q'");
    expect(normalizeInlineLatex("$q_4 \\xleftarrow{1,\\,1,\\,L} q_3$")).toBe("q_4 ←1, 1, L— q_3");
    expect(normalizeInlineLatex("$q_0 \\rightleftarrows q_1$")).toBe("q_0 ⇄ q_1");
    expect(normalizeInlineLatex("$\\hat{1}, \\hat 0, \\hat{\\sigma}$")).toBe("1\u0302, 0\u0302, σ\u0302");
  });

  it("keeps the index of a letter inside a raised or lowered group with that letter", () => {
    expect(normalizeInlineLatex("$1^{n_1} 0\\, 1^{n_k}$")).toBe("1^n₁ 0 1^nₖ");
    expect(normalizeInlineLatex("$1^{p_{m}}$")).toBe("1^pₘ");
    expect(normalizeInlineLatex("$S_{\\sigma_{i_1}}(\\overline{1}, \\overline{0})$")).toBe("S_{σᵢ₁}(1̄, 0̄)");
    expect(normalizeInlineLatex("$c_{k_i}$")).toBe("cₖᵢ");
  });

  it("draws symbol indexes, primed indexes, starred alphabets and indexed big operators as one token", () => {
    expect(capturedTokensOf("$S_\\sigma(x, y)$")).toEqual(["S_σ", "(", "x", "y", ")"]);
    expect(capturedTokensOf("$S_\\triangleright$")).toEqual(["S_▷"]);
    expect(capturedTokensOf("$q'_0$")).toEqual(["q'_0"]);
    expect(capturedTokensOf("$C \\in \\Sigma^*$")).toEqual(["C", "∈", "Σ*"]);
    expect(capturedTokensOf("$0^j, 1^{n_1}$")).toEqual(["0^j", "1^n₁"]);
    expect(capturedTokensOf("$R^{n+m}xz$")).toEqual(["R^n+m"]);
    expect(capturedTokensOf("$\\bigvee_{i<j} x_i$")).toEqual(["⋁_{i<j}", "x_i"]);
    expect(capturedTokensOf("$\\hat{1} \\rightleftarrows \\hat{\\sigma}$")).toEqual(["1\u0302", "⇄", "σ\u0302"]);
  });
});
