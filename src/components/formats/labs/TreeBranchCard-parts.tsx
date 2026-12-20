"use client";

import { constant, find, includes, isEmpty, map } from "lodash-es";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { TreeTreeSvg, type ExplorerTone } from "./TreeTreeSvg";
import { TreeKnotList } from "./TreeKnotList";
import { fillTemplate } from "./order-poset-math";
import { maxBranching, parentOf, rootOf } from "./tree-tree-math";
import { prop } from "./PropertiesLabs.styles";
import { tree } from "./TreesLabs.styles";
import type { KnotDetailsProps, TreeBoardProps } from "./tree-branch-card-parts-types";

const TREE_BRANCH_CARD = {
  pickedDetail: { className: prop.detail({ tone: "holds" }) },
  ancestorsList: { tone: "ancestors" },
  parentList: { tone: "parent" },
  childrenList: { tone: "children" },
  descendantsList: { tone: "descendants" },
  promptDetail: { className: prop.detail({ tone: "idle" }) },
} as const;

/** The tree, how many branches it has and how often it forks. */
export function TreeBoard({
  picked,
  kids,
  above,
  chain,
  shape,
  layout,
  traced,
  pick,
  configuration,
  branches,
}: TreeBoardProps) {
  const toneOf = (id: string): ExplorerTone =>
    match({
      isPicked: id === picked,
      isChild: includes(kids, id),
      isDescendant: includes(above, id),
      isAncestor: includes(chain, id),
    })
      .with({ isPicked: true }, constant("picked" as const))
      .with({ isChild: true }, constant("child" as const))
      .with({ isDescendant: true }, constant("descendant" as const))
      .with({ isAncestor: true }, constant("ancestor" as const))
      .otherwise(constant("idle" as const));
  return (
    <div className={prop.graphFrame()}>
      <TreeTreeSvg
        shape={shape}
        spots={layout.spots}
        slots={layout.slots}
        depth={layout.depth}
        toneOf={toneOf}
        branch={traced}
        onPick={pick}
      />
      <FormulaBox
        className={prop.relationBox()}
        tex={fillTemplate(configuration.branchCountTex, { n: String(branches.length) })}
      />
      <RichLine
        className={prop.graphHint()}
        text={fillTemplate(configuration.branchingNote, { k: String(maxBranching(shape)) })}
      />
    </div>
  );
}

/** The picked knot among its ancestors, parent, children and descendants. */
export function KnotDetails({
  picked,
  configuration,
  labelOf,
  shownBranches,
  shape,
  kids,
  chain,
  above,
}: KnotDetailsProps) {
  const nameOf = (id: string) => find(shape.nodes, { id })?.name ?? id;
  const parent = picked ? parentOf(shape, picked) : null;
  const whenLeaf = () => fillTemplate(configuration.leafNote, { x: nameOf(picked ?? "") });
  const kindNote = match({ isRoot: picked === rootOf(shape), isLeaf: isEmpty(kids) })
    .with({ isRoot: true }, constant(configuration.rootNote))
    .with({ isLeaf: true }, whenLeaf)
    .otherwise(constant(configuration.innerNote));
  const chainLabels = map(chain, labelOf);
  const parentLabels = parent ? [labelOf(parent)] : [];
  const childLabels = map(kids, labelOf);
  const descendantLabels = map(above, labelOf);
  return picked ? (
    <>
      <p {...TREE_BRANCH_CARD.pickedDetail}>
        <strong>
          {configuration.selectedPrefix} {nameOf(picked)}.
        </strong>{" "}
        <RichMathText text={kindNote} />
      </p>
      <div className={tree.lists()}>
        <TreeKnotList
          label={configuration.ancestorsLabel}
          labels={chainLabels}
          none={configuration.noneLabel}
          {...TREE_BRANCH_CARD.ancestorsList}
        />
        <TreeKnotList
          label={configuration.parentLabel}
          labels={parentLabels}
          none={configuration.noneLabel}
          {...TREE_BRANCH_CARD.parentList}
        />
        <TreeKnotList
          label={configuration.childrenLabel}
          labels={childLabels}
          none={configuration.noneLabel}
          {...TREE_BRANCH_CARD.childrenList}
        />
        <TreeKnotList
          label={configuration.descendantsLabel}
          labels={descendantLabels}
          none={configuration.noneLabel}
          {...TREE_BRANCH_CARD.descendantsList}
        />
      </div>
      <FormulaBox
        className={prop.relationBox()}
        tex={fillTemplate(configuration.throughCountTex, { x: labelOf(picked), n: String(shownBranches.length) })}
      />
    </>
  ) : (
    <RichLine className={TREE_BRANCH_CARD.promptDetail.className} text={configuration.pickPrompt} />
  );
}
