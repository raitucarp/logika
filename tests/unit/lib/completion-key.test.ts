import { describe, expect, it } from "vitest";
import { isKeyOfFormat, isKeyOfSection, parseCompletionKey, toCompletionKey } from "@/lib/completion-key";

describe("completion keys", () => {
  it("joins a section and a format with a colon", () => {
    const keyParts = { sectionId: "sfr.set.ext", formatSlug: "faq" };
    expect(toCompletionKey(keyParts)).toBe("sfr.set.ext:faq");
  });

  it("splits a key back into its parts", () => {
    expect(parseCompletionKey("sfr.set.ext:faq")).toEqual({ sectionId: "sfr.set.ext", formatSlug: "faq" });
  });

  it("gives empty parts for a key without a format", () => {
    expect(parseCompletionKey("broken")).toEqual({ sectionId: "broken", formatSlug: "" });
  });

  it("matches a key to its own section and format only", () => {
    const completionKey = "sfr.set.ext:faq";
    expect(isKeyOfSection(completionKey, "sfr.set.ext")).toBe(true);
    expect(isKeyOfSection(completionKey, "sfr.set")).toBe(false);
    expect(isKeyOfFormat(completionKey, "faq")).toBe(true);
    expect(isKeyOfFormat(completionKey, "aq")).toBe(false);
  });
});
