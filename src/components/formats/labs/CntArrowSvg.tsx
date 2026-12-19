"use client";

import React, { useId, useState } from "react";
import { includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { CntArrow, CntMember } from "@/data/schema/cantor-lab";
import { MAP, dotRadius, mapArrowPath, memberSpots, ovalOf } from "./fnb-map-geometry";
import { cnt } from "./CantorLabs.styles";

interface CntArrowSvgProps {
  readonly a: CntMember[];
  readonly b: CntMember[];
  readonly arrows: CntArrow[];
  readonly aLabel: string;
  readonly bLabel: string;
  /** Members of A with two arrows or more, and members of B hit twice or more: their arrows turn coral. */
  readonly many: string[];
  readonly crowded: string[];
  /** Members of B some arrow reaches. */
  readonly reached: string[];
  readonly picked: string | null;
  /** Fixed arrows (infinite sets): nothing is clickable. */
  readonly isFixed: boolean;
  readonly onPickA: (id: string) => void;
  readonly onPickB: (id: string) => void;
}

const C = {
  ok: "var(--accent-secondary)",
  bad: "var(--accent-primary)",
  gold: "var(--accent-gold)",
  ink: "var(--ink-primary)",
  muted: "var(--ink-muted)",
  line: "var(--border-strong)",
};

const onKeys = (fn: () => void) => (e: React.KeyboardEvent) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  e.preventDefault();
  fn();
};

/** Two ovals A (left) and B (right) with arrows A → B; hovering a clickable dot rings it in gold. */
export function CntArrowSvg({ a, b, arrows, aLabel, bLabel, many, crowded, reached, picked, isFixed, onPickA, onPickB }: CntArrowSvgProps) {
  const uid = useId().replace(/:/g, "");
  const [hover, setHover] = useState<string | null>(null);
  const left = memberSpots(map(a, "id"), "left");
  const right = memberSpots(map(b, "id"), "right");
  const rl = dotRadius(a.length);
  const rr = dotRadius(b.length);

  const dot = ({ id, name }: CntMember, side: "left" | "right") => {
    const p = side === "left" ? left[id] : right[id];
    const r = side === "left" ? rl : rr;
    const key = `${side}:${id}`;
    const click = () => (side === "left" ? onPickA(id) : onPickB(id));
    const isLit = hover === key || picked === id;
    const isBad = side === "left" ? includes(many, id) : includes(crowded, id);
    const fillTone = side === "right" && includes(reached, id) ? "color-mix(in srgb, var(--accent-secondary) 22%, var(--bg-surface))" : "var(--bg-surface)";
    const dotRole = isFixed ? undefined : "button";
    const dotTabIndex = isFixed ? undefined : 0;
    const dotLabel = name || id;
    const dotClassName = isFixed ? "cursor-default" : "cursor-pointer outline-none";
    const clickDot = isFixed ? undefined : click;
    const pressDot = isFixed ? undefined : onKeys(click);
    const hoverDot = () => !isFixed && setHover(key);
    const clearHover = () => setHover(null);
    const haloDash = picked === id ? undefined : "4 3";
    const dotHalo = isLit && !isFixed ? <circle cx={p.x} cy={p.y} r={r + 5} fill="none" stroke={C.gold} strokeWidth={2.4} strokeDasharray={haloDash} /> : null;
    const dotStroke = match({ isBad, isLit })
      .with({ isBad: true }, () => C.bad)
      .with({ isLit: true }, () => C.gold)
      .otherwise(() => C.ok);
    const nameX = side === "left" ? p.x - r - 7 : p.x + r + 7;
    const nameAnchor = side === "left" ? "end" : "start";
    return (
      <g
        key={key}
        role={dotRole}
        tabIndex={dotTabIndex}
        aria-label={dotLabel}
        className={dotClassName}
        onClick={clickDot}
        onKeyDown={pressDot}
        onPointerEnter={hoverDot}
        onPointerLeave={clearHover}
      >
        {dotHalo}
        <circle cx={p.x} cy={p.y} r={r} fill={fillTone} stroke={dotStroke} strokeWidth={2.2} />
        <text x={p.x} y={p.y + 4.5} textAnchor="middle" fontSize={13} fontWeight="700" fill={C.ink}>{id}</text>
        <text x={nameX} y={p.y + 4} textAnchor={nameAnchor} fontSize="12" fontWeight="600" fill={C.muted}>{name}</text>
      </g>
    );
  };

  const arrowHeads = map(["ok", "bad"] as const, (tone) => (
    <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill={C[tone]} />
    </marker>
  ));
  const ovals = map(["left", "right"] as const, (side) => {
    const o = ovalOf(side);
    const ovalLabel = side === "left" ? aLabel : bLabel;
    return (
      <g key={side}>
        <ellipse {...o} fill="var(--bg-elevated)" stroke={C.line} strokeWidth={1.6} />
        <text x={o.cx} y={o.cy - o.ry - 10} textAnchor="middle" fontSize="13" fontWeight="700" fill={C.muted}>{ovalLabel}</text>
      </g>
    );
  });
  const arrowPaths = map(arrows, ({ from, to }) => {
    const p = left[from];
    const q = right[to];
    if (!p || !q) return null;
    const tone = includes(many, from) || includes(crowded, to) ? "bad" : "ok";
    const arrowWidth = tone === "bad" ? 2.8 : 2;
    return <path key={`${from}>${to}`} d={mapArrowPath(p, q, rl, rr)} stroke={C[tone]} strokeWidth={arrowWidth} markerEnd={`url(#${uid}-${tone})`} />;
  });
  const leftDots = map(a, (m) => dot(m, "left"));
  const rightDots = map(b, (m) => dot(m, "right"));
  return (
    <svg viewBox={`0 0 ${MAP.width} ${MAP.height}`} className={cnt.mapSvg()} fill="none">
      <defs>
        {arrowHeads}
      </defs>
      {ovals}
      {arrowPaths}
      {leftDots}
      {rightDots}
    </svg>
  );
}
