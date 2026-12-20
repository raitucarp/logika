#!/usr/bin/env node
/** Lints the files about to be committed (pre-commit). Any error or warning stops the commit. */
import { passesOnFiles } from "./run-on-files.mjs";
import { listStagedCode } from "./staged-files.mjs";

const LINT_COMMAND = ["node_modules/eslint/bin/eslint.js", "--max-warnings=0", "--no-warn-ignored"];

const stagedFiles = listStagedCode();

if (!passesOnFiles(LINT_COMMAND, stagedFiles)) {
  console.error("\n[lint-staged-files] FAILED: fix the problems above before committing.\n");
  process.exit(1);
}

console.log(`[lint-staged-files] OK: ${stagedFiles.length} staged JS/TS file(s) without errors or warnings.`);
