import { readableCode } from "../../../eslint/readable-code/index.mjs";
import { ruleTester } from "./rule-tester";
import { TYPED_FILE, typedRuleTester } from "./typed-rule-tester";

const { rules } = readableCode;
const composeParts = [{ messageId: "composeParts" }];
const useLodash = [{ messageId: "useLodash" }];
const inTypedFile = (code: string) => ({ code, filename: TYPED_FILE });
const flaggedInTypedFile = (code: string) => ({ code, filename: TYPED_FILE, errors: useLodash });
/** A call the rule rewrites into its lodash form, importing the function. */
const rewrittenInTypedFile = (code: string, output: string) => ({
  code,
  output,
  filename: TYPED_FILE,
  errors: useLodash,
});

ruleTester.run("exported-components-compose", rules["exported-components-compose"], {
  valid: [
    "function CardFrame({ children }) { return <section>{children}</section>; }\nexport function Card() { return <CardFrame><Title /></CardFrame>; }",
    "const Row = () => <p>row</p>;\nexport const List = () => <Rows><Row /></Rows>;",
    "function Hidden() { return <div />; }\nexport { Shown };\nconst Shown = () => <Hidden />;",
    "export const total = 3;",
  ],
  invalid: [
    { code: "export function Card() { return <section><Title /></section>; }", errors: composeParts },
    { code: "export default function Page() { return <main />; }", errors: composeParts },
    { code: "export default () => <svg><path /></svg>;", errors: composeParts },
    { code: "export const Card = () => <Frame><p>text</p></Frame>;", errors: composeParts },
    { code: "const Card = () => <div />;\nexport { Card };", errors: composeParts },
    { code: "function Page() { return <main />; }\nexport default Page;", errors: composeParts },
    { code: "export const Card = memo(function Card() { return <div />; });", errors: composeParts },
  ],
});

typedRuleTester.run("prefer-lodash", rules["prefer-lodash"], {
  valid: [
    inTypedFile("const seen = new Map<string, number>(); seen.forEach(console.log);"),
    inTypedFile("const keys = new Set([1]); keys.forEach(console.log);"),
    inTypedFile("declare const list: number[] | string; list.includes(1 as never);"),
    inTypedFile("const words = ['a']; const copy = [...words].toSorted();"),
    inTypedFile("declare const value: unknown; String(value);"),
  ],
  invalid: [
    rewrittenInTypedFile(
      "const list = [1, 2]; list.map(String);",
      'import { map } from "lodash-es";\nconst list = [1, 2]; map(list, String);'
    ),
    rewrittenInTypedFile(
      "declare const rows: readonly string[]; rows.filter(Boolean);",
      'import { filter } from "lodash-es";\ndeclare const rows: readonly string[]; filter(rows, Boolean);'
    ),
    rewrittenInTypedFile(
      "import { map } from 'lodash-es';\ndeclare const pair: [number, string]; pair.join('-');",
      "import { map, join } from 'lodash-es';\ndeclare const pair: [number, string]; join(pair, '-');"
    ),
    rewrittenInTypedFile(
      "import { map } from 'lodash-es';\nconst list = [1]; list.map(String);",
      "import { map } from 'lodash-es';\nconst list = [1]; map(list, String);"
    ),
    flaggedInTypedFile("const list = [3, 1]; list.sort();"),
    flaggedInTypedFile("declare const rows: string[] | undefined; rows?.find(Boolean);"),
    rewrittenInTypedFile(
      "const word = 'Logika'; word.toLowerCase();",
      "import { toLower } from \"lodash-es\";\nconst word = 'Logika'; toLower(word);"
    ),
    rewrittenInTypedFile(
      "declare const word: `a${string}`; word.startsWith('a');",
      "import { startsWith } from \"lodash-es\";\ndeclare const word: `a${string}`; startsWith(word, 'a');"
    ),
    flaggedInTypedFile("Object.keys({ a: 1 });"),
    flaggedInTypedFile("Array.isArray([]);"),
    flaggedInTypedFile("Number.isInteger(3);"),
  ],
});
