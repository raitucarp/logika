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
export function PalSplitCard({ config, names }: { config: PalSplitConfig; names: PalNames }) {
  const split = usePalSplit(config);
  const decoding = split.mode === "decode";
  const pair = decoding ? rowerAt(split.seat) : { n: split.n, m: split.m };

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={pal.row()}>
        <div className={lab.segment()}>
          <button type="button" onClick={() => split.switchTo("decode")} className={lab.segmentItem({ active: decoding })}>{config.decodeLabel}</button>
          <button type="button" onClick={() => split.switchTo("encode")} className={lab.segmentItem({ active: !decoding })}>{config.encodeLabel}</button>
        </div>
        {decoding && (
          <button type="button" onClick={split.toggleCode} className={lab.toggle({ active: split.useCode, outlined: true })}>
            <Hash className="mr-1 inline h-3.5 w-3.5" />{split.useCode ? config.seatSwitchLabel : config.codeSwitchLabel}
          </button>
        )}
      </div>
      <div className={pal.texBox()}><MathTex tex={names.formulaTex} /></div>

      <div className={pal.panel()}>
        {decoding ? (
          <PalSplitDecode config={config} names={names} seat={split.seat} useCode={split.useCode} onSeat={split.setSeat} />
        ) : (
          <PalSplitEncode config={config} names={names} n={split.n} m={split.m} onN={split.setN} onM={split.setM} />
        )}
      </div>

      <div className={pal.note()}>
        <div className={pal.texBox({ className: "mb-2" })}><MathTex tex={config.zigzagTex} /></div>
        <RichMathText text={fill(config.compareStep, { n: pair.n, m: pair.m, zig: zigzag(pair), code: codeOf(pair) })} />
      </div>
    </section>
  );
}
