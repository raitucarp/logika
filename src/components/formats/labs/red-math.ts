import { constant, every, filter, find, includes, join, map, range, some, sortBy, take } from "lodash-es";
import { match } from "ts-pattern";
import type { RedArgument, RedFlaw, RedSetPreset, RedSetRule } from "@/data/schema/reduction-lab";

/** 0 (silent) or 1 (fires): one place of a firing pattern s ∈ 𝔹^ω. */
export type Bit = 0 | 1;

export const isPrime = (number: number) => {
  const isNotZero = (index: number) => number % index !== 0;
  return number >= 2 && every(range(2, Math.floor(Math.sqrt(number)) + 1), isNotZero);
};
export const isSquare = (number: number) => Number.isInteger(Math.sqrt(number));

/** Whether n ∈ Z, i.e. whether cannon n fires when Z is played. */
export const inSet = ({ kind, step, members, period }: RedSetRule, cannonNumber: number): boolean => {
  const whenSquares = () => isSquare(cannonNumber);
  const whenPrimes = () => isPrime(cannonNumber);
  const whenMultiples = () => cannonNumber % Math.max(1, step ?? 1) === 0;
  const whenFinite = () => includes(members ?? [], cannonNumber);
  const whenPeriodicMember = () => {
    const pattern = period || "0";
    return pattern[(cannonNumber - 1) % pattern.length] === "1";
  };
  return match(kind)
    .with("all", constant(true))
    .with("empty", constant(false))
    .with("evens", constant(cannonNumber % 2 === 0))
    .with("odds", constant(cannonNumber % 2 === 1))
    .with("squares", whenSquares)
    .with("primes", whenPrimes)
    .with("multiples", whenMultiples)
    .with("finite", whenFinite)
    .with("periodic", whenPeriodicMember)
    .exhaustive();
};

/** The cannons 1, 2, …, count. */
export const cannons = (count: number) => range(1, count + 1);

/** f(Z) on the first `count` places: s(n) = 1 iff n ∈ Z. */
export const patternOf = (rule: RedSetRule, count: number): Bit[] => {
  const toPatternBit = (cannonNumber: number) => (inSet(rule, cannonNumber) ? 1 : 0);
  return map(cannons(count), toPatternBit);
};

/** Whether Z has only finitely many members (a pattern that falls silent for good). */
export const isFiniteSet = ({ kind, period }: RedSetRule) => {
  const whenPeriodicSilent = () => !includes(period ?? "", "1");
  return match(kind)
    .with("empty", "finite", constant(true))
    .with("periodic", whenPeriodicSilent)
    .otherwise(constant(false));
};

/** The members of Z among 1 … count. */
export const membersUpTo = (rule: RedSetRule, count: number) => {
  const firesInSet = (cannonNumber: number) => inSet(rule, cannonNumber);
  return filter(cannons(count), firesInSet);
};

/** Inline TeX of a list of members, with `\dots` when more follow: `\{2, 4, \dots\}`, `\{1, 2, 3\}` or `\emptyset`. */
export const listTex = (members: number[], hasMore: boolean, limit = 10) => {
  const shown = take(members, limit);
  const hasTail = hasMore || members.length > limit;
  if (shown.length === 0 && !hasTail) return "\\emptyset";
  const dots = shown.length > 0 ? ", \\dots" : "\\dots";
  return `\\{${join(shown, ", ")}${hasTail ? dots : ""}\\}`;
};

/** Inline TeX of Z as far as `count` cannons go (and its first `limit` members at most). */
export const setTex = (rule: RedSetRule, count: number, limit = 10) => {
  const isMemberAboveCount = (member: number) => member > count;
  return listTex(membersUpTo(rule, count), !isFiniteSet(rule) || some(rule.members ?? [], isMemberAboveCount), limit);
};

/** A pattern written as on Iman's sheet, in groups of four, with "…" for the endless rest. */
export const patternText = (bits: Bit[], isEndless = true) => {
  const joinBitGroup = (index: number) => join(bits.slice(index, index + 4), "");
  return `${join(map(range(0, bits.length, 4), joinBitGroup), " ")}${isEndless ? " …" : ""}`;
};

/** The set of a toggled sheet: the cannons switched on, silent after the last one shown. */
export const customRule = (on: number[]): RedSetRule => ({ kind: "finite", members: sortBy(on) });

/** Flips cannon n in or out of a toggled set. */
export const toggleMember = (on: number[], cannonNumber: number) => {
  const isNotCannonNumber = (member: number) => member !== cannonNumber;
  return includes(on, cannonNumber) ? filter(on, isNotCannonNumber) : [...on, cannonNumber];
};

export const presetById = (sets: RedSetPreset[], id: string) => find(sets, { id }) ?? sets[0];

/** The diagonal pattern of a list Z₁, Z₂, …: place n is 1 iff n ∉ Zₙ (the flip of sₙ(n)). */
export const diagonalBits = (rules: RedSetRule[]): Bit[] => {
  const createDiagonalBit = (rule: RedSetRule, index: number) => (inSet(rule, index + 1) ? 0 : 1);
  return map(rules, createDiagonalBit);
};

/** The places where row k of the list (1-based) and the diagonal pattern disagree: always place k itself. */
export const differences = (rules: RedSetRule[], rowNumber: number) => {
  const diagonal = diagonalBits(rules);
  const row = patternOf(rules[rowNumber - 1], rules.length);
  const differsFromDiagonal = (cannonNumber: number) => row[cannonNumber - 1] !== diagonal[cannonNumber - 1];
  return filter(cannons(rules.length), differsFromDiagonal);
};

const whenNotHolds = () => "propertyFails" as const;
const whenSoundSurjection = () => "sound" as const;
const otherwiseBackwards = () => "backwards" as const;

type Argument = Pick<RedArgument, "uses" | "holds" | "known">;

/** Is the argument a sound reduction? A surjection onto the known set, or an injection out of it. */
export const flawOf = (argument: Argument): RedFlaw =>
  match(argument)
    .with({ holds: false }, whenNotHolds)
    .with({ uses: "surjective", known: "to" }, whenSoundSurjection)
    .with({ uses: "injective", known: "from" }, whenSoundSurjection)
    .otherwise(otherwiseBackwards);

export const binOf = (argument: Argument) => (flawOf(argument) === "sound" ? "proves" : "nothing");

/** The rakit's running example: Iman's list Z₁ … Z₆ = ℤ⁺, the evens, ∅, the squares, the primes, the odds; its diagonal is 001001. */
export const RUNNING_LIST: RedSetRule[] = [
  { kind: "all" },
  { kind: "evens" },
  { kind: "empty" },
  { kind: "squares" },
  { kind: "primes" },
  { kind: "odds" },
];
