/**
 * The skill files, one per chapter, loaded only when the tree asks for them (about 1.4 MB in all),
 * so pages without the tree never carry them.
 */
import { fromPairs, map, once, values } from "lodash-es";
import type { SkillChapter } from "./skill-types";

export type SkillChaptersById = Readonly<Record<string, SkillChapter>>;

const CHAPTER_LOADERS = import.meta.glob<SkillChapter>("/src/data/curriculum/skills/*.json", { import: "default" });

type ChapterLoader = () => Promise<SkillChapter>;

const runLoader = (loadChapter: ChapterLoader) => loadChapter();
const pairWithChapterId = (chapter: SkillChapter): [string, SkillChapter] => [chapter.chapter, chapter];
const keyChaptersById = (chapters: readonly SkillChapter[]): SkillChaptersById =>
  fromPairs(map(chapters, pairWithChapterId));

const loadChapters = (): Promise<SkillChaptersById> =>
  Promise.all(map(values(CHAPTER_LOADERS), runLoader)).then(keyChaptersById);

/** Every chapter's skills, keyed by chapter id; fetched once per visit and shared by every view. */
export const loadEverySkillChapter = once(loadChapters);
