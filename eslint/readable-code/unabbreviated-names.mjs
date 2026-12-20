import path from "node:path";
import { compact, find, flatMap, forEach, includes, toLower } from "lodash-es";
import ABBREVIATIONS from "./abbreviations.json" with { type: "json" };

const FULL_WORDS = new Map(Object.entries({ ...ABBREVIATIONS.topics, ...ABBREVIATIONS.general }));
/** Coordinates and short words that are whole words themselves, in English or Indonesian. */
const SHORT_WORDS = new Set(
  "am an as at be by di do go he id if in is it ke me my no of ok on or pi so to ui up us we x y ya z".split(" ")
);
/** Names better known by their letters than by the words behind them. */
const KNOWN_ACRONYMS = new Set("css fps gsap html hsl jsx llm llms png qr rgb svg xml xp".split(" "));
const VOWEL = /[aeiouy]/;
const MIN_LENGTH = 3;

const wordsOf = (name) =>
  compact(
    name
      .replace(/[123]D|WebGL/gi, " ")
      .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
      .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
      .split(/[^\p{L}]+/u)
  ).map(toLower);

const isAbbreviated = (word) => {
  if (SHORT_WORDS.has(word) || KNOWN_ACRONYMS.has(word)) return false;
  return word.length < MIN_LENGTH || !VOWEL.test(word) || FULL_WORDS.has(word);
};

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
