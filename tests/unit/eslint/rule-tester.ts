import { RuleTester } from "eslint";
import { describe, it } from "vitest";
import typescriptParser from "@typescript-eslint/parser";

RuleTester.describe = describe;
RuleTester.it = it;

const parserOptions = { ecmaFeatures: { jsx: true } };

/** Runs a rule on TypeScript with JSX, the way the project is linted. */
export const ruleTester = new RuleTester({ languageOptions: { parser: typescriptParser, parserOptions } });
