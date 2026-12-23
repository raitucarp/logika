import { every, has, isArray, isNumber, isObject, isString } from "lodash-es";
import type { Labels, Specification } from "../../dermaga/types";

/** The wording every harbour level needs; the shell hands it over untyped, so it is checked before play. */
const LABEL_KEYS = [
  "hudCrates",
  "hudLives",
  "hudTime",
  "hudTwins",
  "hudCrate",
  "none",
  "emptySet",
  "emptyCrate",
  "okEmpty",
  "okRepeat",
  "okBuilder",
  "okOrder",
  "okPlain",
  "okReturn",
  "badReturn",
  "wrongExtra",
  "wrongMissing",
  "lost",
  "blockedTwin",
  "mergeOk",
  "mergeBad",
  "pickCrateFirst",
  "pickDepot",
  "callEmpty",
  "loseLives",
  "winNote",
  "boat",
] as const;

const NUMBER_KEYS = ["lives", "targetSeconds", "belt", "every"] as const;
const LIST_KEYS = ["depots", "crates"] as const;

export function isHarbourLabels(labels: Readonly<Record<string, string>>): labels is Labels {
  const isWritten = (key: string) => isString(labels[key]);
  return every(LABEL_KEYS, isWritten);
}

export function isHarbourSpecification(specification: unknown): specification is Specification {
  if (!isObject(specification)) return false;
  const isNumberAt = (key: string) => has(specification, key) && isNumber(Reflect.get(specification, key));
  const isListAt = (key: string) => has(specification, key) && isArray(Reflect.get(specification, key));
  return every(NUMBER_KEYS, isNumberAt) && every(LIST_KEYS, isListAt);
}
