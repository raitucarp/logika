import { describe, expect, it } from "vitest";
import { getLiveSections } from "@/data/catalog";
import { buildLlmsFullTxt, buildLlmsTxt, markdownResponse, topicMarkdownResponse } from "@/lib/llm/llms-index";
import { fingerprint } from "./fingerprint";

describe("Markdown for language models", () => {
  it("lists every topic in llms.txt", () => {
    expect(buildLlmsTxt()).toMatchSnapshot();
  });

  it("renders one topic as Markdown", async () => {
    const [firstSection] = getLiveSections();
    const response = topicMarkdownResponse(firstSection.slug);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
    expect(await response.text()).toMatchSnapshot();
  });

  it("answers 404 for a topic that does not exist", async () => {
    const response = topicMarkdownResponse("tidak-ada");
    expect(response.status).toBe(404);
  });

  it("serves plain text when asked", () => {
    expect(markdownResponse("x", "text/plain").headers.get("content-type")).toBe("text/plain; charset=utf-8");
  });

  it("keeps every topic in llms-full.txt unchanged", async () => {
    const topicMarkdowns = await Promise.all(
      getLiveSections().map((section) => topicMarkdownResponse(section.slug).text())
    );
    const fullText = buildLlmsFullTxt();
    expect({ topics: topicMarkdowns.length, digest: fingerprint([fullText, topicMarkdowns]) }).toMatchSnapshot();
  });
});
