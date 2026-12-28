import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { countBy, every, flatMap, join as joinWords, map, sortBy, split, trim } from "lodash-es";

/** Fewer classes than this are a common pair ("flex gap-2"), not a look worth naming. */
export const FEWEST_CLASSES = 3;
const UTILITY =
  /^!?(?:[a-z0-9@[\]&:_\-/.=()'"*>~+%#,]+:)*!?-?(?:flex|grid|block|inline|hidden|contents|items|justify|gap|space|p[trblxyse]?|m[trblxyse]?|w|h|min|max|size|text|font|leading|tracking|bg|from|via|to|border|rounded|shadow|ring|outline|opacity|transition|duration|ease|delay|z|top|left|right|bottom|start|end|inset|absolute|relative|fixed|sticky|static|overflow|object|cursor|select|pointer|col|row|order|shrink|grow|basis|truncate|line|underline|no-underline|uppercase|lowercase|capitalize|normal-case|italic|not-italic|whitespace|break|aspect|backdrop|blur|scale|rotate|translate|skew|origin|fill|stroke|sr|not|divide|place|self|content|decoration|isolate|mix|grayscale|sepia|invert|brightness|contrast|saturate|filter|animate|snap|scroll|list|align|tabular|drop|visible|invisible|appearance|resize|touch|will|accent|caret|columns|table|clear|float|box|indent|hyphens|antialiased|subpixel|ordinal|slashed|lining|oldstyle|proportional|diagonal|stacked|group|peer|container|@container)(?:-|$|\[|\/)/;

const SOURCE_FILE = /\.(?:ts|tsx)$/;
/** A string literal on one line, without template holes or escapes. */
const STRING_LITERAL = /(["'`])((?:(?!\1)[^\\\n$]){8,}?)\1/g;

/** The class list's key: its classes in a fixed order, so the same look written in another order still matches. */
export function classListKeyOf(text) {
  const classes = split(trim(text), /\s+/);
  if (classes.length < FEWEST_CLASSES || !every(classes, isUtility)) return undefined;
  return joinWords(sortBy(classes), " ");
}

function isUtility(word) {
  return UTILITY.test(word);
}

const sourceFilesIn = (folder) => {
  const pathsIn = (name) => {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) return sourceFilesIn(path);
    return SOURCE_FILE.test(name) ? [path] : [];
  };
  return flatMap(readdirSync(folder), pathsIn);
};

const keysInFile = (path) => {
  const readKey = (literal) => classListKeyOf(literal[2]);
  return map([...readFileSync(path, "utf8").matchAll(STRING_LITERAL)], readKey).filter(Boolean);
};

/** How many times each class list is written across the source folder. */
export const classListCountsIn = (folder) => countBy(flatMap(sourceFilesIn(folder), keysInFile));
