/** The same small Markdown as HTML text, for places that take markup as a string, such as a feed item. */
import { escape, isEmpty, join, map, startsWith } from "lodash-es";
import { match } from "ts-pattern";
import siteCopy from "@/data/copy/site.json";
import {
  inlinePiecesOf,
  markdownBlocksOf,
  type InlinePiece,
  type LinkPiece,
  type ListBlock,
  type MarkdownBlock,
  type ParagraphBlock,
  type TextPiece,
} from "./markdown-blocks";

const { baseUrl } = siteCopy;
const SITE_PATH_START = "/";

/** Pages of the site become full addresses, since a feed reader is not on the site. */
const fullUrlOf = (url: string) => (startsWith(url, SITE_PATH_START) ? `${baseUrl}${url}` : url);

const textHtmlOf = ({ text }: TextPiece) => escape(text);
const strongHtmlOf = ({ text }: TextPiece) => `<strong>${escape(text)}</strong>`;
const emphasisHtmlOf = ({ text }: TextPiece) => `<em>${escape(text)}</em>`;
const codeHtmlOf = ({ text }: TextPiece) => `<code>${escape(text)}</code>`;
const linkHtmlOf = ({ text, url }: LinkPiece) => `<a href="${escape(fullUrlOf(url))}">${escape(text)}</a>`;

const pieceHtmlOf = (piece: InlinePiece) =>
  match(piece)
    .with({ kind: "text" }, textHtmlOf)
    .with({ kind: "strong" }, strongHtmlOf)
    .with({ kind: "emphasis" }, emphasisHtmlOf)
    .with({ kind: "code" }, codeHtmlOf)
    .with({ kind: "link" }, linkHtmlOf)
    .exhaustive();

const piecesHtmlOf = (pieces: readonly InlinePiece[]) => join(map(pieces, pieceHtmlOf), "");
const itemHtmlOf = (pieces: readonly InlinePiece[]) => `<li>${piecesHtmlOf(pieces)}</li>`;
const listHtmlOf = ({ items }: ListBlock) => `<ul>${join(map(items, itemHtmlOf), "")}</ul>`;
const paragraphHtmlOf = ({ pieces }: ParagraphBlock) => `<p>${piecesHtmlOf(pieces)}</p>`;

const blockHtmlOf = (block: MarkdownBlock) =>
  match(block).with({ kind: "paragraph" }, paragraphHtmlOf).with({ kind: "list" }, listHtmlOf).exhaustive();

/** A Markdown text as HTML, with every word escaped and links to the site made absolute. */
export const markdownHtmlOf = (source: string) => join(map(markdownBlocksOf(source), blockHtmlOf), "");

/** Lines of Markdown text, such as a release's points, as one HTML list, or nothing when there are none. */
export const markdownListHtmlOf = (lines: readonly string[]) => {
  if (isEmpty(lines)) return "";
  const items = map(lines, inlinePiecesOf);
  return listHtmlOf({ kind: "list", items });
};
