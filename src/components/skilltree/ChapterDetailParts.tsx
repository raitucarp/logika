"use client";

import React from "react";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { DEPENDENTS, NODE_BY_ID, type CurriculumNode, type PrerequisiteClause } from "@/lib/curriculum/graph";
import { clauseMet, type NodeStatus } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import type { CurriculumModel } from "./useCurriculumModel";
import { statusDot } from "./status.styles";
import { chapterDetail as chapterDetailStyles } from "./ChapterDetail.styles";
import { ChipButton, ClassBox, ClassList, HintLine, PlainBox, SectionHeading } from "./TreePieces";
import { map, join } from "lodash-es";

const { inspector: copy, legend } = skilltreeCopy;

const CLASS_NAMES = {
  clauseBody: "min-w-0 flex-1",
  choices: "flex flex-wrap items-center gap-x-1.5 gap-y-0.5",
  clauses: "space-y-1.5",
  dotPlace: "mt-1.5",
} as const;

type SelectChapter = (id: string) => void;

interface ChapterLinkProps {
  readonly id: string;
  readonly onSelect: SelectChapter;
}

const ChapterLink = ({ id, onSelect }: ChapterLinkProps) => {
  const handleSelect = () => onSelect(id);
  return (
    <button type={BUTTON_TYPE} className={chapterDetailStyles.link()} onClick={handleSelect}>
      {NODE_BY_ID[id].name}
    </button>
  );
};

interface ChoicePrefixProps {
  readonly choiceCount: number;
}

/** "Pilih satu:" before a clause that offers a choice of chapters. */
function ChoicePrefix({ choiceCount }: ChoicePrefixProps) {
  if (choiceCount <= 1) return null;
  return <span className={chapterDetailStyles.clauseMeta()}>{copy.choicePrefix}</span>;
}

interface ChoiceSeparatorProps {
  readonly choiceIndex: number;
}

/** A dot between the choices, from the second one on. */
function ChoiceSeparator({ choiceIndex }: ChoiceSeparatorProps) {
  if (choiceIndex === 0) return null;
  return <span className={chapterDetailStyles.clauseMeta()}>·</span>;
}

interface ClauseRowProps {
  readonly clause: PrerequisiteClause;
  readonly model: CurriculumModel;
  readonly onSelect: SelectChapter;
}

function ClauseRow({ clause, model, onSelect }: ClauseRowProps) {
  const { strength, any: choices, via } = clause;
  const isMet = clauseMet(clause, model.progress.levels);
  const dotStatus: NodeStatus = isMet ? "dipahami" : "belum-siap";
  const sourceLine = via === "rujukan" ? copy.viaRujukan : copy.viaKurasi;
  const renderChoiceLink = (choiceId: string, choiceIndex: number) => (
    <React.Fragment key={choiceId}>
      <ChoiceSeparator choiceIndex={choiceIndex} />
      <ChapterLink id={choiceId} onSelect={onSelect} />
    </React.Fragment>
  );
  const choiceLinks = map(choices, renderChoiceLink);
  return (
    <li className={chapterDetailStyles.clause()}>
      <span className={statusDot({ status: dotStatus, className: CLASS_NAMES.dotPlace })} />
      <div className={CLASS_NAMES.clauseBody}>
        <div className={CLASS_NAMES.choices}>
          <span className={chapterDetailStyles.strength({ strength })}>{legend[strength]}</span>
          <ChoicePrefix choiceCount={choices.length} />
          {choiceLinks}
        </div>
        <div className={chapterDetailStyles.clauseMeta()}>{sourceLine}</div>
      </div>
    </li>
  );
}

type PrerequisiteListProps = Omit<ClauseRowProps, "clause"> & { readonly node: CurriculumNode };

/** What the chapter requires, or a note that it requires nothing. */
export function PrerequisiteList({ node, model, onSelect }: PrerequisiteListProps) {
  const { prereqs } = node;
  if (prereqs.length === 0) return <HintLine>{copy.noPrereq}</HintLine>;
  const renderClauseRow = (clause: PrerequisiteClause) => {
    const clauseKey = join(clause.any, "|");
    return <ClauseRow key={clauseKey} clause={clause} model={model} onSelect={onSelect} />;
  };
  const clauseRows = map(prereqs, renderClauseRow);
  return <ClassList className={CLASS_NAMES.clauses}>{clauseRows}</ClassList>;
}

/** The chapters this one opens, when it opens any. */
export function UnlocksSection({ id, onSelect }: ChapterLinkProps) {
  const dependentIds = DEPENDENTS[id];
  if (dependentIds.length === 0) return null;
  const renderDependentChip = (dependentId: string) => {
    const handleSelect = () => onSelect(dependentId);
    return (
      <ChipButton key={dependentId} className={chapterDetailStyles.chip()} onPress={handleSelect}>
        {NODE_BY_ID[dependentId].name}
      </ChipButton>
    );
  };
  const dependentChips = map(dependentIds, renderDependentChip);
  return (
    <PlainBox>
      <SectionHeading>{copy.unlocks}</SectionHeading>
      <ClassBox className={chapterDetailStyles.chips()}>{dependentChips}</ClassBox>
    </PlainBox>
  );
}
