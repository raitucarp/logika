import { compact, constant, filter, flatMap, forEach, includes, isEmpty, join, map, take, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { childrenOf, isRawElement } from "./syntax-tree.mjs";

const NAMED_ELEMENTS_SHOWN = 4;
const NOTHING = constant([]);

const declaratorCode = ({ id, init: initializer }) => ({ name: id.name, code: initializer });
const functionCode = (declaration) => (declaration.id ? [{ name: declaration.id.name, code: declaration }] : []);
const variableCode = ({ declarations }) => map(declarations, declaratorCode);

/** The names a top-level statement declares, each with the node that holds its code. */
const declarationsOf = (statement) =>
  match(statement)
    .with({ type: "FunctionDeclaration" }, functionCode)
    .with({ type: "VariableDeclaration" }, variableCode)
    .otherwise(NOTHING);

const localNameOf = ({ local }) => local.name;
const specifierNames = ({ specifiers }) => map(specifiers, localNameOf);
const defaultName = ({ declaration }) => [declaration.name];

/** The local names a statement exports without declaring them: `export { Card }` and `export default Card`. */
const exportedLocalNamesOf = (statement) =>
  match(statement)
    .with({ type: "ExportNamedDeclaration", declaration: null }, specifierNames)
    .with({ type: "ExportDefaultDeclaration", declaration: { type: "Identifier" } }, defaultName)
    .otherwise(NOTHING);

const namedExportCode = ({ declaration }) => (declaration ? declarationsOf(declaration) : []);
const defaultExportCode = ({ declaration }) => [{ name: declaration.id?.name ?? "default", code: declaration }];

/** The code a statement exports while declaring it. */
const exportedCodeOf = (statement) =>
  match(statement)
    .with({ type: "ExportNamedDeclaration" }, namedExportCode)
    .with({ type: "ExportDefaultDeclaration", declaration: { type: "Identifier" } }, NOTHING)
    .with({ type: "ExportDefaultDeclaration" }, defaultExportCode)
    .otherwise(NOTHING);

const tagOf = ({ name }) => `<${name.name}>`;

/**
 * An exported component only composes named parts: every raw HTML or SVG element lives in a sub-component declared
 * above it, or in a base component under src/components/ui/.
 * @type {import("eslint").Rule.RuleModule}
 */
export const exportedComponentsCompose = {
  meta: {
    type: "suggestion",
    docs: { description: "Disallow raw HTML and SVG elements in exported components" },
    messages: {
      composeParts:
        "The export `{{name}}` holds raw markup ({{elements}}). Move it into named sub-components declared above, so the export only composes parts.",
    },
    schema: [],
  },
  create(context) {
    const { visitorKeys } = context.sourceCode;
    const rawElementsIn = (node) => {
      const nested = flatMap(childrenOf(node, visitorKeys), rawElementsIn);
      return isRawElement(node) ? [node, ...nested] : nested;
    };
    const checkExport = ({ name, code }) => {
      const rawElements = code ? rawElementsIn(code) : [];
      if (isEmpty(rawElements)) return;
      const elements = join(take(uniq(map(rawElements, tagOf)), NAMED_ELEMENTS_SHOWN), ", ");
      context.report({ node: rawElements[0], messageId: "composeParts", data: { name, elements } });
    };
    const checkProgram = ({ body }) => {
      const localNames = flatMap(body, exportedLocalNamesOf);
      const isExportedLocally = ({ name }) => includes(localNames, name);
      const locallyExported = filter(flatMap(body, declarationsOf), isExportedLocally);
      forEach(compact([...flatMap(body, exportedCodeOf), ...locallyExported]), checkExport);
    };
    return { Program: checkProgram };
  },
};
