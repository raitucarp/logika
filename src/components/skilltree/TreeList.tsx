"use client";

import React from "react";
import { CURRICULUM_LANES, NODES_BY_PART, catalogPartOf } from "@/lib/curriculum/graph";
import { partClassOf } from "@/lib/skills/skill-classes";
import { UNDERSTOOD_LEVEL } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { abilityLine, partAbilityOf } from "./ability-line";
import { TreeListRow } from "./TreeListRow";
import type { CurriculumModel } from "./useCurriculumModel";
import { treeList as treeListStyles } from "./TreeList.styles";
import type { CurriculumLane, CurriculumNode } from "@/lib/curriculum/graph-types";
import { filter, map } from "lodash-es";

const { paths } = skilltreeCopy;

interface TreeListProps {
  readonly model: CurriculumModel;
  readonly selectedId: string | null;
  readonly onSelect: (id: string | null) => void;
}

type Lane = (typeof CURRICULUM_LANES)[number];

type RealmBlockProps = TreeListProps & { readonly lane: Lane };

/** One realm's block: its name and ability, how many chapters are understood, and a row per chapter. */
function RealmBlock({ lane, model, selectedId, onSelect }: RealmBlockProps) {
  const { part: laneId } = lane;
  const realmNodes = NODES_BY_PART[laneId] ?? [];
  const partClass = partClassOf(laneId, catalogPartOf(laneId)?.realmName ?? laneId);
  const isUnderstoodChapter = ({ id }: CurriculumNode) => model.progress.levels[id] >= UNDERSTOOD_LEVEL;
  const understoodCount = filter(realmNodes, isUnderstoodChapter).length;
  const progressLine = `${understoodCount}/${realmNodes.length} ${paths.progressSuffix}`;
  const renderChapterRow = (node: CurriculumNode) => (
    <TreeListRow key={node.id} node={node} model={model} selectedId={selectedId} onSelect={onSelect} />
  );
  const chapterRows = map(realmNodes, renderChapterRow);
  const partAbility = partAbilityOf(laneId);
  const abilityNote =
    partAbility === undefined ? null : <p className={treeListStyles.partAbility()}>{abilityLine(partAbility)}</p>;
  return (
    <section className={treeListStyles.part()}>
      <header className={treeListStyles.partHeader()}>
        <div>
          <h3 className={treeListStyles.partName()}>{partClass}</h3>
          {abilityNote}
        </div>
        <span className={treeListStyles.partMeta()}>{progressLine}</span>
      </header>
      <div className={treeListStyles.rows()}>{chapterRows}</div>
    </section>
  );
}

type ListBoxProps = React.PropsWithChildren;

const ListBox = ({ children }: ListBoxProps) => <div className={treeListStyles.root()}>{children}</div>;

/** The same tree as a list, one block per realm: the comfortable view on a phone. */
export function TreeList({ model, selectedId, onSelect }: TreeListProps) {
  const renderRealmBlock = (lane: CurriculumLane) => (
    <RealmBlock key={lane.part} lane={lane} model={model} selectedId={selectedId} onSelect={onSelect} />
  );
  const realmBlocks = map(CURRICULUM_LANES, renderRealmBlock);
  return <ListBox>{realmBlocks}</ListBox>;
}
