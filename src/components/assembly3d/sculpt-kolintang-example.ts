import { filter, map, range } from "lodash-es";
import { antiDiagonal, parseBeats, type Book } from "@/components/formats/labs/diagonal-math";

/**
 * The running example of "Nada Diagonal Kolintang", the first beats of Rio's songbook. Read as sets of struck
 * beats, the first four are the source's Z₁ = {1, 2, 3, …}, Z₂ = {2, 4, 6, …}, Z₃ = {1, 2, 5}, Z₄ = {3, 4, 5, …};
 * then the multiples of three and the silent song. Its diagonal is 1 1 0 1 0 0, Oma Tine's tune 0 0 1 0 1 1.
 */
export const SONGS = 6;
export const BEATS = 8;
const RAW = ["11111111", "01010101", "11001000", "00111111", "00100100", "00000000"];

const parseBeatsBeatPattern = (beatPattern: string) => parseBeats(beatPattern, BEATS);

export const BOOK: Book = map(RAW, parseBeatsBeatPattern);
export const TUNE = antiDiagonal(BOOK);

const isStruckInTune = (song: number) => TUNE[song - 1] === 1;
/** Beats Oma strikes, i.e. the set Z̄ = {n : n ∉ Z_n} on the songs shown: {3, 5, 6}. */
export const TUNE_SET = filter(range(1, SONGS + 1), isStruckInTune);
