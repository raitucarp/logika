import { every, filter, find, includes, isEqual, map, sortBy, uniq, uniqBy } from "lodash-es";
import { match } from "ts-pattern";
import { toStars } from "../engine";
import type { ArchiveSpec, Coding, ObjectSpec, Pair, Spec, Station, TileSpec } from "./types";

/**
 * Pure rules of the pendapa. A box is a set of sets of objects (inner baskets).
 * Juru Kiri codes the message (a, b) as ⟨a,b⟩ = {{a},{a,b}}, Juru Kanan as
 * ‖a,b‖ = {{b},{a,b}}. Both decode their own boxes correctly; the two boxes
 * differ whenever a ≠ b, so the two archives of one relation differ too.
 */

export type Box = string[][];

const key = (s: string[]) => s.join("\u0001");

/** Sets ignore order and repetition: sort and dedupe inner and outer levels, drop empty baskets. */
export const normBox = (sets: string[][]): Box =>
  uniqBy(
    sortBy(
      map(
        filter(sets, (set) => set.length > 0),
        (set) => sortBy(uniq(set))
      ),
      key
    ),
    key
  );

export const sameBox = (box: Box, b: Box) => isEqual(normBox(box), normBox(b));

export const encode = (coding: Coding, [a, b]: Pair): Box =>
  normBox(match(coding).with("kiri", () => [[a], [a, b]]).with("kanan", () => [[b], [a, b]]).exhaustive());

/** The message a scribe reads from a box, or null when the box is not a pair code at all. */
export function decode(box: Box, coding: Coding): Pair | null {
  const n = normBox(box);
  const single = find(n, (s) => s.length === 1);
  const double = find(n, (s) => s.length === 2);
  return match(n.length)
    .with(1, (): Pair | null => (single ? [single[0], single[0]] : null))
    .with(2, (): Pair | null => {
      if (!single || !double || !includes(double, single[0])) return null;
      const other = find(double, (x) => x !== single[0]) ?? single[0];
      return coding === "kiri" ? [single[0], other] : [other, single[0]];
    })
    .otherwise(() => null);
}

export const objectById = ({ objects }: Spec, id: string): ObjectSpec | undefined => find(objects, { id });

/** Does a stand in the archive's relation to b? */
export function holds(spec: Spec, archive: ArchiveSpec, [a, b]: Pair) {
  const { over, rel } = archive;
  const [x, y] = [objectById(spec, a), objectById(spec, b)];
  const isInside = every([a, b], (id) => !over || includes(over, id));
  const isFact = match(rel)
    .with("lt", () => (x?.value ?? NaN) < (y?.value ?? NaN))
    .with("le", () => (x?.value ?? NaN) <= (y?.value ?? NaN))
    .with("in", () => includes(y?.members ?? [], a))
    .with(undefined, () => true)
    .exhaustive();
  return isInside && isFact;
}

/** Is this box a member of the archive kept by the scribe with this coding? */
export function inArchive(spec: Spec, coding: Coding, box: Box) {
  const archive = spec.archives[coding];
  const pair = decode(box, coding);
  return !!archive && !!pair && holds(spec, archive, pair);
}

/** Where an unlabelled box belongs: one archive, both, or neither. */
export function sortDest(spec: Spec, box: Box): Station {
  const isLeftTrue = inArchive(spec, "kiri", box);
  const isRightTrue = inArchive(spec, "kanan", box);
  return match({ isLeftTrue, isRightTrue })
    .with({ isLeftTrue: true, isRightTrue: true }, (): Station => "both")
    .with({ isLeftTrue: true }, (): Station => "kiri")
    .with({ isRightTrue: true }, (): Station => "kanan")
    .otherwise((): Station => "tolak");
}

export type SentenceVerdict = "short" | "noPred" | "manyPred" | "ok" | "wrong";

/**
 * A row of tiles is a statement only when exactly one tile is a predicate
 * (something with empty places); a row of names says nothing at all.
 */
export function judgeSentence(tiles: TileSpec[], slots: (string | null)[], accept: string[][]): SentenceVerdict {
  const ids = slots.filter((slot) => slot !== null);
  if (ids.length < slots.length) return "short";
  const preds = filter(ids, (id) => find(tiles, { id })?.kind === "pred").length;
  return match(preds)
    .with(0, (): SentenceVerdict => "noPred")
    .with(1, (): SentenceVerdict => (accept.some((a) => isEqual(a, ids)) ? "ok" : "wrong"))
    .otherwise((): SentenceVerdict => "manyPred");
}

export const sentenceKey = (slots: (string | null)[]) => slots.join(",");

/** Three stars: no mistakes and within the par time; each lapse costs one star. */
export const starsFor = (mistakes: number, elapsed: number, par: number) =>
  toStars(3 - mistakes - (elapsed > par ? 1 : 0));
