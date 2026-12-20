/** Remembers on this machine which tests passed, and on which files, so an unchanged test need not run again. */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { TestInfo } from "@playwright/test";
import { siteDigestOf, testDigestOf } from "./fingerprint";

const PASSES_FOLDER = "node_modules/.cache/e2e-passes";

interface Pass {
  readonly title: string;
  readonly testDigest: string;
  readonly siteDigest: string;
  readonly sitePaths: readonly string[];
}

const passFileOf = ({ testId }: TestInfo) => join(PASSES_FOLDER, `${testId}.json`);
const currentTestDigest = ({ file, project: { use } }: TestInfo) => testDigestOf(file, use.launchOptions ?? null);

const readPass = (testInfo: TestInfo): Pass | null => {
  try {
    return JSON.parse(readFileSync(passFileOf(testInfo), "utf8"));
  } catch {
    return null;
  }
};

/**
 * Another server's files are out of sight, GitHub starts afresh every time, and new baselines need every picture, so
 * there nothing is remembered. E2E_RERUN=1 runs everything again.
 */
export const canRemember = ({ config: { updateSnapshots } }: TestInfo) => {
  const { CI, E2E_BASE_URL, E2E_RERUN } = process.env;
  return !CI && !E2E_BASE_URL && !E2E_RERUN && updateSnapshots === "missing";
};

export const hasPassedUnchanged = (testInfo: TestInfo) => {
  const pass = readPass(testInfo);
  if (!pass) return false;
  const { testDigest, siteDigest, sitePaths } = pass;
  return testDigest === currentTestDigest(testInfo) && siteDigest === siteDigestOf(sitePaths);
};

export const rememberPass = (testInfo: TestInfo, loadedPaths: ReadonlySet<string>) => {
  const title = testInfo.titlePath.join(" › ");
  const sitePaths = [...loadedPaths].sort();
  const pass: Pass = { title, testDigest: currentTestDigest(testInfo), siteDigest: siteDigestOf(sitePaths), sitePaths };
  mkdirSync(PASSES_FOLDER, { recursive: true });
  writeFileSync(passFileOf(testInfo), JSON.stringify(pass));
};
