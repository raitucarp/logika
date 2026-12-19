"use client";

import React from "react";
import { keyBy } from "lodash-es";
import { PiArrowRightBold } from "react-icons/pi";
import { ICON_SIZES } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { button } from "@/components/ui/recipes";
import { getSectionUrl, type SectionNode } from "@/data/catalog";
import { NODE_BY_ID, PUBLISHED_SECTIONS, catalogPartOf } from "@/lib/curriculum/graph";
import skilltreeCopy from "@/data/copy/skilltree.json";
import type { CurriculumModel } from "./useCurriculumModel";
import { MasteryPips } from "./TreeNodeButton";
import { PrereqList, UnlocksSection } from "./ChapterDetailParts";
import { TopicItem } from "./TopicItem";
import { statusChip } from "./status.styles";
import { chapterDetail as s } from "./ChapterDetail.styles";

const { inspector: t, status: STATUS_LABEL, statusHint } = skilltreeCopy;
const CLASS_NAMES = {
  statusRow: "mt-2 flex items-center gap-2",
  hint: s.hint({ className: "mt-1.5" }),
  openChapter: button({ variant: "primary", size: "sm" }),
} as const;

/** A way into the chapter's first published topic, when it has one. */
function OpenChapterLink({ firstSection }: { readonly firstSection?: SectionNode }) {
  if (!firstSection) return null;
  return (
    <AppLink href={getSectionUrl(firstSection)} className={CLASS_NAMES.openChapter}>
      {t.openChapter} <PiArrowRightBold className={ICON_SIZES.sm} />
    </AppLink>
  );
}

interface ChapterDetailProps {
  readonly id: string;
  readonly model: CurriculumModel;
  readonly onSelect: (id: string) => void;
}

/** The chapter's realm, its names, and where the learner stands in it. */
function ChapterHead({ id, model }: Pick<ChapterDetailProps, "id" | "model">) {
  const { part: partId, name, title } = NODE_BY_ID[id];
  const status = model.status[id];
  const part = catalogPartOf(partId);
  const realmLine = part ? `${part.realmName} · ${part.title}` : partId;
  return (
    <div>
      <div className={s.realm()}>{realmLine}</div>
      <h3 className={s.title()}>{name}</h3>
      <div className={s.original()}>{title}</div>
      <div className={CLASS_NAMES.statusRow}>
        <span className={statusChip({ status })}>{STATUS_LABEL[status]}</span>
        <MasteryPips level={model.progress.levels[id]} />
      </div>
      <p className={CLASS_NAMES.hint}>{statusHint[status]}</p>
    </div>
  );
}

/** Every textbook section of the chapter, the published ones with their progress. */
function ChapterTopics({ id, model }: Pick<ChapterDetailProps, "id" | "model">) {
  const { sections } = NODE_BY_ID[id];
  const publishedSections = PUBLISHED_SECTIONS[id];
  const publishedByFile = keyBy(publishedSections, "texPath");
  const topicsHeading = `${t.topics} · ${publishedSections.length}/${sections.length} ${t.published}`;
  const topicItems = sections.map((section) => (
    <TopicItem key={section.id} section={section} liveSection={publishedByFile[section.file]} model={model} />
  ));
  return (
    <div>
      <div className={s.sectionHeading()}>{topicsHeading}</div>
      <ul className={s.topics()}>{topicItems}</ul>
    </div>
  );
}

/** Everything about one chapter: status, prerequisites, what it opens, and its topics with progress. */
export function ChapterDetail({ id, model, onSelect }: ChapterDetailProps) {
  const [firstSection] = PUBLISHED_SECTIONS[id];
  return (
    <div className={s.root()}>
      <ChapterHead id={id} model={model} />
      <div>
        <div className={s.sectionHeading()}>{t.requires}</div>
        <PrereqList node={NODE_BY_ID[id]} model={model} onSelect={onSelect} />
      </div>
      <UnlocksSection id={id} onSelect={onSelect} />
      <ChapterTopics id={id} model={model} />
      <OpenChapterLink firstSection={firstSection} />
    </div>
  );
}
