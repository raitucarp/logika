import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { compact, filter, flatMap, map, uniq, values } from "lodash-es";
import { describe, expect, it } from "vitest";
import { OPENLOGIC_PARTS, type ChapterNode, type PartNode, type SectionNode } from "@/data/catalog";
import { findTopicBySlug, isSectionPreview, topicSlugOfPicture } from "@/data/section-preview";

/**
 * A preview topic (`pendingImages`) is marked so only while a picture it names is still missing: once every one is in
 * place, the mark must go, or readers keep being told the pictures are coming when they are already there.
 */
const TOPIC_PICTURE = /"(\/images\/[^"]+\.webp)"/g;

const readSections = ({ sections }: ChapterNode) => sections;
const readChapters = ({ chapters }: PartNode) => chapters;
const allSections: readonly SectionNode[] = flatMap(flatMap(OPENLOGIC_PARTS, readChapters), readSections);
const previewSections = filter(allSections, isSectionPreview);

const readCapturedPath = ([, picturePath]: RegExpMatchArray) => picturePath;

/** Every picture of the topic's own folder that its catalogue entry and its topic file name. */
const picturesNamedBy = (section: SectionNode): readonly string[] => {
  const { slug, heroImage, cardImages = {} } = section;
  const topicFile = path.join("src", "data", "topics", `${slug}.json`);
  const topicText = existsSync(topicFile) ? readFileSync(topicFile, "utf8") : "";
  const namedInTopic = map([...topicText.matchAll(TOPIC_PICTURE)], readCapturedPath);
  const isOwnPicture = (picturePath: string) => topicSlugOfPicture(picturePath) === slug;
  return filter(uniq([...compact([heroImage]), ...values(cardImages), ...namedInTopic]), isOwnPicture);
};

const isInPlace = (picturePath: string) => existsSync(path.join("public", picturePath));

const readSlug = ({ slug }: SectionNode) => slug;
const isFullyPainted = (section: SectionNode) => {
  const pictures = picturesNamedBy(section);
  return pictures.length > 0 && pictures.every(isInPlace);
};

describe("topics published as a preview", () => {
  it("lose the mark once every picture they name is in place", () => {
    expect(map(filter(previewSections, isFullyPainted), readSlug)).toEqual([]);
  });

  it("are published topics, with their part's hero to stand in for the missing pictures", () => {
    const isLive = ({ status }: SectionNode) => status === "live";
    expect(filter(previewSections, isLive)).toEqual(previewSections);
    const heroOf = ({ slug }: SectionNode) => findTopicBySlug(slug)?.part.heroImage ?? "";
    expect(filter(map(previewSections, heroOf), isInPlace)).toHaveLength(previewSections.length);
  });
});
