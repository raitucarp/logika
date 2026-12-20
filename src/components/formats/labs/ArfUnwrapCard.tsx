"use client";

import React from "react";
import { ChevronsDown, RotateCcw } from "lucide-react";
import { find, map } from "lodash-es";
import { match } from "ts-pattern";
import type { ArfTex, ArfUnwrapConfig } from "@/data/schema/arith-reflections-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { nodeTex, numTex } from "./arf-tex";
import { useArfUnwrap } from "./use-arf-unwrap";
import { ArfUnwrapLayer } from "./ArfUnwrapLayer";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { arf } from "./ArithReflectionsLabs.styles";

const ARF_UNWRAP_CARD = {
  centerTexBox: { className: arf.texBox({ align: "center" }) },
  compareNote: { className: "mt-1 block font-normal" },
} as const;

/**
 * Lab 1 · unwrapping a number: pick 0, −1, ½ or √2 and open it member by member, a set of sets of … of naturals,
 * each layer saying what kind of object it is and how deep the braces still go. The pair switch rebuilds every
 * layer with mirrored pairs ‖a, b‖ or Wiener's pairs: other sets (Wiener's one brace deeper per pair), the same
 * arithmetic; under the mirrored pairs −1 turns out to be the very set the ordinary pairs call 1.
 */
export function ArfUnwrapCard({ config, tex }: { readonly config: ArfUnwrapConfig; readonly tex: ArfTex }) {
  const st = useArfUnwrap(config);
  const pairWords = find(config.pairs, { id: st.def }) ?? config.pairs[0];
  const top = st.layers[0];
  const name = top ? `$${nodeTex(top.node, tex, st.def)}$` : "";
  const words = { name, pair: pairWords.label };
  const compareLine = match(st.compare)
    .with({ kind: "base" }, () => config.baseLine)
    .with({ kind: "same" }, () => fill(config.sameLine, words))
    .with({ kind: "alias" }, ({ alias }) => fill(config.aliasLine, { ...words, alias: `$${numTex(alias, tex)}$` }))
    .with({ kind: "differ" }, () => fill(config.differLine, words))
    .exhaustive();

  const startButtons = map(config.starts, ({ id, label }) => {
    const chooseStart = () => st.choose(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseStart} className={lab.toggle({ active: id === st.start.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const pairButtons = map(config.pairs, ({ id, label }) => {
    const chooseDef = () => st.setDef(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseDef} className={lab.segmentItem({ active: id === st.def })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const layerRows = map(st.layers, (layer, k) => {
    const layerKey = `${st.def}-${k}`;
    return <ArfUnwrapLayer key={layerKey} layer={layer} k={k} def={st.def} config={config} tex={tex} onOpen={st.open} />;
  });
  const depthClassName = arf.verdict({ ok: st.compare.kind === "base" || st.compare.kind === "same" });
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <div className={arf.layout()}>
        <LabelledRow className={arf.panel()} label={config.startsLabel} labelClassName={arf.stepHead()}>
          <div className={arf.row()}>{startButtons}</div>
        </LabelledRow>
        <LabelledRow className={arf.panel()} label={config.pairLabel} labelClassName={arf.stepHead()}>
          <div className={LAB_LOOKS.segment}>{pairButtons}</div>
          <FormulaBox className={ARF_UNWRAP_CARD.centerTexBox.className} tex={pairWords.ruleTex} />
          <RichLine className={arf.stepHead()} text={pairWords.note} />
        </LabelledRow>
      </div>

      <div className={depthClassName}>
        <RichMathText text={fill(config.depthLine, { name, d: st.depth, pair: pairWords.label })} />
        <span {...ARF_UNWRAP_CARD.compareNote}>
          <RichMathText text={compareLine} />
        </span>
      </div>

      <div className={LAB_STACKS.wide}>{layerRows}</div>

      <div className={arf.row()}>
        <LabAction icon={ChevronsDown} label={config.deepLabel} onClick={st.deep} className={LAB_BUTTONS.main} />
        <LabAction icon={RotateCcw} label={config.resetLabel} onClick={st.reset} />
      </div>
      <RichLine className={arf.note()} text={config.forgetNote} />
    </LabCard>
  );
}
