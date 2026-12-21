#!/usr/bin/env node
/**
 * Packs the 81 class pictures into one small sprite sheet for the tree canvas, in the order of
 * src/data/curriculum/skill-classes.json, nine to a row. Each picture is a thumbnail: a medal shows it at most
 * 92 px wide, so 128 px cells are enough and the whole sheet is one light request.
 *
 *   node scripts/skills/pack-class-sprite.mjs <folder with kelas pictures, each named like its skill file>
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { filter, fromPairs, keys, map } from "lodash-es";

const CLASSES_FILE = "src/data/curriculum/skill-classes.json";
const SKILLS_FOLDER = "src/data/curriculum/skills";
const OUTPUT_FILE = "public/images/kelas/kelas-bab.webp";
const CELL = 128;
const COLUMNS = 9;
const WEBP_QUALITY = 78;
const PAPER = { r: 0, g: 0, b: 0, alpha: 0 };

const sourceFolder = process.argv[2];
if (!sourceFolder) throw new Error("Give the folder that holds the kelas pictures.");

const chapterIds = keys(JSON.parse(readFileSync(CLASSES_FILE, "utf8")));
/** A picture carries its chapter's readable name, the same as the chapter's skill file (teori-komputabilitas.webp). */
const pairChapterWithName = (fileName) => {
  const { chapter } = JSON.parse(readFileSync(join(SKILLS_FOLDER, fileName), "utf8"));
  return [chapter, fileName.replace(/\.json$/, "")];
};
const nameOfChapter = fromPairs(map(readdirSync(SKILLS_FOLDER), pairChapterWithName));
const sourceOf = (chapterId) => join(sourceFolder, `${nameOfChapter[chapterId]}.webp`);
const hasNoPicture = (chapterId) => !existsSync(sourceOf(chapterId));
const missing = filter(chapterIds, hasNoPicture);
const readableNameOf = (chapterId) => nameOfChapter[chapterId];
if (missing.length > 0) throw new Error(`Missing pictures: ${map(missing, readableNameOf).join(", ")}`);

const thumbnailOf = (chapterId) => sharp(sourceOf(chapterId)).resize(CELL, CELL, { fit: "cover" }).toBuffer();
const placeOf = (input, index) => ({ input, left: (index % COLUMNS) * CELL, top: Math.floor(index / COLUMNS) * CELL });

const thumbnails = await Promise.all(map(chapterIds, thumbnailOf));
const rows = Math.ceil(chapterIds.length / COLUMNS);
const sheet = sharp({ create: { width: COLUMNS * CELL, height: rows * CELL, channels: 4, background: PAPER } });
const { size } = await sheet.composite(map(thumbnails, placeOf)).webp({ quality: WEBP_QUALITY }).toFile(OUTPUT_FILE);
console.log(
  `${chapterIds.length} pictures, ${COLUMNS} × ${rows} cells of ${CELL} px, ${Math.round(size / 1024)} KB → ${OUTPUT_FILE}`
);
