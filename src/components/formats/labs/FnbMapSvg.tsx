"use client";

import React, { useId } from "react";
import { find, includes, map } from "lodash-es";
import type { FnbArrow, FnbMember } from "@/data/schema/function-basics-lab";
import type { MapReport } from "./fnb-function-math";
import { MAP, dotRadius, mapArrowPath, memberSpots, ovalOf } from "./fnb-map-geometry";
import { fnb } from "./FunctionBasicsLabs.styles";

interface FnbMapSvgProps {
  domain: FnbMember[];
  codomain: FnbMember[];
  arrows: FnbArrow[];
  report: MapReport;
  domainLabel: string;
  codomainLabel: string;
  selected?: string | null;
  onDomainClick?: (id: string) => void;
  onCodomainClick?: (id: string) => void;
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

  const dot = (m: FnbMember, side: "left" | "right") => {
    const p = side === "left" ? left[m.id] : right[m.id];
    const r = side === "left" ? rl : rr;
    const click = side === "left" ? onDomainClick : onCodomainClick;
    const status = statusOf(m.id);
    const inRange = side === "right" && includes(report.range, m.id);
    const ring = side === "left" && status === "none";
    const stroke = side === "left" ? (status === "many" ? COLOR.many : selected === m.id ? COLOR.gold : COLOR.one) : inRange ? COLOR.one : COLOR.line;
    const nameX = side === "left" ? p.x - r - 7 : p.x + r + 7;
    return (
      <g
        key={`${side}-${m.id}`}
        role={click ? "button" : undefined}
        tabIndex={click ? 0 : undefined}
        aria-label={m.name}
        className={fnb.node({ readOnly: !click })}
        onClick={() => click?.(m.id)}
        onKeyDown={keyPress(click ? () => click(m.id) : undefined)}
      >
        {(selected === m.id || ring) && (
          <circle cx={p.x} cy={p.y} r={r + 5} fill="none" stroke={COLOR.gold} strokeWidth={2.2} strokeDasharray={ring ? "4 3" : undefined} />
        )}
        <circle cx={p.x} cy={p.y} r={r} fill={inRange ? "color-mix(in srgb, var(--accent-secondary) 22%, var(--bg-surface))" : "var(--bg-surface)"} stroke={stroke} strokeWidth={2.2} />
        <text x={p.x} y={p.y + 4.5} textAnchor="middle" fontSize={r > 12 ? 13 : 12} fontWeight="700" fill={COLOR.ink}>{m.id}</text>
        <text x={nameX} y={p.y + 4} textAnchor={side === "left" ? "end" : "start"} fontSize="12" fontWeight="600" fill={COLOR.muted}>{m.name}</text>
      </g>
    );
  };

  return (
    <svg viewBox={`0 0 ${MAP.width} ${MAP.height}`} className={fnb.mapSvg()} fill="none">
      <defs>
        {map(["one", "many"] as const, (tone) => (
          <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={COLOR[tone]} />
          </marker>
        ))}
      </defs>
      {map(["left", "right"] as const, (side) => {
        const o = ovalOf(side);
        return (
          <g key={side}>
            <ellipse {...o} fill="var(--bg-elevated)" stroke={COLOR.line} strokeWidth={1.6} />
            <text x={o.cx} y={o.cy - o.ry - 10} textAnchor="middle" fontSize="12" fontWeight="700" fill={COLOR.muted}>
              {side === "left" ? domainLabel : codomainLabel}
            </text>
          </g>
        );
      })}
      {map(arrows, (a) => {
        const p = left[a.from];
        const q = right[a.to];
        if (!p || !q) return null;
        const tone = statusOf(a.from) === "many" ? "many" : "one";
        return (
          <path key={`${a.from}>${a.to}`} d={mapArrowPath(p, q, rl, rr)} stroke={COLOR[tone]} strokeWidth={tone === "many" ? 2.8 : 2} markerEnd={`url(#${uid}-${tone})`} />
        );
      })}
      {map(domain, (m) => dot(m, "left"))}
      {map(codomain, (m) => dot(m, "right"))}
    </svg>
  );
}
