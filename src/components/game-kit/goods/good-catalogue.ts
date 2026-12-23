import { memoize } from "lodash-es";
import { SphereGeometry } from "three";
import { mango, mangosteen, rambutan, starFruit } from "./fruit-models";
import { paintOf, partOf, type GoodModel } from "./good-geometry";
import { numeralTile } from "./numeral-models";
import { cinnamon, clove, nutmeg, pepper, starAnise, turmeric } from "./spice-models";

type ModelMaker = () => GoodModel;

/** Every good the games trade in, by the id the game data writes. */
const MAKERS: Readonly<Record<string, ModelMaker>> = {
  pala: nutmeg,
  cengkih: clove,
  kayumanis: cinnamon,
  lada: pepper,
  "bunga-lawang": starAnise,
  kunyit: turmeric,
  belimbing: starFruit,
  manggis: mangosteen,
  rambutan,
  mangga: mango,
};

const isNumeral = (item: string) => /^-?\d+$/.test(item);

/** Something the catalogue does not know yet: a plain grey bundle, never an empty spot. */
const unknownGood = (): GoodModel => ({
  parts: [partOf(paintOf("#8a877e"), [{ geometry: new SphereGeometry(0.3, 12, 8), at: [0, 0.3, 0] }])],
});

function makeModel(item: string): GoodModel {
  if (isNumeral(item)) return numeralTile(item);
  const maker = MAKERS[item] ?? unknownGood;
  return maker();
}

/** The model of a good, built once and shared by every crate, shelf and picture that shows it. */
export const goodModelOf = memoize(makeModel);
