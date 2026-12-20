import { find, flatMap } from "lodash-es";
import { childrenOf } from "./syntax-tree.mjs";

const MAX_RAW_ELEMENTS = 10;
const MAX_RETURN_LINES = 45;
const RAW_ELEMENT_NAME = /^[a-z]/;

const isRawElement = ({ type, name }) => type === "JSXOpeningElement" && RAW_ELEMENT_NAME.test(name.name ?? "");

const lineCountOf = ({ loc: { start, end } }) => end.line - start.line + 1;

/** What a function hands back: its first top-level `return`, or the body of a short arrow function. */
const returnedNodeOf = ({ body }) =>
  body.type === "BlockStatement" ? find(body.body, { type: "ReturnStatement" }) : body;

/**
 * Exported components compose named parts; long markup moves to sub-components.
 * @type {import("eslint").Rule.RuleModule}
 */
export const jsxShortComponents = {
  meta: {
    type: "suggestion",
    docs: { description: "Limit the raw HTML and the length of the JSX in exported components" },
    messages: {
      extractParts:
        "This exported component has {{elementCount}} raw HTML elements and returns {{lineCount}} lines (at most {{MAX_RAW_ELEMENTS}} and {{MAX_RETURN_LINES}}). Extract named sub-components.",
    },
    schema: [],
  },
  create(context) {
    const { visitorKeys } = context.sourceCode;
    const rawElementsIn = (node) => {
      const nested = flatMap(childrenOf(node, visitorKeys), rawElementsIn);
      return isRawElement(node) ? [node, ...nested] : nested;
    };
    const checkComponent = (component) => {
      const returned = returnedNodeOf(component);
      const elementCount = rawElementsIn(component).length;
      const lineCount = returned ? lineCountOf(returned) : 0;
      const isShort = elementCount <= MAX_RAW_ELEMENTS && (elementCount === 0 || lineCount <= MAX_RETURN_LINES);
      if (isShort) return;
      const data = { elementCount, lineCount, MAX_RAW_ELEMENTS, MAX_RETURN_LINES };
      context.report({ node: component.id ?? component, messageId: "extractParts", data });
    };
    return {
      "ExportNamedDeclaration > FunctionDeclaration": checkComponent,
      "ExportDefaultDeclaration > FunctionDeclaration": checkComponent,
      "ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > ArrowFunctionExpression": checkComponent,
    };
  },
};
