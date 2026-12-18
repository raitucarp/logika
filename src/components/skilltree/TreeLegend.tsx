"use client";

import React from "react";
import { NODE_STATUSES, type NodeStatus } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { statusDot } from "./status.styles";

const { status: STATUS_LABEL, legend } = skilltreeCopy;
const DASH_PATTERN = "5 4";

const Line = ({ isDashed = false }: { readonly isDashed?: boolean }) => {
  const dashArray = isDashed ? DASH_PATTERN : undefined;
  return (
    <svg width="26" height="8" aria-hidden className="shrink-0">
      <line x1="1" y1="4" x2="25" y2="4" className="stroke-ink-muted" strokeWidth="2" strokeDasharray={dashArray} />
    </svg>
  );
};

type StatusCounts = Partial<Record<NodeStatus, number>>;

function StatusEntry({ status, counts }: { readonly status: NodeStatus; readonly counts: StatusCounts }) {
  const countLine = `(${counts[status] ?? 0})`;
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={statusDot({ status })} />
      {STATUS_LABEL[status]} <span className="text-ink-muted">{countLine}</span>
    </span>
  );
}

/** What the colours and lines mean, with how many chapters sit in each status. */
export function TreeLegend({ counts }: { readonly counts: StatusCounts }) {
  const statusEntries = NODE_STATUSES.map((status) => <StatusEntry key={status} status={status} counts={counts} />);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-soft">
      {statusEntries}
      <span className="inline-flex items-center gap-1.5">
        <Line /> {legend.wajib}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Line isDashed /> {legend.saran}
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
