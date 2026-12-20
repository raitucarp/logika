import { existsSync } from "node:fs";
import { join } from "node:path";
import { uniq } from "lodash-es";
import { describe, expect, it } from "vitest";
import { getLiveSections } from "@/data/catalog";
import { ORNAMENT_FORMATS, topicOrnament } from "@/data/ornaments";
import type { SectionNode } from "@/data/catalog/types";

type Format = "ayat" | "sokrates" | "utas" | "aforisme" | "kesadaran" | "faq" | "pelajari";

const PUBLIC_FOLDER = "public";
const liveSections = getLiveSections();
const ornamentsOf = (topicSlug: string) => {
  const createOrnament = (format: Format) => topicOrnament(topicSlug, format);
  return ORNAMENT_FORMATS.map(createOrnament);
};

const createImage = ({ slug }: SectionNode) => ornamentsOf(slug);
const isMissingImage = (image: string) => !existsSync(join(PUBLIC_FOLDER, image));

describe("format ornaments", () => {
  it("points every topic at pictures that exist", () => {
    const images = uniq(liveSections.flatMap(createImage));
    const missingImages = images.filter(isMissingImage);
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
