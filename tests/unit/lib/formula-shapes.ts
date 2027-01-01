import { readFileSync } from "node:fs";
import { flatMap, includes, map } from "lodash-es";
import { type Finding, snippetsOf, stringsIn } from "./formula-data";

/**
 * A quantifier whose body starts with a variable it binds must bracket that body: `\forall x\,(x \le x)`, not
 * `\forall x\, x \le x`. Without the bracket a reader sees "∀ x x ≤ x" and takes it for a typo.
 */
const SPACE = String.raw`(?:\\,|\\;|\\ |~|\s)*`;
const LATEX_QUANTIFIER = String.raw`\\(?:forall|exists)!?\s*[A-Za-z](?:_\{?[0-9a-z]+\}?|')?${SPACE}`;
export const LATEX_UNBRACKETED_BODY = new RegExp(String.raw`((?:${LATEX_QUANTIFIER})+)([A-Za-z])(?![A-Za-z{])`, "g");
export const LATEX_BOUND_VARIABLE = /\\(?:forall|exists)!?\s*([A-Za-z])/g;
export const PLAIN_UNBRACKETED_BODY = /((?:[∀∃]!?\s*[A-Za-z][₀-₉']?\s*)+)([A-Za-z])(?![A-Za-z(])/g;
export const PLAIN_BOUND_VARIABLE = /[∀∃]!?\s*([A-Za-z])/g;
const OBJECT_RELATION = String.raw`(?:=|<|>|\\(?:le|leq|ge|geq|ne|neq|subseteq)(?![A-Za-z]))`;
const BARE_TERM = String.raw`[A-Za-z0-9](?:'|_\{?[0-9a-z]+\}?)?`;
const GROUP = String.raw`\((?:[^()]|\([^()]*\))*\)`;
const LATEX_RELATION_BODY = new RegExp(
  String.raw`(?:${LATEX_QUANTIFIER})+(?:${BARE_TERM}|${GROUP})${SPACE}${OBJECT_RELATION}(?!${SPACE}\\(?:forall|exists|varphi))`,
  "g"
);
const PLAIN_RELATION_BODY = /(?:[∀∃]!?\s*[A-Za-z][₀-₉'′]?\s+)+[A-Za-z0-9]['′]?\s*[=<>≤≥≠⊆]/g;
const FORMULA_QUANTIFIER_BODY = new RegExp(
  String.raw`\\(?:forall|exists)\s*\\(?:varphi|psi|chi)${SPACE}\\(?:Gamma|Delta|Sigma)`,
  "g"
);
/**
 * A body that opens with a negation of a relation must bracket what is negated: `\forall x\, \lnot (x < x)`, not
 * `\forall x\, \lnot x < x`, which reads as "¬x < x".
 */
const LATEX_NEGATION = String.raw`\\(?:lnot|neg)(?![A-Za-z])${SPACE}`;
const NEGATED_RELATION = String.raw`(?:${OBJECT_RELATION}|\\in(?![A-Za-z]))`;
const LATEX_NEGATED_BODY = new RegExp(
  String.raw`(?:${LATEX_QUANTIFIER})+${LATEX_NEGATION}(?:${BARE_TERM}|${GROUP})${SPACE}${NEGATED_RELATION}`,
  "g"
);
const PLAIN_NEGATED_BODY = /(?:[∀∃]!?\s*[A-Za-z][₀-₉'′]?\s*)+¬\s*[A-Za-z0-9]['′]?\s*[=<>≤≥≠⊆∈]/g;
const RELATION_SHAPES = [
  LATEX_RELATION_BODY,
  PLAIN_RELATION_BODY,
  FORMULA_QUANTIFIER_BODY,
  LATEX_NEGATED_BODY,
  PLAIN_NEGATED_BODY,
];

/**
 * Anywhere, not only at the start of a quantifier body, a negated atom with an infix relation brackets the atom:
 * `\lnot (x = y)`, `\lnot (y \in y)`, `¬(y = b)`, not `\lnot\, x = y`, which reads as "(¬x) = y". A negated formula
 * letter or predicate needs no bracket: `\lnot \varphi \in \Gamma`, `\lnot A \in \Gamma`, `\lnot P(a)`, `\lnot p_1`.
 */
const SUBSCRIPT = String.raw`_(?:\{[0-9a-z]+\}|[0-9a-z])`;
const OBJECT_TERM = String.raw`(?:[a-or-z0-9](?:'|${SUBSCRIPT})*(?:${GROUP})?|\\mathsf\{[a-z][^{}]*\}(?:${GROUP})?)`;
const CAPITAL_TERM = String.raw`[A-Z](?:${SUBSCRIPT})?`;
const FORMULA_SET = String.raw`\\(?:Gamma|Delta|Sigma|Theta|Theory|mathrm)(?![A-Za-z])`;
const INFIX_RELATION = String.raw`(?:=|<|>|\\(?:le|leq|ge|geq|ne|neq|subseteq|subset|equiv|approx)(?![A-Za-z])|\\in(?![A-Za-z])(?!${SPACE}${FORMULA_SET}))`;
const LATEX_NEGATED_ATOM = new RegExp(
  String.raw`${LATEX_NEGATION}(?:${OBJECT_TERM}${SPACE}${INFIX_RELATION}|${CAPITAL_TERM}${SPACE}[=<>])`,
  "g"
);
const PLAIN_NEGATED_ATOM = /¬\s*[a-or-z0-9][₀-₉'′]*\s*[=<>≤≥≠∈⊆≡≈]/g;
const NEGATED_ATOM_SHAPES = [LATEX_NEGATED_ATOM, PLAIN_NEGATED_ATOM];

/**
 * A colon after the quantifiers is not a bracket: `\forall x : f(x) \simeq g(x)` is written
 * `\forall x\; (f(x) \simeq g(x))`. An atomic body such as `\varphi_x(y)\downarrow` or `T(e, x, s)` needs no bracket.
 */
const LATEX_COLON_BODY = new RegExp(
  String.raw`\\(?:forall|exists)(?![A-Za-z])(?:\{[^{}:$]*\}|\\(?!colon|qquad|mu(?![A-Za-z]))|[^\\{}$:=])*:(?!=|\\equiv)`,
  "g"
);
const PLAIN_COLON_BODY = /[∀∃]!?\s*[A-Za-z][₀-₉'′]?(?:\s*,\s*[A-Za-z][₀-₉'′]?)*\s*:(?!=)/g;
const COLON_SHAPES = [LATEX_COLON_BODY, PLAIN_COLON_BODY];

const readVariable = (match: RegExpMatchArray) => match[1];

export const unbracketedBodiesIn = (text: string, body: RegExp, bound: RegExp) => {
  const startsWithBoundVariable = (match: RegExpMatchArray) =>
    includes(map([...match[1].matchAll(bound)], readVariable), match[2]);
  const snippetOf = (match: RegExpMatchArray) => text.slice(match.index, (match.index ?? 0) + 40);
  return map([...text.matchAll(body)].filter(startsWithBoundVariable), snippetOf);
};

export const relationBodiesIn = (text: string) => snippetsOf(text, RELATION_SHAPES);
export const colonBodiesIn = (text: string) => snippetsOf(text, COLON_SHAPES);
export const negatedAtomsIn = (text: string) => snippetsOf(text, NEGATED_ATOM_SHAPES);

export const quantifierFindingsIn = (file: string): Finding[] => {
  const texts = stringsIn(JSON.parse(readFileSync(file, "utf8")));
  const findingsOfText = (text: string) => {
    const snippets = [
      ...unbracketedBodiesIn(text, LATEX_UNBRACKETED_BODY, LATEX_BOUND_VARIABLE),
      ...unbracketedBodiesIn(text, PLAIN_UNBRACKETED_BODY, PLAIN_BOUND_VARIABLE),
      ...relationBodiesIn(text),
    ];
    const findingOf = (snippet: string) => ({ file, text: snippet });
    return map(snippets, findingOf);
  };
  return flatMap(texts, findingsOfText);
};
