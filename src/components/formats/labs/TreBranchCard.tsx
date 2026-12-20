"use client";

import React, { useMemo, useState } from "react";
import { filter, find, includes, isEqual, join, map } from "lodash-es";
import type { TreesExplorerConfig } from "@/data/schema/trees-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { ancestorsOf, branchesOf, childrenOf, descendantsOf, shapeFrom, treeLayout } from "./tre-tree-math";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { tre } from "./TreesLabs.styles";
import { TreeBoard, KnotDetails } from "./TreBranchCard-parts";

/** Lab 2: pick a knot to see its ancestors, parent, successors and descendants, and trace every branch. */
export function TreBranchCard({ config }: { readonly config: TreesExplorerConfig }) {
  const [shapeId, setShapeId] = useState(config.shapes[0]?.id ?? "");
  const [picked, setPicked] = useState<string | null>(null);
  const [traced, setTraced] = useState<string[]>([]);

  const shapeCfg = find(config.shapes, { id: shapeId }) ?? config.shapes[0];
  const shape = useMemo(() => shapeFrom(shapeCfg.source, config.emptyLabel), [shapeCfg, config.emptyLabel]);
  const layout = useMemo(() => treeLayout(shape), [shape]);
  const branches = useMemo(() => branchesOf(shape), [shape]);
  const labelOf = (id: string) => find(shape.nodes, { id })?.label ?? id;

  const chain = picked ? ancestorsOf(shape, picked) : [];
  const kids = picked ? childrenOf(shape, picked) : [];
  const above = picked ? descendantsOf(shape, picked) : [];

  const shownBranches = picked ? filter(branches, (b) => includes(b, picked)) : branches;

  const chooseShape = (id: string) => {
    setShapeId(id);
    setPicked(null);
    setTraced([]);
  };
  const pick = (id: string) => {
    setPicked((prev) => (prev === id ? null : id));
    setTraced([]);
  };
  const trace = (b: string[]) => setTraced((prev) => (isEqual(prev, b) ? [] : b));

  const shapeButtons = map(config.shapes, ({ id, label }) => {
    const chooseThisShape = () => chooseShape(id);
    const shapeButtonClassName = lab.toggle({ active: id === shapeCfg.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisShape} className={shapeButtonClassName}>
        {label}
      </button>
    );
  });

  const branchesLabel = picked ? config.branchesLabel : config.allBranchesLabel;
  const branchChips = map(shownBranches, (b) => {
    const traceBranch = () => trace(b);
    const branchKey = join(b, ">");
    return (
      <button key={branchKey} type={BUTTON_TYPE} onClick={traceBranch} className={tre.branchChip({ active: isEqual(traced, b) })}>
        {join(map(b, labelOf), " – ")}
      </button>
    );
  });
  return (
    <LabCard tone={LAB_TONES.gold} heading={config}>
      <LabelledRow className={prop.row()} label={config.shapesLabel}>
        {shapeButtons}
      </LabelledRow>
      <RichLine className={prop.note()} text={shapeCfg.note} />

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
          config={config}
          branches={branches}
        />
        <div className={prop.panel()}>
          <KnotDetails
            picked={picked}
            config={config}
            labelOf={labelOf}
            shownBranches={shownBranches}
            shape={shape}
            kids={kids}
            chain={chain}
            above={above}
          />
          <span className={lab.label()}>{branchesLabel}</span>
          <div className={tre.chips()}>{branchChips}</div>
        </div>
      </div>
    </LabCard>
  );
}
