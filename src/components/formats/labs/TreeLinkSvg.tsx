"use client";

import React, { useId } from "react";
import { constant, includes, map, some, take, zipObject } from "lodash-es";
import { match } from "ts-pattern";
import type { TreesLink, TreesNode } from "@/data/schema/trees-lab";
import { arcPath, type Point } from "./prop-graph-geometry";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { type KnotTone, TREE_LINK_SVG, KnotMark } from "./TreeLinkSvg-parts";

/** Fixed spots of the canopy: the first knot at the foot, then two, then four, then one at the crown. */
const SPOTS: Point[] = [
  { x: 180, y: 278 },
  { x: 100, y: 206 },
  { x: 260, y: 206 },
  { x: 44, y: 128 },
  { x: 136, y: 118 },
  { x: 224, y: 118 },
  { x: 316, y: 128 },
  { x: 180, y: 42 },
];

type LineTone = "idle" | "shortcut" | "witness";

interface TreeLinkSvgProps {
  readonly nodes: TreesNode[];
  readonly links: TreesLink[];
  readonly selected: string | null;
  readonly witnessKnots: string[];
  readonly witnessLines: TreesLink[];
  readonly shortcuts: TreesLink[];
  readonly root: string | null;
  readonly onNodeClick: (id: string) => void;
}

const lineColor = (tone: LineTone) =>
  match(tone)
    .with("idle", constant("var(--accent-secondary)"))
    .with("shortcut", constant("var(--border-strong)"))
    .with("witness", constant("var(--accent-primary)"))
    .exhaustive();

const hasLine = (list: TreesLink[], { from, to }: TreesLink) => some(list, { from, to });

/** The banyan sketch: knots on fixed spots, each drawn line runs from a parent up to its child. */
export function TreeLinkSvg({
  nodes,
  links,
  selected,
  witnessKnots,
  witnessLines,
  shortcuts,
  root,
  onNodeClick,
}: TreeLinkSvgProps) {
  const uniqueIdentifier = useId().replace(/:/g, "");
  const shown = take(nodes, SPOTS.length);
  const at = zipObject(map(shown, "id"), SPOTS);
  const tones: LineTone[] = ["idle", "shortcut", "witness"];

  const lineTone = (link: TreesLink): LineTone =>
    match({ isWitness: hasLine(witnessLines, link), isShortcut: hasLine(shortcuts, link) })
      .with({ isWitness: true }, constant("witness" as const))
      .with({ isShortcut: true }, constant("shortcut" as const))
      .otherwise(constant("idle" as const));
  const knotTone = (id: string): KnotTone =>
    match({ isPicked: selected === id, isWitness: includes(witnessKnots, id), isRoot: root === id })
      .with({ isPicked: true }, constant("selected" as const))
      .with({ isWitness: true }, constant("witness" as const))
      .with({ isRoot: true }, constant("root" as const))
      .otherwise(constant("idle" as const));

  const press = (id: string) => (event: React.KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onNodeClick(id);
  };
  const renderArrowHead = (tone: LineTone) => {
    const headId = `${uniqueIdentifier}-${tone}`;
    return <ArrowheadMarker key={tone} id={headId} color={lineColor(tone)} />;
  };

  const arrowHeads = map(tones, renderArrowHead);
  const renderLink = (link: TreesLink) => {
    const firstPoint = at[link.from];
    const secondPoint = at[link.to];
    if (!firstPoint || !secondPoint || link.from === link.to) return null;
    const tone = lineTone(link);
    const linkWidth = tone === "witness" ? 3.4 : 2.4;
    const linkDash = tone === "shortcut" ? "6 5" : undefined;
    const linkKey = `${link.from}-${link.to}`;
    const linkMarkerEnd = `url(#${uniqueIdentifier}-${tone})`;
    return (
      <path
        key={linkKey}
        d={arcPath(firstPoint, secondPoint)}
        stroke={lineColor(tone)}
        strokeWidth={linkWidth}
        strokeDasharray={linkDash}
        markerEnd={linkMarkerEnd}
      />
    );
  };
  const linkArrows = map(links, renderLink);
  const renderKnotMark = ({ id, name }: TreesNode) => (
    <KnotMark
      key={id}
      at={at}
      id={id}
      knotTone={knotTone}
      onNodeClick={onNodeClick}
      name={name}
      selected={selected}
      press={press}
    />
  );
  const knotMarks = map(shown, renderKnotMark);
  return (
    <svg {...TREE_LINK_SVG.drawing}>
      <defs>{arrowHeads}</defs>

      {linkArrows}

      {knotMarks}
    </svg>
  );
}
