"use client";

import React from "react";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { DEPENDENTS, NODE_BY_ID, type CurriculumNode, type PrereqClause } from "@/lib/curriculum/graph";
import { clauseMet, type NodeStatus } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import type { CurriculumModel } from "./useCurriculumModel";
import { statusDot } from "./status.styles";
import { chapterDetail as s } from "./ChapterDetail.styles";

const { inspector: t, legend } = skilltreeCopy;

const CLASS_NAMES = {
  clauseBody: "min-w-0 flex-1",
  choices: "flex flex-wrap items-center gap-x-1.5 gap-y-0.5",
  clauses: "space-y-1.5",
  dotPlace: "mt-1.5",
} as const;

type SelectChapter = (id: string) => void;

const ChapterLink = ({ id, onSelect }: { readonly id: string; readonly onSelect: SelectChapter }) => {
  const handleSelect = () => onSelect(id);
  return (
    <button type={BUTTON_TYPE} className={s.link()} onClick={handleSelect}>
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
      <span className={statusDot({ status: dotStatus, className: CLASS_NAMES.dotPlace })} />
      <div className={CLASS_NAMES.clauseBody}>
        <div className={CLASS_NAMES.choices}>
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
  const clauseRows = prereqs.map((clause) => {
    const clauseKey = clause.any.join("|");
    return <ClauseRow key={clauseKey} clause={clause} model={model} onSelect={onSelect} />;
  });
  return <ul className={CLASS_NAMES.clauses}>{clauseRows}</ul>;
}

/** The chapters this one opens, when it opens any. */
export function UnlocksSection({ id, onSelect }: { readonly id: string; readonly onSelect: SelectChapter }) {
  const dependentIds = DEPENDENTS[id];
  if (dependentIds.length === 0) return null;
  const dependentChips = dependentIds.map((dependentId) => {
    const handleSelect = () => onSelect(dependentId);
    return (
      <button key={dependentId} type={BUTTON_TYPE} className={s.chip()} onClick={handleSelect}>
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
