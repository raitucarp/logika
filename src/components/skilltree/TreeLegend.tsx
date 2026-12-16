"use client";

import React from "react";
import type { NodeStatus } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { statusDot } from "./status.styles";

const { status: STATUS_LABEL, legend } = skilltreeCopy;
const STATUSES = Object.keys(STATUS_LABEL) as NodeStatus[];

const Line = ({ dashed }: { dashed?: boolean }) => (
  <svg width="26" height="8" aria-hidden className="shrink-0">
    <line x1="1" y1="4" x2="25" y2="4" className="stroke-ink-muted" strokeWidth="2" strokeDasharray={dashed ? "5 4" : undefined} />
  </svg>
);

/** What the colours and lines mean, with how many chapters sit in each status. */
export function TreeLegend({ counts }: { counts: Partial<Record<NodeStatus, number>> }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-soft">
      {STATUSES.map((st) => (
        <span key={st} className="inline-flex items-center gap-1.5">
          <span className={statusDot({ status: st })} />
          {STATUS_LABEL[st]} <span className="text-ink-muted">({counts[st] ?? 0})</span>
        </span>
      ))}
      <span className="inline-flex items-center gap-1.5">
        <Line /> {legend.wajib}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Line dashed /> {legend.saran}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rotate-45 border-2 border-ink-muted" aria-hidden /> {legend.pilihan}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-3 w-5 rounded border-2 border-dotted border-ink-muted" aria-hidden /> {legend.opsional}
      </span>
    </div>
  );
}
