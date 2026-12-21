"use client";

import React from "react";
import { keyBy, map } from "lodash-es";
import { PiArrowRightBold } from "react-icons/pi";
import { ICON_SIZES } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { button } from "@/components/ui/recipes";
import { getSectionUrl, type SectionNode } from "@/data/catalog";
import { NODE_BY_ID, PUBLISHED_SECTIONS, catalogPartOf } from "@/lib/curriculum/graph";
import { partClassOf } from "@/lib/skills/skill-classes";
import skilltreeCopy from "@/data/copy/skilltree.json";
import type { CurriculumModel } from "./useCurriculumModel";
import { MasteryPips } from "./MasteryPips";
import { PrerequisiteList, UnlocksSection } from "./ChapterDetailParts";
import { TopicItem } from "./TopicItem";
import { ChapterSkills } from "./ChapterSkills";
import { statusChip } from "./status.styles";
import { chapterDetail as chapterDetailStyles } from "./ChapterDetail.styles";
import { SectionHeading } from "./TreePieces";
import type { CurriculumSection } from "@/lib/curriculum/graph-types";

const { inspector: copy, status: STATUS_LABEL, statusHint } = skilltreeCopy;
const CLASS_NAMES = {
  statusRow: "mt-2 flex items-center gap-2",
  hint: chapterDetailStyles.hint({ className: "mt-1.5" }),
  openChapter: button({ variant: "primary", size: "sm" }),
} as const;

interface OpenChapterLinkProps {
  readonly firstSection?: SectionNode;
}

/** A way into the chapter's first published topic, when it has one. */
function OpenChapterLink({ firstSection }: OpenChapterLinkProps) {
  if (!firstSection) return null;
  return (
    <AppLink href={getSectionUrl(firstSection)} className={CLASS_NAMES.openChapter}>
      {copy.openChapter} <PiArrowRightBold className={ICON_SIZES.sm} />
    </AppLink>
  );
}

interface ChapterDetailProps {
  readonly id: string;
  readonly model: CurriculumModel;
  readonly onSelect: (id: string) => void;
}

type ChapterHeadProps = Pick<ChapterDetailProps, "id" | "model">;

/** The chapter's realm, its names, and where the learner stands in it. */
function ChapterHead({ id, model }: ChapterHeadProps) {
  const { part: partId, name, title } = NODE_BY_ID[id];
  const status = model.status[id];
  const part = catalogPartOf(partId);
  const realmLine = part ? `${partClassOf(partId, part.realmName)} · ${part.title}` : partId;
  return (
    <div>
      <div className={chapterDetailStyles.realm()}>{realmLine}</div>
      <h3 className={chapterDetailStyles.title()}>{name}</h3>
      <div className={chapterDetailStyles.original()}>{title}</div>
      <div className={CLASS_NAMES.statusRow}>
        <span className={statusChip({ status })}>{STATUS_LABEL[status]}</span>
        <MasteryPips level={model.progress.levels[id]} />
      </div>
      <p className={CLASS_NAMES.hint}>{statusHint[status]}</p>
    </div>
  );
}

/** Every textbook section of the chapter, the published ones with their progress. */
function ChapterTopics({ id, model }: ChapterHeadProps) {
  const { sections } = NODE_BY_ID[id];
  const publishedSections = PUBLISHED_SECTIONS[id];
  const publishedByFile = keyBy(publishedSections, "texPath");
  const topicsHeading = `${copy.topics} · ${publishedSections.length}/${sections.length} ${copy.published}`;
  const renderTopicItem = (section: CurriculumSection) => (
    <TopicItem key={section.id} section={section} liveSection={publishedByFile[section.file]} model={model} />
  );
  const topicItems = map(sections, renderTopicItem);
  return (
    <div>
      <div className={chapterDetailStyles.sectionHeading()}>{topicsHeading}</div>
      <ul className={chapterDetailStyles.topics()}>{topicItems}</ul>
    </div>
  );
}

type WrapperProps = React.PropsWithChildren;

const DetailStack = ({ children }: WrapperProps) => <div className={chapterDetailStyles.root()}>{children}</div>;

type RequiresBlockProps = React.ComponentProps<typeof PrerequisiteList>;

/** What the chapter asks for first, under its heading. */
const RequiresBlock = (props: RequiresBlockProps) => (
  <div>
    <SectionHeading>{copy.requires}</SectionHeading>
    <PrerequisiteList {...props} />
  </div>
);

/** Everything about one chapter: status, prerequisites, what it opens, and its topics with progress. */
export function ChapterDetail({ id, model, onSelect }: ChapterDetailProps) {
  const [firstSection] = PUBLISHED_SECTIONS[id];
  return (
    <DetailStack>
      <ChapterHead id={id} model={model} />
      <ChapterSkills chapterId={id} skills={model.skills} onSelectChapter={onSelect} />
      <RequiresBlock node={NODE_BY_ID[id]} model={model} onSelect={onSelect} />
      <UnlocksSection id={id} onSelect={onSelect} />
      <ChapterTopics id={id} model={model} />
      <OpenChapterLink firstSection={firstSection} />
    </DetailStack>
  );
}
