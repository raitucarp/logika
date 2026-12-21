/**
 * Each chapter's class title, the name a reader earns by mastering it ("Penata Kumpulan"), kept small so the tree
 * canvas can show it before the skill files load. Rebuild with `node scripts/skills/build-skill-classes.mjs`.
 */
import partClasses from "@/data/curriculum/part-classes.json";
import skillClasses from "@/data/curriculum/skill-classes.json";

const CLASS_BY_CHAPTER: Readonly<Record<string, string>> = skillClasses;
/** A part's title sums up the classes inside it: the rank a reader holds once the whole part is theirs. */
const CLASS_BY_PART: Readonly<Record<string, string>> = partClasses;

/** The chapter's class title, or the given fallback for a chapter without skills. */
export const classTitleOf = (chapterId: string, fallback: string): string => CLASS_BY_CHAPTER[chapterId] ?? fallback;

/** The part's class title, by OpenLogic part id ("sfr"), or the given fallback for a part without one. */
export const partClassOf = (partId: string, fallback: string): string => CLASS_BY_PART[partId] ?? fallback;

/** The class pictures share one sprite sheet, packed by scripts/skills/pack-class-sprite.mjs in this file's order. */
export const CLASS_SPRITE_COLUMNS = 9;
const CHAPTERS_IN_SPRITE = Object.keys(CLASS_BY_CHAPTER);
const SPRITE_ROWS = Math.ceil(CHAPTERS_IN_SPRITE.length / CLASS_SPRITE_COLUMNS);
const percentAlong = (cell: number, cells: number) => (cells > 1 ? (cell / (cells - 1)) * 100 : 0);

/** Where the chapter's picture sits in the sprite sheet, as a CSS background position, or null without a picture. */
export const classPicturePositionOf = (chapterId: string): string | null => {
  const index = CHAPTERS_IN_SPRITE.indexOf(chapterId);
  if (index === -1) return null;
  const column = index % CLASS_SPRITE_COLUMNS;
  const row = Math.floor(index / CLASS_SPRITE_COLUMNS);
  return `${percentAlong(column, CLASS_SPRITE_COLUMNS)}% ${percentAlong(row, SPRITE_ROWS)}%`;
};

/** A part's emblem portrays its class title; the file is named after the title ("bagian-datu-kumpulan.webp"). */
export const partEmblemOf = (partId: string): string | null => {
  const partClass = CLASS_BY_PART[partId];
  if (!partClass) return null;
  return `/images/kelas/bagian-${partClass.toLowerCase().replace(/\s+/g, "-")}.webp`;
};
