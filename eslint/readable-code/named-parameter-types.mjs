import { compact, filter, flatMap, forEach } from "lodash-es";
import { findTopmost } from "./syntax-tree.mjs";

const INLINE_TYPES = new Set([
  "TSConditionalType",
  "TSConstructorType",
  "TSFunctionType",
  "TSIntersectionType",
  "TSMappedType",
  "TSTypeLiteral",
]);
const FUNCTION_TYPES = new Set(["ArrowFunctionExpression", "FunctionExpression"]);
const COMPONENT_WRAPPERS = /(?:^|\.)(?:forwardRef|memo)$/;
const FUNCTION_SELECTOR = [
  ":function",
  "TSCallSignatureDeclaration",
  "TSDeclareFunction",
  "TSEmptyBodyFunctionExpression",
  "TSFunctionType",
  "TSMethodSignature",
].join(", ");

const isLiteralType = ({ type }) => type === "TSLiteralType";
const isChoiceOfLiterals = ({ type, types }) => type === "TSUnionType" && filter(types, isLiteralType).length > 1;
const isInlineDefinition = (node) => INLINE_TYPES.has(node.type) || isChoiceOfLiterals(node);
const shouldSkip = () => false;

/** The annotation of a parameter, also behind a default value or a constructor modifier. */
const annotationOf = ({ type, left, parameter, typeAnnotation }) => {
  if (type === "AssignmentPattern") return annotationOf(left);
  if (type === "TSParameterProperty") return annotationOf(parameter);
  return typeAnnotation;
};

/**
 * Parameters and props refer to a declared `type` or `interface`, never to a shape written on the spot.
 * @type {import("eslint").Rule.RuleModule}
 */
export const namedParameterTypes = {
  meta: {
    type: "suggestion",
    docs: { description: "Disallow type definitions written inline in parameters and component props" },
    messages: { nameType: "Declare this as a named `type` or `interface` first, then use its name here." },
    schema: [],
  },
  create(context) {
    const { visitorKeys } = context.sourceCode;
    const search = { visitorKeys, isMatch: isInlineDefinition, shouldSkip };
    const findInline = (annotation) => findTopmost(annotation, search);
    const reportType = (node) => context.report({ node, messageId: "nameType" });
    const checkAnnotations = (annotations) => {
      forEach(flatMap(compact(annotations), findInline), reportType);
    };
    const checkParameters = ({ params, parameters }) => {
      checkAnnotations((params ?? parameters ?? []).map(annotationOf));
    };
    const checkVariable = ({ id, init: initialValue }) => {
      if (initialValue && FUNCTION_TYPES.has(initialValue.type)) checkAnnotations([id.typeAnnotation]);
    };
    const checkWrapper = ({ callee, typeArguments }) => {
      if (COMPONENT_WRAPPERS.test(context.sourceCode.getText(callee))) checkAnnotations([typeArguments]);
    };
    return { [FUNCTION_SELECTOR]: checkParameters, VariableDeclarator: checkVariable, CallExpression: checkWrapper };
  },
};
