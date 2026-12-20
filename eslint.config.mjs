import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import { readableCode } from "./eslint/readable-code/index.mjs";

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
