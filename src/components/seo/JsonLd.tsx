const OPENING_ANGLE = /</g;
const ESCAPED_OPENING_ANGLE = "\\u003c";

interface JsonLdProps {
  readonly data: object | readonly object[];
}

/** Renders schema.org structured data. `<` is escaped so content can never close the tag. */
export function JsonLd({ data }: JsonLdProps) {
  const structuredDataJson = JSON.stringify(data).replace(OPENING_ANGLE, ESCAPED_OPENING_ANGLE);
  const scriptContent = { __html: structuredDataJson };
  return <script type="application/ld+json" dangerouslySetInnerHTML={scriptContent} />;
}
