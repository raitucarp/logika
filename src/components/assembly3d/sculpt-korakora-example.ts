import { filter, range, some } from "lodash-es";

/** The running example: Ternate's berths 1 … 6 (ℤ⁺ starts at 1) and Tidore's berths −2 … 3 (ℤ, 0 in the middle). */
export const TERNATE_BERTHS = range(1, 7);
export const TIDORE_BERTHS = range(-2, 4);
/** Kapita Hamid's plan f(n) = n, and Nona Ade's plan g(z) = 2z for z > 0, 3 − 2z for z ≤ 0. */
export const hamid = (homeBerth: number) => homeBerth;
export const ade = (z: number) => (z > 0 ? 2 * z : 3 - 2 * z);

const isUnclaimedTidoreBerth = (z: number) => {
  const reachesTidoreBerth = (index: number) => hamid(index) === z;
  return !some(range(1, 41), reachesTidoreBerth);
};
/** Berths shown that no boat of the other fleet takes (g only grows away from 0, so ±40 is exact here). */
export const EMPTY_TIDORE = filter(TIDORE_BERTHS, isUnclaimedTidoreBerth);

const isUnclaimedTernateBerth = (ternateBerth: number) => {
  const isAdeOfTernateBerth = (z: number) => ade(z) === ternateBerth;
  return !some(range(-40, 41), isAdeOfTernateBerth);
};
export const EMPTY_TERNATE = filter(TERNATE_BERTHS, isUnclaimedTernateBerth);

/** A berth or boat number as written on its sign, with a true minus sign. */
export const writeNumber = (number: number) => (number < 0 ? `−${-number}` : String(number));
