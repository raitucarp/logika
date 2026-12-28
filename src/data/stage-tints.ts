import { get } from "lodash-es";
import stageTints from "./stage-tints.json";

/** Paper brown, for anything with no hue of its own yet. */
const PAPER_HUE = 36;

/**
 * The hue, in degrees, a stage takes from its own picture. Written by `scripts/glossary/build-tints.mjs`, which also
 * spreads each stage's chapters around it, so a chapter's entries are one family and still tell apart from the next.
 */
export const stageHueOf = (partSlug: string): number => get(stageTints.parts, [partSlug], PAPER_HUE);

/** The hue of the chapter that introduces this glossary topic. */
export const topicHueOf = (topicSlug: string): number => get(stageTints.topics, [topicSlug], PAPER_HUE);
