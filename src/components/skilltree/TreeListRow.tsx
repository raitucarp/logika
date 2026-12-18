"use client";

import React from "react";
import { NODE_BY_ID, type CurriculumNode } from "@/lib/curriculum/graph";
import { clauseMet, type MasteryLevel } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { ChapterDetail } from "./ChapterDetail";
import { MasteryPips } from "./TreeNodeButton";
import type { CurriculumModel } from "./useCurriculumModel";
import { statusCard, statusChip } from "./status.styles";
import { treeList as s } from "./TreeList.styles";

const { status: STATUS_LABEL } = skilltreeCopy;
const CHOICE_SEPARATOR = " / ";

type ChapterLevels = Record<string, MasteryLevel>;

/** The chapters this one requires, each marked met or not; nothing when it requires none. */
function RequiredPrereqs({ node, levels }: { readonly node: CurriculumNode; readonly levels: ChapterLevels }) {
  const requiredClauses = node.prereqs.filter(({ strength }) => strength === "wajib");
  if (requiredClauses.length === 0) return null;
  const clauseTags = requiredClauses.map((clause) => {
    const { any: choices } = clause;
    const choiceNames = choices.map((choiceId) => NODE_BY_ID[choiceId].name).join(CHOICE_SEPARATOR);
    return (
      <span key={choices.join("|")} className={s.need({ met: clauseMet(clause, levels) })}>
        {choiceNames}
      </span>
    );
  });
  return <div className={s.needs()}>{clauseTags}</div>;
}

interface RowProps {
  readonly node: CurriculumNode;
  readonly model: CurriculumModel;
  readonly selectedId: string | null;
  readonly onSelect: (id: string | null) => void;
}

/** The opened chapter's details, under its row. */
function OpenDetail({ node, model, selectedId, onSelect }: RowProps) {
  if (selectedId !== node.id) return null;
  return (
    <div className={s.detail()}>
      <ChapterDetail id={node.id} model={model} onSelect={onSelect} />
    </div>
  );
}

/** One chapter in the list: its name, status, pips and requirements; pressing it opens or closes its details. */
export function TreeListRow(props: RowProps) {
  const { node, model, selectedId, onSelect } = props;
  const { id, name, optional: isOptional } = node;
  const { status: statusById, progress, pathChapters } = model;
  const status = statusById[id];
  const isOpen = selectedId === id;
  const isDimmed = Boolean(pathChapters && !pathChapters.has(id));
  const toggle = () => onSelect(isOpen ? null : id);
  const rowClassName = statusCard({ status, className: s.row({ dimmed: isDimmed, optional: isOptional }) });
  return (
    <div className="space-y-1.5">
      <button type="button" aria-expanded={isOpen} onClick={toggle} className={rowClassName}>
        <div className={s.rowHead()}>
          <span className={s.rowName()}>{name}</span>
          <span className="flex shrink-0 items-center gap-2">
            <span className={statusChip({ status })}>{STATUS_LABEL[status]}</span>
            <MasteryPips level={progress.levels[id]} />
          </span>
        </div>
        <RequiredPrereqs node={node} levels={progress.levels} />
      </button>
      <OpenDetail {...props} />
    </div>
  );
}
