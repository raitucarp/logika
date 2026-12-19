import { every, filter, find, includes, join, map, range, some, sortBy, take } from "lodash-es";
import { match } from "ts-pattern";
import type { RedArgument, RedFlaw, RedSetPreset, RedSetRule } from "@/data/schema/reduction-lab";

/** 0 (silent) or 1 (fires): one place of a firing pattern s ∈ 𝔹^ω. */
export type Bit = 0 | 1;

export const isPrime = (n: number) => n >= 2 && every(range(2, Math.floor(Math.sqrt(n)) + 1), (d) => n % d !== 0);
export const isSquare = (n: number) => Number.isInteger(Math.sqrt(n));

/** Whether n ∈ Z, i.e. whether cannon n fires when Z is played. */
export const inSet = ({ kind, k, members, period }: RedSetRule, n: number): boolean =>
  match(kind)
    .with("all", () => true)
    .with("empty", () => false)
    .with("evens", () => n % 2 === 0)
    .with("odds", () => n % 2 === 1)
    .with("squares", () => isSquare(n))
    .with("primes", () => isPrime(n))
    .with("multiples", () => n % Math.max(1, k ?? 1) === 0)
    .with("finite", () => includes(members ?? [], n))
    .with("periodic", () => {
      const p = period || "0";
      return p[(n - 1) % p.length] === "1";
    })
    .exhaustive();

/** The cannons 1, 2, …, count. */
export const cannons = (count: number) => range(1, count + 1);

/** f(Z) on the first `count` places: s(n) = 1 iff n ∈ Z. */
export const patternOf = (rule: RedSetRule, count: number): Bit[] => map(cannons(count), (n) => (inSet(rule, n) ? 1 : 0));

/** Whether Z has only finitely many members (a pattern that falls silent for good). */
export const isFiniteSet = ({ kind, period }: RedSetRule) =>
  match(kind)
    .with("empty", "finite", () => true)
    .with("periodic", () => !includes(period ?? "", "1"))
    .otherwise(() => false);

/** The members of Z among 1 … count. */
export const membersUpTo = (rule: RedSetRule, count: number) => filter(cannons(count), (n) => inSet(rule, n));

/** Inline TeX of a list of members, with `\dots` when more follow: `\{2, 4, \dots\}`, `\{1, 2, 3\}` or `\emptyset`. */
export const listTex = (members: number[], hasMore: boolean, limit = 10) => {
  const shown = take(members, limit);
  const hasTail = hasMore || members.length > limit;
  if (shown.length === 0 && !hasTail) return "\\emptyset";
  const dots = shown.length > 0 ? ", \\dots" : "\\dots";
  return `\\{${join(shown, ", ")}${hasTail ? dots : ""}\\}`;
};

/** Inline TeX of Z as far as `count` cannons go (and its first `limit` members at most). */
export const setTex = (rule: RedSetRule, count: number, limit = 10) =>
  listTex(membersUpTo(rule, count), !isFiniteSet(rule) || some(rule.members ?? [], (m) => m > count), limit);

/** A pattern written as on Iman's sheet, in groups of four, with "…" for the endless rest. */
export const patternText = (bits: Bit[], isEndless = true) =>
  `${join(map(range(0, bits.length, 4), (i) => join(bits.slice(i, i + 4), "")), " ")}${isEndless ? " …" : ""}`;

/** The set of a toggled sheet: the cannons switched on, silent after the last one shown. */
export const customRule = (on: number[]): RedSetRule => ({ kind: "finite", members: sortBy(on) });

/** Flips cannon n in or out of a toggled set. */
export const toggleMember = (on: number[], n: number) => (includes(on, n) ? filter(on, (m) => m !== n) : [...on, n]);

export const presetById = (sets: RedSetPreset[], id: string) => find(sets, { id }) ?? sets[0];

/** The diagonal pattern of a list Z₁, Z₂, …: place n is 1 iff n ∉ Zₙ (the flip of sₙ(n)). */
export const diagonalBits = (rules: RedSetRule[]): Bit[] => map(rules, (r, i) => (inSet(r, i + 1) ? 0 : 1));

/** The places where row k of the list (1-based) and the diagonal pattern disagree: always place k itself. */
export const differences = (rules: RedSetRule[], k: number) => {
  const diag = diagonalBits(rules);
  const row = patternOf(rules[k - 1], rules.length);
  return filter(cannons(rules.length), (n) => row[n - 1] !== diag[n - 1]);
};

/** Is the argument a sound reduction? A surjection onto the known set, or an injection out of it. */
export const flawOf = (a: Pick<RedArgument, "uses" | "holds" | "known">): RedFlaw =>
  match(a)
    .with({ holds: false }, () => "propertyFails" as const)
    .with({ uses: "surjective", known: "to" }, () => "sound" as const)
    .with({ uses: "injective", known: "from" }, () => "sound" as const)
    .otherwise(() => "backwards" as const);

export const binOf = (a: Pick<RedArgument, "uses" | "holds" | "known">) => (flawOf(a) === "sound" ? "proves" : "nothing");

/** The rakit's running example: Iman's list Z₁ … Z₆ = ℤ⁺, the evens, ∅, the squares, the primes, the odds; its diagonal is 001001. */
export const RUNNING_LIST: RedSetRule[] = [
  { kind: "all" },
  { kind: "evens" },
  { kind: "empty" },
  { kind: "squares" },
  { kind: "primes" },
  { kind: "odds" },
];
