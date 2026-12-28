"use client";

import React from "react";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { NODE_BY_ID, type CurriculumNode } from "@/lib/curriculum/graph";
import { clauseMet, type MasteryLevel } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { abilityLine } from "./ability-line";
import { ChapterDetail } from "./ChapterDetail";
import { MasteryPips } from "./MasteryPips";
import type { CurriculumModel } from "./useCurriculumModel";
import { statusCard, statusChip } from "./status.styles";
import { treeList as treeListStyles } from "./TreeList.styles";
import type { PrerequisiteClause } from "@/lib/curriculum/graph-types";
import { ownedCountOf } from "@/lib/skills/skill-tree";
import { filter, map, join } from "lodash-es";
import { flexBox } from "@/components/ui/recipes";

const { status: STATUS_LABEL, skills: SKILLS_COPY } = skilltreeCopy;
const CHOICE_SEPARATOR = " / ";
const ROOT_CLASS_NAME = "space-y-1.5";
const STANDING_CLASS_NAME = flexBox({ className: "shrink-0" });

type ChapterLevels = Record<string, MasteryLevel>;

const isWajib = ({ strength }: PrerequisiteClause) => strength === "wajib";
const createChoiceName = (choiceId: string) => NODE_BY_ID[choiceId].name;

interface RequiredPrereqsProps {
  readonly node: CurriculumNode;
  readonly levels: ChapterLevels;
}

/** The chapters this one requires, each marked met or not; nothing when it requires none. */
function RequiredPrereqs({ node, levels }: RequiredPrereqsProps) {
  const requiredClauses = filter(node.prereqs, isWajib);
  if (requiredClauses.length === 0) return null;
  const renderClauseTag = (clause: PrerequisiteClause) => {
    const { any: choices } = clause;
    const choiceNames = join(map(choices, createChoiceName), CHOICE_SEPARATOR);
    const isMet = clauseMet(clause, levels);
    return (
      <span key={choiceNames} className={treeListStyles.need({ met: isMet })}>
        {choiceNames}
      </span>
    );
  };
  const clauseTags = map(requiredClauses, renderClauseTag);
  return <div className={treeListStyles.needs()}>{clauseTags}</div>;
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
    <div className={treeListStyles.detail()}>
      <ChapterDetail id={node.id} model={model} onSelect={onSelect} />
    </div>
  );
}

type RowHeadProps = Pick<RowProps, "node" | "model">;

/** The chapter's class title, its owned skills, and what it lets the reader do, once the skill files arrive. */
function RowSkills({ node: { id }, model }: RowHeadProps) {
  const chapter = model.skills.chapters?.[id];
  if (!chapter) return null;
  const { owned, total } = ownedCountOf(chapter.skills, model.skills.ownership);
  const skillLine = `${chapter.group.name} · ${owned}/${total} ${SKILLS_COPY.ownedSuffix}`;
  return (
    <>
      <div className={treeListStyles.rowSkills()}>{skillLine}</div>
      <div className={treeListStyles.rowAbility()}>{abilityLine(chapter.group.label)}</div>
    </>
  );
}

/** The chapter's name beside its status and pips. */
function RowHead({ node: { id, name }, model }: RowHeadProps) {
  const status = model.status[id];
  return (
    <div className={treeListStyles.rowHead()}>
      <span className={treeListStyles.rowName()}>{name}</span>
      <span className={STANDING_CLASS_NAME}>
        <span className={statusChip({ status })}>{STATUS_LABEL[status]}</span>
        <MasteryPips level={model.progress.levels[id]} />
      </span>
    </div>
  );
}

type RowBoxProps = React.PropsWithChildren;

const RowBox = ({ children }: RowBoxProps) => <div className={ROOT_CLASS_NAME}>{children}</div>;

interface RowToggleProps extends React.PropsWithChildren {
  readonly isOpen: boolean;
  readonly className: string;
  readonly onToggle: () => void;
}

/** The whole row is the button that opens the chapter's details below it. */
const RowToggle = ({ isOpen, className, onToggle, children }: RowToggleProps) => (
  <button type={BUTTON_TYPE} aria-expanded={isOpen} onClick={onToggle} className={className}>
    {children}
  </button>
);

/** One chapter in the list: its name, status, pips and requirements; pressing it opens or closes its details. */
export function TreeListRow(props: RowProps) {
  const { node, model, selectedId, onSelect } = props;
  const { id, optional: isOptional } = node;
  const { status: statusById, progress, pathChapters } = model;
  const status = statusById[id];
  const isOpen = selectedId === id;
  const isDimmed = Boolean(pathChapters && !pathChapters.has(id));
  const toggle = () => onSelect(isOpen ? null : id);
  const rowClassName = statusCard({
    status,
    className: treeListStyles.row({ dimmed: isDimmed, optional: isOptional }),
  });
  return (
    <RowBox>
      <RowToggle isOpen={isOpen} className={rowClassName} onToggle={toggle}>
        <RowHead node={node} model={model} />
        <RowSkills node={node} model={model} />
        <RequiredPrereqs node={node} levels={progress.levels} />
      </RowToggle>
      <OpenDetail {...props} />
    </RowBox>
  );
}
