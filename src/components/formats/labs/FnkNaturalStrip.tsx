"use client";

import React, { useId } from "react";
import { includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { NatValue, NatWindow } from "./fnk-nat-math";
import { fnk } from "./FunctionKindsLabs.styles";

interface FnkNaturalStripProps {
  readonly win: NatWindow;
  readonly inputsLabel: string;
  readonly valuesLabel: string;
  readonly picked: number | null;
  readonly onPick: (y: number) => void;
}

const TOP = 58;
const BOTTOM = 196;
const R = 15;
const STEP = 54;
const xAt = (n: number) => 120 + n * STEP;

const valueStroke = ({ status, inWindow }: NatValue) =>
  match(status)
    .with("miss", () => "var(--accent-primary)")
    .otherwise(() => (inWindow.length > 1 ? "var(--accent-gold)" : "var(--accent-secondary)"));

/** Arguments 0 … n − 1 on top, values 0 … n − 1 below, an arrow from each x to f(x). */
export function FnkNaturalStrip({ win, inputsLabel, valuesLabel, picked, onPick }: FnkNaturalStripProps) {
  const uid = useId().replace(/:/g, "");
  const n = win.values.length;
  const width = xAt(n - 1) + 70;
  const into = picked === null ? [] : win.values[picked]?.inWindow ?? [];

  const arrowHeads = map(["idle", "pick"], (tone) => {
    const headFill = tone === "pick" ? "var(--accent-gold)" : "var(--ink-secondary)";
    return (
      <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill={headFill} />
      </marker>
    );
  });
  const arrowPaths = map(win.arrows, ({ x, isInside, y }) => {
    const isHot = includes(into, x);
    const tone = isHot ? "pick" : "idle";
    const stroke = isHot ? "var(--accent-gold)" : "var(--ink-secondary)";
    const end = isInside ? { x: xAt(y), y: BOTTOM - R - 5 } : { x: width - 10, y: BOTTOM - 46 };
    const arrowWidth = isHot ? 3 : 1.8;
    const arrowDash = isInside ? undefined : "5 4";
    const outsideLabel = !isInside ? <text x={width - 12} y={BOTTOM - 54} textAnchor="end" fontSize="12" fill="var(--ink-muted)">{y}</text> : null;
    return (
      <g key={x}>
        <path d={`M${xAt(x)} ${TOP + R + 2} L${end.x} ${end.y}`} stroke={stroke} strokeWidth={arrowWidth} strokeDasharray={arrowDash} markerEnd={`url(#${uid}-${tone})`} />
        {outsideLabel}
      </g>
    );
  });
  const argumentNodes = map(win.arrows, ({ x }) => (
    <g key={x}>
      <circle cx={xAt(x)} cy={TOP} r={R} fill="var(--bg-surface)" stroke="var(--accent-secondary)" strokeWidth={2.2} />
      <text x={xAt(x)} y={TOP + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--ink-primary)">{x}</text>
    </g>
  ));
  const valueNodes = map(win.values, (v) => {
    const pickValue = () => onPick(v.y);
    const pressValue = (e: React.KeyboardEvent<SVGGElement>) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(v.y); } };
    const haloFill = picked === v.y ? "var(--accent-gold)" : "transparent";
    const valueFill = v.inWindow.length > 1 ? "color-mix(in srgb, var(--accent-gold) 35%, var(--bg-surface))" : "var(--bg-surface)";
    const valueDash = v.status === "outside" || v.status === "miss" ? "4 3" : undefined;
    return (
      <g key={v.y} role="button" tabIndex={0} aria-label={String(v.y)} className={fnk.node()} onClick={pickValue} onKeyDown={pressValue}>
        <circle cx={xAt(v.y)} cy={BOTTOM} r={R + 6} fill={haloFill} opacity={0.3} />
        <circle
          cx={xAt(v.y)}
          cy={BOTTOM}
          r={R}
          fill={valueFill}
          stroke={valueStroke(v)}
          strokeWidth={2.4}
          strokeDasharray={valueDash}
        />
        <text x={xAt(v.y)} y={BOTTOM + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--ink-primary)">{v.y}</text>
      </g>
    );
  });
  return (
    <div className={fnk.stripScroll()}>
      <svg viewBox={`0 0 ${width} 250`} className={fnk.stripSvg()} fill="none">
        <defs>
          {arrowHeads}
        </defs>
        <text x={14} y={TOP + 5} fontSize="13" fontWeight="700" fill="var(--accent-secondary)">{inputsLabel}</text>
        <text x={14} y={BOTTOM + 5} fontSize="13" fontWeight="700" fill="var(--accent-gold)">{valuesLabel}</text>

        {arrowPaths}

        {argumentNodes}

        {valueNodes}
      </svg>
    </div>
  );
}
