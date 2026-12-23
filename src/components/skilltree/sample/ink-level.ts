/**
 * Status written in ink, as a scribe would: a faint pencil sketch for what is not yet open, firmer pencil for what is
 * ready, a thin ink wash once begun, full ink once understood, and prada (gold leaf) only for what has been earned.
 */
import { constant } from "lodash-es";
import { match } from "ts-pattern";
import type { NodeStatus } from "@/lib/curriculum/mastery";
import type { SkillKind, SkillStanding } from "@/lib/skills/skill-types";

export type InkLevel = "pensil-samar" | "pensil" | "tinta-encer" | "tinta-penuh" | "prada";

/** Every ink, lightest first, for the legend. */
export const INK_LEVELS: readonly InkLevel[] = ["pensil-samar", "pensil", "tinta-encer", "tinta-penuh", "prada"];

/** A chapter is gilded once mastered. */
export const inkOfChapter = (status: NodeStatus): InkLevel =>
  match(status)
    .returnType<InkLevel>()
    .with("belum-terbit", "belum-siap", constant("pensil-samar"))
    .with("siap", "jalan-pintas", constant("pensil"))
    .with("dijejak", constant("tinta-encer"))
    .with("dipahami", constant("tinta-penuh"))
    .with("dikuasai", constant("prada"))
    .exhaustive();

/** A skill is inked once owned; only the chapter's peak, the title itself, is gilded. */
export const inkOfSkill = (standing: SkillStanding, kind: SkillKind): InkLevel => {
  const ownedInk = (): InkLevel => (kind === "puncak" ? "prada" : "tinta-penuh");
  return match(standing)
    .returnType<InkLevel>()
    .with("belum-terbit", "belum-siap", constant("pensil-samar"))
    .with("siap", "jalan-pintas", constant("pensil"))
    .with("dibangun", constant("tinta-encer"))
    .with("dimiliki", ownedInk)
    .exhaustive();
};

const INK_RANK: Readonly<Record<InkLevel, number>> = {
  "pensil-samar": 0,
  pensil: 1,
  "tinta-encer": 2,
  "tinta-penuh": 3,
  prada: 4,
};

/** The darker of two inks: a cluster is inked as far as its furthest chapter. */
export const darkerInk = (first: InkLevel, second: InkLevel): InkLevel =>
  INK_RANK[second] > INK_RANK[first] ? second : first;
