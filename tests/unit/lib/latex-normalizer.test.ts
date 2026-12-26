import { filter, split } from "lodash-es";
import { describe, expect, it } from "vitest";
import { normalizeInlineLatex, TOKEN_SPLIT_PATTERN } from "@/components/math/latex-normalizer";

/** The pieces RichMathText draws one by one: captured tokens sit at odd positions, plain text between them. */
const tokensOf = (expression: string) => split(normalizeInlineLatex(expression), TOKEN_SPLIT_PATTERN);

const isCapturedPiece = (_piece: string, pieceIndex: number) => pieceIndex % 2 === 1;

const capturedTokensOf = (expression: string) => filter(tokensOf(expression), isCapturedPiece);

describe("inline LaTeX of propositional logic", () => {
  it("reads truth values and whole truth-table rows as double-struck letters", () => {
    expect(normalizeInlineLatex("$\\mathbb{T}$")).toBe("𝕋");
    expect(normalizeInlineLatex("$\\mathbb{F}$")).toBe("𝔽");
    expect(normalizeInlineLatex("$\\mathbb{TFT}$")).toBe("𝕋𝔽𝕋");
    expect(normalizeInlineLatex("$\\mathbb{N}$")).toBe("ℕ");
  });

  it("writes a valuation and its extension in fraktur, with or without an index", () => {
    expect(normalizeInlineLatex("$\\mathfrak{v}$")).toBe("𝔳");
    expect(normalizeInlineLatex("$\\overline{\\mathfrak{v}}(\\varphi)$")).toBe("𝔳\u0304(φ)");
    expect(normalizeInlineLatex("$\\overline{\\mathfrak{v}_1}$")).toBe("𝔳\u0304_1");
    expect(normalizeInlineLatex("$\\overline{\\mathfrak{v}'}$")).toBe("𝔳\u0304'");
  });

  it("turns satisfaction, entailment and derivability into their signs", () => {
    expect(normalizeInlineLatex("$\\mathfrak{v} \\vDash \\varphi$")).toBe("𝔳 ⊨ φ");
    expect(normalizeInlineLatex("$\\Gamma \\models \\varphi$")).toBe("Γ ⊨ φ");
    expect(normalizeInlineLatex("$\\mathfrak{v} \\nvDash p_0$")).toBe("𝔳 ⊭ p_0");
    expect(normalizeInlineLatex("$\\Gamma \\not\\vDash \\psi$")).toBe("Γ ⊭ ψ");
    expect(normalizeInlineLatex("$\\Gamma \\vdash \\varphi$")).toBe("Γ ⊢ φ");
    expect(normalizeInlineLatex("$\\Gamma \\nvdash \\varphi$")).toBe("Γ ⊬ φ");
  });

  it("writes constants, connectives and older notations as their symbols", () => {
    expect(normalizeInlineLatex("$\\bot \\land \\top$")).toBe("⊥ ∧ ⊤");
    expect(normalizeInlineLatex("$(\\varphi \\ast \\psi)$")).toBe("(φ ∗ ψ)");
    expect(normalizeInlineLatex("$p \\supset (q \\,\\&\\, r)$")).toBe("p ⊃ (q & r)");
    expect(normalizeInlineLatex("$p \\Leftrightarrow q$")).toBe("p ⇔ q");
    expect(normalizeInlineLatex("$\\diamondsuit$")).toBe("♢");
    expect(normalizeInlineLatex("$\\#_{(}(\\varphi) = \\#_{)}(\\varphi)$")).toBe("#₍(φ) = #₎(φ)");
    expect(normalizeInlineLatex("${)}p_0{(}$")).toBe(")p_0(");
  });

  it("names Greek metavariables, also when an index follows", () => {
    expect(normalizeInlineLatex("$\\Gamma_0 \\subseteq \\Delta$")).toBe("Γ_0 ⊆ Δ");
    expect(normalizeInlineLatex("$\\chi_0, \\sigma\\tau, \\theta$")).toBe("χ_0, στ, θ");
    expect(normalizeInlineLatex("$\\top \\to \\bot$")).toBe("⊤ → ⊥");
  });

  it("drops sizing commands but keeps the big operators", () => {
    expect(normalizeInlineLatex("$\\overline{\\mathfrak{v}}\\big((p_0 \\to p_1)\\big)$")).toBe("𝔳\u0304((p_0 → p_1))");
    expect(normalizeInlineLatex("$\\bigcup X$")).toBe("⋃ X");
  });

  it("draws indexed metavariables and valuations as one token each", () => {
    expect(capturedTokensOf("$\\varphi_j \\ast \\psi_k$")).toEqual(["φ_j", "∗", "ψ_k"]);
    expect(capturedTokensOf("$\\overline{\\mathfrak{v}_2}(p_n)$")).toEqual(["𝔳\u0304_2", "(", "p_n", ")"]);
    expect(capturedTokensOf("$\\Gamma \\vDash \\mathbb{T}$")).toEqual(["Γ", "⊨", "𝕋"]);
  });
});

describe("inline LaTeX of derivation systems and the sequent calculus", () => {
  it("names the Greek letters of sequents and derivations, also when an index follows", () => {
    expect(normalizeInlineLatex("$\\Pi, \\Lambda \\Rightarrow \\Theta, \\Xi$")).toBe("Π, Λ ⇒ Θ, Ξ");
    expect(normalizeInlineLatex("$\\psi, \\varphi, \\theta \\Rightarrow \\chi, \\eta$")).toBe("ψ, φ, θ ⇒ χ, η");
    expect(normalizeInlineLatex("$\\pi_0, \\pi_1$")).toBe("π_0, π_1");
  });

  it("writes the calculus and its rule names as plain letters", () => {
    expect(normalizeInlineLatex("$\\mathbf{LK}$")).toBe("LK");
    expect(normalizeInlineLatex("${\\to}\\mathrm{L}$")).toBe("→L");
    expect(normalizeInlineLatex("$\\lnot\\mathrm{R}$")).toBe("¬R");
  });

  it("drops the braces that only group a connective after a sign of a tableau", () => {
    expect(normalizeInlineLatex("$\\mathbb{T}{\\land}$")).toBe("𝕋∧");
    expect(normalizeInlineLatex("$\\mathbb{F}{\\to}$")).toBe("𝔽→");
    expect(normalizeInlineLatex("$\\Gamma \\cup \\{\\lnot\\varphi\\}$")).toBe("Γ ∪ {¬φ}");
    expect(normalizeInlineLatex("$\\otimes$")).toBe("⊗");
  });

  it("draws sequent letters and derivation names as one token each", () => {
    expect(capturedTokensOf("$\\Pi_1 \\Rightarrow \\Theta'$")).toEqual(["Π_1", "⇒", "Θ'"]);
    expect(capturedTokensOf("$\\pi_0$")).toEqual(["π_0"]);
    expect(capturedTokensOf("$\\Xi, \\eta$")).toEqual(["Ξ", "η"]);
  });
});
