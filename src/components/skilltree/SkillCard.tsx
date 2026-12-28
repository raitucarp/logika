"use client";

import React from "react";
import { lowerFirst } from "lodash-es";
import { PiArrowRightBold } from "react-icons/pi";
import { ICON_SIZES } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { button, text } from "@/components/ui/recipes";
import { RichMathText } from "@/components/RichMathText";
import { getSectionUrl } from "@/data/catalog";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { PUBLISHED_SECTION_BY_OPEN_LOGIC_ID } from "@/lib/curriculum/graph";
import { skillStanding, type OwnershipById } from "@/lib/skills/skill-tree";
import type { Skill, SkillStanding } from "@/lib/skills/skill-types";
import { ProofList, SkillRequirements, type SkillJump, type SkillLookup } from "./SkillCardParts";
import { chapterDetail as chapterDetailStyles } from "./ChapterDetail.styles";
import { skillConstellation as styles } from "./SkillConstellation.styles";

const { skills: copy } = skilltreeCopy;
const CLASS_NAMES = {
  root: "space-y-3 rounded-xl border border-line bg-elevated/60 p-3",
  chips: "flex flex-wrap items-center gap-1.5",
  kind: text({ tone: "muted", size: "xs", leading: "none", weight: "semibold" }),
  titlePrefix: "text-[11px] font-semibold uppercase tracking-wider text-ink-muted",
  title: "font-display text-lg font-bold leading-tight",
  canDo: "text-sm font-semibold text-ink",
  explanation: "text-sm text-ink-soft",
  terms: "text-xs text-ink-muted",
  termsLabel: "font-bold",
  openTopic: button({ variant: "outline", size: "sm" }),
} as const;

interface TopicLinkProps {
  readonly openLogicSectionId: string;
}

/** A way into the topic that teaches the skill, once it is published. */
function TopicLink({ openLogicSectionId }: TopicLinkProps) {
  const section = PUBLISHED_SECTION_BY_OPEN_LOGIC_ID[openLogicSectionId];
  if (!section) return null;
  return (
    <AppLink href={getSectionUrl(section)} className={CLASS_NAMES.openTopic}>
      {copy.openTopic} <PiArrowRightBold className={ICON_SIZES.sm} />
    </AppLink>
  );
}

interface SkillHeadProps {
  readonly skill: Skill;
  readonly standing: SkillStanding;
}

/** Where the reader stands, the kind of node, and the title the skill earns. */
function SkillHead({ skill: { name, kind }, standing }: SkillHeadProps) {
  const titlePrefix = standing === "dimiliki" ? copy.ownedTitlePrefix : copy.openTitlePrefix;
  const standingClassName = styles.standingChip({ standing });
  return (
    <>
      <div className={CLASS_NAMES.chips}>
        <span className={standingClassName}>{copy.standing[standing]}</span>
        <span className={CLASS_NAMES.kind}>{copy.kind[kind]}</span>
      </div>
      <div>
        <div className={CLASS_NAMES.titlePrefix}>{titlePrefix}</div>
        <h4 className={CLASS_NAMES.title}>{name}</h4>
      </div>
    </>
  );
}

/** What the reader can now do, why it matters, and the textbook's word for it. */
function SkillMeaning({ skill: { label, explanation, jargon }, standing }: SkillHeadProps) {
  const canDo = `${copy.nowYouCan} ${lowerFirst(label)}.`;
  return (
    <>
      <p className={CLASS_NAMES.canDo}>{canDo}</p>
      <RichMathText text={explanation} className={CLASS_NAMES.explanation} />
      <p className={CLASS_NAMES.terms}>
        <span className={CLASS_NAMES.termsLabel}>{copy.termsLabel}:</span> <RichMathText text={jargon} />
      </p>
      <p className={chapterDetailStyles.hint()}>{copy.standingHint[standing]}</p>
    </>
  );
}

interface CardSectionProps {
  readonly heading: string;
  readonly children: React.ReactNode;
}

/** A small headed block inside the card. */
function CardSection({ heading, children }: CardSectionProps) {
  return (
    <div>
      <div className={chapterDetailStyles.sectionHeading()}>{heading}</div>
      {children}
    </div>
  );
}

type SkillCardProps = SkillJump & {
  readonly skill: Skill;
  readonly chapterId: string;
  readonly lookup: SkillLookup;
  readonly ownership: OwnershipById;
};

type CardArticleProps = React.PropsWithChildren;

const CardArticle = ({ children }: CardArticleProps) => <article className={CLASS_NAMES.root}>{children}</article>;

/** One skill in full: the title it earns, what the reader can now do, why, what it needs and how to prove it. */
export function SkillCard({ skill, chapterId, lookup, ownership, onSelectSkill, onSelectChapter }: SkillCardProps) {
  const standing = skillStanding(skill, ownership);
  const requirementProps = { chapterId, lookup, ownership, onSelectSkill, onSelectChapter };
  return (
    <CardArticle>
      <SkillHead skill={skill} standing={standing} />
      <SkillMeaning skill={skill} standing={standing} />
      <CardSection heading={copy.requiresHeading}>
        <SkillRequirements skill={skill} {...requirementProps} />
      </CardSection>
      <CardSection heading={copy.proofHeading}>
        <ProofList skill={skill} />
      </CardSection>
      <TopicLink openLogicSectionId={skill.section} />
    </CardArticle>
  );
}
