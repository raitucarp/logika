import { map } from "lodash-es";
import { describe, expect, it } from "vitest";
import {
  inlinePiecesOf,
  markdownBlocksOf,
  markdownPlainTextOf,
  type MarkdownBlock,
} from "@/lib/markdown/markdown-blocks";
import { markdownHtmlOf, markdownListHtmlOf } from "@/lib/markdown/markdown-html";

/** The small Markdown the site's copy is written in becomes real paragraphs, lists and marks, never raw signs. */
const SOURCE = [
  "Kamus kini memuat **785 entri**, lihat [contoh kartu](/kamus/himpunan-kuasa/).",
  "",
  "Isinya:",
  "- arti dan `cara baca`;",
  "- *Kisah Kecil*.",
  "Paragraf sesudah daftar.",
].join("\n");

const readKind = ({ kind }: MarkdownBlock) => kind;

describe("the site's small Markdown", () => {
  it("splits paragraphs at blank lines and lists at their dashes, also without a blank line around them", () => {
    const kinds = map(markdownBlocksOf(SOURCE), readKind);
    expect(kinds).toEqual(["paragraph", "paragraph", "list", "paragraph"]);
  });

  it("reads bold, emphasis, code and links, and leaves the words between them as they are", () => {
    expect(inlinePiecesOf("a **b** *c* `d` [e](/f/) g")).toEqual([
      { kind: "text", text: "a " },
      { kind: "strong", text: "b" },
      { kind: "text", text: " " },
      { kind: "emphasis", text: "c" },
      { kind: "text", text: " " },
      { kind: "code", text: "d" },
      { kind: "text", text: " " },
      { kind: "link", text: "e", url: "/f/" },
      { kind: "text", text: " g" },
    ]);
  });

  it("keeps formulas that only look like marks as plain text", () => {
    expect(inlinePiecesOf("∀x (x ≤ x), β > 0 untuk 1/β")).toEqual([
      { kind: "text", text: "∀x (x ≤ x), β > 0 untuk 1/β" },
    ]);
  });

  it("writes HTML with every word escaped and links to the site made absolute", () => {
    const html = markdownHtmlOf(SOURCE);
    expect(html).toBe(
      '<p>Kamus kini memuat <strong>785 entri</strong>, lihat <a href="https://logika.raitucarp.name/kamus/himpunan-kuasa/">contoh kartu</a>.</p>' +
        "<p>Isinya:</p><ul><li>arti dan <code>cara baca</code>;</li><li><em>Kisah Kecil</em>.</li></ul>" +
        "<p>Paragraf sesudah daftar.</p>"
    );
    expect(markdownHtmlOf('"dan" & <atau>')).toBe("<p>&quot;dan&quot; &amp; &lt;atau&gt;</p>");
    expect(markdownListHtmlOf([])).toBe("");
  });

  it("gives plain words for search results", () => {
    expect(markdownPlainTextOf(SOURCE)).toBe(
      "Kamus kini memuat 785 entri, lihat contoh kartu. Isinya: arti dan cara baca; Kisah Kecil. Paragraf sesudah daftar."
    );
  });
});
