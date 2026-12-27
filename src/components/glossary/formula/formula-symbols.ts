/** The TeX commands the formula width estimate treats specially. */

/** Operators and relations: drawn with space on both sides. */
export const OPERATORS: readonly string[] = [
  "=",
  "<",
  ">",
  "+",
  "-",
  "\\to",
  "\\rightarrow",
  "\\rightharpoonup",
  "\\Rightarrow",
  "\\leftrightarrow",
  "\\iff",
  "\\times",
  "\\cup",
  "\\cap",
  "\\bigcup",
  "\\land",
  "\\lor",
  "\\wedge",
  "\\vee",
  "\\equiv",
  "\\cong",
  "\\le",
  "\\ge",
  "\\leq",
  "\\geq",
  "\\neq",
  "\\sim",
  "\\backsim",
  "\\mid",
  "\\vDash",
  "\\models",
  "\\vdash",
  "\\in",
  "\\notin",
  "\\subseteq",
  "\\subset",
  "\\oplus",
  "\\otimes",
  "\\prec",
  "\\frown",
  "\\simeq",
  "\\approx",
  "\\setminus",
];
export const SPACES: Readonly<Record<string, number>> = {
  "\\,": 0.2,
  "\\;": 0.3,
  "\\:": 0.25,
  "\\!": 0,
  "\\quad": 1,
  "\\qquad": 2,
};
/**
 * Commands that only change how their letters look, so the letters are what is counted: upright words ("nextPrime")
 * are narrower than italic letters, while the blackboard, fraktur and script capitals are wider.
 */
export const FONT_SHARES: Readonly<Record<string, number>> = {
  "\\mathrm": 0.6,
  "\\text": 0.6,
  "\\operatorname": 0.6,
  "\\mathbf": 0.7,
  "\\mathit": 0.8,
  "\\mathbb": 1.1,
  "\\mathfrak": 1.2,
  "\\mathcal": 1.1,
};
export const FRACTIONS: readonly string[] = ["\\frac", "\\dfrac", "\\tfrac"];
export const SCRIPT_MARKS: readonly string[] = ["^", "_"];
