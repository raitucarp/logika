import { constant, every, filter, find, includes, isEqual, map, sortBy, uniq, uniqBy } from "lodash-es";
import { match } from "ts-pattern";
import { toStars } from "../engine";
import type {
  ArchiveSpecification,
  Coding,
  ObjectSpecification,
  Pair,
  Specification,
  Station,
  TileSpecification,
} from "./types";

/**
 * Pure rules of the pendapa. A box is a set of sets of objects (inner baskets).
 * Juru Kiri codes the message (a, b) as ⟨a,b⟩ = {{a},{a,b}}, Juru Kanan as
 * ‖a,b‖ = {{b},{a,b}}. Both decode their own boxes correctly; the two boxes
 * differ whenever a ≠ b, so the two archives of one relation differ too.
 */

export type Box = string[][];

const key = (basket: string[]) => basket.join("\u0001");

const isLengthAboveZero = (set: string[]) => set.length > 0;
const sortBySet = (set: string[]) => sortBy(uniq(set));

/** Sets ignore order and repetition: sort and dedupe inner and outer levels, drop empty baskets. */
export const normalizedBox = (sets: string[][]): Box =>
  uniqBy(sortBy(map(filter(sets, isLengthAboveZero), sortBySet), key), key);

export const sameBox = (box: Box, otherBox: Box) => isEqual(normalizedBox(box), normalizedBox(otherBox));

export const encode = (coding: Coding, [first, second]: Pair): Box => {
  const whenKiri = () => [[first], [first, second]];
  const whenKanan = () => [[second], [first, second]];
  return normalizedBox(match(coding).with("kiri", whenKiri).with("kanan", whenKanan).exhaustive());
};

const isLengthOfOne = (basket: string[]) => basket.length === 1;
const isLengthOfTwo = (basket: string[]) => basket.length === 2;

/** The message a scribe reads from a box, or null when the box is not a pair code at all. */
export function decode(box: Box, coding: Coding): Pair | null {
  const otherBox = normalizedBox(box);
  const single = find(otherBox, isLengthOfOne);
  const double = find(otherBox, isLengthOfTwo);
  const whenSingleBasket = (): Pair | null => (single ? [single[0], single[0]] : null);
  const whenTwo = (): Pair | null => {
    if (!single || !double || !includes(double, single[0])) return null;
    const isOtherMember = (x: string) => x !== single[0];
    const other = find(double, isOtherMember) ?? single[0];
    return coding === "kiri" ? [single[0], other] : [other, single[0]];
  };
  return match(otherBox.length).with(1, whenSingleBasket).with(2, whenTwo).otherwise(constant(null));
}

export const objectById = ({ objects }: Specification, id: string): ObjectSpecification | undefined =>
  find(objects, { id });

/** Does a stand in the archive's relation to b? */
export function holds(specification: Specification, archive: ArchiveSpecification, [first, second]: Pair) {
  const { over, relation } = archive;
  const [x, y] = [objectById(specification, first), objectById(specification, second)];
  const isNotOverOrInOver = (id: string) => !over || includes(over, id);
  const isInside = every([first, second], isNotOverOrInOver);
  const whenLessThan = () => (x?.value ?? NaN) < (y?.value ?? NaN);
  const whenLessOrEqual = () => (x?.value ?? NaN) <= (y?.value ?? NaN);
  const whenMemberOf = () => includes(y?.members ?? [], first);
  const isFact = match(relation)
    .with("lt", whenLessThan)
    .with("le", whenLessOrEqual)
    .with("in", whenMemberOf)
    .with(undefined, constant(true))
    .exhaustive();
  return isInside && isFact;
}

/** Is this box a member of the archive kept by the scribe with this coding? */
export function inArchive(specification: Specification, coding: Coding, box: Box) {
  const archive = specification.archives[coding];
  const pair = decode(box, coding);
  return !!archive && !!pair && holds(specification, archive, pair);
}

/** Where an unlabelled box belongs: one archive, both, or neither. */
export function sortDestination(specification: Specification, box: Box): Station {
  const isLeftTrue = inArchive(specification, "kiri", box);
  const isRightTrue = inArchive(specification, "kanan", box);
  return match({ isLeftTrue, isRightTrue })
    .with({ isLeftTrue: true, isRightTrue: true }, constant("both" as const))
    .with({ isLeftTrue: true }, constant("kiri" as const))
    .with({ isRightTrue: true }, constant("kanan" as const))
    .otherwise(constant("tolak" as const));
}

export type SentenceVerdict = "short" | "noPred" | "manyPred" | "ok" | "wrong";

const hasSlot = (slot: string | null) => slot !== null;

/**
 * A row of tiles is a statement only when exactly one tile is a predicate
 * (something with empty places); a row of names says nothing at all.
 */
export function judgeSentence(
  tiles: TileSpecification[],
  slots: (string | null)[],
  accept: string[][]
): SentenceVerdict {
  const ids = slots.filter(hasSlot);
  if (ids.length < slots.length) return "short";
  const isPredicateTile = (id: string) => find(tiles, { id })?.kind === "pred";
  const preds = filter(ids, isPredicateTile).length;
  const whenOnePredicate = (): SentenceVerdict => {
    const isEqualAcceptedRow = (acceptedRow: string[]) => isEqual(acceptedRow, ids);
    return accept.some(isEqualAcceptedRow) ? "ok" : "wrong";
  };
  return match(preds)
    .with(0, constant("noPred" as const))
    .with(1, whenOnePredicate)
    .otherwise(constant("manyPred" as const));
}

export const sentenceKey = (slots: (string | null)[]) => slots.join(",");

/** Three stars: no mistakes and within the par time; each lapse costs one star. */
export const starsFor = (mistakes: number, elapsed: number, parent: number) =>
  toStars(3 - mistakes - (elapsed > parent ? 1 : 0));
