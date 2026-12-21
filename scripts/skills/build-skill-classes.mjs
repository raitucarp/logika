#!/usr/bin/env node
/**
 * Writes src/data/curriculum/skill-classes.json: each chapter's class title, taken from the skill
 * files. The tree canvas names every chapter by its class before the skill files themselves have loaded.
 *
 *   node scripts/skills/build-skill-classes.mjs
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fromPairs, map, sortBy } from "lodash-es";

const SKILLS_FOLDER = "src/data/curriculum/skills";
const OUTPUT_FILE = "src/data/curriculum/skill-classes.json";

const readSkillFile = (fileName) => JSON.parse(readFileSync(join(SKILLS_FOLDER, fileName), "utf8"));
const classEntryOf = ({ chapter, group }) => [chapter, group.name];

const skillFiles = map(readdirSync(SKILLS_FOLDER), readSkillFile);
const classes = fromPairs(map(sortBy(skillFiles, "chapter"), classEntryOf));
writeFileSync(OUTPUT_FILE, `${JSON.stringify(classes, null, 2)}\n`);
console.log(`${Object.keys(classes).length} chapter classes written to ${OUTPUT_FILE}`);
