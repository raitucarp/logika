import { join, map, sortBy, take, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { ClueSpecification, Specification } from "./types";
import type { Style } from "./notation-types";

export const tuple = ({ leftAngle, rightAngle }: Style, parts: string[]) =>
  `${leftAngle}${join(parts, ", ")}${rightAngle}`;

/** A set lists each member once, so {2, 2} is written {2} and {{a}, {a, a}} is {{a}}. */
export const setOf = ({ leftBrace, rightBrace }: Style, parts: string[]) =>
  `${leftBrace}${join(uniq(parts), ", ")}${rightBrace}`;

const kuratowski = (style: Style, first: string, second: string, shouldFlip?: boolean) =>
  shouldFlip
    ? setOf(style, [setOf(style, [second, first]), setOf(style, [first])])
    : setOf(style, [setOf(style, [first]), setOf(style, [first, second])]);

/** How the board writes a clue in its form. */
export function clueText(style: Style, specification: Specification, clue: ClueSpecification) {
  const { at, hide, flip } = clue;
  const { hole, quote } = style;
  const values = at;
  const hideChosenValue = (value: string, index: number) => (index === hide ? hole : value);
  const shown = map(values, hideChosenValue);
  const isDeep = values.length === 3;
  const wrap = (inner: string) => (isDeep ? tuple(style, [inner, values[2]]) : inner);
  const whenPairClue = () => tuple(style, shown);
  const whenWord = () => {
    const replaceHole = (shownValue: string) => (shownValue === hole ? "?" : shownValue);
    return quote(join(map(shown, replaceHole), ""));
  };
  const whenNestedOrPartial = () =>
    isDeep ? tuple(style, [tuple(style, take(shown, 2)), shown[2]]) : tuple(style, shown);
  const whenSetClue = () => wrap(setOf(style, sortBy([values[0], values[1]])));
  const whenKuratowskiClue = () => wrap(kuratowski(style, values[0], values[1], flip));
  return match(clue.clue)
    .with("pair", whenPairClue)
    .with("word", whenWord)
    .with("nested", "partial", whenNestedOrPartial)
    .with("set", whenSetClue)
    .with("wk", whenKuratowskiClue)
    .exhaustive();
}
