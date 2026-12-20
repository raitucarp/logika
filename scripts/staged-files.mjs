import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { compact, filter } from "lodash-es";

const STAGED_FILES_COMMAND = ["diff", "--cached", "--name-only", "-z"];
const OUTPUT_OPTIONS = { encoding: "utf8" };
const CODE_EXTENSIONS = new Set([".ts", ".tsx", ".mts", ".js", ".jsx", ".mjs", ".cjs"]);
/** Git's letters for added, copied, modified and renamed files. */
const CHANGED_FILES = "ACMR";
const ADDED_FILES = "A";

const listStaged = (changeKinds) => {
  const command = [...STAGED_FILES_COMMAND, `--diff-filter=${changeKinds}`];
  return compact(execFileSync("git", command, OUTPUT_OPTIONS).split("\0"));
};

const isExistingCode = (file) => CODE_EXTENSIONS.has(path.extname(file)) && fs.existsSync(file);

/** The JS/TS files about to be committed, relative to the repository root. */
export const listStagedCode = () => filter(listStaged(CHANGED_FILES), isExistingCode);

/** The files of any kind that this commit adds to the repository. */
export const listAddedFiles = () => filter(listStaged(ADDED_FILES), fs.existsSync);
