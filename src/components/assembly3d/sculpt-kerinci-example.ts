import { simplest } from "@/components/formats/labs/rat-math";

/**
 * The running example of "bilangan-rasional", shared by the rakit diorama, its diagram and the animation:
 * Nek Saniah's house blend ⟨3, 2⟩ (three measures of leaves to two of water), the big teapot ⟨6, 4⟩ and the
 * feast kettle ⟨9, 6⟩; the light blend ⟨1, 2⟩ and its twins; the double tea [1, 2] + [1, 3] = [5, 6] (also from
 * the twin ⟨2, 4⟩); [3, 2] × [2, 3] = [6, 6]; Depati Ali's stronger ⟨5, 3⟩; the forbidden ⟨3, 0⟩; and the
 * integers 1, 2, 3 poured as [i, 1].
 */
export interface KerinciPair {
  readonly a: number;
  readonly b: number;
}

export const STRONG: KerinciPair = { a: 3, b: 2 };
export const STRONG_TWIN: KerinciPair = { a: 6, b: 4 };
export const STRONG_CLASS: KerinciPair[] = [STRONG, STRONG_TWIN, { a: 9, b: 6 }];
export const LIGHT: KerinciPair = { a: 1, b: 2 };
export const LIGHT_TWIN: KerinciPair = { a: 2, b: 4 };
export const LIGHT_CLASS: KerinciPair[] = [LIGHT, LIGHT_TWIN, { a: 3, b: 6 }];
export const THIRD: KerinciPair = { a: 1, b: 3 };
export const TURNED: KerinciPair = { a: 2, b: 3 };
export const DEPATI: KerinciPair = { a: 5, b: 3 };
export const NO_WATER: KerinciPair = { a: 3, b: 0 };
export const WHOLE: number[] = [1, 2, 3];

/** [a, b] + [c, d] = [ad + bc, bd] and [a, b] × [c, d] = [ac, bd]. */
export const sumOf = ({ a, b }: KerinciPair, q: KerinciPair): KerinciPair => ({ a: a * q.b + b * q.a, b: b * q.b });
export const productOf = ({ a, b }: KerinciPair, q: KerinciPair): KerinciPair => ({ a: a * q.a, b: b * q.b });
/** s − r = [cb − da, db]. */
export const differenceOf = ({ a, b }: KerinciPair, r: KerinciPair): KerinciPair => ({ a: a * r.b - b * r.a, b: b * r.b });

/** A number with a true minus sign, and a pair as it is painted on cards and tags. */
export const writeNum = (v: number) => (v < 0 ? `−${-v}` : String(v));
export const writePair = ({ a, b }: KerinciPair) => `⟨${writeNum(a)}, ${writeNum(b)}⟩`;
export const writeClass = ({ a, b }: KerinciPair) => `[${writeNum(a)}, ${writeNum(b)}]`;
/** A class by its simplest member: an integer as itself, any other as a fraction, e.g. 2 or 3/2. */
export const writeValue = (p: KerinciPair) => {
  const s = simplest(p);
  return s.b === 1 ? writeNum(s.a) : `${writeNum(s.a)}/${writeNum(s.b)}`;
};
