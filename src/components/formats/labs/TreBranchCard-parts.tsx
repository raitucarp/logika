"use client";

import React from "react";
import { find, includes, isEmpty, map } from "lodash-es";
import { match } from "ts-pattern";
import type { TreesExplorerConfig } from "@/data/schema/trees-lab";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { TreTreeSvg, type ExplorerTone } from "./TreTreeSvg";
import { TreKnotList } from "./TreKnotList";
import { fillTemplate } from "./ord-poset-math";
import { maxBranching, parentOf, rootOf, type treeLayout, type TreeShape } from "./tre-tree-math";
import { prop } from "./PropertiesLabs.styles";
import { tre } from "./TreesLabs.styles";

const TRE_BRANCH_CARD = {
  pickedDetail: { className: prop.detail({ tone: "holds" }) },
  ancestorsList: { tone: "ancestors" },
  parentList: { tone: "parent" },
  childrenList: { tone: "children" },
  descendantsList: { tone: "descendants" },
  promptDetail: { className: prop.detail({ tone: "idle" }) },
} as const;

interface TreeBoardProps {
  readonly picked: string | null;
  readonly kids: string[];
  readonly above: string[];
  readonly chain: string[];
  readonly shape: TreeShape;
  readonly layout: ReturnType<typeof treeLayout>;
  readonly traced: string[];
  readonly pick: (id: string) => void;
  readonly config: TreesExplorerConfig;
  readonly branches: string[][];
}

/** The tree, how many branches it has and how often it forks. */
export function TreeBoard({ picked, kids, above, chain, shape, layout, traced, pick, config, branches }: TreeBoardProps) {
  const toneOf = (id: string): ExplorerTone =>
    match({ isPicked: id === picked, isChild: includes(kids, id), isDescendant: includes(above, id), isAncestor: includes(chain, id) })
      .with({ isPicked: true }, (): ExplorerTone => "picked")
      .with({ isChild: true }, (): ExplorerTone => "child")
      .with({ isDescendant: true }, (): ExplorerTone => "descendant")
      .with({ isAncestor: true }, (): ExplorerTone => "ancestor")
      .otherwise((): ExplorerTone => "idle");
  return (
    <div className={prop.graphFrame()}>
      <TreTreeSvg
        shape={shape}
        spots={layout.spots}
        slots={layout.slots}
        depth={layout.depth}
        toneOf={toneOf}
        branch={traced}
        onPick={pick}
      />
      <FormulaBox className={prop.relationBox()} tex={fillTemplate(config.branchCountTex, { n: String(branches.length) })} />
      <RichLine className={prop.graphHint()} text={fillTemplate(config.branchingNote, { k: String(maxBranching(shape)) })} />
    </div>
  );
}

interface KnotDetailsProps {
  readonly picked: string | null;
  readonly config: TreesExplorerConfig;
  readonly labelOf: (id: string) => string;
  readonly shownBranches: string[][];
  readonly shape: TreeShape;
  readonly kids: string[];
  readonly chain: string[];
  readonly above: string[];
}

/** The picked knot among its ancestors, parent, children and descendants. */
export function KnotDetails({ picked, config, labelOf, shownBranches, shape, kids, chain, above }: KnotDetailsProps) {
  const nameOf = (id: string) => find(shape.nodes, { id })?.name ?? id;
  const parent = picked ? parentOf(shape, picked) : null;
  const kindNote = match({ isRoot: picked === rootOf(shape), isLeaf: isEmpty(kids) })
    .with({ isRoot: true }, () => config.rootNote)
    .with({ isLeaf: true }, () => fillTemplate(config.leafNote, { x: nameOf(picked ?? "") }))
    .otherwise(() => config.innerNote);
  const chainLabels = map(chain, labelOf);
  const parentLabels = parent ? [labelOf(parent)] : [];
  const childLabels = map(kids, labelOf);
  const descendantLabels = map(above, labelOf);
  return picked ? (
    <>
      <p {...TRE_BRANCH_CARD.pickedDetail}>
        <strong>
          {config.selectedPrefix} {nameOf(picked)}.
        </strong>{" "}
        <RichMathText text={kindNote} />
      </p>
      <div className={tre.lists()}>
        <TreKnotList label={config.ancestorsLabel} labels={chainLabels} none={config.noneLabel} {...TRE_BRANCH_CARD.ancestorsList} />
        <TreKnotList label={config.parentLabel} labels={parentLabels} none={config.noneLabel} {...TRE_BRANCH_CARD.parentList} />
        <TreKnotList label={config.childrenLabel} labels={childLabels} none={config.noneLabel} {...TRE_BRANCH_CARD.childrenList} />
        <TreKnotList
          label={config.descendantsLabel}
          labels={descendantLabels}
          none={config.noneLabel}
          {...TRE_BRANCH_CARD.descendantsList}
        />
      </div>
      <FormulaBox
        className={prop.relationBox()}
        tex={fillTemplate(config.throughCountTex, { x: labelOf(picked), n: String(shownBranches.length) })}
      />
    </>
  ) : (
    <RichLine className={TRE_BRANCH_CARD.promptDetail.className} text={config.pickPrompt} />
  );
}
