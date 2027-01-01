import { describe, expect, it } from "vitest";
import { parsePreviewWelcome, recordWelcome, shouldWelcome } from "@/lib/preview-welcome";

/** The preview dialog greets the reader once per part, and never again once they tick "Jangan tampilkan lagi". */
const FIRST_PART = "logika-proposisional";
const SECOND_PART = "logika-orde-pertama";

describe("the preview dialog's memory", () => {
  it("reads nothing stored, or anything unreadable, as nothing seen yet", () => {
    const empty = { seenParts: [], isSilenced: false };
    expect(parsePreviewWelcome(null)).toEqual(empty);
    expect(parsePreviewWelcome("")).toEqual(empty);
    expect(parsePreviewWelcome("{bukan json")).toEqual(empty);
    expect(parsePreviewWelcome("[1,2]")).toEqual(empty);
    expect(parsePreviewWelcome('{"seenParts":[3,"a"],"isSilenced":"ya"}')).toEqual({
      seenParts: ["a"],
      isSilenced: false,
    });
  });

  it("greets once per part, and keeps what it stored", () => {
    const start = parsePreviewWelcome(null);
    expect(shouldWelcome(start, FIRST_PART)).toBe(true);
    const closing = { partSlug: FIRST_PART, isNeverAgain: false };
    const afterFirst = recordWelcome(start, closing);
    expect(shouldWelcome(afterFirst, FIRST_PART)).toBe(false);
    expect(shouldWelcome(afterFirst, SECOND_PART)).toBe(true);
    expect(recordWelcome(afterFirst, closing).seenParts).toEqual([FIRST_PART]);
    expect(parsePreviewWelcome(JSON.stringify(afterFirst))).toEqual(afterFirst);
  });

  it("stays quiet on every part after Jangan tampilkan lagi", () => {
    const closing = { partSlug: FIRST_PART, isNeverAgain: true };
    const silenced = recordWelcome(parsePreviewWelcome(null), closing);
    expect(shouldWelcome(silenced, SECOND_PART)).toBe(false);
    const laterClosing = { partSlug: SECOND_PART, isNeverAgain: false };
    expect(recordWelcome(silenced, laterClosing).isSilenced).toBe(true);
  });
});
