const OPENING_ANGLE = /</g;
const ESCAPED_OPENING_ANGLE = "\\u003c";
const SCRIPT_TYPE = "application/ld+json";

interface JsonLinkedDataProps {
  readonly data: object | readonly object[];
}

/** Renders schema.org structured data. `<` is escaped so content can never close the tag. */
export function JsonLinkedData({ data }: JsonLinkedDataProps) {
  const structuredDataJson = JSON.stringify(data).replace(OPENING_ANGLE, ESCAPED_OPENING_ANGLE);
  const scriptContent = { __html: structuredDataJson };
  return <script type={SCRIPT_TYPE} dangerouslySetInnerHTML={scriptContent} />;
}
