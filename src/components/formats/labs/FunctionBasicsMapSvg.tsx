"use client";

import React, { useId } from "react";
import { find, includes, map } from "lodash-es";
import type { FunctionBasicsArrow, FunctionBasicsMember } from "@/data/schema/function-basics-lab";
import type { MapReport } from "./function-basics-function-math";
import { dotRadius, mapArrowPath, memberSpots, ovalOf } from "./function-basics-map-geometry";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { COLOR, FUNCTION_BASICS_MAP_SVG, MemberDot } from "./FunctionBasicsMapSvg-parts";

type Tone = "many" | "one";

type Side = "left" | "right";

interface FunctionBasicsMapSvgProps {
  readonly domain: FunctionBasicsMember[];
  readonly codomain: FunctionBasicsMember[];
  readonly arrows: FunctionBasicsArrow[];
  readonly report: MapReport;
  readonly domainLabel: string;
  readonly codomainLabel: string;
  readonly selected?: string | null;
  readonly onDomainClick?: (id: string) => void;
  readonly onCodomainClick?: (id: string) => void;
}

/** Two ovals with arrows between them: argument → value. Arrows of a split argument turn coral, lonely ones get a gold ring. */
export function FunctionBasicsMapSvg({
  domain,
  codomain,
  arrows,
  report,
  domainLabel,
  codomainLabel,
  selected = null,
  onDomainClick,
  onCodomainClick,
}: FunctionBasicsMapSvgProps) {
  const uniqueIdentifier = useId().replace(/:/g, "");
  const left = memberSpots(map(domain, "id"), "left");
  const right = memberSpots(map(codomain, "id"), "right");
  const leftRadius = dotRadius(domain.length);
  const rightRadius = dotRadius(codomain.length);
  const statusOf = (id: string) => find(report.argumentReports, { id })?.status ?? "none";
  const renderArrowHead = (tone: Tone) => {
    const headId = `${uniqueIdentifier}-${tone}`;
    return <ArrowheadMarker key={tone} id={headId} color={COLOR[tone]} />;
  };

  const arrowHeads = map(["one", "many"] as const, renderArrowHead);
  const renderOval = (side: Side) => {
    const oval = ovalOf(side);
    const ovalLabel = side === "left" ? domainLabel : codomainLabel;
    const ovalNameY = oval.cy - oval.ry - 10;
    return (
      <g key={side}>
        <ellipse {...oval} {...FUNCTION_BASICS_MAP_SVG.oval} />
        <text x={oval.cx} y={ovalNameY} {...FUNCTION_BASICS_MAP_SVG.ovalName}>
          {ovalLabel}
        </text>
      </g>
    );
  };
  const ovals = map(["left", "right"] as const, renderOval);
  const renderArrowPath = ({ from, to }: FunctionBasicsArrow) => {
    const firstPoint = left[from];
    const secondPoint = right[to];
    if (!firstPoint || !secondPoint) return null;
    const tone = statusOf(from) === "many" ? "many" : "one";
    const arrowWidth = tone === "many" ? 2.8 : 2;
    const arrowKey = `${from}>${to}`;
    const arrowMarkerEnd = `url(#${uniqueIdentifier}-${tone})`;
    return (
      <path
        key={arrowKey}
        d={mapArrowPath(firstPoint, secondPoint, leftRadius, rightRadius)}
        stroke={COLOR[tone]}
        strokeWidth={arrowWidth}
        markerEnd={arrowMarkerEnd}
      />
    );
  };
  const arrowPaths = map(arrows, renderArrowPath);
  const renderDomainDot = (member: FunctionBasicsMember) => {
    const { id } = member;
    const key = `left-${id}`;
    const status = statusOf(id);
    const isPicked = selected === id;
    const pickedStroke = isPicked ? COLOR.gold : COLOR.one;
    const stroke = status === "many" ? COLOR.many : pickedStroke;
    const look = {
      spot: left[id],
      radius: leftRadius,
      side: "left",
      stroke,
      isPicked,
      isLonely: status === "none",
      isReached: false,
    } as const;
    return <MemberDot key={key} member={member} {...look} onPress={onDomainClick} />;
  };
  const domainDots = map(domain, renderDomainDot);
  const renderCodomainDot = (member: FunctionBasicsMember) => {
    const { id } = member;
    const key = `right-${id}`;
    const isReached = includes(report.range, id);
    const stroke = isReached ? COLOR.one : COLOR.line;
    const look = {
      spot: right[id],
      radius: rightRadius,
      side: "right",
      stroke,
      isPicked: selected === id,
      isLonely: false,
      isReached,
    } as const;
    return <MemberDot key={key} member={member} {...look} onPress={onCodomainClick} />;
  };
  const codomainDots = map(codomain, renderCodomainDot);
  return (
    <svg {...FUNCTION_BASICS_MAP_SVG.drawing}>
      <defs>{arrowHeads}</defs>
      {ovals}
      {arrowPaths}
      {domainDots}
      {codomainDots}
    </svg>
  );
}
