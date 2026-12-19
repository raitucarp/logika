"use client";

import React, { useId } from "react";
import { find, includes, map } from "lodash-es";
import type { FnbArrow, FnbMember } from "@/data/schema/function-basics-lab";
import type { MapReport } from "./fnb-function-math";
import { MAP, dotRadius, mapArrowPath, memberSpots, ovalOf } from "./fnb-map-geometry";
import { fnb } from "./FunctionBasicsLabs.styles";

interface FnbMapSvgProps {
  readonly domain: FnbMember[];
  readonly codomain: FnbMember[];
  readonly arrows: FnbArrow[];
  readonly report: MapReport;
  readonly domainLabel: string;
  readonly codomainLabel: string;
  readonly selected?: string | null;
  readonly onDomainClick?: (id: string) => void;
  readonly onCodomainClick?: (id: string) => void;
}

const COLOR = {
  one: "var(--accent-secondary)",
  many: "var(--accent-primary)",
  gold: "var(--accent-gold)",
  ink: "var(--ink-primary)",
  muted: "var(--ink-muted)",
  line: "var(--border-strong)",
};

const keyPress = (fn?: () => void) => (e: React.KeyboardEvent) => {
  if (!fn || (e.key !== "Enter" && e.key !== " ")) return;
  e.preventDefault();
  fn();
};

/** Two ovals with arrows between them: argument → value. Arrows of a split argument turn coral, lonely ones get a gold ring. */
export function FnbMapSvg({ domain, codomain, arrows, report, domainLabel, codomainLabel, selected = null, onDomainClick, onCodomainClick }: FnbMapSvgProps) {
  const uid = useId().replace(/:/g, "");
  const left = memberSpots(map(domain, "id"), "left");
  const right = memberSpots(map(codomain, "id"), "right");
  const rl = dotRadius(domain.length);
  const rr = dotRadius(codomain.length);
  const statusOf = (id: string) => find(report.args, { id })?.status ?? "none";

  const dot = ({ id, name }: FnbMember, side: "left" | "right") => {
    const p = side === "left" ? left[id] : right[id];
    const r = side === "left" ? rl : rr;
    const click = side === "left" ? onDomainClick : onCodomainClick;
    const status = statusOf(id);
    const isInRange = side === "right" && includes(report.range, id);
    const hasRing = side === "left" && status === "none";
    const pickedStroke = selected === id ? COLOR.gold : COLOR.one;
    const domainStroke = status === "many" ? COLOR.many : pickedStroke;
    const codomainStroke = isInRange ? COLOR.one : COLOR.line;
    const stroke = side === "left" ? domainStroke : codomainStroke;
    const nameX = side === "left" ? p.x - r - 7 : p.x + r + 7;
    const dotRole = click ? "button" : undefined;
    const dotTabIndex = click ? 0 : undefined;
    const clickDot = () => click?.(id);
    const pressDot = keyPress(click ? () => click(id) : undefined);
    const ringDash = hasRing ? "4 3" : undefined;
    const dotRing = (selected === id || hasRing) ? <circle cx={p.x} cy={p.y} r={r + 5} fill="none" stroke={COLOR.gold} strokeWidth={2.2} strokeDasharray={ringDash} /> : null;
    const dotFill = isInRange ? "color-mix(in srgb, var(--accent-secondary) 22%, var(--bg-surface))" : "var(--bg-surface)";
    const dotFontSize = r > 12 ? 13 : 12;
    const nameAnchor = side === "left" ? "end" : "start";
    return (
      <g
        key={`${side}-${id}`}
        role={dotRole}
        tabIndex={dotTabIndex}
        aria-label={name}
        className={fnb.node({ readOnly: !click })}
        onClick={clickDot}
        onKeyDown={pressDot}
      >
        {dotRing}
        <circle cx={p.x} cy={p.y} r={r} fill={dotFill} stroke={stroke} strokeWidth={2.2} />
        <text x={p.x} y={p.y + 4.5} textAnchor="middle" fontSize={dotFontSize} fontWeight="700" fill={COLOR.ink}>{id}</text>
        <text x={nameX} y={p.y + 4} textAnchor={nameAnchor} fontSize="12" fontWeight="600" fill={COLOR.muted}>{name}</text>
      </g>
    );
  };

  const arrowHeads = map(["one", "many"] as const, (tone) => (
    <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill={COLOR[tone]} />
    </marker>
  ));
  const ovals = map(["left", "right"] as const, (side) => {
    const o = ovalOf(side);
    const ovalLabel = side === "left" ? domainLabel : codomainLabel;
    return (
      <g key={side}>
        <ellipse {...o} fill="var(--bg-elevated)" stroke={COLOR.line} strokeWidth={1.6} />
        <text x={o.cx} y={o.cy - o.ry - 10} textAnchor="middle" fontSize="12" fontWeight="700" fill={COLOR.muted}>
          {ovalLabel}
        </text>
      </g>
    );
  });
  const arrowPaths = map(arrows, ({ from, to }) => {
    const p = left[from];
    const q = right[to];
    if (!p || !q) return null;
    const tone = statusOf(from) === "many" ? "many" : "one";
    const arrowWidth = tone === "many" ? 2.8 : 2;
    return (
      <path key={`${from}>${to}`} d={mapArrowPath(p, q, rl, rr)} stroke={COLOR[tone]} strokeWidth={arrowWidth} markerEnd={`url(#${uid}-${tone})`} />
    );
  });
  const domainDots = map(domain, (m) => dot(m, "left"));
  const codomainDots = map(codomain, (m) => dot(m, "right"));
  return (
    <svg viewBox={`0 0 ${MAP.width} ${MAP.height}`} className={fnb.mapSvg()} fill="none">
      <defs>
        {arrowHeads}
      </defs>
      {ovals}
      {arrowPaths}
      {domainDots}
      {codomainDots}
    </svg>
  );
}
