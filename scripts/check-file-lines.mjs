#!/usr/bin/env node
/** Fails when any JS/TS file reaches 150 lines. `--staged` checks only staged files (pre-commit). */
import fs from "fs";
import path from "path";
import { flatMap, orderBy } from "lodash-es";
import { listStagedCode } from "./staged-files.mjs";

const MAX_LINES = 149; // strictly < 150 lines
const EXTS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);
const IGNORED_DIRECTORIES = new Set(["node_modules", ".next", "out", ".git", "OpenLogic"]);

const isAllowedEntry = (entry) => !IGNORED_DIRECTORIES.has(entry.name);

const collectFiles = (directory) => {
  const createCollectFile = (entry) => {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) return collectFiles(full);
    return EXTS.has(path.extname(entry.name)) ? [full] : [];
  };
  return flatMap(fs.readdirSync(directory, { withFileTypes: true }).filter(isAllowedEntry), createCollectFile);
};

const countLines = (file) => {
  const content = fs.readFileSync(file, "utf8");
  return content === "" ? 0 : content.split(/\r?\n/).length;
};

const files = process.argv.includes("--staged") ? listStagedCode() : collectFiles(process.cwd());

const createViolation = (file) => ({
  file: path.relative(process.cwd(), file).replace(/\\/g, "/"),
  lines: countLines(file),
});
const isLinesAboveMaxLines = ({ lines }) => lines > MAX_LINES;
const violations = orderBy(files.map(createViolation).filter(isLinesAboveMaxLines), "lines", "desc");

const formatViolationLine = (violation) => `  ${String(violation.lines).padStart(4)} lines  ${violation.file}`;

if (violations.length > 0) {
  console.error(
    [
      `\n[check-file-lines] FAILED: ${violations.length} file(s) reach/exceed 150 lines (must be < 150):\n`,
      ...violations.map(formatViolationLine),
      "\nRefactor these files into smaller atomic modules (< 150 lines).\n",
    ].join("\n")
  );
  process.exit(1);
}

console.log(`[check-file-lines] OK: ${files.length} JS/TS file(s) checked — all strictly < 150 lines.`);
