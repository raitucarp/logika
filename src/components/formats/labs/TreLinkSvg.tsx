"use client";

import React, { useId } from "react";
import { includes, map, some, take, zipObject } from "lodash-es";
import { match } from "ts-pattern";
import type { TreesLink, TreesNode } from "@/data/schema/trees-lab";
import { GRAPH, arcPath, type Pt } from "./prop-graph-geometry";
import { tre } from "./TreesLabs.styles";

const VIEW = { width: 360, height: 318 };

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
type KnotTone = "idle" | "selected" | "witness" | "root";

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

const knotStroke = (tone: KnotTone) =>
  match(tone)
    .with("selected", "root", () => "var(--accent-gold)")
    .with("witness", () => "var(--accent-primary)")
    .with("idle", () => "var(--ink-secondary)")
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

  const arrowHeads = map(tones, (tone) => (
    <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill={lineColor(tone)} />
    </marker>
  ));
  const linkArrows = map(links, (l) => {
    const p = at[l.from];
    const q = at[l.to];
    if (!p || !q || l.from === l.to) return null;
    const tone = lineTone(l);
    const linkWidth = tone === "witness" ? 3.4 : 2.4;
    const linkDash = tone === "shortcut" ? "6 5" : undefined;
    return (
      <path
        key={`${l.from}-${l.to}`}
        d={arcPath(p, q)}
        stroke={lineColor(tone)}
        strokeWidth={linkWidth}
        strokeDasharray={linkDash}
        markerEnd={`url(#${uid}-${tone})`}
      />
    );
  });
  const knotMarks = map(shown, ({ id, name }) => {
    const p = at[id];
    const tone = knotTone(id);
    const clickKnot = () => onNodeClick(id);
    const haloFill = tone === "idle" ? "transparent" : knotStroke(tone);
    const haloStrokeWidth = tone === "idle" ? 2.2 : 3.2;
    return (
      <g key={id} role="button" tabIndex={0} aria-label={name} aria-pressed={selected === id} className={tre.knot()} onClick={clickKnot} onKeyDown={press(id)}>
        <circle cx={p.x} cy={p.y} r={GRAPH.node + 5} fill={haloFill} opacity={0.28} />
        <circle cx={p.x} cy={p.y} r={GRAPH.node} fill="var(--bg-surface)" stroke={knotStroke(tone)} strokeWidth={haloStrokeWidth} />
        <text x={p.x} y={p.y + 6} textAnchor="middle" fontSize="18" fontWeight="700" fontStyle="italic" fill="var(--ink-primary)">
          {id}
        </text>
        <text x={p.x} y={p.y + GRAPH.node + 15} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink-muted)">
          {name}
        </text>
      </g>
    );
  });
  return (
    <svg viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} className={tre.svg()} fill="none">
      <defs>
        {arrowHeads}
      </defs>

      {linkArrows}

      {knotMarks}
    </svg>
  );
}
