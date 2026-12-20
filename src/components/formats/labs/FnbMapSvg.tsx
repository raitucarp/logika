"use client";

import React, { useId } from "react";
import { find, includes, map } from "lodash-es";
import type { FnbArrow, FnbMember } from "@/data/schema/function-basics-lab";
import type { MapReport } from "./fnb-function-math";
import { dotRadius, mapArrowPath, memberSpots, ovalOf } from "./fnb-map-geometry";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { COLOR, FNB_MAP_SVG, MemberDot } from "./FnbMapSvg-parts";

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

/** Two ovals with arrows between them: argument → value. Arrows of a split argument turn coral, lonely ones get a gold ring. */
export function FnbMapSvg({
  domain,
  codomain,
  arrows,
  report,
  domainLabel,
  codomainLabel,
  selected = null,
  onDomainClick,
  onCodomainClick,
}: FnbMapSvgProps) {
  const uid = useId().replace(/:/g, "");
  const left = memberSpots(map(domain, "id"), "left");
  const right = memberSpots(map(codomain, "id"), "right");
  const rl = dotRadius(domain.length);
  const rr = dotRadius(codomain.length);
  const statusOf = (id: string) => find(report.args, { id })?.status ?? "none";

  const arrowHeads = map(["one", "many"] as const, (tone) => {
    const headId = `${uid}-${tone}`;
    return <ArrowheadMarker key={tone} id={headId} color={COLOR[tone]} />;
  });
  const ovals = map(["left", "right"] as const, (side) => {
    const o = ovalOf(side);
    const ovalLabel = side === "left" ? domainLabel : codomainLabel;
    const ovalNameY = o.cy - o.ry - 10;
    return (
      <g key={side}>
        <ellipse {...o} {...FNB_MAP_SVG.oval} />
        <text x={o.cx} y={ovalNameY} {...FNB_MAP_SVG.ovalName}>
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
    const arrowKey = `${from}>${to}`;
    const arrowMarkerEnd = `url(#${uid}-${tone})`;
    return <path key={arrowKey} d={mapArrowPath(p, q, rl, rr)} stroke={COLOR[tone]} strokeWidth={arrowWidth} markerEnd={arrowMarkerEnd} />;
  });
  const domainDots = map(domain, (member) => {
    const { id } = member;
    const key = `left-${id}`;
    const status = statusOf(id);
    const isPicked = selected === id;
    const pickedStroke = isPicked ? COLOR.gold : COLOR.one;
    const stroke = status === "many" ? COLOR.many : pickedStroke;
    const look = { spot: left[id], radius: rl, side: "left", stroke, isPicked, isLonely: status === "none", isReached: false } as const;
    return <MemberDot key={key} member={member} {...look} onPress={onDomainClick} />;
  });
  const codomainDots = map(codomain, (member) => {
    const { id } = member;
    const key = `right-${id}`;
    const isReached = includes(report.range, id);
    const stroke = isReached ? COLOR.one : COLOR.line;
    const look = { spot: right[id], radius: rr, side: "right", stroke, isPicked: selected === id, isLonely: false, isReached } as const;
    return <MemberDot key={key} member={member} {...look} onPress={onCodomainClick} />;
  });
  return (
    <svg {...FNB_MAP_SVG.drawing}>
      <defs>{arrowHeads}</defs>
      {ovals}
      {arrowPaths}
      {domainDots}
      {codomainDots}
    </svg>
  );
}
