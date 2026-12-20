import { calledNameOf, rootNameOf } from "./syntax-tree.mjs";

/** React only accepts inline functions here, and Next only preloads an `import()` written inside `dynamic()`. */
const INLINE_ONLY_FUNCTIONS = new Set(["dynamic", "useCallback", "useMemo"]);
/** A test's body belongs under its title; mock factories are moved above the imports, so they cannot use names. */
const TEST_FUNCTIONS = new Set(["afterAll", "afterEach", "beforeAll", "beforeEach", "describe", "it", "test", "vi"]);
const CALL_TYPES = new Set(["CallExpression", "NewExpression"]);
/** Wrappers that do not give the function a name of its own. */
const WRAPPER_TYPES = new Set([
  "ArrayExpression",
  "ConditionalExpression",
  "LogicalExpression",
  "ObjectExpression",
  "Property",
  "SpreadElement",
  "TSAsExpression",
  "TSNonNullExpression",
  "TSSatisfiesExpression",
]);

const takesInlineFunctions = (call) =>
  INLINE_ONLY_FUNCTIONS.has(calledNameOf(call)) || TEST_FUNCTIONS.has(rootNameOf(call.callee));

/** Whether the function is (part of) an argument or a JSX value, looking through wrappers around it. */
const isPassedInline = (node) => {
  const { parent } = node;
  if (WRAPPER_TYPES.has(parent.type)) return isPassedInline(parent);
  if (CALL_TYPES.has(parent.type)) return parent.callee !== node && !takesInlineFunctions(parent);
  return parent.type === "JSXExpressionContainer" || parent.type === "JSXSpreadAttribute";
};

/**
 * Functions get a name before they are passed on: `map(sections, renderSection)`.
 * @type {import("eslint").Rule.RuleModule}
 */
export const namedCallbacks = {
  meta: {
    type: "suggestion",
    docs: { description: "Disallow inline functions as arguments and JSX values" },
    messages: { nameFunction: "Declare this function with a descriptive name first, then pass the name." },
    schema: [],
  },
  create(context) {
    const checkFunction = (node) => {
      if (isPassedInline(node)) context.report({ node, messageId: "nameFunction" });
    };
    return { ArrowFunctionExpression: checkFunction, FunctionExpression: checkFunction };
  },
};
