/**
 * When a skill counts as the reader's own.
 *
 * Reading any format of its section starts building it. It is owned once there is proof besides:
 * its lab challenge solved, one of its game levels at two stars or more, or every one of its review
 * cards in box two or higher. A reasoning skill ("menalar") is proved only by a challenge or a game
 * level, since recalling a term is not reasoning. A skill with no usable proof is owned once its
 * section is understood (all four format groups).
 */
import { constant } from "lodash-es";
import { match } from "ts-pattern";
import { UNDERSTOOD_LEVEL } from "@/lib/curriculum/mastery-level";
import type { Skill, SkillOwnership, SkillSignals } from "./skill-types";

/** Stars a game level needs before it proves the skill. */
export const PROVING_STARS = 2;
/** Leitner box every review card needs before the cards prove the skill. */
export const PROVING_REVIEW_BOX = 2;

const NO_REFERENCES: readonly string[] = [];

/** The proof a skill can be owned by, given its level. */
const usableProofOf = ({ level, evidence }: Skill) => {
  const { challenge, gameLevels = NO_REFERENCES, reviewCards = NO_REFERENCES } = evidence;
  const recallCards = level === "menalar" ? NO_REFERENCES : reviewCards;
  return { challenge, gameLevels, recallCards };
};

export const hasUsableProof = (skill: Skill) => {
  const { challenge, gameLevels, recallCards } = usableProofOf(skill);
  return Boolean(challenge) || gameLevels.length > 0 || recallCards.length > 0;
};

export const isProved = (skill: Skill, signals: SkillSignals) => {
  const { challenge, gameLevels, recallCards } = usableProofOf(skill);
  const { challengesSolved, gameStars, reviewBoxes } = signals;
  const isStarredLevel = (reference: string) => {
    const [slug, levelId] = reference.split("/");
    return (gameStars[slug]?.[levelId] ?? 0) >= PROVING_STARS;
  };
  const isRememberedCard = (cardId: string) => (reviewBoxes[cardId] ?? 0) >= PROVING_REVIEW_BOX;
  const isChallengeSolved = challenge !== undefined && challengesSolved.has(challenge);
  const areCardsRemembered = recallCards.length > 0 && recallCards.every(isRememberedCard);
  return isChallengeSolved || gameLevels.some(isStarredLevel) || areCardsRemembered;
};

export const skillOwnership = (skill: Skill, signals: SkillSignals): SkillOwnership => {
  const { section } = skill;
  const sectionLevel = signals.sectionLevelOf(section);
  const isOwned = hasUsableProof(skill) ? isProved(skill, signals) : sectionLevel >= UNDERSTOOD_LEVEL;
  const progress = { isPublished: signals.isPublished(section), isTouched: sectionLevel > 0, isOwned };
  return match(progress)
    .returnType<SkillOwnership>()
    .with({ isPublished: false }, constant("belum-terbit"))
    .with({ isTouched: false }, constant("belum-disentuh"))
    .with({ isOwned: true }, constant("dimiliki"))
    .otherwise(constant("dibangun"));
};
