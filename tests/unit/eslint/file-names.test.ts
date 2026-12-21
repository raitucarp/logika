import { readdirSync, type Dirent } from "node:fs";
import path from "node:path";
import { flatMap } from "lodash-es";
import { describe, expect, it } from "vitest";
import { isAbbreviated, wordsOf } from "../../../eslint/readable-code/abbreviated-words.mjs";

/**
 * ESLint reads the names of code files only; data, styles and other files are checked here with the same
 * words, so a JSON file cannot be named `cmp-thy.json` where `teori-komputabilitas.json` is meant.
 */
const CHECKED_FOLDERS = ["src", "eslint", "scripts", "tests", "public"];
/** The service worker keeps its address: browsers find an installed worker by it. */
const SERVICE_WORKER = path.join("public", "sw.js");

const listFiles = (folder: string): readonly string[] => {
  const readEntry = (entry: Dirent) => {
    const entryPath = path.join(folder, entry.name);
    return entry.isDirectory() ? listFiles(entryPath) : [entryPath];
  };
  return flatMap(readdirSync(folder, { withFileTypes: true }), readEntry);
};

const abbreviatedWordOf = (filePath: string) => {
  const [baseName] = path.basename(filePath).split(".");
  return wordsOf(baseName).find(isAbbreviated);
};

const describeAbbreviation = (filePath: string) => `${filePath}: ${abbreviatedWordOf(filePath)}`;
const hasAbbreviation = (filePath: string) => filePath !== SERVICE_WORKER && abbreviatedWordOf(filePath) !== undefined;

describe("file names", () => {
  it.each(CHECKED_FOLDERS)("writes every file name in %s out in full", (folder) => {
    const abbreviated = listFiles(folder).filter(hasAbbreviation).map(describeAbbreviation);
    expect(abbreviated).toEqual([]);
  });
});
