"use client";

import React, { useId, useState } from "react";
import { includes, map } from "lodash-es";
import type { CntArrow, CntMember } from "@/data/schema/cantor-lab";
import { dotRadius, mapArrowPath, memberSpots, ovalOf } from "./fnb-map-geometry";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { C, CNT_ARROW_SVG, MemberDot } from "./CntArrowSvg-parts";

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

/** Two ovals A (left) and B (right) with arrows A → B; hovering a clickable dot rings it in gold. */
export function CntArrowSvg({ a, b, arrows, aLabel, bLabel, many, crowded, reached, picked, isFixed, onPickA, onPickB }: CntArrowSvgProps) {
  const uid = useId().replace(/:/g, "");
  const [hover, setHover] = useState<string | null>(null);
  const left = memberSpots(map(a, "id"), "left");
  const right = memberSpots(map(b, "id"), "right");
  const rl = dotRadius(a.length);
  const rr = dotRadius(b.length);

  const arrowHeads = map(["ok", "bad"] as const, (tone) => {
    const headId = `${uid}-${tone}`;
    return <ArrowheadMarker key={tone} id={headId} color={C[tone]} />;
  });
  const ovals = map(["left", "right"] as const, (side) => {
    const o = ovalOf(side);
    const ovalLabel = side === "left" ? aLabel : bLabel;
    const ovalNameY = o.cy - o.ry - 10;
    return (
      <g key={side}>
        <ellipse {...o} {...CNT_ARROW_SVG.oval} />
        <text x={o.cx} y={ovalNameY} {...CNT_ARROW_SVG.ovalName}>
          {ovalLabel}
        </text>
      </g>
    );
  });
  const arrowPaths = map(arrows, ({ from, to }) => {
    const p = left[from];
    const q = right[to];
    if (!p || !q) return null;
    const tone = includes(many, from) || includes(crowded, to) ? "bad" : "ok";
    const arrowWidth = tone === "bad" ? 2.8 : 2;
    const arrowKey = `${from}>${to}`;
    const arrowMarkerEnd = `url(#${uid}-${tone})`;
    return <path key={arrowKey} d={mapArrowPath(p, q, rl, rr)} stroke={C[tone]} strokeWidth={arrowWidth} markerEnd={arrowMarkerEnd} />;
  });
  const dotState = (key: string, id: string) => ({ isHovered: hover === key, isPicked: picked === id, isFixed, onHover: setHover });
  const leftDots = map(a, (member) => {
    const { id } = member;
    const key = `left:${id}`;
    const pickMember = () => onPickA(id);
    const look = { spot: left[id], radius: rl, side: "left", isBad: includes(many, id), isReached: false } as const;
    return <MemberDot key={key} hoverKey={key} member={member} {...look} {...dotState(key, id)} onPress={pickMember} />;
  });
  const rightDots = map(b, (member) => {
    const { id } = member;
    const key = `right:${id}`;
    const pickMember = () => onPickB(id);
    const look = { spot: right[id], radius: rr, side: "right", isBad: includes(crowded, id), isReached: includes(reached, id) } as const;
    return <MemberDot key={key} hoverKey={key} member={member} {...look} {...dotState(key, id)} onPress={pickMember} />;
  });
  return (
    <svg {...CNT_ARROW_SVG.drawing}>
      <defs>{arrowHeads}</defs>
      {ovals}
      {arrowPaths}
      {leftDots}
      {rightDots}
    </svg>
  );
}
