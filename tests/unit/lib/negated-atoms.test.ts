import { flatMap } from "lodash-es";
import { describe, expect, it } from "vitest";
import { FORMULA_FOLDERS, jsonFilesIn, renderedFindingsIn } from "./formula-data";
import { negatedAtomsIn } from "./formula-shapes";

const negationFindingsIn = (file: string) => renderedFindingsIn(file, negatedAtomsIn);

describe("negated atoms", () => {
  it("brackets every negated atom with an infix relation in topics, cards, skills, and the glossary", () => {
    const findings = flatMap(flatMap(FORMULA_FOLDERS, jsonFilesIn), negationFindingsIn);
    expect(findings).toEqual([]);
  });

  it("catches a negated relation wherever it stands and lets negated formulas through", () => {
    const caught = (text: string) => negatedAtomsIn(text).length;
    expect(caught(String.raw`x \neq y \text{ singkatan dari } \lnot\, x = y`)).toBe(1);
    expect(caught(String.raw`\exists x\, \forall y\, (y \in x \leftrightarrow \lnot\, y \in y)`)).toBe(1);
    expect(caught(String.raw`(R(x, y) \land \neg x < y)`)).toBe(1);
    expect(caught(String.raw`\{t = t', \lnot\, f(\dots t \dots) = f(\dots t' \dots)\}`)).toBe(1);
    expect(caught(String.raw`\lnot\, \mathsf{tiur} = \mathsf{lamhot}`)).toBe(1);
    expect(caught(String.raw`\{A = B, B = C, \lnot\, A = C\}`)).toBe(1);
    expect(caught("∃x ∀y (y ∈ x ↔ ¬ y ∈ y)")).toBe(1);
    expect(caught(String.raw`\lnot (x = y) \land \lnot (y \in y)`)).toBe(0);
    expect(
      caught(String.raw`\lnot \varphi \in \Gamma, \; \lnot A \in \Gamma, \; \lnot A_n(\overline{n}) \in \Gamma`)
    ).toBe(0);
    expect(caught(String.raw`\lnot P(a), \; \lnot p_1 \in \Gamma, \; \lnot p_0 \in \mathrm{Frm}(\mathcal{L}_0)`)).toBe(
      0
    );
    expect(
      caught(String.raw`\mathrm{c}_\lnot = 2 \cdot 3^2, \; \chi_{\lnot R_0} = 1 - \chi_{R_0}, \; \neg(x) = 1 - x`)
    ).toBe(0);
    expect(caught("¬(y = b), ¬φ ∈ Γ, ¬p = 0,3, T ¬ jadi F φ")).toBe(0);
  });
});
