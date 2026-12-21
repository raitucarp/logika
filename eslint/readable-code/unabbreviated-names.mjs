import path from "node:path";
import { compact, find, flatMap, forEach, includes } from "lodash-es";
import { FULL_WORDS, isAbbreviated, wordsOf } from "./abbreviated-words.mjs";

/** The identifiers a pattern declares, behind defaults, renames and rest elements. */
const identifiersIn = (pattern) => {
  if (!pattern) return [];
  const { type, left, argument, parameter, elements, properties, value } = pattern;
  if (type === "Identifier") return [pattern];
  if (type === "Property") return identifiersIn(value);
  return flatMap(compact([left, argument, parameter, ...(elements ?? []), ...(properties ?? [])]), identifiersIn);
};

/** The names of environment variables are given by others: `const { CI } = process.env`. */
const readsEnvironment = ({ id, init: source }) =>
  id?.type === "ObjectPattern" && source?.object?.name === "process" && source.property.name === "env";

/** A default import may keep the name of its package: `import fs from "node:fs"`. */
const isPackageName = ({ local, parent: { source } }) =>
  includes(source.value.toLowerCase().split(/[^a-z]+/), local.name.toLowerCase());

/**
 * Names are written out in full, in English or Indonesian: variables, functions, types, fields and files.
 * @type {import("eslint").Rule.RuleModule}
 */
export const unabbreviatedNames = {
  meta: {
    type: "suggestion",
    docs: { description: "Disallow abbreviated names for variables, functions, types, fields and files" },
    messages: {
      writeInFull: '"{{word}}" in "{{name}}" is abbreviated. Write the full word{{suggestion}}.',
    },
    schema: [],
  },
  create(context) {
    const checkName = (node, name) => {
      const word = find(wordsOf(name), isAbbreviated);
      if (!word) return;
      const fullWord = FULL_WORDS.get(word);
      const suggestion = fullWord ? `, for example "${fullWord}"` : "";
      context.report({ node, messageId: "writeInFull", data: { word, name, suggestion } });
    };
    const checkIdentifier = (node) => checkName(node, node.name);
    const checkPattern = (pattern) => {
      forEach(identifiersIn(pattern), checkIdentifier);
    };
    const checkParameters = ({ params, parameters }) => {
      forEach(params ?? parameters, checkPattern);
    };
    const checkDeclaration = (node) => {
      if (readsEnvironment(node)) return;
      checkPattern(node.id);
      if (node.params) checkParameters(node);
    };
    const checkMember = ({ key, computed }) => {
      if (!computed && key.type === "Identifier") checkIdentifier(key);
    };
    const checkMethod = (method) => {
      checkMember(method);
      checkParameters(method);
    };
    const checkCaughtError = ({ param: caughtError }) => checkPattern(caughtError);
    const checkTypeParameter = ({ name }) => checkIdentifier(name);
    const checkRenamedImport = ({ imported, local }) => {
      if (imported.name !== local.name) checkIdentifier(local);
    };
    const checkDefaultImport = (node) => {
      if (!isPackageName(node)) checkIdentifier(node.local);
    };
    const checkFileName = (program) => {
      const [fileName] = path.basename(context.filename).split(".");
      checkName(program, fileName);
    };
    return {
      Program: checkFileName,
      VariableDeclarator: checkDeclaration,
      FunctionDeclaration: checkDeclaration,
      "FunctionExpression, ArrowFunctionExpression": checkParameters,
      "TSDeclareFunction, TSFunctionType": checkParameters,
      "ClassDeclaration, TSTypeAliasDeclaration, TSInterfaceDeclaration, TSEnumDeclaration": checkDeclaration,
      "PropertyDefinition, MethodDefinition, TSPropertySignature": checkMember,
      TSMethodSignature: checkMethod,
      CatchClause: checkCaughtError,
      TSTypeParameter: checkTypeParameter,
      ImportSpecifier: checkRenamedImport,
      "ImportDefaultSpecifier, ImportNamespaceSpecifier": checkDefaultImport,
    };
  },
};
