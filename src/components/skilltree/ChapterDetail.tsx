"use client";

import React from "react";
import { keyBy } from "lodash-es";
import { PiArrowRightBold } from "react-icons/pi";
import { AppLink } from "@/components/ui/primitives";
import { button } from "@/components/ui/recipes";
import { FORMAT_SEQUENCE, getSectionUrl } from "@/data/catalog";
import { DEPENDENTS, NODE_BY_ID, PUBLISHED_SECTIONS, catalogPartOf, type PrereqClause } from "@/lib/curriculum/graph";
import { clauseMet, topicLevel, type NodeStatus } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import type { CurriculumModel } from "./useCurriculumModel";
import { MasteryPips } from "./TreeNodeButton";
import { statusChip, statusDot } from "./status.styles";
import { chapterDetail as s } from "./ChapterDetail.styles";

const { inspector: t, status: STATUS_LABEL, statusHint, legend } = skilltreeCopy;

const ChapterLink = ({ id, onSelect }: { id: string; onSelect: (id: string) => void }) => (
  <button type="button" className={s.link()} onClick={() => onSelect(id)}>
    {NODE_BY_ID[id].name}
  </button>
);

function ClauseRow({ clause, model, onSelect }: { clause: PrereqClause; model: CurriculumModel; onSelect: (id: string) => void }) {
  const met = clauseMet(clause, model.progress.levels);
  const dotStatus: NodeStatus = met ? "dipahami" : "belum-siap";
  return (
    <li className={s.clause()}>
      <span className={statusDot({ status: dotStatus, className: "mt-1.5" })} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <span className={s.strength({ strength: clause.strength })}>{legend[clause.strength]}</span>
          {clause.any.length > 1 && <span className={s.clauseMeta()}>{t.choicePrefix}</span>}
          {clause.any.map((id, i) => (
            <React.Fragment key={id}>
              {i > 0 && <span className={s.clauseMeta()}>·</span>}
              <ChapterLink id={id} onSelect={onSelect} />
            </React.Fragment>
          ))}
        </div>
        <div className={s.clauseMeta()}>{clause.via === "rujukan" ? t.viaRujukan : t.viaKurasi}</div>
      </div>
    </li>
  );
}

/** Everything about one chapter: status, prerequisites, what it opens, and its topics with progress. */
export function ChapterDetail({ id, model, onSelect }: { id: string; model: CurriculumModel; onSelect: (id: string) => void }) {
  const node = NODE_BY_ID[id];
  const status = model.status[id];
  const published = keyBy(PUBLISHED_SECTIONS[id], "texPath");
  const part = catalogPartOf(node.part);
  const first = PUBLISHED_SECTIONS[id][0];

  return (
    <div className={s.root()}>
      <div>
        <div className={s.realm()}>{part ? `${part.realmName} · ${part.title}` : node.part}</div>
        <h3 className={s.title()}>{node.name}</h3>
        <div className={s.original()}>{node.title}</div>
        <div className="mt-2 flex items-center gap-2">
          <span className={statusChip({ status })}>{STATUS_LABEL[status]}</span>
          <MasteryPips level={model.progress.levels[id]} />
        </div>
        <p className={s.hint({ className: "mt-1.5" })}>{statusHint[status]}</p>
      </div>

      <div>
        <div className={s.sectionHeading()}>{t.requires}</div>
        {node.prereqs.length === 0 ? (
          <p className={s.hint()}>{t.noPrereq}</p>
        ) : (
          <ul className="space-y-1.5">
            {node.prereqs.map((c) => (
              <ClauseRow key={c.any.join("|")} clause={c} model={model} onSelect={onSelect} />
            ))}
          </ul>
        )}
      </div>

      {DEPENDENTS[id].length > 0 && (
        <div>
          <div className={s.sectionHeading()}>{t.unlocks}</div>
          <div className={s.chips()}>
            {DEPENDENTS[id].map((d) => (
              <button key={d} type="button" className={s.chip()} onClick={() => onSelect(d)}>
                {NODE_BY_ID[d].name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className={s.sectionHeading()}>
          {t.topics} · {PUBLISHED_SECTIONS[id].length}/{node.sections.length} {t.published}
        </div>
        <ul className={s.topics()}>
          {node.sections.map((sec) => {
            const live = published[sec.file];
            const done = live ? (model.progress.done[live.id] ?? []).length : 0;
            return live ? (
              <li key={sec.id}>
                <AppLink href={getSectionUrl(live)} className={s.topic({ published: true })}>
                  <span className="truncate">{live.shortTitle || live.title}</span>
                  <span className="flex items-center gap-2">
                    <span className={s.topicMeta()}>{done}/{FORMAT_SEQUENCE.length} {t.formatsSuffix}</span>
                    <MasteryPips level={topicLevel(model.progress.done[live.id])} />
                  </span>
                </AppLink>
              </li>
            ) : (
              <li key={sec.id} className={s.topic()}>
                <span className="truncate">{sec.title}</span>
                <span className={s.topicMeta()}>{t.soon}</span>
              </li>
            );
          })}
        </ul>
      </div>

      {first && (
        <AppLink href={getSectionUrl(first)} className={button({ variant: "primary", size: "sm" })}>
          {t.openChapter} <PiArrowRightBold className="h-3.5 w-3.5" />
        </AppLink>
      )}
    </div>
  );
}
