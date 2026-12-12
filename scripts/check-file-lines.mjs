#!/usr/bin/env node
/** Fails when any JS/TS file reaches 150 lines. `--staged` checks only staged files (pre-commit). */
import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { flatMap, orderBy } from "lodash-es";

const MAX_LINES = 149; // strictly < 150 lines
const EXTS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);
const IGNORED_DIRS = new Set(["node_modules", ".next", "out", ".git", "OpenLogic"]);

const collectFiles = (dir) =>
  flatMap(
    fs.readdirSync(dir, { withFileTypes: true }).filter((entry) => !IGNORED_DIRS.has(entry.name)),
    (entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return collectFiles(full);
      return EXTS.has(path.extname(entry.name)) ? [full] : [];
    }
  );

const getStagedFiles = () =>
  execSync("git diff --cached --name-only --diff-filter=ACMR", { encoding: "utf8" })
    .split(/\r?\n/)
    .map((f) => f.trim())
    .filter((f) => f && EXTS.has(path.extname(f)) && fs.existsSync(f));

const countLines = (file) => {
  const content = fs.readFileSync(file, "utf8");
  return content === "" ? 0 : content.split(/\r?\n/).length;
};

const files = process.argv.includes("--staged") ? getStagedFiles() : collectFiles(process.cwd());
const violations = orderBy(
  files
    .map((file) => ({ file: path.relative(process.cwd(), file).replace(/\\/g, "/"), lines: countLines(file) }))
    .filter(({ lines }) => lines > MAX_LINES),
  "lines",
  "desc"
);

if (violations.length > 0) {
  console.error(
    [
      `\n[check-file-lines] FAILED: ${violations.length} file(s) reach/exceed 150 lines (must be < 150):\n`,
      ...violations.map((v) => `  ${String(v.lines).padStart(4)} lines  ${v.file}`),
      "\nRefactor these files into smaller atomic modules (< 150 lines).\n",
    ].join("\n")
  );
  process.exit(1);
}

console.log(`[check-file-lines] OK: ${files.length} JS/TS file(s) checked — all strictly < 150 lines.`);
