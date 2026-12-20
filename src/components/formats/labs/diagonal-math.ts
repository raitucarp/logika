import { constant, findIndex, includes, isEqual, join, map, range, split, take, toNumber } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagonalRow, DiagonalSong } from "@/data/schema/diagonal-lab";

/** A beat of a "lagu ketuk": 1 strike, 0 rest. */
export type Bit = 0 | 1;
/** A page of the songbook: row k − 1 is song k, column n − 1 is beat n. */
export type Book = Bit[][];

const toBit = (character: string): Bit => (character === "1" ? 1 : 0);

/** The first `beats` beats of a song written as "1010…"; missing beats are rests. */
export const parseBeats = (beats: string, count: number): Bit[] => {
  const createParseBeat = (index: number) => toBit(beats.charAt(index));
  return map(range(count), createParseBeat);
};

/** A whole page of songs, each cut or padded to `beats` beats. */
export const bookOf = (songs: DiagonalSong[], beats: number, rows = songs.length): Book => {
  const parseBeatsSong = (song: DiagonalSong) => parseBeats(song.beats, beats);
  return map(take(songs, rows), parseBeatsSong);
};

const readDiagonalBeat = (row: Bit[], index: number) => row[index];

/** The diagonal s_1(1), s_2(2), …: one beat per song, as far as the page has both the song and the beat. */
export const diagonal = (book: Book): Bit[] => map(take(book, book[0]?.length ?? 0), readDiagonalBeat);

/** Oma Tine's tune on the defined beats: s̄(n) = 1 − s_n(n). */
export const flip = (bit: Bit): Bit => (bit === 1 ? 0 : 1);
export const antiDiagonal = (book: Book): Bit[] => map(diagonal(book), flip);

/** The first beat (1-based) where two songs differ on the beats both have, or 0 when they agree there. */
export const firstDifference = (first: Bit[], second: Bit[]) => {
  const differsAtBeat = (x: Bit, index: number) => x !== second[index];
  return findIndex(take(first, Math.min(first.length, second.length)), differsAtBeat) + 1;
};

/** The song number (1-based) equal to `tune` on its first beats, or 0 when no song of the page is. */
export const songEqualTo = (book: Book, tune: Bit[]) => {
  const isEqualTake = (row: Bit[]) => isEqual(take(row, tune.length), tune);
  return findIndex(book, isEqualTake) + 1;
};

/** Toggles beat n (1-based) of song k (1-based). */
export const toggleBeat = (book: Book, song: number, beat: number): Book => {
  const toggleInSong = (row: Bit[], index: number) => {
    const flipChosenBeat = (bit: Bit, index: number) => (index === beat - 1 ? flip(bit) : bit);
    return index === song - 1 ? map(row, flipChosenBeat) : row;
  };
  return map(book, toggleInSong);
};

/** Writes Oma's tune on page one: its defined beats, then rests up to the width of the page. */
export const prependTune = (book: Book, beats: number): Book => [
  parseBeats(join(antiDiagonal(book), ""), beats),
  ...book,
];

/** A song back as "1010…". */
export const beatsText = (row: Bit[]) => join(row, "");

type RandomFunction = () => number;

/** A random page (rand is called once per beat; pass Math.random from an event handler). */
export const randomBook = (rows: number, beats: number, random: RandomFunction): Book => {
  const createRandomSong = () => {
    const tossBeat = (): Bit => (random() < 0.5 ? 0 : 1);
    return map(range(beats), tossBeat);
  };
  return map(range(rows), createRandomSong);
};

/** Is n a member of the set row (sets of beats); rules for functions count as "never". */
export const memberOf = ({ rule, members, value }: DiagonalRow, number: number): boolean => {
  const whenList = () => includes(members ?? [], number);
  const whenSquares = () => Number.isInteger(Math.sqrt(number));
  return match(rule)
    .with("all", constant(true))
    .with("even", constant(number % 2 === 0))
    .with("odd", constant(number % 2 !== 0))
    .with("list", whenList)
    .with("from", constant(number >= (value ?? 0)))
    .with("squares", whenSquares)
    .with("multiples", constant(number % (value ?? 1) === 0))
    .otherwise(constant(false));
};

/** The value f_k(n) of a function row (strike counts); rules for sets count as 0. */
export const valueOf = ({ rule, value }: DiagonalRow, argument: number): number =>
  match(rule)
    .with("identity", constant(argument))
    .with("double", constant(2 * argument))
    .with("square", constant(argument * argument))
    .with("constant", constant(value ?? 1))
    .with("shift", constant(argument + (value ?? 0)))
    .otherwise(constant(0));

/** The numbers start, start + 1, … on the columns of the array. */
export const columns = (start: number, columns: number) => range(start, start + columns);

/** Z̄ = {n : n ∉ Z_n} on the first `upTo` rows: row i is Z_{start + i}. */
export const outSet = (rows: DiagonalRow[], start: number, upTo: number) => {
  const askOwnNumber = (row: DiagonalRow, index: number) => ({
    number: start + index,
    isInside: !memberOf(row, start + index),
  });
  return map(take(rows, upTo), askOwnNumber);
};

/** f̄(n) = f_n(n) + 1 on the first `upTo` rows. */
export const outValues = (rows: DiagonalRow[], start: number, upTo: number) => {
  const createOutValue = (row: DiagonalRow, index: number) => ({
    number: start + index,
    v: valueOf(row, start + index),
    width: valueOf(row, start + index) + 1,
  });
  return map(take(rows, upTo), createOutValue);
};

/** Reads "a,b,c" stage labels into numbers. */
export const numberList = (raw: string) => map(split(raw, ","), toNumber);
