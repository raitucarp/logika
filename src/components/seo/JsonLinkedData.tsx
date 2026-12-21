import { replace } from "lodash-es";

const OPENING_ANGLE = /</g;
const ESCAPED_OPENING_ANGLE = "\\u003c";
const SCRIPT_TYPE = "application/ld+json";

interface JsonLinkedDataProps {
  readonly data: object | readonly object[];
}

interface StructuredDataScriptProps {
  readonly json: string;
}

const StructuredDataScript = ({ json }: StructuredDataScriptProps) => {
  const scriptContent = { __html: json };
  return <script type={SCRIPT_TYPE} dangerouslySetInnerHTML={scriptContent} />;
};

/** Renders schema.org structured data. `<` is escaped so content can never close the tag. */
export function JsonLinkedData({ data }: JsonLinkedDataProps) {
  const structuredDataJson = replace(JSON.stringify(data), OPENING_ANGLE, ESCAPED_OPENING_ANGLE);
  return <StructuredDataScript json={structuredDataJson} />;
}
