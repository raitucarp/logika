import { calledNameOf } from "./syntax-tree.mjs";

const LOGIC_TYPES = new Set([
  "ArrowFunctionExpression",
  "ConditionalExpression",
  "FunctionExpression",
  "LogicalExpression",
  "ObjectExpression",
]);
const COLLECTION_FUNCTIONS = new Set(["filter", "flatMap", "map", "reduce", "times"]);

const isLogic = (expression) =>
  LOGIC_TYPES.has(expression.type) ||
  (expression.type === "CallExpression" && COLLECTION_FUNCTIONS.has(calledNameOf(expression)));

/**
 * JSX only composes: branches, lists, objects and handlers are prepared above the `return`.
 * @type {import("eslint").Rule.RuleModule}
 */
export const jsxWithoutLogic = {
  meta: {
    type: "suggestion",
    docs: { description: "Disallow branches, collection calls, objects and functions inside JSX" },
    messages: { prepareFirst: "Prepare this in a named variable before the `return`, then use the name in the JSX." },
    schema: [],
  },
  create(context) {
    const checkExpression = ({ expression }) => {
      if (isLogic(expression)) context.report({ node: expression, messageId: "prepareFirst" });
    };
    return { JSXExpressionContainer: checkExpression };
  },
};
