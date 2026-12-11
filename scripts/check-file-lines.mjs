#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const MAX_LINES = 149; // strictly < 150 lines
const EXTS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);
const IGNORED_DIRS = new Set([
  "node_modules",
  ".next",
  "out",
  ".git",
  "OpenLogic",
]);

function collectFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectFiles(full, acc);
    else if (EXTS.has(path.extname(entry.name))) acc.push(full);
  }
  return acc;
}

function getStagedFiles() {
  const out = execSync("git diff --cached --name-only --diff-filter=ACMR", {
    encoding: "utf8",
  });
  return out
    .split(/\r?\n/)
    .map((f) => f.trim())
    .filter((f) => f && EXTS.has(path.extname(f)) && fs.existsSync(f));
}

const stagedOnly = process.argv.includes("--staged");
const files = stagedOnly ? getStagedFiles() : collectFiles(process.cwd());

const violations = [];
for (const file of files) {
  const content = fs.readFileSync(file, "utf8");
  const lines = content === "" ? 0 : content.split(/\r?\n/).length;
  if (lines >= MAX_LINES + 1) {
    violations.push({
      file: path.relative(process.cwd(), file).replace(/\\/g, "/"),
      lines,
    });
  }
}

if (violations.length > 0) {
  violations.sort((a, b) => b.lines - a.lines);
  console.error(
    `\n[check-file-lines] FAILED: ${violations.length} file(s) reach/exceed 150 lines (must be < 150):\n`
  );
  for (const v of violations) {
    console.error(`  ${String(v.lines).padStart(4)} lines  ${v.file}`);
  }
  console.error("\nRefactor these files into smaller atomic modules (< 150 lines).\n");
  process.exit(1);
}

console.log(
  `[check-file-lines] OK: ${files.length} JS/TS file(s) checked — all strictly < 150 lines.`
);
