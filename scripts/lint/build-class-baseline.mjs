/**
 * Writes eslint/shared-class-lists-baseline.json: every Tailwind class list that is already written more than once,
 * with how often. The rule `readable-code/shared-class-lists` lets these be, but no more often, and refuses any new
 * repeat. After moving a repeated list into a shared recipe, run `node scripts/lint/build-class-baseline.mjs` so the
 * baseline shrinks with it; a unit test fails while it lists more than the code still repeats.
 */
import { writeFileSync } from "node:fs";
import { fromPairs, sortBy, toPairs } from "lodash-es";
import { classListCountsIn } from "../../eslint/readable-code/class-lists.mjs";

const SOURCE_FOLDER = new URL("../../src", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const BASELINE = new URL("../../eslint/shared-class-lists-baseline.json", import.meta.url);

const isRepeated = ([, count]) => count > 1;
const readKey = ([key]) => key;
const repeated = fromPairs(sortBy(toPairs(classListCountsIn(SOURCE_FOLDER)).filter(isRepeated), readKey));
writeFileSync(BASELINE, `${JSON.stringify(repeated, null, 2)}\n`);
console.log("repeated class lists:", Object.keys(repeated).length);
