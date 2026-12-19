"use client";

import React from "react";
import { Eraser } from "lucide-react";
import { map } from "lodash-es";
import type { RedConverterConfig, RedNames } from "@/data/schema/reduction-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { RedCannonRow } from "./RedCannonRow";
import { RedConverterReadout } from "./RedConverterReadout";
import { useRedConverter } from "./use-red-converter";
import { lab } from "./lab.styles";
import { red } from "./ReductionLabs.styles";

/**
 * Lab 1 · Iman's firing sheet. Set → pattern: a set Z ⊆ ℤ⁺ is played on the cannons, cannon n fires iff
 * n ∈ Z, which is f(Z). Pattern → set: a pattern s is read back into Z = {n : s(n) = 1}, and f(Z) = s.
 */
export function RedConverterCard({ config, names }: { readonly config: RedConverterConfig; readonly names: RedNames }) {
  const conv = useRedConverter(config, names);
  const { state } = conv;
  const isSetMode = state.mode === "set";

  const showSets = () => conv.setMode("set");
  const showPatterns = () => conv.setMode("pattern");
  const modeTex = isSetMode ? names.fTex : names.inverseTex;
  const presetsLabel = isSetMode ? config.setsLabel : config.patternsLabel;
  const presetButtons = map(conv.presets, ({ id, label }) => {
    const choosePreset = () => conv.choose(id);
    return (
      <button key={id} type="button" onClick={choosePreset} className={lab.toggle({ active: conv.preset?.id === id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const isInspectOn = state.inspect !== null && conv.bits[state.inspect - 1] === 1;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={red.row()}>
        <div className={lab.segment()}>
          <button type="button" onClick={showSets} className={lab.segmentItem({ active: isSetMode })}>{config.setModeLabel}</button>
          <button type="button" onClick={showPatterns} className={lab.segmentItem({ active: !isSetMode })}>{config.patternModeLabel}</button>
        </div>
      </div>
      <div className={red.texBox()}><MathTex tex={modeTex} /></div>

      <div className={red.row()}>
        <span className={lab.label()}>{presetsLabel}</span>
        {presetButtons}
        <span className={lab.toggle({ active: state.custom !== null, outlined: true, className: "cursor-default" })}>{config.customLabel}</span>
        <button type="button" onClick={conv.clear} className={lab.toggle({ outlined: true })}>
          <Eraser className="mr-1 inline h-3.5 w-3.5" />{config.clearLabel}
        </button>
      </div>

      <RedCannonRow bits={conv.bits} cannonWord={names.cannonWord} picked={state.inspect} onPick={conv.toggle} />
      <p className={lab.label({ className: "text-center" })}>{config.toggleHint}</p>

      <RedConverterReadout
        config={config}
        mode={state.mode}
        preset={conv.preset}
        isCustom={state.custom !== null}
        tex={conv.tex}
        bits={conv.bits}
        isFiniteSet={conv.finite}
        inspect={state.inspect}
        isInspectOn={isInspectOn}
      />
    </section>
  );
}
