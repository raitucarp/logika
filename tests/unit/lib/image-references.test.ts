import { existsSync, readdirSync, readFileSync, type Dirent } from "node:fs";
import path from "node:path";
import { flatMap, map, uniq } from "lodash-es";
import { describe, expect, it } from "vitest";
import { partEmblem } from "@/components/skilltree/realm-look";
import { BADGE_DEFINITIONS } from "@/lib/gamification/badges";
import { CURRICULUM_NODES } from "@/lib/curriculum/graph";
import type { CurriculumNode } from "@/lib/curriculum/graph-types";
import { isTopicSlugPreview, topicSlugOfPicture } from "@/data/section-preview";

/** Every picture the data names, so a renamed file cannot leave a page pointing at nothing. */
const DATA_FOLDER = path.join("src", "data");
const IMAGE_PATH = /"(\/images\/[^"]+\.webp)"/g;

const listJsonFiles = (folder: string): readonly string[] => {
  const readEntry = (entry: Dirent) => {
    const entryPath = path.join(folder, entry.name);
    if (entry.isDirectory()) return listJsonFiles(entryPath);
    return entryPath.endsWith(".json") ? [entryPath] : [];
  };
  return flatMap(readdirSync(folder, { withFileTypes: true }), readEntry);
};

const readImagePaths = (filePath: string) => {
  const readCapturedPath = ([, imagePath]: RegExpMatchArray) => imagePath;
  return map([...readFileSync(filePath, "utf8").matchAll(IMAGE_PATH)], readCapturedPath);
};

/** An empty path counts as missing: `public/` itself always exists. */
const isMissing = (publicPath: string) => publicPath === "" || !existsSync(path.join("public", publicPath));
/** A preview topic's pictures are still being painted, so only they may be named before their file exists. */
const isOfPreviewTopic = (publicPath: string) => isTopicSlugPreview(topicSlugOfPicture(publicPath) ?? "");
const isMissingWithoutExcuse = (publicPath: string) => isMissing(publicPath) && !isOfPreviewTopic(publicPath);
const readBadgeImage = ({ image }: (typeof BADGE_DEFINITIONS)[number]) => image;
const readPartEmblem = ({ part }: CurriculumNode) => partEmblem(part);

describe("image references", () => {
  it("finds every picture the data names, except those of a preview topic (pendingImages)", () => {
    const named = uniq(flatMap(listJsonFiles(DATA_FOLDER), readImagePaths));
    expect(named.length).toBeGreaterThan(0);
    expect(named.filter(isMissingWithoutExcuse)).toEqual([]);
  });

  it("finds every badge picture", () => {
    expect(map(BADGE_DEFINITIONS, readBadgeImage).filter(isMissing)).toEqual([]);
  });

  it("finds every realm emblem on the skill tree", () => {
    expect(uniq(map(CURRICULUM_NODES, readPartEmblem)).filter(isMissing)).toEqual([]);
  });
});
