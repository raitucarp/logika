#!/usr/bin/env node
/** Checks that files added by this commit follow Prettier (pre-commit). Older files are formatted separately. */
import { passesOnFiles } from "./run-on-files.mjs";
import { listAddedFiles } from "./staged-files.mjs";

const FORMAT_COMMAND = ["node_modules/prettier/bin/prettier.cjs", "--check", "--ignore-unknown", "--log-level=warn"];

const addedFiles = listAddedFiles();

if (!passesOnFiles(FORMAT_COMMAND, addedFiles)) {
  console.error("\n[check-new-file-format] FAILED: run `npx prettier --write` on the files above.\n");
  process.exit(1);
}

console.log(`[check-new-file-format] OK: ${addedFiles.length} new file(s) checked.`);
