import { describe, expect, it } from "vitest";
import { chapterProgressOf } from "@/components/chapter/chapter-progress";
import {
  FORMAT_SEQUENCE,
  OPENLOGIC_PARTS,
  type ChapterNode,
  type FormatDefinition,
  type PartNode,
  type SectionNode,
} from "@/data/catalog";

const isLiveChapter = ({ status }: ChapterNode) => status === "live";
const readChapters = ({ chapters }: PartNode) => chapters;
const [chapter] = OPENLOGIC_PARTS.flatMap(readChapters).filter(isLiveChapter);
const isLiveSection = ({ status }: SectionNode) => status === "live";
const [firstTopic, secondTopic] = chapter.sections.filter(isLiveSection);
const keysOf = ({ id }: SectionNode, formatCount: number) => {
  const completionKeyOf = ({ slug }: FormatDefinition) => `${id}:${slug}`;
  return FORMAT_SEQUENCE.slice(0, formatCount).map(completionKeyOf);
};

describe("chapter progress", () => {
  it("starts with every published topic at nothing read", () => {
    const progress = chapterProgressOf(chapter, []);
    expect(progress.topics.length).toBe(chapter.sections.filter(isLiveSection).length);
    expect(progress.completeTopics).toBe(0);
    expect(progress.doneFormats).toBe(0);
    expect(progress.totalFormats).toBe(progress.topics.length * FORMAT_SEQUENCE.length);
  });

  it("counts a topic complete only once every format of it is done", () => {
    const completedKeys = [...keysOf(firstTopic, FORMAT_SEQUENCE.length), ...keysOf(secondTopic, 3)];
    const { topics, completeTopics, doneFormats } = chapterProgressOf(chapter, completedKeys);
    expect(completeTopics).toBe(1);
    expect(doneFormats).toBe(FORMAT_SEQUENCE.length + 3);
    expect(topics[0]).toMatchObject({ isComplete: true, share: 1 });
    expect(topics[1]).toMatchObject({ isComplete: false, doneFormats: 3 });
  });

  it("counts a format once however often it was finished, and ignores other chapters", () => {
    const repeated = [...keysOf(secondTopic, 2), ...keysOf(secondTopic, 2), "another-topic:puisi"];
    expect(chapterProgressOf(chapter, repeated).doneFormats).toBe(2);
  });
});
