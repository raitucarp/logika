/** Reads the OpenLogic sources into parts → chapters → sections, in the order `content.tex` imports them. */
import path from "path";
import { countBy, flatMap, fromPairs, groupBy, keyBy, map, uniq } from "lodash-es";
import { cleanTitle, commandFor, parseSection, readTex } from "./parse-tex-helpers.mjs";

const IMPORT_PATTERN = /\\olimport\*?(?:\[([^\]]*)\])?\{([^}]*)\}/g;

const importsOf = (tex, directory) => {
  const createImport = ([, sub, name]) => path.join(directory, sub ?? "", `${name}.tex`);
  return [...tex.matchAll(IMPORT_PATTERN)].map(createImport);
};

const parseChapter = (file, partId, root) => {
  const tex = readTex(file);
  const head = commandFor(tex, "olchapter", partId, 3);
  if (!head) return null;
  const parseChapterSection = (sectionFile) => parseSection(sectionFile, partId, root);
  const sections = importsOf(tex, path.dirname(file)).map(parseChapterSection).filter(Boolean);
  return { id: `${partId}.${head[1]}`, part: partId, title: cleanTitle(head[2]), sections };
};

const parsePart = (file, root) => {
  const tex = readTex(file);
  const head = tex.match(/\\olpart\{([^}]*)\}\{((?:[^{}]|\{[^{}]*\})*)\}/);
  if (!head) return null;
  const parsePartChapter = (chapterFile) => parseChapter(chapterFile, head[1], root);
  const chapters = importsOf(tex, path.dirname(file)).map(parsePartChapter).filter(Boolean);
  return { id: head[1], title: cleanTitle(head[2]), chapters };
};

const listKeyedSections = (chapter) => {
  const createKeyedSection = (section) => ({ key: section.fileId.split(".").slice(1).join("."), ch: chapter });
  return chapter.sections.map(createKeyedSection);
};
const pairChapterWithOrder = (chapter, index) => [chapter.id, index];
const describePart = (part) => ({ id: part.id, title: part.title, chapters: map(part.chapters, "id") });
const readSectionFile = (section) => section.file;

/** The whole content tree plus chapter-to-chapter reference counts. */
export function parseOpenLogic(contentDirectory) {
  const root = path.join(contentDirectory, "content.tex");
  const parseBookPart = (partFile) => parsePart(partFile, root);
  const parts = importsOf(readTex(root), contentDirectory).map(parseBookPart).filter(Boolean);
  const chapters = flatMap(parts, "chapters");
  // A section file may sit in several chapters (propositional logic reuses first-order files).
  const owners = groupBy(flatMap(chapters, listKeyedSections), "key");
  const resolve = (target, from) => {
    const candidates = map(owners[target.split(".").slice(1).join(".")] ?? [], "ch");
    const isPart = (candidate) => candidate.part === from.part;
    const samePart = candidates.find(isPart);
    const isTargetChapter = (candidate) => candidate.id === target.split(".").slice(0, 2).join(".");
    const exact = candidates.find(isTargetChapter);
    return (samePart ?? exact ?? candidates[0])?.id;
  };
  const countChapterReferences = (chapter) => {
    const createTarget = (section) => {
      const resolveRef = (ref) => resolve(ref, chapter);
      return section.refs.map(resolveRef);
    };
    const isOtherChapter = (targetId) => targetId && targetId !== chapter.id;
    const targets = flatMap(chapter.sections, createTarget).filter(isOtherChapter);
    return [chapter.id, countBy(targets)];
  };
  const references = fromPairs(chapters.map(countChapterReferences));
  const order = fromPairs(chapters.map(pairChapterWithOrder));
  const describeChapter = (chapter) => {
    const describeSectionFile = (file) => {
      const isFile = (x) => x.file === file;
      const section = chapter.sections.find(isFile);
      return { id: section.fileId, file, title: section.title };
    };
    return {
      ...chapter,
      order: order[chapter.id],
      sections: uniq(chapter.sections.map(readSectionFile)).map(describeSectionFile),
    };
  };
  return {
    parts: parts.map(describePart),
    chapters: keyBy(chapters.map(describeChapter), "id"),
    refs: references,
  };
}
