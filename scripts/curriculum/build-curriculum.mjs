#!/usr/bin/env node
/**
 * Builds `src/data/curriculum/curriculum.json` from the OpenLogic sources: every chapter, its sections,
 * prerequisite clauses (from `\olref` counts plus the curated overlay) and its place in the skill tree.
 * Run again whenever OpenLogic or `overlay.json` changes.
 */
import fs from "fs";
import path from "path";
import { sumBy } from "lodash-es";
import { parseOpenLogic } from "./parse-tex.mjs";
import { deriveCurriculum } from "./derive.mjs";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "src/data/curriculum/curriculum.json");
const overlay = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/curriculum/overlay.json"), "utf8"));

const parsed = parseOpenLogic(path.join(ROOT, "OpenLogic/content"));
const { lanes, nodes, parsedRefCount } = deriveCurriculum(parsed, overlay);

const countNodeSections = (node) => node.sections.length;

const curriculum = {
  source: { chapters: nodes.length, sections: sumBy(nodes, countNodeSections), references: parsedRefCount },
  lanes,
  nodes,
};

fs.writeFileSync(OUT, `${JSON.stringify(curriculum, null, 1)}\n`);

const countPrerequisites = (node) => node.prereqs.length;
console.log(
  `curriculum.json: ${nodes.length} chapters, ${curriculum.source.sections} sections, ${lanes.length} lanes, ` +
    `${sumBy(nodes, countPrerequisites)} prerequisite clauses`
);
