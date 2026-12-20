"use client";

import React, { useId } from "react";
import { includes, map, some, take, zipObject } from "lodash-es";
import { match } from "ts-pattern";
import type { TreesLink, TreesNode } from "@/data/schema/trees-lab";
import { arcPath, type Pt } from "./prop-graph-geometry";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { type KnotTone, TRE_LINK_SVG, KnotMark } from "./TreLinkSvg-parts";

/** Fixed spots of the canopy: the first knot at the foot, then two, then four, then one at the crown. */
const SPOTS: Pt[] = [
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

interface TreLinkSvgProps {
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
    .with("idle", () => "var(--accent-secondary)")
    .with("shortcut", () => "var(--border-strong)")
    .with("witness", () => "var(--accent-primary)")
    .exhaustive();

const hasLine = (list: TreesLink[], { from, to }: TreesLink) => some(list, { from, to });

/** The banyan sketch: knots on fixed spots, each drawn line runs from a parent up to its child. */
export function TreLinkSvg({ nodes, links, selected, witnessKnots, witnessLines, shortcuts, root, onNodeClick }: TreLinkSvgProps) {
  const uid = useId().replace(/:/g, "");
  const shown = take(nodes, SPOTS.length);
  const at = zipObject(map(shown, "id"), SPOTS);
  const tones: LineTone[] = ["idle", "shortcut", "witness"];

  const lineTone = (l: TreesLink): LineTone =>
    match({ isWitness: hasLine(witnessLines, l), isShortcut: hasLine(shortcuts, l) })
      .with({ isWitness: true }, (): LineTone => "witness")
      .with({ isShortcut: true }, (): LineTone => "shortcut")
      .otherwise((): LineTone => "idle");
  const knotTone = (id: string): KnotTone =>
    match({ isPicked: selected === id, isWitness: includes(witnessKnots, id), isRoot: root === id })
      .with({ isPicked: true }, (): KnotTone => "selected")
      .with({ isWitness: true }, (): KnotTone => "witness")
      .with({ isRoot: true }, (): KnotTone => "root")
      .otherwise((): KnotTone => "idle");

  const press = (id: string) => (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    onNodeClick(id);
  };

  const arrowHeads = map(tones, (tone) => {
    const headId = `${uid}-${tone}`;
    return <ArrowheadMarker key={tone} id={headId} color={lineColor(tone)} />;
  });
  const linkArrows = map(links, (l) => {
    const p = at[l.from];
    const q = at[l.to];
    if (!p || !q || l.from === l.to) return null;
    const tone = lineTone(l);
    const linkWidth = tone === "witness" ? 3.4 : 2.4;
    const linkDash = tone === "shortcut" ? "6 5" : undefined;
    const linkKey = `${l.from}-${l.to}`;
    const linkMarkerEnd = `url(#${uid}-${tone})`;
    return (
      <path
        key={linkKey}
        d={arcPath(p, q)}
        stroke={lineColor(tone)}
        strokeWidth={linkWidth}
        strokeDasharray={linkDash}
        markerEnd={linkMarkerEnd}
      />
    );
  });
  const knotMarks = map(shown, ({ id, name }) => (
    <KnotMark key={id} at={at} id={id} knotTone={knotTone} onNodeClick={onNodeClick} name={name} selected={selected} press={press} />
  ));
  return (
    <svg {...TRE_LINK_SVG.drawing}>
      <defs>{arrowHeads}</defs>

      {linkArrows}

      {knotMarks}
    </svg>
  );
}
