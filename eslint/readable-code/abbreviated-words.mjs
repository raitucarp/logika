import { compact, toLower } from "lodash-es";
import ABBREVIATIONS from "./abbreviations.json" with { type: "json" };

export const FULL_WORDS = new Map(Object.entries({ ...ABBREVIATIONS.topics, ...ABBREVIATIONS.general }));
/** Coordinates and short words that are whole words themselves, in English or Indonesian. */
const SHORT_WORDS = new Set(
  "am an as at be by di do go he id if in is it ke me my no of ok on or pi so to ui up us we x y ya z".split(" ")
);
/** Names better known by their letters than by the words behind them. */
const KNOWN_ACRONYMS = new Set("css fps gsap html hsl jsx llm llms png qr rgb svg xml xp".split(" "));
const VOWEL = /[aeiouy]/;
const MIN_LENGTH = 3;

/** The words of a name: camelCase, kebab-case and snake_case are split alike. */
export const wordsOf = (name) =>
  compact(
    name
      .replace(/[123]D|WebGL/gi, " ")
      .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
      .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
      .split(/[^\p{L}]+/u)
  ).map(toLower);

export const isAbbreviated = (word) => {
  if (SHORT_WORDS.has(word) || KNOWN_ACRONYMS.has(word)) return false;
  return word.length < MIN_LENGTH || !VOWEL.test(word) || FULL_WORDS.has(word);
};
