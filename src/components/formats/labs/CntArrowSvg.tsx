"use client";

import React, { useId, useState } from "react";
import { includes, map } from "lodash-es";
import type { CntArrow, CntMember } from "@/data/schema/cantor-lab";
import { MAP, dotRadius, mapArrowPath, memberSpots, ovalOf } from "./fnb-map-geometry";
import { cnt } from "./CantorLabs.styles";

interface CntArrowSvgProps {
  a: CntMember[];
  b: CntMember[];
  arrows: CntArrow[];
  aLabel: string;
  bLabel: string;
  /** Members of A with two arrows or more, and members of B hit twice or more: their arrows turn coral. */
  many: string[];
  crowded: string[];
  /** Members of B some arrow reaches. */
  reached: string[];
  picked: string | null;
  /** Fixed arrows (infinite sets): nothing is clickable. */
  fixed: boolean;
  onPickA: (id: string) => void;
  onPickB: (id: string) => void;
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
export function CntArrowSvg({ a, b, arrows, aLabel, bLabel, many, crowded, reached, picked, fixed, onPickA, onPickB }: CntArrowSvgProps) {
  const uid = useId().replace(/:/g, "");
  const [hover, setHover] = useState<string | null>(null);
  const left = memberSpots(map(a, "id"), "left");
  const right = memberSpots(map(b, "id"), "right");
  const rl = dotRadius(a.length);
  const rr = dotRadius(b.length);

  const dot = (m: CntMember, side: "left" | "right") => {
    const p = side === "left" ? left[m.id] : right[m.id];
    const r = side === "left" ? rl : rr;
    const key = `${side}:${m.id}`;
    const click = () => (side === "left" ? onPickA(m.id) : onPickB(m.id));
    const lit = hover === key || picked === m.id;
    const bad = side === "left" ? includes(many, m.id) : includes(crowded, m.id);
    const fillTone = side === "right" && includes(reached, m.id) ? "color-mix(in srgb, var(--accent-secondary) 22%, var(--bg-surface))" : "var(--bg-surface)";
    return (
      <g
        key={key}
        role={fixed ? undefined : "button"}
        tabIndex={fixed ? undefined : 0}
        aria-label={m.name || m.id}
        className={fixed ? "cursor-default" : "cursor-pointer outline-none"}
        onClick={fixed ? undefined : click}
        onKeyDown={fixed ? undefined : onKeys(click)}
        onPointerEnter={() => !fixed && setHover(key)}
        onPointerLeave={() => setHover(null)}
      >
        {lit && !fixed && <circle cx={p.x} cy={p.y} r={r + 5} fill="none" stroke={C.gold} strokeWidth={2.4} strokeDasharray={picked === m.id ? undefined : "4 3"} />}
        <circle cx={p.x} cy={p.y} r={r} fill={fillTone} stroke={bad ? C.bad : lit ? C.gold : C.ok} strokeWidth={2.2} />
        <text x={p.x} y={p.y + 4.5} textAnchor="middle" fontSize={13} fontWeight="700" fill={C.ink}>{m.id}</text>
        <text x={side === "left" ? p.x - r - 7 : p.x + r + 7} y={p.y + 4} textAnchor={side === "left" ? "end" : "start"} fontSize="12" fontWeight="600" fill={C.muted}>{m.name}</text>
      </g>
    );
  };

  return (
    <svg viewBox={`0 0 ${MAP.width} ${MAP.height}`} className={cnt.mapSvg()} fill="none">
      <defs>
        {map(["ok", "bad"] as const, (tone) => (
          <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={C[tone]} />
          </marker>
        ))}
      </defs>
      {map(["left", "right"] as const, (side) => {
        const o = ovalOf(side);
        return (
          <g key={side}>
            <ellipse {...o} fill="var(--bg-elevated)" stroke={C.line} strokeWidth={1.6} />
            <text x={o.cx} y={o.cy - o.ry - 10} textAnchor="middle" fontSize="13" fontWeight="700" fill={C.muted}>{side === "left" ? aLabel : bLabel}</text>
          </g>
        );
      })}
      {map(arrows, (r) => {
        const p = left[r.from];
        const q = right[r.to];
        if (!p || !q) return null;
        const tone = includes(many, r.from) || includes(crowded, r.to) ? "bad" : "ok";
        return <path key={`${r.from}>${r.to}`} d={mapArrowPath(p, q, rl, rr)} stroke={C[tone]} strokeWidth={tone === "bad" ? 2.8 : 2} markerEnd={`url(#${uid}-${tone})`} />;
      })}
      {map(a, (m) => dot(m, "left"))}
      {map(b, (m) => dot(m, "right"))}
    </svg>
  );
}
