/** Digests of what a test depends on: the files of the built site it loaded, and the code that tests them. */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, join } from "node:path";
import { compact, filter, find, flatMap, map, memoize, sortBy, uniq } from "lodash-es";

const SITE_ROOT = "out";
const SUPPORT_FOLDER = "tests/e2e/support";
const BASELINE_FOLDER = ".e2e-baselines";
const ALWAYS_USED = ["playwright.config.ts", "node_modules/@playwright/test/package.json"];
const SOURCE_IMPORT = /from "@\/([^"]+)"/g;
const SOURCE_ENDINGS = ["", ".ts", ".tsx", "/index.ts"];
const BUILD_ID_FILE = ".next/BUILD_ID";
/** Every build has a random name that appears in each page, so it is left out of the comparison. */
const BUILD_PLACEHOLDER = "{build}";

const isFile = (filePath: string) => existsSync(filePath) && statSync(filePath).isFile();
const readBuildId = () => (isFile(BUILD_ID_FILE) ? readFileSync(BUILD_ID_FILE, "utf8").trim() : BUILD_PLACEHOLDER);
const buildIdOf = memoize(readBuildId);
const withoutBuildId = (text: string) => text.replaceAll(buildIdOf(), BUILD_PLACEHOLDER);
const withBuildId = (text: string) => text.replaceAll(BUILD_PLACEHOLDER, buildIdOf());

const digestOf = (text: string) => createHash("sha256").update(text, "latin1").digest("hex");
const digestFile = (filePath: string) =>
  isFile(filePath) ? digestOf(withoutBuildId(readFileSync(filePath, "latin1"))) : "missing";
const fileDigestOf = memoize(digestFile);
const namedDigestOf = (filePath: string) => `${withoutBuildId(filePath)} ${fileDigestOf(filePath)}`;
const digestOfFiles = (filePaths: readonly string[]) =>
  digestOf(map(sortBy(uniq(filePaths)), namedDigestOf).join("\n"));

const siteFileOf = (sitePath: string) => {
  const filePath = join(SITE_ROOT, decodeURIComponent(withBuildId(sitePath)));
  return sitePath.endsWith("/") ? join(filePath, "index.html") : filePath;
};

/** The path of a file of the site, the same in every build. */
export const sitePathOf = (url: string) => withoutBuildId(new URL(url).pathname);

/** Changes as soon as one of these files of the built site does, or appears, or goes. */
export const siteDigestOf = (sitePaths: readonly string[]) => digestOfFiles(map(sitePaths, siteFileOf));

const listFiles = (folder: string) => {
  const fileOf = (name: string) => join(folder, name);
  return existsSync(folder) ? map(readdirSync(folder), fileOf) : [];
};
const filesIn = memoize(listFiles);

/** What a test file takes from the site's own code, such as button labels. */
const importedSourcesOf = (testFile: string) => {
  const imports = [...readFileSync(testFile, "utf8").matchAll(SOURCE_IMPORT)];
  const sourceFileOf = ([, modulePath]: RegExpMatchArray) => {
    const candidateOf = (ending: string) => `src/${modulePath}${ending}`;
    return find(map(SOURCE_ENDINGS, candidateOf), isFile);
  };
  return compact(map(imports, sourceFileOf));
};

/** Changes with the test, its helpers, its baselines, the test settings or the way the browser draws. */
export const testDigestOf = (testFile: string, browserSettings: unknown) => {
  const testCode = [testFile, ...filter(filesIn(SUPPORT_FOLDER), isFile)];
  const baselines = filesIn(join(BASELINE_FOLDER, basename(testFile)));
  const filesDigest = digestOfFiles([
    ...ALWAYS_USED,
    ...testCode,
    ...flatMap(testCode, importedSourcesOf),
    ...baselines,
  ]);
  return digestOf(`${filesDigest} ${JSON.stringify(browserSettings)}`);
};
