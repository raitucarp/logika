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
export function PaiBenchCard({ config, names }: { readonly config: PaiBenchConfig; readonly names: PaiNames }) {
  const bench = usePaiBench(config);
  const { state, decoded } = bench;
  const isEncoding = state.mode === "encode";
  const focus = isEncoding ? state.target : decoded;

  const showEncode = () => bench.setMode("encode");
  const showDecode = () => bench.setMode("decode");
  const showAllLabel = state.shouldShowAll ? config.hideAllLabel : config.showAllLabel;
  const drawerTone = isEncoding ? encodeTone(state.target, state.count) : decodeTone(decoded);
  const drawerLabel = isEncoding ? encodeLabel(state.target, state.count, state.shouldShowAll) : decodeLabel(decoded, state.shouldShowAll);
  const modePanel = isEncoding ? (
    <PaiEncodePanel config={config} names={names} target={state.target} count={state.count} limit={bench.countLimit} onCount={bench.setCount} />
  ) : (
    <PaiDecodePanel config={config} names={names} code={state.code} onCode={bench.setCode} />
  );
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={pai.row()}>
        <div className={lab.segment()}>
          <button type="button" onClick={showEncode} className={lab.segmentItem({ active: isEncoding })}>{config.encodeLabel}</button>
          <button type="button" onClick={showDecode} className={lab.segmentItem({ active: !isEncoding })}>{config.decodeLabel}</button>
        </div>
        <button type="button" onClick={bench.toggleAll} className={lab.toggle({ active: state.shouldShowAll, outlined: true })}>
          {showAllLabel}
        </button>
      </div>
      <div className={pai.texBox()}><MathTex tex={names.formulaTex} /></div>

      <div className={pai.layout()}>
        <div className={pai.panel()}>
          <PaiDrawerGrid
            rows={config.size}
            cols={config.size}
            names={names}
            toneOf={drawerTone}
            labelOf={drawerLabel}
            onPick={bench.pick}
            lit={focus}
          />
          <p className={lab.label({ className: "text-center" })}>{config.pickHint}</p>
        </div>
        <div className={pai.panel()}>
          {modePanel}
        </div>
      </div>
    </section>
  );
}
