import { match } from "ts-pattern";

/**
 * Exact arithmetic of every boat. An element is a pair of whole numbers:
 * [n, 1] for ℕ, ℤ, the even numbers, the zig-zag queue and clock numbers,
 * [in, out] for a slip of ℤ (the class [a, b]∼ means a − b), and
 * [num, den] for a fraction (den > 0). Nothing is rounded, so every verdict
 * the game gives is exact.
 */
export type SystemElement = readonly [number, number];

/**
 * "nat" ℕ, "int" ℤ, "even" the even integers, "zig" ℤ queued 0, −1, 1, −2, 2, …,
 * "mod" clock numbers 0 … n−1, "slip" ℤ as slips [a, b], "rat" ℚ as fractions,
 * "mediant" fractions added top-to-top and bottom-to-bottom.
 */
export type SystemKind = "nat" | "int" | "even" | "zig" | "mod" | "slip" | "rat" | "mediant";

export interface System {
  readonly kind: SystemKind;
  /** The modulus of a clock boat. */
  readonly modulus?: number;
  /** The element the crew calls "1", when it is not the usual one. */
  readonly one?: string;
}

const MINUS = "−";

const greatestCommonDivisor = (first: number, second: number): number =>
  second === 0 ? Math.abs(first) : greatestCommonDivisor(second, first % second);

export const isPair = ({ kind }: System) => kind === "slip" || kind === "rat" || kind === "mediant";

const isFraction = ({ kind }: System) => kind === "rat" || kind === "mediant";

export const wrap = ({ kind, modulus }: System, x: number) =>
  kind === "mod" ? ((x % (modulus ?? 1)) + (modulus ?? 1)) % (modulus ?? 1) : x;

const signed = (x: number) => (x < 0 ? `${MINUS}${-x}` : String(x));

/** "3", "−2", "3,5" (a slip) or "2/4" (a fraction), as written in the level data. */
export function parseElement(text: string): SystemElement {
  const normalizedText = text.replace(new RegExp(MINUS, "g"), "-");
  const parts = normalizedText.split(/[,/]/).map(Number);
  return parts.length === 2 ? [parts[0], parts[1]] : [parts[0], 1];
}

/** A fraction with a positive bottom. */
export const tidy = (element: SystemElement): SystemElement => (element[1] < 0 ? [-element[0], -element[1]] : element);

/** An element as written: slips and mediant fractions exactly as computed, ℚ in lowest terms. */
export function showElement(system: System, element: SystemElement): string {
  const whenSlipText = () => `[${element[0]},${element[1]}]`;
  const whenMediant = () => `${signed(element[0])}/${element[1]}`;
  const whenRationalText = () => {
    const divisor = greatestCommonDivisor(element[0], element[1]) || 1;
    const [first, second] = tidy([element[0] / divisor, element[1] / divisor]);
    return second === 1 ? signed(first) : `${signed(first)}/${second}`;
  };
  const otherwiseSignedText = () => signed(element[0]);
  return match(system.kind)
    .with("slip", whenSlipText)
    .with("mediant", whenMediant)
    .with("rat", whenRationalText)
    .otherwise(otherwiseSignedText);
}

/** A cargo label exactly as the crew wrote it (a fraction keeps its unreduced form). */
export const showRaw = (system: System, element: SystemElement) => {
  const isFractionSystem = () => isFraction(system);
  const whenFractionSystem = () => (element[1] === 1 ? signed(element[0]) : `${signed(element[0])}/${element[1]}`);
  const otherwiseShownElement = () => showElement(system, element);
  return match(system).when(isFractionSystem, whenFractionSystem).otherwise(otherwiseShownElement);
};
