import { flatMap } from "lodash-es";
import { describe, expect, it } from "vitest";
import { FORMULA_FOLDERS, jsonFilesIn, QUANTIFIER_FOLDERS, renderedFindingsIn } from "./formula-data";
import {
  colonBodiesIn,
  LATEX_BOUND_VARIABLE,
  LATEX_UNBRACKETED_BODY,
  PLAIN_BOUND_VARIABLE,
  PLAIN_UNBRACKETED_BODY,
  quantifierFindingsIn,
  relationBodiesIn,
  unbracketedBodiesIn,
} from "./formula-shapes";

const colonFindingsIn = (file: string) => renderedFindingsIn(file, colonBodiesIn);

describe("quantifier bodies", () => {
  it("brackets the body after the quantifiers instead of a colon in every topic, card, skill and glossary entry", () => {
    const findings = flatMap(flatMap(FORMULA_FOLDERS, jsonFilesIn), colonFindingsIn);
    expect(findings).toEqual([]);
  });

  it("catches a colon that stands in for the bracket", () => {
    const caught = (text: string) => colonBodiesIn(text).length;
    expect(caught(String.raw`\forall f\; \exists e\; \forall x:\; f(x) \simeq \mathrm{Un}(e, x)`)).toBe(1);
    expect(caught(String.raw`\exists A \text{ tercacah terhitung}: A \text{ tidak lengkap}`)).toBe(1);
    expect(caught("∀x: x ≤ x")).toBe(1);
    expect(caught(String.raw`\forall f\; \exists e\; \forall x\; (f(x) \simeq \mathrm{Un}(e, x))`)).toBe(0);
    expect(caught(String.raw`\exists f \text{ surjektif}; \qquad \text{tercacah terhitung: } S \neq \emptyset`)).toBe(
      0
    );
    expect(caught(String.raw`(\exists x < t)\,\varphi(x) :\equiv \exists x\,(x < t \land \varphi(x))`)).toBe(0);
    expect(caught(String.raw`(\exists i < b(s)) \qquad \mu s: \text{ tanpa batas}`)).toBe(0);
  });

  it("brackets every body that starts with a variable its quantifiers bind", () => {
    const findings = flatMap(flatMap(QUANTIFIER_FOLDERS, jsonFilesIn), quantifierFindingsIn);
    expect(findings).toEqual([]);
  });

  it("catches the shapes it is meant to catch", () => {
    const caught = (text: string) => unbracketedBodiesIn(text, LATEX_UNBRACKETED_BODY, LATEX_BOUND_VARIABLE).length;
    expect(caught(String.raw`\forall x\, x \le x`)).toBe(1);
    expect(caught(String.raw`\forall x\, \exists y\, x < y`)).toBe(1);
    expect(caught(String.raw`\forall x\,(x \le x)`)).toBe(0);
    expect(caught(String.raw`\forall x\, \varphi(x)`)).toBe(0);
    expect(unbracketedBodiesIn("∀x x ≤ x", PLAIN_UNBRACKETED_BODY, PLAIN_BOUND_VARIABLE)).toHaveLength(1);
    expect(unbracketedBodiesIn("∀x (x ≤ x)", PLAIN_UNBRACKETED_BODY, PLAIN_BOUND_VARIABLE)).toHaveLength(0);
  });

  it("catches bodies that start with a term or a group and continue with a relation", () => {
    const caught = (text: string) => relationBodiesIn(text).length;
    expect(caught(String.raw`\forall x\, 0 \neq x'`)).toBe(1);
    expect(caught(String.raw`\exists y\, x = y'`)).toBe(1);
    expect(caught(String.raw`\forall x\, (x + 0) = x`)).toBe(1);
    expect(caught(String.raw`\forall \varphi \;\, \Gamma \vdash \varphi`)).toBe(1);
    expect(caught("∀x 0 ≠ x′")).toBe(1);
    expect(caught(String.raw`\forall x\, ((x + 0) = x)`)).toBe(0);
    expect(caught(String.raw`\forall \varphi \;\, (\Gamma \vdash \varphi)`)).toBe(0);
    expect(caught("∀x (0 ≠ x′)")).toBe(0);
  });

  it("catches bodies that start with a negated relation", () => {
    const caught = (text: string) => relationBodiesIn(text).length;
    expect(caught(String.raw`\forall x\, \lnot x < x`)).toBe(1);
    expect(caught(String.raw`\exists x\, \exists y\, \lnot\, x = y`)).toBe(1);
    expect(caught(String.raw`\forall x\, \neg\, x' = 0`)).toBe(1);
    expect(caught(String.raw`\exists x\, \forall y\, \lnot\, y \in x`)).toBe(1);
    expect(caught("∀x ¬ x < x")).toBe(1);
    expect(caught(String.raw`\forall x\, \lnot (x < x)`)).toBe(0);
    expect(caught(String.raw`\exists x\, \exists y\, (x \neq y)`)).toBe(0);
    expect(caught(String.raw`\forall x\, \lnot \varphi(x)`)).toBe(0);
    expect(caught("∀x ¬(x < x)")).toBe(0);
  });
});
