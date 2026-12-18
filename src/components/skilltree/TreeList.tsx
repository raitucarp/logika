"use client";

import React from "react";
import { CURRICULUM_LANES, NODES_BY_PART, catalogPartOf } from "@/lib/curriculum/graph";
import { UNDERSTOOD_LEVEL } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { TreeListRow } from "./TreeListRow";
import type { CurriculumModel } from "./useCurriculumModel";
import { treeList as s } from "./TreeList.styles";

const { paths } = skilltreeCopy;

interface TreeListProps {
  readonly model: CurriculumModel;
  readonly selectedId: string | null;
  readonly onSelect: (id: string | null) => void;
}

type Lane = (typeof CURRICULUM_LANES)[number];

/** One realm's block: its name, how many of its chapters are understood, and a row per chapter. */
function RealmBlock({ lane, model, selectedId, onSelect }: TreeListProps & { readonly lane: Lane }) {
  const { part: laneId } = lane;
  const realmNodes = NODES_BY_PART[laneId] ?? [];
  const realmName = catalogPartOf(laneId)?.realmName ?? laneId;
  const understoodCount = realmNodes.filter(({ id }) => model.progress.levels[id] >= UNDERSTOOD_LEVEL).length;
  const progressLine = `${understoodCount}/${realmNodes.length} ${paths.progressSuffix}`;
  const chapterRows = realmNodes.map((node) => (
    <TreeListRow key={node.id} node={node} model={model} selectedId={selectedId} onSelect={onSelect} />
  ));
  return (
    <section className={s.part()}>
      <header className={s.partHeader()}>
        <h3 className={s.partName()}>{realmName}</h3>
        <span className={s.partMeta()}>{progressLine}</span>
      </header>
      <div className={s.rows()}>{chapterRows}</div>
    </section>
  );
}

/** The same tree as a list, one block per realm: the comfortable view on a phone. */
export function TreeList({ model, selectedId, onSelect }: TreeListProps) {
  const realmBlocks = CURRICULUM_LANES.map((lane) => (
    <RealmBlock key={lane.part} lane={lane} model={model} selectedId={selectedId} onSelect={onSelect} />
  ));
  return <div className={s.root()}>{realmBlocks}</div>;
}
