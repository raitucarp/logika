import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import functional from "eslint-plugin-functional";
import { readableCode } from "./eslint/readable-code/index.mjs";
import { BRANCHING_SELECTORS, basePrimitives, strictFolders } from "./eslint/strict-folders.mjs";

const ICON_FAMILIES = "Pakai ikon Phosphor (react-icons/pi) atau Game Icons (react-icons/gi).";
const SOFT_SHADOWS_REMOVED =
  "PCFSoftShadowMap sudah dihapus three.js dan diganti PCFShadowMap saat bayangan pertama digambar, sesudah shader disiapkan. Pakai PCFShadowMap.";

const lintConfiguration = defineConfig([
  ...nextCoreWebVitals,
  ...nextTypescript,
  globalIgnores([".next/**", "out/**", "OpenLogic/**"]),
  {
    rules: {
      "@next/next/no-img-element": "off",
      "react-hooks/refs": "warn",
      "react-hooks/purity": "warn",
      "react-hooks/preserve-manual-memoization": "warn",
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  {
    plugins: { "readable-code": readableCode },
    rules: {
      "readable-code/jsx-declared-values": "error",
      "readable-code/jsx-short-components": "error",
      "readable-code/jsx-without-logic": "error",
      "readable-code/named-callbacks": "error",
      "readable-code/named-parameter-types": "error",
      "readable-code/unabbreviated-names": "error",
    },
  },
  {
    /* A Tailwind class list is written once and shared; repeats from before the rule may only shrink. */
    files: ["src/**/*.{ts,tsx}"],
    rules: { "readable-code/shared-class-lists": "error" },
  },
  {
    /* Functional style everywhere: values never rebound, no loops, and branching on shape goes through ts-pattern. */
    plugins: { functional },
    rules: {
      "functional/no-let": "error",
      "functional/no-loop-statements": "error",
      "no-nested-ternary": "error",
      "no-restricted-syntax": ["error", ...BRANCHING_SELECTORS],
    },
  },
  {
    /* One icon family per look: Phosphor for controls, Game Icons for things in the world, both through react-icons. */
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [{ name: "lucide-react", message: ICON_FAMILIES }],
          patterns: [{ group: ["react-icons/*", "!react-icons/pi", "!react-icons/gi"], message: ICON_FAMILIES }],
        },
      ],
    },
  },
  {
    /* A shadow kind three.js swaps at the first shadow pass makes every prepared shader compile again on screen. */
    rules: {
      "no-restricted-properties": [
        "error",
        { object: "THREE", property: "PCFSoftShadowMap", message: SOFT_SHADOWS_REMOVED },
      ],
    },
  },
  strictFolders,
  basePrimitives,
  {
    /* The address of a service worker must never change: browsers of earlier visitors keep asking for it. */
    files: ["public/sw.js"],
    rules: { "readable-code/unabbreviated-names": "off" },
  },
  {
    files: ["scripts/**/*.mjs"],
    rules: {
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    },
  },
]);

export default lintConfiguration;
