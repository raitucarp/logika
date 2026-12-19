import { existsSync } from "node:fs";
import { join } from "node:path";
import { uniq } from "lodash-es";
import { describe, expect, it } from "vitest";
import { getLiveSections } from "@/data/catalog";
import { ORNAMENT_FORMATS, topicOrnament } from "@/data/ornaments";

const PUBLIC_FOLDER = "public";
const liveSections = getLiveSections();
const ornamentsOf = (topicSlug: string) => ORNAMENT_FORMATS.map((format) => topicOrnament(topicSlug, format));

describe("format ornaments", () => {
  it("points every topic at pictures that exist", () => {
    const images = uniq(liveSections.flatMap(({ slug }) => ornamentsOf(slug)));
    const missingImages = images.filter((image) => !existsSync(join(PUBLIC_FOLDER, image)));
    expect(missingImages).toEqual([]);
  });

  it("draws each chapter differently, and topics of one chapter alike", () => {
    expect(topicOrnament("ekstensionalitas", "faq")).toBe("/images/ornaments/himpunan/faq-compass.webp");
    expect(topicOrnament("paradoks-russell", "faq")).toBe(topicOrnament("ekstensionalitas", "faq"));
    expect(topicOrnament("graf", "faq")).toBe("/images/ornaments/relasi/faq-compass.webp");
  });

  it("falls back to the general set for a topic without a chapter set", () => {
    expect(topicOrnament("belum-ada", "ayat")).toBe("/images/ornaments/ayat-scroll.webp");
  });
});
