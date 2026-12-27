import React from "react";
import { TOKEN_SPLIT_PATTERN, normalizeInlineLatex } from "./math/latex-normalizer";
import { richMath } from "./RichMathText.styles";
import { highlightToken, isScriptedToken } from "./rich-math-text-tokens";
import { split, map, some, startsWith, endsWith } from "lodash-es";

/** Math up to this length without double spaces stays on one line. */
const MAX_COMPACT_LENGTH = 14;

const DOUBLE_SPACE = /\s{2,}/;

const BACKTICK = "`";

function highlightMathTokens(rawExpression: string): React.ReactNode[] {
  const tokens = split(normalizeInlineLatex(rawExpression), TOKEN_SPLIT_PATTERN);
  return map(tokens, highlightToken);
}

/** A caret, an underscore or a backslash the highlighter could not turn into a drawn form. */
const RAW_LATEX_MARK = /[\\^_]/;

const isRawLatexToken = (token: string) => RAW_LATEX_MARK.test(token) && !isScriptedToken(token);

/** Whether the highlighter would leave LaTeX source showing, as in nested scripts like `c^{\mathfrak{M}}`. */
export const leavesRawLatex = (rawExpression: string): boolean =>
  some(split(normalizeInlineLatex(rawExpression), TOKEN_SPLIT_PATTERN), isRawLatexToken);

/** One piece of the text: prose at even positions, math or a code literal at odd ones. */
type CodeSpanProps = React.PropsWithChildren<{ readonly className: string }>;

const CodeSpan = ({ className, children }: CodeSpanProps) => <code className={className}>{children}</code>;

export const renderPart = (part: string, partIndex: number): React.ReactNode => {
  if (!part) return null;
  const isMath = partIndex % 2 === 1;
  if (!isMath) return <React.Fragment key={partIndex}>{part}</React.Fragment>;
  const isCodeLiteral = startsWith(part, BACKTICK) && endsWith(part, BACKTICK);
  if (isCodeLiteral) {
    const literalClassName = richMath.code({ kind: "literal" });
    return (
      <CodeSpan key={partIndex} className={literalClassName}>
        {part.slice(1, -1)}
      </CodeSpan>
    );
  }
  const isCompact = part.length <= MAX_COMPACT_LENGTH && !DOUBLE_SPACE.test(part);
  const mathClassName = richMath.code({ wrap: isCompact ? "nowrap" : "anywhere" });
  return (
    <CodeSpan key={partIndex} className={mathClassName}>
      {highlightMathTokens(part)}
    </CodeSpan>
  );
};
