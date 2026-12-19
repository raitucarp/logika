import { findIndex, includes, isEqual, join, map, range, split, take, toNumber } from "lodash-es";
import { match } from "ts-pattern";
import type { DgnRow, DgnSong } from "@/data/schema/diagonal-lab";

/** A beat of a "lagu ketuk": 1 strike, 0 rest. */
export type Bit = 0 | 1;
/** A page of the songbook: row k − 1 is song k, column n − 1 is beat n. */
export type Book = Bit[][];

const toBit = (c: string): Bit => (c === "1" ? 1 : 0);

/** The first `beats` beats of a song written as "1010…"; missing beats are rests. */
export const parseBeats = (beats: string, count: number): Bit[] => map(range(count), (i) => toBit(beats.charAt(i)));

/** A whole page of songs, each cut or padded to `beats` beats. */
export const bookOf = (songs: DgnSong[], beats: number, rows = songs.length): Book =>
  map(take(songs, rows), (s) => parseBeats(s.beats, beats));

/** The diagonal s_1(1), s_2(2), …: one beat per song, as far as the page has both the song and the beat. */
export const diagonal = (book: Book): Bit[] => map(take(book, book[0]?.length ?? 0), (row, i) => row[i]);

/** Oma Tine's tune on the defined beats: s̄(n) = 1 − s_n(n). */
export const flip = (b: Bit): Bit => (b === 1 ? 0 : 1);
export const antiDiagonal = (book: Book): Bit[] => map(diagonal(book), flip);

/** The first beat (1-based) where two songs differ on the beats both have, or 0 when they agree there. */
export const firstDiff = (a: Bit[], b: Bit[]) => findIndex(take(a, Math.min(a.length, b.length)), (x, i) => x !== b[i]) + 1;

/** The song number (1-based) equal to `tune` on its first beats, or 0 when no song of the page is. */
export const songEqualTo = (book: Book, tune: Bit[]) => findIndex(book, (row) => isEqual(take(row, tune.length), tune)) + 1;

/** Toggles beat n (1-based) of song k (1-based). */
export const toggleBeat = (book: Book, k: number, n: number): Book =>
  map(book, (row, i) => (i === k - 1 ? map(row, (b, j) => (j === n - 1 ? flip(b) : b)) : row));

/** Writes Oma's tune on page one: its defined beats, then rests up to the width of the page. */
export const prependTune = (book: Book, beats: number): Book => [parseBeats(join(antiDiagonal(book), ""), beats), ...book];

/** A song back as "1010…". */
export const beatsText = (row: Bit[]) => join(row, "");

/** A random page (rand is called once per beat; pass Math.random from an event handler). */
export const randomBook = (rows: number, beats: number, rand: () => number): Book =>
  map(range(rows), () => map(range(beats), (): Bit => (rand() < 0.5 ? 0 : 1)));

/** Is n a member of the set row (sets of beats); rules for functions count as "never". */
export const memberOf = ({ rule, members, value }: DgnRow, n: number): boolean =>
  match(rule)
    .with("all", () => true)
    .with("even", () => n % 2 === 0)
    .with("odd", () => n % 2 !== 0)
    .with("list", () => includes(members ?? [], n))
    .with("from", () => n >= (value ?? 0))
    .with("squares", () => Number.isInteger(Math.sqrt(n)))
    .with("multiples", () => n % (value ?? 1) === 0)
    .otherwise(() => false);

/** The value f_k(n) of a function row (strike counts); rules for sets count as 0. */
export const valueOf = ({ rule, value }: DgnRow, n: number): number =>
  match(rule)
    .with("identity", () => n)
    .with("double", () => 2 * n)
    .with("square", () => n * n)
    .with("constant", () => value ?? 1)
    .with("shift", () => n + (value ?? 0))
    .otherwise(() => 0);

/** The numbers start, start + 1, … on the columns of the array. */
export const columns = (start: number, cols: number) => range(start, start + cols);

/** Z̄ = {n : n ∉ Z_n} on the first `upTo` rows: row i is Z_{start + i}. */
export const outSet = (rows: DgnRow[], start: number, upTo: number) =>
  map(take(rows, upTo), (row, i) => ({ n: start + i, isInside: !memberOf(row, start + i) }));

/** f̄(n) = f_n(n) + 1 on the first `upTo` rows. */
export const outValues = (rows: DgnRow[], start: number, upTo: number) =>
  map(take(rows, upTo), (row, i) => ({ n: start + i, v: valueOf(row, start + i), w: valueOf(row, start + i) + 1 }));

/** Reads "a,b,c" stage labels into numbers. */
export const numberList = (raw: string) => map(split(raw, ","), toNumber);
