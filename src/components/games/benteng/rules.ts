import { constant, find, includes, reduce, replace, some, sortBy, toPairs } from "lodash-es";
import { match, P } from "ts-pattern";
import { toStars } from "../engine";
import type { NumberClass, NumberDomain, TowerSpecification } from "./types";
import type {
  LeakReason,
  OtherwiseFirstRefusalInput,
  UnitLike,
  WhenNumberTowerInput,
  WhenStreamAndStreamInput,
  WhenStreamInput,
  WhenWithWelcomingInput,
  WhenWordAndWordInput,
  WhenWordInput,
} from "./rules-types";
import { parseNumber } from "./number-information";
import { fitsAlphabet, streamLetters, wordLetters } from "./unit-letters";

const DOMAIN_CLASSES: Record<NumberDomain, NumberClass[]> = {
  Zpos: ["pos"],
  N: ["zero", "pos"],
  Z: ["zero", "pos", "neg"],
  Q: ["zero", "pos", "neg", "frac"],
  R: ["zero", "pos", "neg", "frac", "irr"],
};

/** Does the tower's set contain the wanderer? (Λ belongs to every A*.) */
export function accepts(tower: TowerSpecification, unit: UnitLike): boolean {
  const { kind, label } = unit;
  const whenNumberTower = ({ domain }: WhenNumberTowerInput) =>
    kind === "number" && includes(DOMAIN_CLASSES[domain], parseNumber(label).numberClass);
  const whenWord = ({ alphabet, maxLength }: WhenWordInput) => {
    const letters = wordLetters(label);
    return kind === "word" && fitsAlphabet(letters, alphabet) && letters.length <= (maxLength ?? Infinity);
  };
  const whenStream = ({ alphabet }: WhenStreamInput) =>
    kind === "stream" && fitsAlphabet(streamLetters(label), alphabet);
  return match(tower)
    .with({ kind: "number" }, whenNumberTower)
    .with({ kind: "word" }, whenWord)
    .with({ kind: "stream" }, whenStream)
    .exhaustive();
}

const CLASS_KEY = { zero: "leakZero", pos: "leakKind", neg: "leakNeg", frac: "leakFrac", irr: "leakIrr" } as const;

/** Why a refusing tower could not touch the wanderer — the concept behind the mistake. */
function refusal(tower: TowerSpecification, unit: UnitLike): LeakReason {
  const { kind, label } = unit;
  const { glyph } = tower;
  const stray = (letters: string[], alphabet: string) => {
    const isStrayLetter = (letter: string) => !alphabet.includes(letter);
    return find(letters, isStrayLetter) ?? "";
  };
  const whenNumberAndNumber = () => ({ key: CLASS_KEY[parseNumber(label).numberClass], glyph });
  const whenWordAndWord = ([wordTower]: readonly [WhenWordAndWordInput, "word"]) => {
    const letters = wordLetters(label);
    const letter = stray(letters, wordTower.alphabet);
    return letter
      ? { key: "leakLetter" as const, glyph, letter }
      : { key: "leakLong" as const, glyph, length: letters.length, max: wordTower.maxLength ?? 0 };
  };
  const whenWordAndStream = () => ({ key: "leakFinite" as const, glyph });
  const whenStreamAndWord = () => ({ key: "leakWordInNet" as const, glyph });
  const whenStreamAndStream = ([streamTower]: readonly [WhenStreamAndStreamInput, "stream"]) => ({
    key: "leakStreamLetter" as const,
    glyph,
    letter: stray(streamLetters(label), streamTower.alphabet),
  });
  const whenKindMismatch = () => ({ key: "leakKind" as const, glyph });
  return match([tower, kind] as const)
    .with([{ kind: "number" }, "number"], whenNumberAndNumber)
    .with([{ kind: "word" }, "word"], whenWordAndWord)
    .with([{ kind: "word" }, "stream"], whenWordAndStream)
    .with([{ kind: "stream" }, "word"], whenStreamAndWord)
    .with([{ kind: "stream" }, "stream"], whenStreamAndStream)
    .with([P._, P._], whenKindMismatch)
    .exhaustive();
}

/** Same family first (number ↔ number), then strings ↔ sequences, then the rest. */
const kinship = (tower: TowerSpecification, { kind }: UnitLike) =>
  match({ isSame: tower.kind === kind, isStrings: tower.kind !== "number" && kind !== "number" })
    .with({ isSame: true }, constant(0))
    .with({ isStrings: true }, constant(1))
    .otherwise(constant(2));

const whenWithoutFirst = () => ({ key: "leakUnguarded" as const, glyph: "" });

/** Explain a leak from the towers that saw the wanderer pass. */
export function explainLeak(unit: UnitLike, seen: TowerSpecification[]): LeakReason {
  const isWelcomingTower = (tower: TowerSpecification) => accepts(tower, unit);
  const welcoming = find(seen, isWelcomingTower);
  const readKinship = (tower: TowerSpecification) => kinship(tower, unit);
  const whenWithWelcoming = ({ welcoming: { glyph } }: WhenWithWelcomingInput) => ({
    key: unit.kind === "stream" ? ("leakBusy" as const) : ("leakOverwhelmed" as const),
    glyph,
  });
  const otherwiseFirstRefusal = ({ first }: OtherwiseFirstRefusalInput) => refusal(first, unit);
  return match({ first: sortBy(seen, readKinship)[0], welcoming })
    .with({ first: undefined }, whenWithoutFirst)
    .with({ welcoming: P.nonNullable }, whenWithWelcoming)
    .otherwise(otherwiseFirstRefusal);
}

const fillPlaceholder = (text: string, [placeholder, replacement]: [string, string | number]) =>
  replace(text, new RegExp(`\\{${placeholder}\\}`, "g"), String(replacement));

/** Fill "{name}" placeholders of a wording template. */
export const fill = (template: string, params: Record<string, string | number>) =>
  reduce(toPairs(params), fillPlaceholder, template);

/** One star for winning, one for keeping every life, one for thrift. */
export const starsFor = (livesLost: number, coins: number, starCoins: number) =>
  toStars(1 + (livesLost === 0 ? 1 : 0) + (coins >= starCoins ? 1 : 0));

export const anyAccepts = (towers: TowerSpecification[], unit: UnitLike) => {
  const isWelcomingTower = (tower: TowerSpecification) => accepts(tower, unit);
  return some(towers, isWelcomingTower);
};
