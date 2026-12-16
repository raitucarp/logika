"use client";

import React from "react";
import { CURRICULUM_LANES, NODES_BY_PART, NODE_BY_ID, catalogPartOf } from "@/lib/curriculum/graph";
import { clauseMet } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { ChapterDetail } from "./ChapterDetail";
import { MasteryPips } from "./TreeNodeButton";
import type { CurriculumModel } from "./useCurriculumModel";
import { statusCard, statusChip } from "./status.styles";
import { treeList as s } from "./TreeList.styles";

const { status: STATUS_LABEL, paths } = skilltreeCopy;

/** The same tree as a list, one block per realm: the comfortable view on a phone. */
export function TreeList({
  model,
  selectedId,
  onSelect,
}: {
  model: CurriculumModel;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <div className={s.root()}>
      {CURRICULUM_LANES.map((lane) => {
        const nodes = NODES_BY_PART[lane.part] ?? [];
        const part = catalogPartOf(lane.part);
        const understood = nodes.filter((n) => model.progress.levels[n.id] >= 2).length;
        return (
          <section key={lane.part} className={s.part()}>
            <header className={s.partHeader()}>
              <h3 className={s.partName()}>{part?.realmName ?? lane.part}</h3>
              <span className={s.partMeta()}>
                {understood}/{nodes.length} {paths.progressSuffix}
              </span>
            </header>
            <div className={s.rows()}>
              {nodes.map((n) => {
                const status = model.status[n.id];
                const open = selectedId === n.id;
                const dimmed = Boolean(model.pathChapters && !model.pathChapters.has(n.id));
                return (
                  <div key={n.id} className="space-y-1.5">
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => onSelect(open ? null : n.id)}
                      className={statusCard({ status, className: s.row({ dimmed, optional: n.optional }) })}
                    >
                      <div className={s.rowHead()}>
                        <span className={s.rowName()}>{n.name}</span>
                        <span className="flex shrink-0 items-center gap-2">
                          <span className={statusChip({ status })}>{STATUS_LABEL[status]}</span>
                          <MasteryPips level={model.progress.levels[n.id]} />
                        </span>
                      </div>
                      {n.prereqs.some((c) => c.strength === "wajib") && (
                        <div className={s.needs()}>
                          {n.prereqs
                            .filter((c) => c.strength === "wajib")
                            .map((c) => (
                              <span key={c.any.join("|")} className={s.need({ met: clauseMet(c, model.progress.levels) })}>
                                {c.any.map((id) => NODE_BY_ID[id].name).join(" / ")}
                              </span>
                            ))}
                        </div>
                      )}
                    </button>
                    {open && (
                      <div className={s.detail()}>
                        <ChapterDetail id={n.id} model={model} onSelect={onSelect} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
