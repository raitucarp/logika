"use client";

import React from "react";
import type { PaiBenchConfig, PaiNames } from "@/data/schema/pairing-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { PaiDrawerGrid } from "./PaiDrawerGrid";
import { PaiEncodePanel } from "./PaiEncodePanel";
import { PaiDecodePanel } from "./PaiDecodePanel";
import { decodeLabel, decodeTone, encodeLabel, encodeTone } from "./pai-tones";
import { usePaiBench } from "./use-pai-bench";
import { lab } from "./lab.styles";
import { pai } from "./PairingLabs.styles";

/**
 * Lab 1 · Engkong Liong's ledger bench. Encoding: pick a drawer ⟨n, m⟩, read its aisle n + m, the
 * triangular number at the head of the aisle and n steps down, and check it by counting along the
 * zig-zag. Decoding: from a code, the largest triangular number not above it gives the aisle, then n and m.
 */
export function PaiBenchCard({ config, names }: { config: PaiBenchConfig; names: PaiNames }) {
  const bench = usePaiBench(config);
  const { state, decoded } = bench;
  const encoding = state.mode === "encode";
  const focus = encoding ? state.target : decoded;

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={pai.row()}>
        <div className={lab.segment()}>
          <button type="button" onClick={() => bench.setMode("encode")} className={lab.segmentItem({ active: encoding })}>{config.encodeLabel}</button>
          <button type="button" onClick={() => bench.setMode("decode")} className={lab.segmentItem({ active: !encoding })}>{config.decodeLabel}</button>
        </div>
        <button type="button" onClick={bench.toggleAll} className={lab.toggle({ active: state.showAll, outlined: true })}>
          {state.showAll ? config.hideAllLabel : config.showAllLabel}
        </button>
      </div>
      <div className={pai.texBox()}><MathTex tex={names.formulaTex} /></div>

      <div className={pai.layout()}>
        <div className={pai.panel()}>
          <PaiDrawerGrid
            rows={config.size}
            cols={config.size}
            names={names}
            toneOf={encoding ? encodeTone(state.target, state.count) : decodeTone(decoded)}
            labelOf={encoding ? encodeLabel(state.target, state.count, state.showAll) : decodeLabel(decoded, state.showAll)}
            onPick={bench.pick}
            lit={focus}
          />
          <p className={lab.label({ className: "text-center" })}>{config.pickHint}</p>
        </div>
        <div className={pai.panel()}>
          {encoding ? (
            <PaiEncodePanel config={config} names={names} target={state.target} count={state.count} limit={bench.countLimit} onCount={bench.setCount} />
          ) : (
            <PaiDecodePanel config={config} names={names} code={state.code} onCode={bench.setCode} />
          )}
        </div>
      </div>
    </section>
  );
}
