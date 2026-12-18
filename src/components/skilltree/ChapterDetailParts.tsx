"use client";

import React from "react";
import { AppLink } from "@/components/ui/primitives";
import { FORMAT_SEQUENCE, getSectionUrl, type SectionNode } from "@/data/catalog";
import { DEPENDENTS, NODE_BY_ID, type CurriculumNode, type PrereqClause } from "@/lib/curriculum/graph";
import { clauseMet, topicLevel, type NodeStatus } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import type { CurriculumModel } from "./useCurriculumModel";
import { MasteryPips } from "./TreeNodeButton";
import { statusDot } from "./status.styles";
import { chapterDetail as s } from "./ChapterDetail.styles";

const { inspector: t, legend } = skilltreeCopy;

type SelectChapter = (id: string) => void;

const ChapterLink = ({ id, onSelect }: { readonly id: string; readonly onSelect: SelectChapter }) => {
  const handleSelect = () => onSelect(id);
  return (
    <button type="button" className={s.link()} onClick={handleSelect}>
      {NODE_BY_ID[id].name}
    </button>
  );
};

/** "Pilih satu:" before a clause that offers a choice of chapters. */
function ChoicePrefix({ choiceCount }: { readonly choiceCount: number }) {
  if (choiceCount <= 1) return null;
  return <span className={s.clauseMeta()}>{t.choicePrefix}</span>;
}

/** A dot between the choices, from the second one on. */
function ChoiceSeparator({ choiceIndex }: { readonly choiceIndex: number }) {
  if (choiceIndex === 0) return null;
  return <span className={s.clauseMeta()}>·</span>;
}

interface ClauseRowProps {
  readonly clause: PrereqClause;
  readonly model: CurriculumModel;
  readonly onSelect: SelectChapter;
}

function ClauseRow({ clause, model, onSelect }: ClauseRowProps) {
  const { strength, any: choices, via } = clause;
  const isMet = clauseMet(clause, model.progress.levels);
  const dotStatus: NodeStatus = isMet ? "dipahami" : "belum-siap";
  const sourceLine = via === "rujukan" ? t.viaRujukan : t.viaKurasi;
  const choiceLinks = choices.map((choiceId, choiceIndex) => (
    <React.Fragment key={choiceId}>
      <ChoiceSeparator choiceIndex={choiceIndex} />
      <ChapterLink id={choiceId} onSelect={onSelect} />
    </React.Fragment>
  ));
  return (
    <li className={s.clause()}>
      <span className={statusDot({ status: dotStatus, className: "mt-1.5" })} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <span className={s.strength({ strength })}>{legend[strength]}</span>
          <ChoicePrefix choiceCount={choices.length} />
          {choiceLinks}
        </div>
        <div className={s.clauseMeta()}>{sourceLine}</div>
      </div>
    </li>
  );
}

/** What the chapter requires, or a note that it requires nothing. */
export function PrereqList({ node, model, onSelect }: Omit<ClauseRowProps, "clause"> & { readonly node: CurriculumNode }) {
  const { prereqs } = node;
  if (prereqs.length === 0) return <p className={s.hint()}>{t.noPrereq}</p>;
  const clauseRows = prereqs.map((clause) => (
    <ClauseRow key={clause.any.join("|")} clause={clause} model={model} onSelect={onSelect} />
  ));
  return <ul className="space-y-1.5">{clauseRows}</ul>;
}

/** The chapters this one opens, when it opens any. */
export function UnlocksSection({ id, onSelect }: { readonly id: string; readonly onSelect: SelectChapter }) {
  const dependentIds = DEPENDENTS[id];
  if (dependentIds.length === 0) return null;
  const dependentChips = dependentIds.map((dependentId) => {
    const handleSelect = () => onSelect(dependentId);
    return (
      <button key={dependentId} type="button" className={s.chip()} onClick={handleSelect}>
        {NODE_BY_ID[dependentId].name}
      </button>
    );
  });
  return (
    <div>
      <div className={s.sectionHeading()}>{t.unlocks}</div>
      <div className={s.chips()}>{dependentChips}</div>
    </div>
  );
}

type TextbookSection = CurriculumNode["sections"][number];

interface TopicItemProps {
  readonly section: TextbookSection;
  readonly liveSection?: SectionNode;
  readonly model: CurriculumModel;
}

/** One textbook section: a link with format progress once published, otherwise its title marked "soon". */
export function TopicItem({ section, liveSection, model }: TopicItemProps) {
  if (!liveSection) {
    return (
      <li className={s.topic()}>
        <span className="truncate">{section.title}</span>
        <span className={s.topicMeta()}>{t.soon}</span>
      </li>
    );
  }
  const { id, shortTitle, title } = liveSection;
  const doneFormats = model.progress.done[id];
  const formatsLine = `${(doneFormats ?? []).length}/${FORMAT_SEQUENCE.length} ${t.formatsSuffix}`;
  return (
    <li>
      <AppLink href={getSectionUrl(liveSection)} className={s.topic({ published: true })}>
        <span className="truncate">{shortTitle || title}</span>
        <span className="flex items-center gap-2">
          <span className={s.topicMeta()}>{formatsLine}</span>
          <MasteryPips level={topicLevel(doneFormats)} />
        </span>
      </AppLink>
    </li>
  );
}
