import path from "node:path";
import { RuleTester } from "eslint";
import { describe, it } from "vitest";
import typescriptParser from "@typescript-eslint/parser";

RuleTester.describe = describe;
RuleTester.it = it;

const FIXTURE_DIRECTORY = path.join(import.meta.dirname, "typed-fixture");

/** The file each case pretends to be, inside a small project so TypeScript can tell an array from a Map. */
export const TYPED_FILE = path.join(FIXTURE_DIRECTORY, "checked.ts");

const parserOptions = { projectService: true, tsconfigRootDir: FIXTURE_DIRECTORY };

/** Runs a rule that reads types, the way the compliant folders are linted. */
export const typedRuleTester = new RuleTester({ languageOptions: { parser: typescriptParser, parserOptions } });
