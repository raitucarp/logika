import { readFileSync } from "node:fs";
import { get, memoize } from "lodash-es";
import { classListCountsIn, classListKeyOf } from "./class-lists.mjs";

const SOURCE_FOLDER = new URL("../../src", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const BASELINE = new URL("../shared-class-lists-baseline.json", import.meta.url);

const countSourceLists = () => classListCountsIn(SOURCE_FOLDER);
const readBaseline = () => JSON.parse(readFileSync(BASELINE, "utf8"));
/** Counted once per lint run, over every source file, so a list repeated in another file is seen too. */
const currentCounts = memoize(countSourceLists);
/** Repeats written before this rule, which may only shrink (see scripts/lint/build-class-baseline.mjs). */
const allowedCounts = memoize(readBaseline);

/** A Tailwind class list written more often than allowed: once, or as often as the baseline still tolerates. */
export const sharedClassLists = {
  meta: {
    type: "suggestion",
    docs: { description: "Declare a repeated Tailwind class list once, as a shared CVA recipe or constant." },
    messages: {
      repeated:
        "This class list is written {{count}} times in src. Declare it once as a shared CVA recipe or constant and reuse it.",
    },
    schema: [],
  },
  create(context) {
    const check = (node, text) => {
      const key = classListKeyOf(text);
      if (!key) return;
      const count = get(currentCounts(), [key], 0);
      if (count <= get(allowedCounts(), [key], 1)) return;
      context.report({ node, messageId: "repeated", data: { count } });
    };
    const checkLiteral = (node) => {
      if (typeof node.value === "string") check(node, node.value);
    };
    const checkTemplate = (node) => {
      if (node.expressions.length === 0) check(node, node.quasis[0].value.cooked ?? "");
    };
    return { Literal: checkLiteral, TemplateLiteral: checkTemplate };
  },
};
