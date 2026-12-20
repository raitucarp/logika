"use client";

import React, { useId, useState } from "react";
import { includes, map } from "lodash-es";
import type { CountArrow, CountMember } from "@/data/schema/cantor-lab";
import { dotRadius, mapArrowPath, memberSpots, ovalOf } from "./function-basics-map-geometry";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { ARROW_COLORS, COUNT_ARROW_SVG, MemberDot } from "./CountArrowSvg-parts";

type Tone = "bad" | "ok";

type Side = "left" | "right";

interface CountArrowSvgProps {
  readonly firstSet: CountMember[];
  readonly secondSet: CountMember[];
  readonly arrows: CountArrow[];
  readonly firstSetLabel: string;
  readonly secondSetLabel: string;
  /** Members of A with two arrows or more, and members of B hit twice or more: their arrows turn coral. */
  readonly many: string[];
  readonly crowded: string[];
  /** Members of B some arrow reaches. */
  readonly reached: string[];
  readonly picked: string | null;
  /** Fixed arrows (infinite sets): nothing is clickable. */
  readonly isFixed: boolean;
  readonly onPickFirst: (id: string) => void;
  readonly onPickSecond: (id: string) => void;
}

/** Two ovals A (left) and B (right) with arrows A → B; hovering a clickable dot rings it in gold. */
export function CountArrowSvg({
  firstSet,
  secondSet,
  arrows,
  firstSetLabel,
  secondSetLabel,
  many,
  crowded,
  reached,
  picked,
  isFixed,
  onPickFirst,
  onPickSecond,
}: CountArrowSvgProps) {
  const uniqueIdentifier = useId().replace(/:/g, "");
  const [hover, setHover] = useState<string | null>(null);
  const left = memberSpots(map(firstSet, "id"), "left");
  const right = memberSpots(map(secondSet, "id"), "right");
  const leftRadius = dotRadius(firstSet.length);
  const rightRadius = dotRadius(secondSet.length);
  const renderArrowHead = (tone: Tone) => {
    const headId = `${uniqueIdentifier}-${tone}`;
    return <ArrowheadMarker key={tone} id={headId} color={ARROW_COLORS[tone]} />;
  };

  const arrowHeads = map(["ok", "bad"] as const, renderArrowHead);
  const renderOval = (side: Side) => {
    const oval = ovalOf(side);
    const ovalLabel = side === "left" ? firstSetLabel : secondSetLabel;
    const ovalNameY = oval.cy - oval.ry - 10;
    return (
      <g key={side}>
        <ellipse {...oval} {...COUNT_ARROW_SVG.oval} />
        <text x={oval.cx} y={ovalNameY} {...COUNT_ARROW_SVG.ovalName}>
          {ovalLabel}
        </text>
      </g>
    );
  };
  const ovals = map(["left", "right"] as const, renderOval);
  const renderArrowPath = ({ from, to }: CountArrow) => {
    const firstPoint = left[from];
    const secondPoint = right[to];
    if (!firstPoint || !secondPoint) return null;
    const tone = includes(many, from) || includes(crowded, to) ? "bad" : "ok";
    const arrowWidth = tone === "bad" ? 2.8 : 2;
    const arrowKey = `${from}>${to}`;
    const arrowMarkerEnd = `url(#${uniqueIdentifier}-${tone})`;
    return (
      <path
        key={arrowKey}
        d={mapArrowPath(firstPoint, secondPoint, leftRadius, rightRadius)}
        stroke={ARROW_COLORS[tone]}
        strokeWidth={arrowWidth}
        markerEnd={arrowMarkerEnd}
      />
    );
  };
  const arrowPaths = map(arrows, renderArrowPath);
  const dotState = (key: string, id: string) => ({
    isHovered: hover === key,
    isPicked: picked === id,
    isFixed,
    onHover: setHover,
  });
  const renderLeftDot = (member: CountMember) => {
    const { id } = member;
    const key = `left:${id}`;
    const pickMember = () => onPickFirst(id);
    const look = {
      spot: left[id],
      radius: leftRadius,
      side: "left",
      isBad: includes(many, id),
      isReached: false,
    } as const;
    return <MemberDot key={key} hoverKey={key} member={member} {...look} {...dotState(key, id)} onPress={pickMember} />;
  };
  const leftDots = map(firstSet, renderLeftDot);
  const renderRightDot = (member: CountMember) => {
    const { id } = member;
    const key = `right:${id}`;
    const pickMember = () => onPickSecond(id);
    const look = {
      spot: right[id],
      radius: rightRadius,
      side: "right",
      isBad: includes(crowded, id),
      isReached: includes(reached, id),
    } as const;
    return <MemberDot key={key} hoverKey={key} member={member} {...look} {...dotState(key, id)} onPress={pickMember} />;
  };
  const rightDots = map(secondSet, renderRightDot);
  return (
    <svg {...COUNT_ARROW_SVG.drawing}>
      <defs>{arrowHeads}</defs>
      {ovals}
      {arrowPaths}
      {leftDots}
      {rightDots}
    </svg>
  );
}
