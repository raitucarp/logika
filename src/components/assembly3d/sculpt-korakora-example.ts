import { filter, range, some } from "lodash-es";

/** The running example: Ternate's berths 1 … 6 (ℤ⁺ starts at 1) and Tidore's berths −2 … 3 (ℤ, 0 in the middle). */
export const TERNATE_BERTHS = range(1, 7);
export const TIDORE_BERTHS = range(-2, 4);
/** Kapita Hamid's plan f(n) = n, and Nona Ade's plan g(z) = 2z for z > 0, 3 − 2z for z ≤ 0. */
export const hamid = (n: number) => n;
export const ade = (z: number) => (z > 0 ? 2 * z : 3 - 2 * z);
/** Berths shown that no boat of the other fleet takes (g only grows away from 0, so ±40 is exact here). */
export const EMPTY_TIDORE = filter(TIDORE_BERTHS, (z) => !some(range(1, 41), (n) => hamid(n) === z));
export const EMPTY_TERNATE = filter(TERNATE_BERTHS, (n) => !some(range(-40, 41), (z) => ade(z) === n));

/** A berth or boat number as written on its sign, with a true minus sign. */
export const writeNum = (v: number) => (v < 0 ? `−${-v}` : String(v));
