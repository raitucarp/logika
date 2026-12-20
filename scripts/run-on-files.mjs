import { spawnSync } from "node:child_process";
import { chunk, filter } from "lodash-es";

const PROCESS_OPTIONS = { stdio: "inherit" };
/** Windows limits the length of a command, so large commits are checked in groups. */
const FILES_PER_RUN = 200;

/** Runs a Node command on the files, group by group, and tells whether every group passed. */
export const passesOnFiles = (command, files) => {
  const hasProblems = (group) => spawnSync(process.execPath, [...command, ...group], PROCESS_OPTIONS).status !== 0;
  return filter(chunk(files, FILES_PER_RUN), hasProblems).length === 0;
};
