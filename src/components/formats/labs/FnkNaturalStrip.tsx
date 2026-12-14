"use client";

import React, { useId } from "react";
import { includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { NatValue, NatWindow } from "./fnk-nat-math";
import { fnk } from "./FunctionKindsLabs.styles";

interface FnkNaturalStripProps {
  win: NatWindow;
  inputsLabel: string;
  valuesLabel: string;
  picked: number | null;
  onPick: (y: number) => void;
}

const TOP = 58;
const BOTTOM = 196;
const R = 15;
const STEP = 54;
const xAt = (n: number) => 120 + n * STEP;

const valueStroke = (v: NatValue) =>
  match(v.status)
    .with("miss", () => "var(--accent-primary)")
    .otherwise(() => (v.inWindow.length > 1 ? "var(--accent-gold)" : "var(--accent-secondary)"));

/** Arguments 0 … n − 1 on top, values 0 … n − 1 below, an arrow from each x to f(x). */
export function FnkNaturalStrip({ win, inputsLabel, valuesLabel, picked, onPick }: FnkNaturalStripProps) {
  const uid = useId().replace(/:/g, "");
  const n = win.values.length;
  const width = xAt(n - 1) + 70;
  const into = picked === null ? [] : win.values[picked]?.inWindow ?? [];

  return (
    <div className={fnk.stripScroll()}>
      <svg viewBox={`0 0 ${width} 250`} className={fnk.stripSvg()} fill="none">
        <defs>
          {map(["idle", "pick"], (tone) => (
            <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill={tone === "pick" ? "var(--accent-gold)" : "var(--ink-secondary)"} />
            </marker>
          ))}
        </defs>
        <text x={14} y={TOP + 5} fontSize="13" fontWeight="700" fill="var(--accent-secondary)">{inputsLabel}</text>
        <text x={14} y={BOTTOM + 5} fontSize="13" fontWeight="700" fill="var(--accent-gold)">{valuesLabel}</text>

        {map(win.arrows, (a) => {
          const hot = includes(into, a.x);
          const tone = hot ? "pick" : "idle";
          const stroke = hot ? "var(--accent-gold)" : "var(--ink-secondary)";
          const end = a.inside ? { x: xAt(a.y), y: BOTTOM - R - 5 } : { x: width - 10, y: BOTTOM - 46 };
          return (
            <g key={a.x}>
              <path d={`M${xAt(a.x)} ${TOP + R + 2} L${end.x} ${end.y}`} stroke={stroke} strokeWidth={hot ? 3 : 1.8} strokeDasharray={a.inside ? undefined : "5 4"} markerEnd={`url(#${uid}-${tone})`} />
              {!a.inside && <text x={width - 12} y={BOTTOM - 54} textAnchor="end" fontSize="12" fill="var(--ink-muted)">{a.y}</text>}
            </g>
          );
        })}

        {map(win.arrows, (a) => (
          <g key={a.x}>
            <circle cx={xAt(a.x)} cy={TOP} r={R} fill="var(--bg-surface)" stroke="var(--accent-secondary)" strokeWidth={2.2} />
            <text x={xAt(a.x)} y={TOP + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--ink-primary)">{a.x}</text>
          </g>
        ))}

        {map(win.values, (v) => (
          <g key={v.y} role="button" tabIndex={0} aria-label={String(v.y)} className={fnk.node()} onClick={() => onPick(v.y)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(v.y); } }}>
            <circle cx={xAt(v.y)} cy={BOTTOM} r={R + 6} fill={picked === v.y ? "var(--accent-gold)" : "transparent"} opacity={0.3} />
            <circle
              cx={xAt(v.y)}
              cy={BOTTOM}
              r={R}
              fill={v.inWindow.length > 1 ? "color-mix(in srgb, var(--accent-gold) 35%, var(--bg-surface))" : "var(--bg-surface)"}
              stroke={valueStroke(v)}
              strokeWidth={2.4}
              strokeDasharray={v.status === "outside" || v.status === "miss" ? "4 3" : undefined}
            />
            <text x={xAt(v.y)} y={BOTTOM + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--ink-primary)">{v.y}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
