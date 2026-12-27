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

describe("inline LaTeX of first-order logic, model theory and computability", () => {
  it("writes structures in fraktur capitals and signs in double-struck letters", () => {
    expect(normalizeInlineLatex("$\\mathfrak{M} \\vDash \\varphi$")).toBe("𝔐 ⊨ φ");
    expect(normalizeInlineLatex("$\\mathfrak{HF}, \\mathfrak{R}, \\mathfrak{C}$")).toBe("ℌ𝔉, ℜ, ℭ");
    expect(normalizeInlineLatex("$\\lvert \\mathfrak{M} \\rvert$")).toBe("| 𝔐 |");
    expect(normalizeInlineLatex("$\\mathbb{S}_1\\varphi_1$")).toBe("𝕊_1φ_1");
  });

  it("reads a command that a lowered index follows, as the command it is", () => {
    expect(normalizeInlineLatex("$\\bot_{I}, \\bot_{C}$")).toBe("⊥_I, ⊥_C");
    expect(normalizeInlineLatex("$\\bot\\mathrm{C}$")).toBe("⊥C");
    expect(normalizeInlineLatex("$A \\le_m B \\leq_m C$")).toBe("A ≤_m B ≤_m C");
    expect(normalizeInlineLatex("$s' \\sim_x s$")).toBe("s' ∼_x s");
    expect(normalizeInlineLatex("$\\delta_0, \\ell_1, \\lambda_n$")).toBe("δ_0, ℓ_1, λ_n");
  });

  it("names the signs of modal logic, model theory and computability", () => {
    expect(normalizeInlineLatex("$\\Box\\varphi \\to \\Diamond\\varphi$")).toBe("□φ → ◇φ");
    expect(normalizeInlineLatex("$\\mathfrak{M} \\simeq \\mathfrak{N} \\cong \\mathfrak{K}$")).toBe("𝔐 ≃ 𝔑 ≅ 𝔎");
    expect(normalizeInlineLatex("$\\mathfrak{M} \\not\\cong \\mathfrak{N}$")).toBe("𝔐 ≇ 𝔑");
    expect(normalizeInlineLatex("$f(x) \\simeq \\mu y\\, g(x, y)$")).toBe("f(x) ≃ μ y g(x, y)");
    expect(normalizeInlineLatex("$f(x)\\uparrow, g(x)\\downarrow$")).toBe("f(x)↑, g(x)↓");
    expect(normalizeInlineLatex("$x \\oplus y, s \\frown a, x^\\prime$")).toBe("x ⊕ y, s ⁀ a, x^′");
    expect(normalizeInlineLatex("$\\ulcorner \\bot \\urcorner$")).toBe("⌜⊥⌝");
    expect(normalizeInlineLatex("$\\bigvee_x, \\bigwedge \\Gamma$")).toBe("⋁_x, ⋀ Γ");
    expect(normalizeInlineLatex("$w \\Vdash p, w \\nVdash \\bot$")).toBe("w ⊩ p, w ⊮ ⊥");
    expect(normalizeInlineLatex("$1 \\mathbin{\\dot{-}} x$")).toBe("1 ∸ x");
    expect(normalizeInlineLatex("$\\log_3 4, \\gcd(4, 6), \\max(x, y)$")).toBe("log_3 4, gcd(4, 6), max(x, y)");
    expect(normalizeInlineLatex("$n \\not< m, 1 \\not\\leq 0$")).toBe("n ≮ m, 1 ≰ 0");
  });

  it("puts accents on the letter or numeral they belong to", () => {
    expect(normalizeInlineLatex("$\\vec{x}, \\vec y$")).toBe("x\u20D7, y\u20D7");
    expect(normalizeInlineLatex("$\\overline{2}$")).toBe("2\u0304");
    expect(normalizeInlineLatex("$\\overline{n+1}$")).toBe("n\u0305+\u03051\u0305");
    expect(normalizeInlineLatex("$\\underline{m}$")).toBe("m\u0332");
  });

  it("writes typeface names and nested raised groups as plain text", () => {
    expect(normalizeInlineLatex("$\\mathsf{bayu}, \\mathit{atas}, \\mathtt{11}$")).toBe("bayu, atas, 11");
    expect(normalizeInlineLatex("$2^{2^{x}}$")).toBe("2^2^x");
    expect(normalizeInlineLatex("$R^{\\mathfrak{M}^{*}}$")).toBe("R^𝔐*");
    expect(normalizeInlineLatex("$0{,}5 = \\tfrac12$")).toBe("0,5 = 1/2");
  });

  it("draws grouped indexes, arities and accented letters as one token each", () => {
    expect(capturedTokensOf("$a_{m-1}$")).toEqual(["a_{m-1}"]);
    expect(capturedTokensOf("$P^1_0$")).toEqual(["P^1_0"]);
    expect(capturedTokensOf("$\\bot_{C}$")).toEqual(["⊥_C"]);
    expect(capturedTokensOf("$A \\le_m B$")).toEqual(["A", "≤_m", "B"]);
    expect(capturedTokensOf("$\\mathfrak{M}_2 \\vDash \\varphi$")).toEqual(["𝔐_2", "⊨", "φ"]);
    expect(capturedTokensOf("$\\overline{2} + \\overline{n+1}$")).toEqual(["2\u0304", "+", "n\u0305+\u03051\u0305"]);
    expect(capturedTokensOf("$\\vec{x}$")).toEqual(["x\u20D7"]);
  });
});
