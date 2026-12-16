/** Reads the OpenLogic sources into parts → chapters → sections, in the order `content.tex` imports them. */
import fs from "fs";
import path from "path";
import { countBy, flatMap, fromPairs, groupBy, keyBy, map, uniq } from "lodash-es";

const IMPORT_RE = /\\olimport\*?(?:\[([^\]]*)\])?\{([^}]*)\}/g;

const stripComments = (tex) =>
  tex
    .split("\n")
    .map((line) => line.replace(/(^|[^\\])%.*$/, "$1"))
    .join("\n");

const readTex = (file) => (fs.existsSync(file) ? stripComments(fs.readFileSync(file, "utf8")) : "");

const importsOf = (tex, dir) =>
  [...tex.matchAll(IMPORT_RE)].map(([, sub, name]) => path.join(dir, sub ?? "", `${name}.tex`));

/** Title of a braced argument, with LaTeX tokens reduced to readable text. */
const cleanTitle = (raw) =>
  raw
    .replace(/\\(usetoken|printtoken)\{[A-Za-z]\}\{([^}]*)\}/g, "$2")
    .replace(/\\"\{?([a-zA-Z])\}?/g, "$1")
    .replace(/\\-|\\[a-zA-Z]+\*?|[{}$!^]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Picks the `\cmd{part}{…}` variant written for this part, since shared chapters carry one per part. */
const commandFor = (tex, cmd, partId, arity) => {
  const args = "\\{((?:[^{}]|\\{[^{}]*\\})*)\\}".repeat(arity);
  const all = [...tex.matchAll(new RegExp(`\\\\${cmd}${args}`, "g"))].map((m) => m.slice(1));
  return all.find((a) => a[0] === partId) ?? all[0];
};

const sectionTitle = (tex) => {
  const m = tex.match(/\\olsection\*?(?:\[[^\]]*\])?\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}/);
  return m ? cleanTitle(m[1]) : "";
};

/** Every `\olref[…]` target of a section, as `part.chapter.section` relative to the section's own id. */
const refsOf = (tex, [p, c]) =>
  [...tex.matchAll(/\\olref((?:\[[^\]]*\])*)\{/g)]
    .map(([, raw]) => [...raw.matchAll(/\[([^\]]*)\]/g)].map((m) => m[1]))
    .filter((a) => a.length > 0)
    .map((a) =>
      a.length >= 3 ? a.slice(0, 3) : a.length === 2 ? [p, a[0], a[1]] : [p, c, a[0]]
    )
    .map((a) => a.join("."));

const parseSection = (file, partId, root) => {
  const tex = readTex(file);
  const fid = commandFor(tex, "olfileid", partId, 3);
  return fid
    ? {
        fileId: fid.join("."),
        file: path.relative(path.dirname(path.dirname(root)), file).replace(/\\/g, "/"),
        title: sectionTitle(tex),
        refs: refsOf(tex, fid),
      }
    : null;
};

const parseChapter = (file, partId, root) => {
  const tex = readTex(file);
  const head = commandFor(tex, "olchapter", partId, 3);
  if (!head) return null;
  const sections = importsOf(tex, path.dirname(file))
    .map((f) => parseSection(f, partId, root))
    .filter(Boolean);
  return { id: `${partId}.${head[1]}`, part: partId, title: cleanTitle(head[2]), sections };
};

const parsePart = (file, root) => {
  const tex = readTex(file);
  const head = tex.match(/\\olpart\{([^}]*)\}\{((?:[^{}]|\{[^{}]*\})*)\}/);
  if (!head) return null;
  const chapters = importsOf(tex, path.dirname(file))
    .map((f) => parseChapter(f, head[1], root))
    .filter(Boolean);
  return { id: head[1], title: cleanTitle(head[2]), chapters };
};

/** The whole content tree plus chapter-to-chapter reference counts. */
export function parseOpenLogic(contentDir) {
  const root = path.join(contentDir, "content.tex");
  const parts = importsOf(readTex(root), contentDir)
    .map((f) => parsePart(f, root))
    .filter(Boolean);
  const chapters = flatMap(parts, "chapters");
  // A section file may sit in several chapters (propositional logic reuses first-order files).
  const owners = groupBy(
    flatMap(chapters, (ch) => ch.sections.map((s) => ({ key: s.fileId.split(".").slice(1).join("."), ch }))),
    "key"
  );
  const resolve = (target, from) => {
    const candidates = map(owners[target.split(".").slice(1).join(".")] ?? [], "ch");
    const samePart = candidates.find((ch) => ch.part === from.part);
    const exact = candidates.find((ch) => ch.id === target.split(".").slice(0, 2).join("."));
    return (samePart ?? exact ?? candidates[0])?.id;
  };
  const refs = fromPairs(
    chapters.map((ch) => {
      const targets = flatMap(ch.sections, (s) => s.refs.map((t) => resolve(t, ch))).filter(
        (t) => t && t !== ch.id
      );
      return [ch.id, countBy(targets)];
    })
  );
  const order = fromPairs(chapters.map((ch, i) => [ch.id, i]));
  return {
    parts: parts.map((p) => ({ id: p.id, title: p.title, chapters: map(p.chapters, "id") })),
    chapters: keyBy(
      chapters.map((ch) => ({
        ...ch,
        order: order[ch.id],
        sections: uniq(ch.sections.map((s) => s.file)).map((file) => {
          const s = ch.sections.find((x) => x.file === file);
          return { id: s.fileId, file, title: s.title };
        }),
      })),
      "id"
    ),
    refs,
  };
}
