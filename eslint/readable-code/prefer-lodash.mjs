import { every, get, has } from "lodash-es";
import typescript from "typescript";

/** Built-in array methods and the lodash function that does the same job. */
const ARRAY_METHODS = {
  concat: "concat",
  every: "every",
  fill: "fill",
  filter: "filter",
  find: "find",
  findIndex: "findIndex",
  findLast: "findLast",
  findLastIndex: "findLastIndex",
  flat: "flatten",
  flatMap: "flatMap",
  forEach: "forEach",
  includes: "includes",
  indexOf: "indexOf",
  join: "join",
  lastIndexOf: "lastIndexOf",
  map: "map",
  reduce: "reduce",
  reduceRight: "reduceRight",
  reverse: "reverse",
  slice: "slice",
  some: "some",
  sort: "sortBy",
};

/** Built-in string methods and their lodash counterparts. */
const STRING_METHODS = {
  endsWith: "endsWith",
  includes: "includes",
  padEnd: "padEnd",
  padStart: "padStart",
  repeat: "repeat",
  replace: "replace",
  split: "split",
  startsWith: "startsWith",
  toLowerCase: "toLower",
  toUpperCase: "toUpper",
  trim: "trim",
  trimEnd: "trimEnd",
  trimStart: "trimStart",
};

/** Static helpers on the built-in constructors and their lodash counterparts. */
const STATIC_METHODS = {
  Array: { from: "toArray, range or times", isArray: "isArray" },
  Number: { isFinite: "isFinite", isInteger: "isInteger", isNaN: "isNaN", isSafeInteger: "isSafeInteger" },
  Object: { entries: "toPairs", fromEntries: "fromPairs", keys: "keys", values: "values" },
};

const partsOf = (type) => (type.isUnion() ? type.types : [type]);

/**
 * Every operation lodash has a function for goes through lodash, so data flows through one vocabulary. Needs type
 * information: only arrays and strings are flagged, never a Map, a Set or a three.js object with a method of the same
 * name.
 * @type {import("eslint").Rule.RuleModule}
 */
export const preferLodash = {
  meta: {
    type: "suggestion",
    docs: { description: "Prefer lodash functions over built-in array, string and static helpers" },
    messages: { useLodash: "Use lodash's `{{lodashName}}` instead of the built-in `{{builtIn}}`." },
    schema: [],
  },
  create(context) {
    const services = context.sourceCode.parserServices;
    if (!services?.program) throw new Error("readable-code/prefer-lodash needs typed linting (projectService).");
    const checker = services.program.getTypeChecker();
    const isArrayLike = (type) => checker.isArrayType(type) || checker.isTupleType(type);
    const isStringLike = (type) => Boolean(type.flags & typescript.TypeFlags.StringLike);
    const isEvery = (type, isKind) => every(partsOf(type), isKind);
    const report = (node, lodashName, builtIn) =>
      context.report({ node, messageId: "useLodash", data: { lodashName, builtIn } });

    const checkMethodCall = (call) => {
      const { object, property, computed } = call.callee;
      if (computed || property.type !== "Identifier") return;
      const methodName = property.name;
      const staticPath = [object.name, methodName];
      if (object.type === "Identifier" && has(STATIC_METHODS, staticPath))
        return report(call, get(STATIC_METHODS, staticPath), `${object.name}.${methodName}`);
      if (!has(ARRAY_METHODS, methodName) && !has(STRING_METHODS, methodName)) return;
      const receiverType = checker.getNonNullableType(services.getTypeAtLocation(object));
      if (has(ARRAY_METHODS, methodName) && isEvery(receiverType, isArrayLike))
        return report(call, ARRAY_METHODS[methodName], `.${methodName}()`);
      if (has(STRING_METHODS, methodName) && isEvery(receiverType, isStringLike))
        report(call, STRING_METHODS[methodName], `.${methodName}()`);
    };
    return { "CallExpression[callee.type='MemberExpression']": checkMethodCall };
  },
};
