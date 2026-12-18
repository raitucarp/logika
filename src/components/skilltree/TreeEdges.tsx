"use client";

import React, { memo } from "react";
import { useReducedMotion } from "framer-motion";
import { NODE_BY_ID, type PrereqClause } from "@/lib/curriculum/graph";
import { TRACED_LEVEL, UNDERSTOOD_LEVEL, type MasteryLevel } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { ALL_EDGES, ALL_JUNCTIONS, CENTRE, HUB_R, ROOT_NODES, TREE_WORLD, nodeCentre, polar } from "./geometry";
import { treeEdges as s } from "./TreeEdges.styles";

const { tree } = skilltreeCopy;

type Emphasis = "active" | "quiet" | "faint" | "normal";
type Charge = "lit" | "traced" | "dark";

/** An edge between two realms: drawn faint at rest, since such edges cross the sky. */
const crossesRealms = (from: string, to: string) => Boolean(NODE_BY_ID[from]) && NODE_BY_ID[from].part !== NODE_BY_ID[to].part;

/** Lit when it touches the active chapter, faded when something else is active or off the chosen path. */
const emphasisOf = (from: string, to: string, active: string | null, path: Set<string> | null): Emphasis => {
  if (active) return from === active || to === active ? "active" : "quiet";
  if (path) return path.has(to) && (path.has(from) || !NODE_BY_ID[from]) ? "normal" : "quiet";
  return crossesRealms(from, to) ? "faint" : "normal";
};

/** Gold once a prerequisite is understood, teal while it is only traced, dark before. */
const chargeOf = ({ any: choices }: PrereqClause, levels: Record<string, MasteryLevel>): Charge => {
  const bestLevel = Math.max(...choices.map((id) => levels[id] ?? 0));
  if (bestLevel >= UNDERSTOOD_LEVEL) return "lit";
  return bestLevel === TRACED_LEVEL ? "traced" : "dark";
};

interface EdgeLook {
  d: string;
  strength: "wajib" | "saran";
  charge: Charge;
  emphasis: Emphasis;
  flow: boolean;
}

/** Lit edges, and those touching the active chapter, glow beneath their line. */
function EdgeGlow({ d, charge, emphasis }: Pick<EdgeLook, "d" | "charge" | "emphasis">) {
  const isGlowing = charge === "lit" || emphasis === "active";
  if (!isGlowing) return null;
  return <path d={d} className={s.glow({ charge, emphasis })} />;
}

/** Sparks run along a lit edge, unless the reader asks for less motion. */
function EdgeSparks({ d, charge, flow: isFlowing }: Pick<EdgeLook, "d" | "charge" | "flow">) {
  if (!isFlowing || charge !== "lit") return null;
  return (
    <path d={d} className={s.spark()}>
      <animate attributeName="stroke-dashoffset" from="48" to="0" dur="1.6s" repeatCount="indefinite" />
    </path>
  );
}

/** One path drawn as a socket, a coloured line, and (when lit) a glow with sparks running along it. */
const EdgePath = ({ d, strength, charge, emphasis, flow }: EdgeLook) => (
  <g className={s.group({ emphasis })}>
    <path d={d} className={s.socket({ strength })} />
    <EdgeGlow d={d} charge={charge} emphasis={emphasis} />
    <path d={d} className={s.line({ strength, charge, emphasis })} />
    <EdgeSparks d={d} charge={charge} flow={flow} />
  </g>
);

/** A root runs from the rim of the gate out to a chapter that needs nothing before it. */
const rootPath = (id: string) => {
  const chapterCentre = nodeCentre(id);
  const rimPoint = polar(Math.atan2(chapterCentre.y - CENTRE.y, chapterCentre.x - CENTRE.x), HUB_R);
  return `M ${rimPoint.x} ${rimPoint.y} L ${chapterCentre.x} ${chapterCentre.y}`;
};

/** A root is lit with its chapter, and fades with it when the chapter is off the chosen path. */
const rootEmphasisOf = (id: string, active: string | null, path: Set<string> | null): Emphasis => {
  if (active === id) return "active";
  if (path && !path.has(id)) return "quiet";
  return "normal";
};

/** Half the gem's side, and how far above the gem its label sits. */
const GEM_HALF = 9;
const GEM_LABEL_RISE = 17;

type Junction = (typeof ALL_JUNCTIONS)[number];

interface EdgesProps {
  readonly levels: Record<string, MasteryLevel>;
  readonly active: string | null;
  readonly path: Set<string> | null;
}

/** The gem where the choices of one "any of these" prerequisite gather, labelled with how many there are. */
function JunctionGem({ junction, levels, active, path }: EdgesProps & { readonly junction: Junction }) {
  const { key, to, x, y, clause } = junction;
  const choiceLine = `${tree.choiceLabel} ${clause.any.length}`;
  return (
    <g className={s.group({ emphasis: emphasisOf(key, to, active, path) })}>
      <rect
        x={x - GEM_HALF}
        y={y - GEM_HALF}
        width={GEM_HALF * 2}
        height={GEM_HALF * 2}
        transform={`rotate(45 ${x} ${y})`}
        className={s.gem({ charge: chargeOf(clause, levels) })}
      />
      <text x={x} y={y - GEM_LABEL_RISE} textAnchor="middle" className={s.gemLabel()}>
        {choiceLine}
      </text>
    </g>
  );
}

/** Prerequisite paths, the roots from the gate, and the gems where a choice gathers. */
export const TreeEdges = memo(function TreeEdges({ levels, active, path }: EdgesProps) {
  const flow = !useReducedMotion();
  const rootEdges = ROOT_NODES.map(({ id }) => (
    <EdgePath
      key={id}
      d={rootPath(id)}
      strength="wajib"
      charge="lit"
      emphasis={rootEmphasisOf(id, active, path)}
      flow={flow}
    />
  ));
  const prereqEdges = ALL_EDGES.map(({ key, d, clause, from, to }) => (
    <EdgePath
      key={key}
      d={d}
      strength={clause.strength}
      charge={chargeOf(clause, levels)}
      emphasis={emphasisOf(from, to, active, path)}
      flow={flow}
    />
  ));
  const junctionGems = ALL_JUNCTIONS.map((junction) => (
    <JunctionGem key={junction.key} junction={junction} levels={levels} active={active} path={path} />
  ));
  return (
    <svg width={TREE_WORLD.w} height={TREE_WORLD.h} className={s.svg()} aria-hidden>
      {rootEdges}
      {prereqEdges}
      {junctionGems}
    </svg>
  );
});
