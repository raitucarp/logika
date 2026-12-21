import fs from "fs";
import path from "path";
import { match, P } from "ts-pattern";

const createStripComment = (line) => line.replace(/(^|[^\\])%.*$/, "$1");

const stripComments = (tex) => tex.split("\n").map(createStripComment).join("\n");

export const readTex = (file) => (fs.existsSync(file) ? stripComments(fs.readFileSync(file, "utf8")) : "");

/** Title of a braced argument, with LaTeX tokens reduced to readable text. */
export const cleanTitle = (raw) =>
  raw
    .replace(/\\(usetoken|printtoken)\{[A-Za-z]\}\{([^}]*)\}/g, "$2")
    .replace(/\\"\{?([a-zA-Z])\}?/g, "$1")
    .replace(/\\-|\\[a-zA-Z]+\*?|[{}$!^]/g, "")
    .replace(/\s+/g, " ")
    .trim();

const readCommandArguments = (commandMatch) => commandMatch.slice(1);

/** Picks the `\cmd{part}{…}` variant written for this part, since shared chapters carry one per part. */
export const commandFor = (tex, command, partId, arity) => {
  const argumentPattern = "\\{((?:[^{}]|\\{[^{}]*\\})*)\\}".repeat(arity);
  const all = [...tex.matchAll(new RegExp(`\\\\${command}${argumentPattern}`, "g"))].map(readCommandArguments);
  const isVariantForPart = (variant) => variant[0] === partId;
  return all.find(isVariantForPart) ?? all[0];
};

const sectionTitle = (tex) => {
  const titleMatch = tex.match(/\\olsection\*?(?:\[[^\]]*\])?\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}/);
  return titleMatch ? cleanTitle(titleMatch[1]) : "";
};

const readBracketText = (bracketMatch) => bracketMatch[1];

const listBracketTexts = ([, raw]) => [...raw.matchAll(/\[([^\]]*)\]/g)].map(readBracketText);

const isLengthAboveZero = (segments) => segments.length > 0;

const joinReferenceSegments = (segments) => segments.join(".");

/** Every `\olref[…]` target of a section, as `part.chapter.section` relative to the section's own id. */
const referencesOf = (tex, [partId, chapterId]) => {
  const toFullReferencePath = (segments) => {
    const keepFirstThree = () => segments.slice(0, 3);
    const prefixPart = () => [partId, segments[0], segments[1]];
    const prefixPartAndChapter = () => [partId, chapterId, segments[0]];
    return match(segments.length)
      .with(P.number.gte(3), keepFirstThree)
      .with(2, prefixPart)
      .otherwise(prefixPartAndChapter);
  };
  return [...tex.matchAll(/\\olref((?:\[[^\]]*\])*)\{/g)]
    .map(listBracketTexts)
    .filter(isLengthAboveZero)
    .map(toFullReferencePath)
    .map(joinReferenceSegments);
};

export const parseSection = (file, partId, root) => {
  const tex = readTex(file);
  const fid = commandFor(tex, "olfileid", partId, 3);
  return fid
    ? {
        fileId: fid.join("."),
        file: path.relative(path.dirname(path.dirname(root)), file).replace(/\\/g, "/"),
        title: sectionTitle(tex),
        refs: referencesOf(tex, fid),
      }
    : null;
};
