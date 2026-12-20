import { repeat } from "lodash-es";
import { readableCode } from "../../../eslint/readable-code/index.mjs";
import { ruleTester } from "./rule-tester";

const { rules } = readableCode;
const declareValue = [{ messageId: "declareValue" }];
const prepareFirst = [{ messageId: "prepareFirst" }];
const extractParts = [{ messageId: "extractParts" }];

ruleTester.run("jsx-declared-values", rules["jsx-declared-values"], {
  valid: [
    "<Button size={BUTTON_SIZE} isOpen={isOpen} />",
    "<Button {...BUTTON_LOOK} />",
    '<Button look={LOOKS["quiet"]} />',
    "<Panel header={<Title size={TITLE_SIZE} />} />",
    "<p>Written text is content, not a value.</p>",
  ],
  invalid: [
    { code: '<Button size="large" />', errors: declareValue },
    { code: "<Button width={320} />", errors: declareValue },
    { code: "<Button isOpen />", errors: declareValue },
    { code: "<Button isOpen={false} />", errors: declareValue },
    { code: "<Button shift={-1} />", errors: declareValue },
    { code: "<Button name={`card-${name}`} />", errors: declareValue },
    { code: '<Button label={labelOf("large")} />', errors: declareValue },
    { code: "<Button {...lookOf(3)} />", errors: declareValue },
  ],
});

ruleTester.run("jsx-without-logic", rules["jsx-without-logic"], {
  valid: ["<List>{rows}</List>", "<Button onClick={handleClick} />", "<Title>{formatTitle(title)}</Title>"],
  invalid: [
    { code: "<Title>{isOpen ? open : closed}</Title>", errors: prepareFirst },
    { code: "<Title>{isOpen && note}</Title>", errors: prepareFirst },
    { code: "<Title>{shortTitle || title}</Title>", errors: prepareFirst },
    { code: "<Title>{shortTitle ?? title}</Title>", errors: prepareFirst },
    { code: "<List>{map(rows, renderRow)}</List>", errors: prepareFirst },
    { code: "<List>{rows.filter(isOpen)}</List>", errors: prepareFirst },
    { code: "<Button style={{ width }} />", errors: prepareFirst },
    { code: "<Button onClick={() => open(row)} />", errors: prepareFirst },
  ],
});

const ROW = "<p>{row}</p>";
const LONG_MARKUP = repeat("<Row />\n", 46);

ruleTester.run("jsx-short-components", rules["jsx-short-components"], {
  valid: [
    `export function Card() { return <div>${repeat(ROW, 9)}</div>; }`,
    `function CardRows() { return <div>${repeat(ROW, 11)}</div>; }`,
    `export const listRows = () => {\n${repeat("count();\n", 60)}return rows;\n};`,
  ],
  invalid: [
    { code: `export function Card() { return <div>${repeat(ROW, 10)}</div>; }`, errors: extractParts },
    { code: `export default function Page() { return <div>${repeat(ROW, 10)}</div>; }`, errors: extractParts },
    { code: `export const Card = () => <div>${repeat(ROW, 10)}</div>;`, errors: extractParts },
    { code: `export function Card() {\nreturn <div>\n${LONG_MARKUP}</div>;\n}`, errors: extractParts },
  ],
});
