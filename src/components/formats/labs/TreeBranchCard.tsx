"use client";

import React, { useMemo, useState } from "react";
import { filter, find, includes, isEqual, join, map } from "lodash-es";
import type { TreesExplorerConfiguration, TreesShape } from "@/data/schema/trees-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { ancestorsOf, branchesOf, childrenOf, descendantsOf, shapeFrom, treeLayout } from "./tree-tree-math";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { tree } from "./TreesLabs.styles";
import { TreeBoard, KnotDetails } from "./TreeBranchCard-parts";

interface TreeBranchCardProps {
  readonly configuration: TreesExplorerConfiguration;
}

/** Lab 2: pick a knot to see its ancestors, parent, successors and descendants, and trace every branch. */
export function TreeBranchCard({ configuration }: TreeBranchCardProps) {
  const [shapeId, setShapeId] = useState(configuration.shapes[0]?.id ?? "");
  const [picked, setPicked] = useState<string | null>(null);
  const [traced, setTraced] = useState<string[]>([]);

  const shapeConfiguration = find(configuration.shapes, { id: shapeId }) ?? configuration.shapes[0];
  const shape = useMemo(
    () => shapeFrom(shapeConfiguration.source, configuration.emptyLabel),
    [shapeConfiguration, configuration.emptyLabel]
  );
  const layout = useMemo(() => treeLayout(shape), [shape]);
  const branches = useMemo(() => branchesOf(shape), [shape]);
  const labelOf = (id: string) => find(shape.nodes, { id })?.label ?? id;

  const chain = picked ? ancestorsOf(shape, picked) : [];
  const kids = picked ? childrenOf(shape, picked) : [];
  const above = picked ? descendantsOf(shape, picked) : [];
  const isInBranch = (branch: string[]) => includes(branch, picked);

  const shownBranches = picked ? filter(branches, isInBranch) : branches;

  const chooseShape = (id: string) => {
    setShapeId(id);
    setPicked(null);
    setTraced([]);
  };
  const pick = (id: string) => {
    const updatePicked = (previous: string | null) => (previous === id ? null : id);
    setPicked(updatePicked);
    setTraced([]);
  };
  const trace = (branch: string[]) => {
    const updateTraced = (previous: string[]) => (isEqual(previous, branch) ? [] : branch);
    return setTraced(updateTraced);
  };
  const renderShapeButton = ({ id, label }: TreesShape) => {
    const chooseThisShape = () => chooseShape(id);
    const shapeButtonClassName = lab.toggle({ active: id === shapeConfiguration.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisShape} className={shapeButtonClassName}>
        {label}
      </button>
    );
  };

  const shapeButtons = map(configuration.shapes, renderShapeButton);

  const branchesLabel = picked ? configuration.branchesLabel : configuration.allBranchesLabel;
  const renderBranchChip = (shownBranch: string[]) => {
    const traceBranch = () => trace(shownBranch);
    const branchKey = join(shownBranch, ">");
    return (
      <button
        key={branchKey}
        type={BUTTON_TYPE}
        onClick={traceBranch}
        className={tree.branchChip({ active: isEqual(traced, shownBranch) })}
      >
        {join(map(shownBranch, labelOf), " – ")}
      </button>
    );
  };
  const branchChips = map(shownBranches, renderBranchChip);
  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <LabelledRow className={prop.row()} label={configuration.shapesLabel}>
        {shapeButtons}
      </LabelledRow>
      <RichLine className={prop.note()} text={shapeConfiguration.note} />

      <div className={prop.layout()}>
        <TreeBoard
          picked={picked}
          kids={kids}
          above={above}
          chain={chain}
          shape={shape}
          layout={layout}
          traced={traced}
          pick={pick}
          configuration={configuration}
          branches={branches}
        />
        <div className={prop.panel()}>
          <KnotDetails
            picked={picked}
            configuration={configuration}
            labelOf={labelOf}
            shownBranches={shownBranches}
            shape={shape}
            kids={kids}
            chain={chain}
            above={above}
          />
          <span className={lab.label()}>{branchesLabel}</span>
          <div className={tree.chips()}>{branchChips}</div>
        </div>
      </div>
    </LabCard>
  );
}
