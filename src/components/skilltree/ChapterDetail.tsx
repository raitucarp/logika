"use client";

import React from "react";
import { keyBy } from "lodash-es";
import { PiArrowRightBold } from "react-icons/pi";
import { AppLink } from "@/components/ui/primitives";
import { button } from "@/components/ui/recipes";
import { getSectionUrl, type SectionNode } from "@/data/catalog";
import { NODE_BY_ID, PUBLISHED_SECTIONS, catalogPartOf } from "@/lib/curriculum/graph";
import skilltreeCopy from "@/data/copy/skilltree.json";
import type { CurriculumModel } from "./useCurriculumModel";
import { MasteryPips } from "./TreeNodeButton";
import { PrereqList, TopicItem, UnlocksSection } from "./ChapterDetailParts";
import { statusChip } from "./status.styles";
import { chapterDetail as s } from "./ChapterDetail.styles";

const { inspector: t, status: STATUS_LABEL, statusHint } = skilltreeCopy;
const OPEN_CHAPTER_CLASS_NAME = button({ variant: "primary", size: "sm" });

/** A way into the chapter's first published topic, when it has one. */
function OpenChapterLink({ firstSection }: { readonly firstSection?: SectionNode }) {
  if (!firstSection) return null;
  return (
    <AppLink href={getSectionUrl(firstSection)} className={OPEN_CHAPTER_CLASS_NAME}>
      {t.openChapter} <PiArrowRightBold className="h-3.5 w-3.5" />
    </AppLink>
  );
}

interface ChapterDetailProps {
  readonly id: string;
  readonly model: CurriculumModel;
  readonly onSelect: (id: string) => void;
}

/** Everything about one chapter: status, prerequisites, what it opens, and its topics with progress. */
export function ChapterDetail({ id, model, onSelect }: ChapterDetailProps) {
  const node = NODE_BY_ID[id];
  const { part: partId, name, title, sections } = node;
  const status = model.status[id];
  const publishedSections = PUBLISHED_SECTIONS[id];
  const publishedByFile = keyBy(publishedSections, "texPath");
  const part = catalogPartOf(partId);
  const [firstSection] = publishedSections;
  const realmLine = part ? `${part.realmName} · ${part.title}` : partId;
  const topicsHeading = `${t.topics} · ${publishedSections.length}/${sections.length} ${t.published}`;
  const topicItems = sections.map((section) => (
    <TopicItem key={section.id} section={section} liveSection={publishedByFile[section.file]} model={model} />
  ));

  return (
    <div className={s.root()}>
      <div>
        <div className={s.realm()}>{realmLine}</div>
        <h3 className={s.title()}>{name}</h3>
        <div className={s.original()}>{title}</div>
        <div className="mt-2 flex items-center gap-2">
          <span className={statusChip({ status })}>{STATUS_LABEL[status]}</span>
          <MasteryPips level={model.progress.levels[id]} />
        </div>
        <p className={s.hint({ className: "mt-1.5" })}>{statusHint[status]}</p>
      </div>

      <div>
        <div className={s.sectionHeading()}>{t.requires}</div>
        <PrereqList node={node} model={model} onSelect={onSelect} />
      </div>

      <UnlocksSection id={id} onSelect={onSelect} />

      <div>
        <div className={s.sectionHeading()}>{topicsHeading}</div>
        <ul className={s.topics()}>{topicItems}</ul>
      </div>

      <OpenChapterLink firstSection={firstSection} />
    </div>
  );
}
