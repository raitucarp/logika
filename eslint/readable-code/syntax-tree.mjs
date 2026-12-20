import { castArray, compact, flatMap } from "lodash-es";

const JSX_ELEMENT_TYPES = new Set(["JSXElement", "JSXFragment"]);

/** The function a call runs, by its last name: `map` in both `map(rows)` and `rows.map()`. */
export const calledNameOf = ({ callee }) => {
  const { type, name, property } = callee;
  return type === "MemberExpression" ? property.name : name;
};

/** The object a call starts from: `test` in `test.describe.only()`. */
export const rootNameOf = ({ type, name, object, callee }) => {
  if (type === "MemberExpression") return rootNameOf(object);
  return type === "CallExpression" ? rootNameOf(callee) : name;
};

export const isJsxElement = ({ type }) => JSX_ELEMENT_TYPES.has(type);

/** The nodes directly below a node, in source order. */
export const childrenOf = (node, visitorKeys) => {
  const childrenAt = (key) => castArray(node[key]);
  return compact(flatMap(visitorKeys[node.type], childrenAt));
};

/** The topmost nodes below (and including) `node` that match, without entering the ones `shouldSkip` names. */
export const findTopmost = (node, { visitorKeys, isMatch, shouldSkip }) => {
  if (shouldSkip(node)) return [];
  if (isMatch(node)) return [node];
  const findBelow = (child) => findTopmost(child, { visitorKeys, isMatch, shouldSkip });
  return flatMap(childrenOf(node, visitorKeys), findBelow);
};
