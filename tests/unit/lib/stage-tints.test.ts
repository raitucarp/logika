import { describe, expect, it } from "vitest";
import { difference, keys, map, uniq } from "lodash-es";
import { GLOSSARY_ENTRIES } from "@/data/glossary";
import parts from "@/data/catalog/parts.json";
import stageTints from "@/data/stage-tints.json";
import { stageHueOf, topicHueOf } from "@/data/stage-tints";

interface TopicHolder {
  readonly topic: string;
}

interface SlugHolder {
  readonly slug: string;
}

const readTopic = ({ topic }: TopicHolder) => topic;
const readSlug = ({ slug }: SlugHolder) => slug;
const isDegree = (hue: number) => Number.isInteger(hue) && hue >= 0 && hue < 360;

describe("the hue of every stage and glossary topic", () => {
  it("is written for every topic the glossary names (run scripts/glossary/build-tints.mjs when one is missing)", () => {
    const topics = uniq(map(GLOSSARY_ENTRIES, readTopic));
    expect(difference(topics, keys(stageTints.topics))).toEqual([]);
  });

  it("is written for every stage", () => {
    expect(difference(map(parts, readSlug), keys(stageTints.parts))).toEqual([]);
  });

  it("is a whole degree on the colour wheel", () => {
    const allHues = [...map(keys(stageTints.parts), stageHueOf), ...map(keys(stageTints.topics), topicHueOf)];
    expect(allHues.every(isDegree)).toBe(true);
  });

  it("tells the first two stages apart", () => {
    const hueGap = Math.abs(stageHueOf("teori-himpunan-naif") - stageHueOf("logika-proposisional"));
    expect(hueGap).toBeGreaterThan(60);
  });
});
