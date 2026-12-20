import { forEach } from "lodash-es";
import { findTopmost, isJsxElement } from "./syntax-tree.mjs";

const VALUE_TYPES = new Set(["Literal", "TemplateLiteral"]);

const isWrittenValue = ({ type }) => VALUE_TYPES.has(type);

/** `sizes["large"]` reads a declared object, so its key is not a value of the attribute. */
const isLookupKey = (node) => {
  const { parent } = node;
  return parent.type === "MemberExpression" && parent.property === node;
};

const shouldSkip = (node) => isJsxElement(node) || isLookupKey(node);

/**
 * JSX attributes name their values; strings, numbers and booleans are declared before the markup.
 * @type {import("eslint").Rule.RuleModule}
 */
export const jsxDeclaredValues = {
  meta: {
    type: "suggestion",
    docs: { description: "Disallow primitive values written directly in JSX attributes" },
    messages: { declareValue: "Declare this value as a named constant before the JSX, then pass the name." },
    schema: [],
  },
  create(context) {
    const { visitorKeys } = context.sourceCode;
    const search = { visitorKeys, isMatch: isWrittenValue, shouldSkip };
    const reportValue = (node) => context.report({ node, messageId: "declareValue" });
    const checkAttribute = (attribute) => {
      const { value } = attribute;
      if (!value) return reportValue(attribute);
      return forEach(findTopmost(value, search), reportValue);
    };
    const checkSpread = ({ argument }) => {
      forEach(findTopmost(argument, search), reportValue);
    };
    return { JSXAttribute: checkAttribute, JSXSpreadAttribute: checkSpread };
  },
};
