import React from "react";
import { map, startsWith } from "lodash-es";
import { match } from "ts-pattern";
import { NEW_TAB_LINK } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import {
  markdownBlocksOf,
  type InlinePiece,
  type LinkPiece,
  type ListBlock,
  type MarkdownBlock,
  type ParagraphBlock,
  type TextPiece,
} from "@/lib/markdown/markdown-blocks";
import { markdownText as markdownStyles } from "./MarkdownText.styles";

const SITE_PATH_START = "/";
const CLASS_NAMES = {
  flow: markdownStyles.flow(),
  paragraph: markdownStyles.paragraph(),
  list: markdownStyles.list(),
  strong: markdownStyles.strong(),
  code: markdownStyles.code(),
  link: markdownStyles.link(),
} as const;

/** Pages of this site open in place, other sites in a new tab. */
const MarkdownLink = ({ text, url }: LinkPiece) =>
  startsWith(url, SITE_PATH_START) ? (
    <AppLink href={url} className={CLASS_NAMES.link}>
      {text}
    </AppLink>
  ) : (
    <a href={url} {...NEW_TAB_LINK} className={CLASS_NAMES.link}>
      {text}
    </a>
  );

const PlainText = ({ text }: TextPiece) => <>{text}</>;
const StrongText = ({ text }: TextPiece) => <strong className={CLASS_NAMES.strong}>{text}</strong>;
const EmphasisText = ({ text }: TextPiece) => <em>{text}</em>;
const CodeText = ({ text }: TextPiece) => <code className={CLASS_NAMES.code}>{text}</code>;

const pieceElementOf = (piece: InlinePiece) =>
  match(piece)
    .with({ kind: "text" }, PlainText)
    .with({ kind: "strong" }, StrongText)
    .with({ kind: "emphasis" }, EmphasisText)
    .with({ kind: "code" }, CodeText)
    .with({ kind: "link" }, MarkdownLink)
    .exhaustive();

/** Copy is fixed and never reorders, so a piece's position is a stable key. */
const keyedPieceOf = (piece: InlinePiece, index: number) => (
  <React.Fragment key={index}>{pieceElementOf(piece)}</React.Fragment>
);

interface InlineTextProps {
  readonly pieces: readonly InlinePiece[];
}

/** One run of text with its bold words, code and links. */
export function InlineText({ pieces }: InlineTextProps) {
  const elements = map(pieces, keyedPieceOf);
  return <>{elements}</>;
}

const MarkdownParagraph = ({ pieces }: ParagraphBlock) => (
  <p className={CLASS_NAMES.paragraph}>
    <InlineText pieces={pieces} />
  </p>
);

const listItemOf = (pieces: readonly InlinePiece[], index: number) => (
  <li key={index}>
    <InlineText pieces={pieces} />
  </li>
);

const MarkdownList = ({ items }: ListBlock) => {
  const listItems = map(items, listItemOf);
  return <ul className={CLASS_NAMES.list}>{listItems}</ul>;
};

const blockElementOf = (block: MarkdownBlock) =>
  match(block).with({ kind: "paragraph" }, MarkdownParagraph).with({ kind: "list" }, MarkdownList).exhaustive();

const keyedBlockOf = (block: MarkdownBlock, index: number) => (
  <React.Fragment key={index}>{blockElementOf(block)}</React.Fragment>
);

interface MarkdownFlowProps {
  readonly children: React.ReactNode;
}

const MarkdownFlow = ({ children }: MarkdownFlowProps) => <div className={CLASS_NAMES.flow}>{children}</div>;

interface MarkdownTextProps {
  /** Copy written in the site's small Markdown: paragraphs, lists, bold, emphasis, code and links. */
  readonly source: string;
}

/** Copy written in Markdown, drawn as the site's own paragraphs and lists. */
export function MarkdownText({ source }: MarkdownTextProps) {
  const blocks = map(markdownBlocksOf(source), keyedBlockOf);
  return <MarkdownFlow>{blocks}</MarkdownFlow>;
}
