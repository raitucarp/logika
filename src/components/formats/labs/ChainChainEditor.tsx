"use client";

import React from "react";
import { constant, find, map, uniqBy } from "lodash-es";
import { P, match } from "ts-pattern";
import type { ChainDrawCopy, ChainMember, ChainNames } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { ChainChainDiagram } from "./ChainChainDiagram";
import { fill } from "./function-kind-kind-math";
import { pickMembers, type Leg } from "./chain-chain-math";
import type { useChainChain } from "./use-chain-chain";
import { lab } from "./lab.styles";
import { otherChain } from "./ChainLabs.styles";

interface WhenWithPickedNameInput {
  pickedName: string;
}

type FunctionKey = "firstFunction" | "secondFunction";

interface RenderLegendChipInput {
  id: string;
  name: string;
}

interface ChainChainEditorProps {
  readonly chain: ReturnType<typeof useChainChain>;
  readonly members: ChainMember[];
  readonly names: ChainNames;
  readonly draw: ChainDrawCopy;
  readonly traced: Leg | null;
}

const renderLegendChip = ({ id, name }: RenderLegendChipInput) => (
  <span key={id} className={otherChain.legendChip()}>
    <span className={otherChain.legendId()}>{id}</span>
    {name}
  </span>
);

/** The f / g switch, the three-oval picture that takes clicks, a hint line, and who is who. */
export function ChainChainEditor({ chain, members, names, draw, traced }: ChainChainEditorProps) {
  const { state } = chain;
  const { sets } = state;
  const shown = uniqBy(pickMembers(members, [...sets.firstSet, ...sets.secondSet, ...sets.thirdSet]), "id");
  const pickedName = state.selected ? (find(members, { id: state.selected.id })?.name ?? state.selected.id) : null;
  const whenWithPickedName = ({ pickedName: name }: WhenWithPickedNameInput) => fill(draw.selectedTemplate, { name });
  const hint = match({ pickedName, editing: state.editing })
    .with({ pickedName: P.string }, whenWithPickedName)
    .with({ editing: "firstFunction" }, constant(draw.pickHintFirst))
    .otherwise(constant(draw.pickHintSecond));
  const renderFunctionTab = (functionKey: FunctionKey) => {
    const editThis = () => chain.setEditing(functionKey);
    const editHint = functionKey === "firstFunction" ? draw.editFirst : draw.editSecond;
    return (
      <button
        key={functionKey}
        type={BUTTON_TYPE}
        onClick={editThis}
        className={lab.segmentItem({ active: state.editing === functionKey })}
      >
        <RichMathText text={editHint} />
      </button>
    );
  };

  const functionTabs = map(["firstFunction", "secondFunction"] as const, renderFunctionTab);
  const legendChips = map(shown, renderLegendChip);
  return (
    <div className={otherChain.panel()}>
      <LabelledRow className={otherChain.row()} label={draw.editLabel}>
        <div className={lab.segment()}>{functionTabs}</div>
      </LabelledRow>
      <div className={otherChain.frame()}>
        <ChainChainDiagram
          sets={sets}
          firstAssignment={state.firstAssignment}
          secondAssignment={state.secondAssignment}
          labels={names}
          traced={traced}
          editing={state.editing}
          selected={state.selected}
          onNode={chain.clickNode}
        />
        <RichLine className={otherChain.hint()} text={hint} />
      </div>
      <div className={otherChain.legend()}>{legendChips}</div>
    </div>
  );
}
