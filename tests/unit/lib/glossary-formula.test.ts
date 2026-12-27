import { every, filter, flatMap, includes, last, map } from "lodash-es";
import { describe, expect, it } from "vitest";
import {
  formulaFitOf,
  LONGEST_ONE_LINE_WIDTH,
  type FormulaFit,
  type FormulaLook,
} from "@/components/glossary/formula/formula-lines";
import { tokensOf, type FormulaToken } from "@/components/glossary/formula/formula-tokens";
import { formulaVariantsOf } from "@/components/glossary/formula/formula-variants";
import { formulaWidthOf } from "@/components/glossary/formula/formula-width";
import { GLOSSARY_ENTRIES, type GlossaryEntry, type SymbolEntry } from "@/data/glossary";

const isSymbol = (entry: GlossaryEntry): entry is SymbolEntry => entry.kind === "simbol";
const SYMBOLS = filter(GLOSSARY_ENTRIES, isSymbol);
const LOOKS: readonly FormulaLook[] = ["specimen", "card"];
const texOf = (id: string) => {
  const isWanted = (symbol: SymbolEntry) => symbol.id === id;
  return SYMBOLS.find(isWanted)?.tex ?? "";
};
const fitsIn = (look: FormulaLook) => {
  const fitOf = ({ tex }: SymbolEntry) => formulaFitOf(tex, look);
  return map(SYMBOLS, fitOf);
};
const readLines = ({ lines }: FormulaFit) => lines;
const hasText = (line: string) => line.trim() !== "";
const hasAtMostTwoLines = ({ lines }: FormulaFit) => lines.length <= 2;
const isShort = ({ tex }: SymbolEntry) => formulaWidthOf(tex) <= LONGEST_ONE_LINE_WIDTH.specimen;
const staysWhole = ({ tex }: SymbolEntry) => formulaFitOf(tex, "specimen").lines[0] === tex;

const BRACES: readonly string[] = ["{", "}", "\\{", "\\}"];
const isBrace = ({ text }: FormulaToken) => includes(BRACES, text);
const isOpeningBrace = ({ text }: FormulaToken) => text === "{" || text === "\\{";
/** Every brace a line opens it also closes: no group, set or fraction is ever split across lines. */
const keepsBracesWhole = (tex: string) => {
  const braces = filter(tokensOf(tex), isBrace);
  return filter(braces, isOpeningBrace).length * 2 === braces.length;
};
const roundDepthAtEnd = (tex: string) => last(tokensOf(`${tex}\\,`))?.depth ?? 0;
const isOutsideOrJustInside = (tex: string) => roundDepthAtEnd(tex) <= 1;

describe("a long symbol on the Kamus", () => {
  it("covers every symbol", () => {
    expect(SYMBOLS.length).toBeGreaterThan(250);
  });

  it("is measured wider the more it shows", () => {
    expect(formulaWidthOf("x")).toBeLessThan(formulaWidthOf("x \\to y"));
    expect(formulaWidthOf("\\dfrac{a}{b + c}")).toBe(formulaWidthOf("b + c"));
    expect(formulaWidthOf("x_{n+1}")).toBeLessThan(formulaWidthOf("x n+1"));
  });

  it("is broken outside every brace and fraction, at most one round bracket deep, never into an empty line", () => {
    const fits = flatMap(LOOKS, fitsIn);
    const lines = flatMap(fits, readLines);
    expect(every(lines, keepsBracesWhole)).toBe(true);
    expect(every(lines, isOutsideOrJustInside)).toBe(true);
    expect(every(lines, hasText)).toBe(true);
    expect(every(fits, hasAtMostTwoLines)).toBe(true);
  });

  it("keeps every short symbol on one line, whole and unchanged", () => {
    expect(every(filter(SYMBOLS, isShort), staysWhole)).toBe(true);
  });

  it("breaks the transition function after its arrow, and a list after a comma", () => {
    expect(formulaFitOf(texOf("fungsi-transisi"), "specimen").lines).toEqual([
      "\\delta\\colon Q \\times \\Sigma \\rightharpoonup",
      "Q \\times \\Sigma \\times \\{L, R, N\\}",
    ]);
    expect(formulaFitOf(texOf("aksioma-kuantor"), "specimen").lines).toEqual([
      "\\forall x\\, \\varphi(x) \\to \\varphi(t),",
      "\\varphi(t) \\to \\exists x\\, \\varphi(x)",
    ]);
  });

  it("breaks a formula wrapped in one round bracket after its “and”, only when nothing outside can break", () => {
    expect(formulaFitOf(texOf("tepat-satu"), "specimen").lines).toEqual([
      "\\exists x\\, (\\varphi(x) \\land",
      "\\forall y\\, (\\varphi(y) \\to y = x))",
    ]);
  });

  it("leaves a formula whole when it has no place to break, such as a fraction", () => {
    const rule = texOf("aturan-identitas-sekuen");
    expect(formulaFitOf(rule, "specimen").lines).toEqual([rule]);
  });

  it("is written on one line on a wide card and on two on a narrow one, while a short one is written once", () => {
    const turingMachine = formulaVariantsOf(texOf("mesin-turing"), "card");
    expect(map(turingMachine, "shows")).toEqual(["wide", "narrow"]);
    expect(turingMachine[0].lines).toEqual([texOf("mesin-turing")]);
    expect(turingMachine[1].lines).toHaveLength(2);
    expect(map(formulaVariantsOf("\\Sigma", "card"), "shows")).toEqual(["always"]);
    expect(map(formulaVariantsOf(texOf("mesin-turing"), "specimen"), "shows")).toEqual(["always"]);
  });
});
