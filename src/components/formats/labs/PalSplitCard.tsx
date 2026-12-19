"use client";

import React from "react";
import { Hash } from "lucide-react";
import type { PalNames, PalSplitConfig } from "@/data/schema/pairing-alt-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { fill } from "./inv-math";
import { codeOf, rowerAt } from "./pal-math";
import { zigzag } from "./pai-math";
import { PalSplitDecode } from "./PalSplitDecode";
import { PalSplitEncode } from "./PalSplitEncode";
import { usePalSplit } from "./use-pal-split";
import { lab } from "./lab.styles";
import { pal } from "./PairingAltLabs.styles";

/**
 * Lab 2 · splitting the jalur in two. Decoding: halve a seat until it is odd; the halvings count the clan n
 * and the odd end is 2m + 1. Encoding: 2ⁿ(2m + 1) − 1. Beside it, the zig-zag code of the same pair.
 */
export function PalSplitCard({ config, names }: { readonly config: PalSplitConfig; readonly names: PalNames }) {
  const split = usePalSplit(config);
  const isDecoding = split.mode === "decode";
  const pair = isDecoding ? rowerAt(split.seat) : { n: split.n, m: split.m };

  const showDecode = () => split.switchTo("decode");
  const showEncode = () => split.switchTo("encode");
  const codeSwitchLabel = split.isCodeUsed ? config.seatSwitchLabel : config.codeSwitchLabel;
  const codeSwitch = isDecoding ? (
    <button type="button" onClick={split.toggleCode} className={lab.toggle({ active: split.isCodeUsed, outlined: true })}>
      <Hash className="mr-1 inline h-3.5 w-3.5" />{codeSwitchLabel}
    </button>
  ) : null;
  const modePanel = isDecoding ? (
    <PalSplitDecode config={config} names={names} seat={split.seat} isCodeUsed={split.isCodeUsed} onSeat={split.setSeat} />
  ) : (
    <PalSplitEncode config={config} names={names} n={split.n} m={split.m} onN={split.setN} onM={split.setM} />
  );
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={pal.row()}>
        <div className={lab.segment()}>
          <button type="button" onClick={showDecode} className={lab.segmentItem({ active: isDecoding })}>{config.decodeLabel}</button>
          <button type="button" onClick={showEncode} className={lab.segmentItem({ active: !isDecoding })}>{config.encodeLabel}</button>
        </div>
        {codeSwitch}
      </div>
      <div className={pal.texBox()}><MathTex tex={names.formulaTex} /></div>

      <div className={pal.panel()}>
        {modePanel}
      </div>

      <div className={pal.note()}>
        <div className={pal.texBox({ className: "mb-2" })}><MathTex tex={config.zigzagTex} /></div>
        <RichMathText text={fill(config.compareStep, { n: pair.n, m: pair.m, zig: zigzag(pair), code: codeOf(pair) })} />
      </div>
    </section>
  );
}
