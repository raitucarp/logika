"use client";

import React, { memo } from "react";
import { useReducedMotion } from "motion/react";
import { IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { NODE_BY_ID, type PrerequisiteClause } from "@/lib/curriculum/graph";
import { TRACED_LEVEL, UNDERSTOOD_LEVEL, type MasteryLevel } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { EdgePath, type Charge, type Emphasis } from "./EdgePath";
import { ALL_EDGES, ALL_JUNCTIONS, CENTRE, ROOT_NODES, TREE_WORLD, nodeCentre, polar } from "./geometry";
import { HUB_RADIUS } from "./emblem-seats";
import { treeEdges as treeEdgesStyles } from "./TreeEdges.styles";
import type { CurriculumNode } from "@/lib/curriculum/graph-types";
import type { EdgeShape } from "./geometry";
import { map } from "lodash-es";

const { tree } = skilltreeCopy;

/** An edge between two realms: drawn faint at rest, since such edges cross the sky. */
const crossesRealms = (from: string, to: string) =>
  Boolean(NODE_BY_ID[from]) && NODE_BY_ID[from].part !== NODE_BY_ID[to].part;

/** Lit when it touches the active chapter, faded when something else is active or off the chosen path. */
const emphasisOf = (from: string, to: string, active: string | null, path: Set<string> | null): Emphasis => {
  if (active) return from === active || to === active ? "active" : "quiet";
  if (path) return path.has(to) && (path.has(from) || !NODE_BY_ID[from]) ? "normal" : "quiet";
  return crossesRealms(from, to) ? "faint" : "normal";
};

/** Gold once a prerequisite is understood, teal while it is only traced, dark before. */
const chargeOf = ({ any: choices }: PrerequisiteClause, levels: Record<string, MasteryLevel>): Charge => {
  const readChoiceLevel = (id: string) => levels[id] ?? 0;
  const bestLevel = Math.max(...map(choices, readChoiceLevel));
  if (bestLevel >= UNDERSTOOD_LEVEL) return "lit";
  return bestLevel === TRACED_LEVEL ? "traced" : "dark";
};

/** A root runs from the rim of the gate out to a chapter that needs nothing before it. */
const rootPath = (id: string) => {
  const chapterCentre = nodeCentre(id);
  const rimPoint = polar(Math.atan2(chapterCentre.y - CENTRE.y, chapterCentre.x - CENTRE.x), HUB_RADIUS);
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
const GEM_SIZE = GEM_HALF * 2;
const GEM_LABEL_RISE = 17;
const LABEL_ANCHOR = "middle";

/** A root asks for nothing before it, so it is always drawn as a lit, required edge. */
const ROOT_LOOK = { strength: "wajib", charge: "lit" } as const;

type Junction = (typeof ALL_JUNCTIONS)[number];

interface EdgesProps {
  readonly levels: Record<string, MasteryLevel>;
  readonly active: string | null;
  readonly path: Set<string> | null;
}

type JunctionGemProps = EdgesProps & { readonly junction: Junction };

/** The gem where the choices of one "any of these" prerequisite gather, labelled with how many there are. */
function JunctionGem({ junction, levels, active, path }: JunctionGemProps) {
  const { key, to, x, y, clause } = junction;
  const choiceLine = `${tree.choiceLabel} ${clause.any.length}`;
  const diamondTurn = `rotate(45 ${x} ${y})`;
  return (
    <g className={treeEdgesStyles.group({ emphasis: emphasisOf(key, to, active, path) })}>
      <rect
        x={x - GEM_HALF}
        y={y - GEM_HALF}
        width={GEM_SIZE}
        height={GEM_SIZE}
        transform={diamondTurn}
        className={treeEdgesStyles.gem({ charge: chargeOf(clause, levels) })}
      />
      <text x={x} y={y - GEM_LABEL_RISE} textAnchor={LABEL_ANCHOR} className={treeEdgesStyles.gemLabel()}>
        {choiceLine}
      </text>
    </g>
  );
}

const TreeEdgesForTreeEdges = function ({ levels, active, path }: EdgesProps) {
  const flow = !useReducedMotion();
  const renderRootEdge = ({ id }: CurriculumNode) => (
    <EdgePath key={id} pathData={rootPath(id)} {...ROOT_LOOK} emphasis={rootEmphasisOf(id, active, path)} flow={flow} />
  );
  const rootEdges = map(ROOT_NODES, renderRootEdge);
  const renderPrerequisiteEdge = ({ key, pathData, clause, from, to }: EdgeShape) => (
    <EdgePath
      key={key}
      pathData={pathData}
      strength={clause.strength}
      charge={chargeOf(clause, levels)}
      emphasis={emphasisOf(from, to, active, path)}
      flow={flow}
    />
  );
  const prerequisiteEdges = map(ALL_EDGES, renderPrerequisiteEdge);
  const renderJunctionGem = (junction: Junction) => (
    <JunctionGem key={junction.key} junction={junction} levels={levels} active={active} path={path} />
  );
  const junctionGems = map(ALL_JUNCTIONS, renderJunctionGem);
  return (
    <svg
      width={TREE_WORLD.width}
      height={TREE_WORLD.height}
      className={treeEdgesStyles.svg()}
      aria-hidden={IS_HIDDEN_FROM_READERS}
    >
      {rootEdges}
      {prerequisiteEdges}
      {junctionGems}
    </svg>
  );
};

/** Prerequisite paths, the roots from the gate, and the gems where a choice gathers. */
export const TreeEdges = memo(TreeEdgesForTreeEdges);
