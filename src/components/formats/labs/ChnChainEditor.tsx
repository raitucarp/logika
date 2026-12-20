"use client";

import React from "react";
import { find, map, uniqBy } from "lodash-es";
import { P, match } from "ts-pattern";
import type { ChnDrawCopy, ChnMember, ChnNames } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { ChnChainDiagram } from "./ChnChainDiagram";
import { fill } from "./fnk-kind-math";
import { pickMembers, type Leg } from "./chn-chain-math";
import type { useChnChain } from "./use-chn-chain";
import { lab } from "./lab.styles";
import { chn } from "./ChainLabs.styles";

interface ChnChainEditorProps {
  readonly chain: ReturnType<typeof useChnChain>;
  readonly members: ChnMember[];
  readonly names: ChnNames;
  readonly draw: ChnDrawCopy;
  readonly traced: Leg | null;
}

/** The f / g switch, the three-oval picture that takes clicks, a hint line, and who is who. */
export function ChnChainEditor({ chain, members, names, draw, traced }: ChnChainEditorProps) {
  const { state } = chain;
  const { sets } = state;
  const shown = uniqBy(pickMembers(members, [...sets.a, ...sets.b, ...sets.c]), "id");
  const pickedName = state.selected ? (find(members, { id: state.selected.id })?.name ?? state.selected.id) : null;
  const hint = match({ pickedName, editing: state.editing })
    .with({ pickedName: P.string }, ({ pickedName: name }) => fill(draw.selectedTemplate, { name }))
    .with({ editing: "f" }, () => draw.pickHintF)
    .otherwise(() => draw.pickHintG);

  const functionTabs = map(["f", "g"] as const, (fn) => {
    const editThis = () => chain.setEditing(fn);
    const editHint = fn === "f" ? draw.editF : draw.editG;
    return (
      <button key={fn} type={BUTTON_TYPE} onClick={editThis} className={lab.segmentItem({ active: state.editing === fn })}>
        <RichMathText text={editHint} />
      </button>
    );
  });
  const legendChips = map(shown, ({ id, name }) => (
    <span key={id} className={chn.legendChip()}>
      <span className={chn.legendId()}>{id}</span>
      {name}
    </span>
  ));
  return (
    <div className={chn.panel()}>
      <LabelledRow className={chn.row()} label={draw.editLabel}>
        <div className={lab.segment()}>{functionTabs}</div>
      </LabelledRow>
      <div className={chn.frame()}>
        <ChnChainDiagram
          sets={sets}
          f={state.f}
          g={state.g}
          labels={names}
          traced={traced}
          editing={state.editing}
          selected={state.selected}
          onNode={chain.clickNode}
        />
        <RichLine className={chn.hint()} text={hint} />
      </div>
      <div className={chn.legend()}>{legendChips}</div>
    </div>
  );
}
