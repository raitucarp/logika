"use client";

import React, { memo } from "react";
import { useReducedMotion } from "framer-motion";
import { NODE_BY_ID, type PrereqClause } from "@/lib/curriculum/graph";
import type { MasteryLevel } from "@/lib/curriculum/mastery";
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
const chargeOf = (clause: PrereqClause, levels: Record<string, MasteryLevel>): Charge => {
  const best = Math.max(...clause.any.map((id) => levels[id] ?? 0));
  return best >= 2 ? "lit" : best === 1 ? "traced" : "dark";
};

interface EdgeLook {
  d: string;
  strength: "wajib" | "saran";
  charge: Charge;
  emphasis: Emphasis;
  flow: boolean;
}

/** One path drawn as a socket, a coloured line, and (when lit) a glow with sparks running along it. */
const EdgePath = ({ d, strength, charge, emphasis, flow }: EdgeLook) => (
  <g className={s.group({ emphasis })}>
    <path d={d} className={s.socket({ strength })} />
    {(charge === "lit" || emphasis === "active") && <path d={d} className={s.glow({ charge, emphasis })} />}
    <path d={d} className={s.line({ strength, charge, emphasis })} />
    {flow && charge === "lit" && (
      <path d={d} className={s.spark()}>
        <animate attributeName="stroke-dashoffset" from="48" to="0" dur="1.6s" repeatCount="indefinite" />
      </path>
    )}
  </g>
);

/** A root runs from the rim of the gate out to a chapter that needs nothing before it. */
const rootPath = (id: string) => {
  const b = nodeCentre(id);
  const a = polar(Math.atan2(b.y - CENTRE.y, b.x - CENTRE.x), HUB_R);
  return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
};

/** Prerequisite paths, the roots from the gate, and the gems where a choice gathers. */
export const TreeEdges = memo(function TreeEdges({
  levels,
  active,
  path,
}: {
  levels: Record<string, MasteryLevel>;
  active: string | null;
  path: Set<string> | null;
}) {
  const flow = !useReducedMotion();
  return (
    <svg width={TREE_WORLD.w} height={TREE_WORLD.h} className={s.svg()} aria-hidden>
      {ROOT_NODES.map((n) => (
        <EdgePath
          key={n.id}
          d={rootPath(n.id)}
          strength="wajib"
          charge="lit"
          emphasis={active === n.id ? "active" : path && !path.has(n.id) ? "quiet" : "normal"}
          flow={flow}
        />
      ))}
      {ALL_EDGES.map((e) => (
        <EdgePath
          key={e.key}
          d={e.d}
          strength={e.clause.strength}
          charge={chargeOf(e.clause, levels)}
          emphasis={emphasisOf(e.from, e.to, active, path)}
          flow={flow}
        />
      ))}
      {ALL_JUNCTIONS.map((j) => (
        <g key={j.key} className={s.group({ emphasis: emphasisOf(j.key, j.to, active, path) })}>
          <rect
            x={j.x - 9}
            y={j.y - 9}
            width={18}
            height={18}
            transform={`rotate(45 ${j.x} ${j.y})`}
            className={s.gem({ charge: chargeOf(j.clause, levels) })}
          />
          <text x={j.x} y={j.y - 17} textAnchor="middle" className={s.gemLabel()}>
            {tree.choiceLabel} {j.clause.any.length}
          </text>
        </g>
      ))}
    </svg>
  );
});
