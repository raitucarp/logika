import { map } from "lodash-es";

/**
 * Folders that already meet every rule of the code overhaul. The list only grows: a folder joins once it is clean,
 * and the list ends as src/**. Code that will be rebuilt (games, labs, the old 3D engine) joins when it is rebuilt.
 */
const STRICT_FOLDERS = ["src/components/analytics", "src/components/privacy", "src/lib/analytics"];

const filesIn = (folder) => `${folder}/**/*.{ts,tsx}`;

/** Branching that ts-pattern does better, banned everywhere. */
export const BRANCHING_SELECTORS = [
  { selector: "SwitchStatement", message: "Branch with match(...) from ts-pattern instead of switch." },
  {
    selector: "IfStatement[alternate.type='IfStatement']",
    message: "Branch with match(...) from ts-pattern, or with early returns, instead of an else-if chain.",
  },
];

/** In the strict folders `if` is only a guard: an `else` becomes an early return or a match(...). */
const ELSE_SELECTOR = {
  selector: "IfStatement > :not(IfStatement).alternate",
  message: "Use `if` only as a guard that returns early; branch with match(...) from ts-pattern instead of else.",
};

/** Typed rules read the project's types, so they run only where they apply: the strict folders. */
export const strictFolders = {
  files: map(STRICT_FOLDERS, filesIn),
  languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname + "/.." } },
  rules: {
    "readable-code/exported-components-compose": "error",
    "readable-code/prefer-lodash": "error",
    /*
     * Data is replaced, never changed in place. Two things may still be written: a ref-like `{ current }` cell, and the
     * browser's own objects (`document.*`, `window.*`), which are the platform's API rather than the site's data.
     */
    "functional/immutable-data": [
      "error",
      {
        ignoreClasses: true,
        ignoreAccessorPattern: ["**.current", "document.*", "window.*"],
        ignoreIdentifierPattern: ["^document$", "^window$"],
      },
    ],
    "no-restricted-syntax": ["error", ...BRANCHING_SELECTORS, ELSE_SELECTOR],
  },
};
