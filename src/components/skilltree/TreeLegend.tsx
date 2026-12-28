"use client";

import React from "react";
import { IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { NODE_STATUSES, type NodeStatus } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { statusDot } from "./status.styles";
import { map } from "lodash-es";
import { flexBox } from "@/components/ui/recipes";

type Status = "siap" | "belum-terbit" | "belum-siap" | "jalan-pintas" | "dijejak" | "dipahami" | "dikuasai";

const { status: STATUS_LABEL, legend } = skilltreeCopy;
const CLASS_NAMES = {
  root: "flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-soft",
  entry: flexBox({ display: "inlineFlex", gap: "1.5" }),
  count: "text-ink-muted",
  choiceMark: "h-2.5 w-2.5 rotate-45 border-2 border-ink-muted",
  optionalMark: "h-3 w-5 rounded border-2 border-dotted border-ink-muted",
} as const;

/** A short sample of an edge: solid for a required prerequisite, dashed for a suggested one. */
const SAMPLE_CANVAS = { width: "26", height: "8", className: "shrink-0" } as const;
const SAMPLE_LINE = { x1: "1", y1: "4", x2: "25", y2: "4", strokeWidth: "2", className: "stroke-ink-muted" } as const;
const SUGGESTED_DASH = "5 4";

interface EdgeSampleProps {
  readonly dash?: string;
}

const EdgeSample = ({ dash }: EdgeSampleProps) => (
  <svg {...SAMPLE_CANVAS} aria-hidden={IS_HIDDEN_FROM_READERS}>
    <line {...SAMPLE_LINE} strokeDasharray={dash} />
  </svg>
);

interface MarkSampleProps {
  readonly className: string;
}

/** The gem of a choice, or the dotted frame of an optional chapter. */
const MarkSample = ({ className }: MarkSampleProps) => (
  <span className={className} aria-hidden={IS_HIDDEN_FROM_READERS} />
);

interface LegendEntryProps {
  readonly mark: React.ReactNode;
  readonly children: React.ReactNode;
}

const LegendEntry = ({ mark, children }: LegendEntryProps) => (
  <span className={CLASS_NAMES.entry}>
    {mark} {children}
  </span>
);

type StatusCounts = Partial<Record<NodeStatus, number>>;

interface StatusEntryProps {
  readonly status: NodeStatus;
  readonly counts: StatusCounts;
}

function StatusEntry({ status, counts }: StatusEntryProps) {
  const countLine = `(${counts[status] ?? 0})`;
  return (
    <span className={CLASS_NAMES.entry}>
      <span className={statusDot({ status })} />
      {STATUS_LABEL[status]} <span className={CLASS_NAMES.count}>{countLine}</span>
    </span>
  );
}

const requiredMark = <EdgeSample />;
const suggestedMark = <EdgeSample dash={SUGGESTED_DASH} />;
const choiceMark = <MarkSample className={CLASS_NAMES.choiceMark} />;
const optionalMark = <MarkSample className={CLASS_NAMES.optionalMark} />;

interface TreeLegendProps {
  readonly counts: StatusCounts;
}

type LegendBoxProps = React.PropsWithChildren;

const LegendBox = ({ children }: LegendBoxProps) => <div className={CLASS_NAMES.root}>{children}</div>;

/** What the colours and lines mean, with how many chapters sit in each status. */
export function TreeLegend({ counts }: TreeLegendProps) {
  const renderStatusEntry = (status: Status) => <StatusEntry key={status} status={status} counts={counts} />;
  const statusEntries = map(NODE_STATUSES, renderStatusEntry);
  return (
    <LegendBox>
      {statusEntries}
      <LegendEntry mark={requiredMark}>{legend.wajib}</LegendEntry>
      <LegendEntry mark={suggestedMark}>{legend.saran}</LegendEntry>
      <LegendEntry mark={choiceMark}>{legend.pilihan}</LegendEntry>
      <LegendEntry mark={optionalMark}>{legend.opsional}</LegendEntry>
    </LegendBox>
  );
}
