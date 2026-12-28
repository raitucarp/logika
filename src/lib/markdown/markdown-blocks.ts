/**
 * The small part of Markdown the site's own copy is written in: paragraphs, lists, **strong**, *emphasis*, `code` and
 * [links](/path/). Anything else is read as plain text, so a stray mark never breaks a page.
 */
import { chunk, compact, constant, every, flatMap, isEmpty, join, map, replace, split, trim } from "lodash-es";
import { P, match } from "ts-pattern";

export interface TextPiece {
  readonly kind: "text" | "strong" | "emphasis" | "code";
  readonly text: string;
}

export interface LinkPiece {
  readonly kind: "link";
  readonly text: string;
  readonly url: string;
}

/** A run of text with at most one mark on it. */
export type InlinePiece = TextPiece | LinkPiece;

export interface ParagraphBlock {
  readonly kind: "paragraph";
  readonly pieces: readonly InlinePiece[];
}

export interface ListBlock {
  readonly kind: "list";
  readonly items: readonly (readonly InlinePiece[])[];
}

export type MarkdownBlock = ParagraphBlock | ListBlock;

/** What one match of the inline pattern captured; only the groups of the mark that matched are filled. */
interface InlineMarks {
  readonly strong?: string;
  readonly emphasis?: string;
  readonly code?: string;
  readonly label?: string;
  readonly url?: string;
}

const INLINE_PATTERN = /\*\*(.+?)\*\*|\*(.+?)\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/;
/** Splitting on the pattern gives the text before a match, then its five groups, again and again. */
const PARTS_PER_MATCH = 6;
const BLOCK_SEPARATOR = /\n\s*\n/;
const LINE_BREAK = "\n";
const WORD_SPACE = " ";
const LIST_MARKER = /^- /;
/** A list may follow its lead-in line directly, and a paragraph may follow a list, as in most Markdown. */
const LIST_START = /^(?!- )(.+)\n(?=- )/gm;
const LIST_END = /^(- .+)\n(?!- |\n)/gm;
const SEPARATED_BLOCK = "$1\n\n";
const NO_PIECES: readonly InlinePiece[] = [];

type LinkMarkName = "label" | "url";
type LinkMarks = Required<Pick<InlineMarks, LinkMarkName>>;

const textPiecesOf = (text: string): readonly InlinePiece[] => (isEmpty(text) ? NO_PIECES : [{ kind: "text", text }]);
const strongPiecesOf = ({ strong }: Required<Pick<InlineMarks, "strong">>): readonly InlinePiece[] => [
  { kind: "strong", text: strong },
];
const emphasisPiecesOf = ({ emphasis }: Required<Pick<InlineMarks, "emphasis">>): readonly InlinePiece[] => [
  { kind: "emphasis", text: emphasis },
];
const codePiecesOf = ({ code }: Required<Pick<InlineMarks, "code">>): readonly InlinePiece[] => [
  { kind: "code", text: code },
];
const linkPiecesOf = ({ label, url }: LinkMarks): readonly InlinePiece[] => [{ kind: "link", text: label, url }];

const markedPiecesOf = (marks: InlineMarks) =>
  match(marks)
    .with({ strong: P.string }, strongPiecesOf)
    .with({ emphasis: P.string }, emphasisPiecesOf)
    .with({ code: P.string }, codePiecesOf)
    .with({ label: P.string, url: P.string }, linkPiecesOf)
    .otherwise(constant(NO_PIECES));

/** One stretch of the split: plain text, then the mark that ended it, if any. */
const piecesOfStretch = (stretch: readonly (string | undefined)[]) => {
  const [text = "", strong, emphasis, code, label, url] = stretch;
  const marks = { strong, emphasis, code, label, url };
  return [...textPiecesOf(text), ...markedPiecesOf(marks)];
};

/** The marked and plain runs of one line of text. */
export const inlinePiecesOf = (text: string): readonly InlinePiece[] =>
  flatMap(chunk(split(text, INLINE_PATTERN), PARTS_PER_MATCH), piecesOfStretch);

const isListLine = (line: string) => LIST_MARKER.test(line);
const listItemOf = (line: string) => inlinePiecesOf(trim(replace(line, LIST_MARKER, "")));

const blockOf = (source: string): MarkdownBlock => {
  const lines = map(split(source, LINE_BREAK), trim);
  if (every(lines, isListLine)) return { kind: "list", items: map(lines, listItemOf) };
  return { kind: "paragraph", pieces: inlinePiecesOf(join(lines, WORD_SPACE)) };
};

const separateLists = (source: string) =>
  replace(replace(source, LIST_START, SEPARATED_BLOCK), LIST_END, SEPARATED_BLOCK);

/** The paragraphs and lists of a Markdown text, in order. */
export const markdownBlocksOf = (source: string): readonly MarkdownBlock[] =>
  map(compact(map(split(separateLists(source), BLOCK_SEPARATOR), trim)), blockOf);

const pieceTextOf = ({ text }: InlinePiece) => text;

/** The words of a run of pieces without their marks, for search results and feed titles. */
export const plainTextOf = (pieces: readonly InlinePiece[]) => join(map(pieces, pieceTextOf), "");

const paragraphPlainTextOf = ({ pieces }: ParagraphBlock) => plainTextOf(pieces);
const listPlainTextOf = ({ items }: ListBlock) => join(map(items, plainTextOf), WORD_SPACE);

const blockPlainTextOf = (block: MarkdownBlock) =>
  match(block).with({ kind: "paragraph" }, paragraphPlainTextOf).with({ kind: "list" }, listPlainTextOf).exhaustive();

/** A Markdown text as one line of plain words. */
export const markdownPlainTextOf = (source: string) =>
  join(map(markdownBlocksOf(source), blockPlainTextOf), WORD_SPACE);
