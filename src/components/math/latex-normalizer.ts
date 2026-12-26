import { reduce, replace, trim } from "lodash-es";
import { LATEX_REWRITES, type LatexRewrite } from "./latex-rewrites";
export const INLINE_MATH_PATTERN =
  /(\$[^$]+\$|`[^`]+`|[⋃⋂]_\{[^}]+\}\s*[A-Za-z](?:_[A-Za-z0-9]+)?|[⋃⋂][A-Z]\b|len\([^)]+\)(?:\s*=\s*\d+)?|\|℘\([^)]+\)\|\s*=\s*2[ⁿn\d]*|℘\(\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}\)|℘\([^)]+\)|\([∀∃][^)]+\)(?:[^\s.,;!?()]+)?|[∀∃][a-z]\([^)]+\)|[ℕℤℚℝ𝔹](?:\+|⁺|\*|\^ω)?(?:\s*[⊊⊆⊂=≠\\]\s*[ℕℤℚℝ𝔹](?:\+|⁺|\*|\^ω)?)+|\(-∞,\s*∞\)|[A-Za-zℕℤℚℝ𝔹]\^ω|[A-Za-z𝔹]\*|[A-Za-z]_[A-Za-z0-9]+|[A-Z]\s*=\s*\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}|\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}(?:\s*[=≠∈∉⊆⊊⊈∪∩\\]\s*\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\})*|\{[^{}]+\}\s*[=≠∈∉⊆⊊⊈∪∩\\]\s*[A-Za-z∅ℕℤℚℝ𝔹]|\b[A-Za-z0-9/√πΛ-]+\s*[=≠∈∉⊆⊊⊈∪∩\\]\s*[A-Za-z0-9∅ℕℤℚℝ𝔹Λ]+(?:\s*[=≠∈∉⊆⊊⊈∪∩\\]\s*[A-Za-z0-9∅ℕℤℚℝ𝔹Λ]+)*|\b\d+\s*=\s*\d+(?:\s*[+×]\s*\d+)+\b|\b\d+\s*[≤<]\s*[a-z]\s*[≤<]\s*\d+\b|φ\([^)]+\)|2[ⁿ⁰¹²³⁴]|√\d+|[ℕℤℚℝ𝔹][⁺*]?|[∅∈∉⊆⊊⊈∪∩⋃⋂↔→⇒⇔∧∨∀∃Λπ∞])/gu;

export const TOKEN_SPLIT_PATTERN =
  /((?:Id|\d+|[A-Za-z\])≡≢φψχθστΓΔΠΘΞπ𝔳]\u0304?)_(?:[A-Za-z0-9]+|[ℕℤℚℝ∼∽≎])|[A-Za-z𝔳]\u0304'*|[⋃⋂]_\{[^}]+\}|(?:[A-Za-zℕℤℚℝ𝔹]|\d+)\^[ωnkm+\d-]+|[A-Za-z𝔹]\*|\blen\b|\{|\}|\(|\)|\||[⟨⟩‖⌈⌉]|[=≠∈∉⊆⊊⊈⊂∪∩⋃⋂\\↔→⇒⇔∧∨+×·≤≥<¬∤≼⊑⋢≮↾∘≈≉≺⋠⪯↦∼≁∽≎≡≢⊨⊭⊢⊬∗⊃⊇♢&]|[φψχθστΓΔΠΘΞ𝔳]'+|[∀∃℘φψχθστΓΔΠΘΞ∅Λℕℤℚℝ𝔹𝕋𝔽⊥⊤π∞⊗]|√\d+|\b\d+[ⁿ⁰¹²³⁴]?\b|\b[A-Za-z]\b|[αβγλεδηℓ𝔳])/gu;

const applyRewrite = (text: string, [pattern, replacement]: LatexRewrite): string =>
  replace(text, pattern, replacement);

export const normalizeInlineLatex = (raw: string): string => trim(reduce(LATEX_REWRITES, applyRewrite, raw));
