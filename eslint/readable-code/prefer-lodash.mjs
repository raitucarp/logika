import { every, find, get, has, includes, last, map } from "lodash-es";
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

/** Calls the fixer leaves alone: `sortBy` takes keys, not a comparator, and `flatten` takes no depth. */
const UNSAFE_TO_REWRITE = ["sortBy", "flatten"];

const isLodashImport = ({ type, source, importKind }) =>
  type === "ImportDeclaration" && source.value === "lodash-es" && importKind !== "type";
const importedName = ({ imported }) => imported?.name;

/** Adds the lodash name to the file's lodash import, or writes that import after the last one. */
const importFix = (fixer, sourceCode, lodashName) => {
  const { body } = sourceCode.ast;
  const lodashImport = find(body, isLodashImport);
  if (lodashImport && includes(map(lodashImport.specifiers, importedName), lodashName)) return [];
  if (lodashImport) return [fixer.insertTextAfter(last(lodashImport.specifiers), `, ${lodashName}`)];
  const isImport = ({ type }) => type === "ImportDeclaration";
  const lastImport = last(body.filter(isImport));
  const line = `import { ${lodashName} } from "lodash-es";`;
  return lastImport ? [fixer.insertTextAfter(lastImport, `\n${line}`)] : [fixer.insertTextBefore(body[0], `${line}\n`)];
};

/**
 * Every operation lodash has a function for goes through lodash, so data flows through one vocabulary. Needs type
 * information: only arrays and strings are flagged, never a Map, a Set or a three.js object with a method of the same
 * name.
 * @type {import("eslint").Rule.RuleModule}
 */
export const preferLodash = {
  meta: {
    type: "suggestion",
    fixable: "code",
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
    const { sourceCode } = context;
    const rewrite = (call, lodashName) => (fixer) => {
      const receiver = sourceCode.getText(call.callee.object);
      const textOf = (argument) => sourceCode.getText(argument);
      const argumentsText = map(call.arguments, textOf);
      const callText = `${lodashName}(${[receiver, ...argumentsText].join(", ")})`;
      return [fixer.replaceText(call, callText), ...importFix(fixer, sourceCode, lodashName)];
    };
    const report = (node, lodashName, builtIn, canRewrite = false) =>
      context.report({
        node,
        messageId: "useLodash",
        data: { lodashName, builtIn },
        fix: canRewrite && !includes(UNSAFE_TO_REWRITE, lodashName) ? rewrite(node, lodashName) : null,
      });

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
        return report(call, ARRAY_METHODS[methodName], `.${methodName}()`, !call.callee.optional && !call.optional);
      if (has(STRING_METHODS, methodName) && isEvery(receiverType, isStringLike))
        report(call, STRING_METHODS[methodName], `.${methodName}()`, !call.callee.optional && !call.optional);
    };
    return { "CallExpression[callee.type='MemberExpression']": checkMethodCall };
  },
};
