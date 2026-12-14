"use client";

import React from "react";
import { find, map, uniqBy } from "lodash-es";
import { P, match } from "ts-pattern";
import type { ChnDrawCopy, ChnMember, ChnNames } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { ChnChainDiagram } from "./ChnChainDiagram";
import { fill } from "./fnk-kind-math";
import { pickMembers, type Leg } from "./chn-chain-math";
import type { useChnChain } from "./use-chn-chain";
import { lab } from "./lab.styles";
import { chn } from "./ChainLabs.styles";

interface ChnChainEditorProps {
  chain: ReturnType<typeof useChnChain>;
  members: ChnMember[];
  names: ChnNames;
  draw: ChnDrawCopy;
  traced: Leg | null;
}

/** The f / g switch, the three-oval picture that takes clicks, a hint line, and who is who. */
export function ChnChainEditor({ chain, members, names, draw, traced }: ChnChainEditorProps) {
  const { state } = chain;
  const { sets } = state;
  const shown = uniqBy(pickMembers(members, [...sets.a, ...sets.b, ...sets.c]), "id");
  const pickedName = state.selected ? find(members, { id: state.selected.id })?.name ?? state.selected.id : null;
  const hint = match({ pickedName, editing: state.editing })
    .with({ pickedName: P.string }, ({ pickedName: name }) => fill(draw.selectedTemplate, { name }))
    .with({ editing: "f" }, () => draw.pickHintF)
    .otherwise(() => draw.pickHintG);

  return (
    <div className={chn.panel()}>
      <div className={chn.row()}>
        <span className={lab.label()}>{draw.editLabel}</span>
        <div className={lab.segment()}>
          {map(["f", "g"] as const, (fn) => (
            <button key={fn} type="button" onClick={() => chain.setEditing(fn)} className={lab.segmentItem({ active: state.editing === fn })}>
              <RichMathText text={fn === "f" ? draw.editF : draw.editG} />
            </button>
          ))}
        </div>
      </div>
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
        <p className={chn.hint()}><RichMathText text={hint} /></p>
      </div>
      <div className={chn.legend()}>
        {map(shown, (m) => (
          <span key={m.id} className={chn.legendChip()}>
            <span className={chn.legendId()}>{m.id}</span>
            {m.name}
          </span>
        ))}
      </div>
    </div>
  );
}
