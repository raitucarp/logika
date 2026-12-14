"use client";

import React, { useId } from "react";
import { find, findIndex, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { PtlMember, PtlSignal } from "@/data/schema/partial-lab";
import type { BookReading, Entry, SignalStatus } from "./ptl-book-math";

interface PtlArrowDiagramProps {
  signals: PtlSignal[];
  replies: PtlMember[];
  entries: Entry[];
  reading: BookReading;
  domainName: string;
  codomainName: string;
  definedMark: string;
  undefinedMark: string;
  /** Replies lit in gold (e.g. the range). */
  litY?: string[];
}

const W = 300;
const LEFT = 86;
const RIGHT = 222;
const TOP = 46;
const GAP = 38;
const INK = "var(--ink-secondary)";
const RED = "var(--accent-primary)";
const GOLD = "var(--accent-gold)";
const TEAL = "var(--accent-secondary)";
const MUTED = "var(--ink-muted)";

const ringOf = (status: SignalStatus) =>
  match(status)
    .with("defined", () => ({ stroke: GOLD, width: 3.2, dash: undefined, opacity: 1 }))
    .with("clash", () => ({ stroke: RED, width: 3.2, dash: undefined, opacity: 1 }))
    .otherwise(() => ({ stroke: MUTED, width: 1.6, dash: "3 3", opacity: 0.55 }));

/** Signals on the left in their lantern colours (dom f ringed in gold, dark ones dashed with ↑), replies on the right. */
export function PtlArrowDiagram({ signals, replies, entries, reading, domainName, codomainName, definedMark, undefinedMark, litY = [] }: PtlArrowDiagramProps) {
  const uid = useId().replace(/:/g, "");
  const rows = Math.max(signals.length, replies.length);
  const h = TOP + rows * GAP + 12;
  const yAt = (count: number, idx: number) => TOP + (rows - count) * (GAP / 2) + idx * GAP + GAP / 2;
  const leftY = (x: string) => yAt(signals.length, findIndex(signals, { id: x }));
  const rightY = (y: string) => yAt(replies.length, findIndex(replies, { id: y }));
  const statusOf = (x: string): SignalStatus => find(reading.rows, { x })?.status ?? "undefined";

  return (
    <svg viewBox={`0 0 ${W} ${h}`} className="h-auto w-full select-none" fill="none">
      <defs>
        {map([{ id: "ok", color: TEAL }, { id: "clash", color: RED }], (m) => (
          <marker key={m.id} id={`${uid}-${m.id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={m.color} />
          </marker>
        ))}
      </defs>
      <ellipse cx={LEFT} cy={TOP + (rows * GAP) / 2} rx={34} ry={(rows * GAP) / 2 + 8} stroke={INK} strokeWidth="1.4" />
      <ellipse cx={RIGHT} cy={TOP + (rows * GAP) / 2} rx={34} ry={(rows * GAP) / 2 + 8} stroke={INK} strokeWidth="1.4" />
      <text x={LEFT} y={22} textAnchor="middle" fontSize="15" fontStyle="italic" fill="var(--ink-primary)">{domainName}</text>
      <text x={RIGHT} y={22} textAnchor="middle" fontSize="15" fontStyle="italic" fill="var(--ink-primary)">{codomainName}</text>
      {map(entries, (e) => {
        const [y1, y2] = [leftY(e.x), rightY(e.y)];
        const clash = statusOf(e.x) === "clash";
        return (
          <path
            key={`a-${e.x}-${e.y}`}
            d={`M${LEFT + 15} ${y1} C${LEFT + 66} ${y1} ${RIGHT - 66} ${y2} ${RIGHT - 18} ${y2}`}
            stroke={clash ? RED : TEAL}
            strokeWidth={2.4}
            strokeDasharray={clash ? "5 3" : undefined}
            markerEnd={`url(#${uid}-${clash ? "clash" : "ok"})`}
          />
        );
      })}
      {map(signals, (m, i) => {
        const cy = yAt(signals.length, i);
        const status = statusOf(m.id);
        const ring = ringOf(status);
        const mark = match(status)
          .with("defined", () => definedMark)
          .with("undefined", () => undefinedMark)
          .otherwise(() => "");
        return (
          <g key={`s-${m.id}`}>
            <circle cx={LEFT} cy={cy} r={13} fill={m.color} stroke={ring.stroke} strokeWidth={ring.width} strokeDasharray={ring.dash} opacity={ring.opacity} />
            <text x={LEFT} y={cy + 4.5} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#111827">{m.id}</text>
            <text x={LEFT - 48} y={cy + 5} textAnchor="middle" fontSize="16" fontWeight="bold" fill={status === "defined" ? GOLD : MUTED}>{mark}</text>
          </g>
        );
      })}
      {map(replies, (r, i) => {
        const cy = yAt(replies.length, i);
        const lit = includes(litY, r.id);
        return (
          <g key={`r-${r.id}`}>
            <circle cx={RIGHT} cy={cy} r={13} fill={lit ? GOLD : "var(--bg-surface)"} stroke={lit ? GOLD : INK} strokeWidth={lit ? 2.6 : 1.4} />
            <text x={RIGHT} y={cy + 4.5} textAnchor="middle" fontSize="13" fontWeight="bold" fill={lit ? "#111827" : "var(--ink-primary)"}>{r.id}</text>
          </g>
        );
      })}
    </svg>
  );
}
