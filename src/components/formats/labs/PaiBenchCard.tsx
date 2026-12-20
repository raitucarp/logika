"use client";

import React from "react";
import type { PaiBenchConfig, PaiNames } from "@/data/schema/pairing-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { PaiDrawerGrid } from "./PaiDrawerGrid";
import { PaiEncodePanel } from "./PaiEncodePanel";
import { PaiDecodePanel } from "./PaiDecodePanel";
import { decodeLabel, decodeTone, encodeLabel, encodeTone } from "./pai-tones";
import { usePaiBench, type PaiBenchState } from "./use-pai-bench";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { pai } from "./PairingLabs.styles";

interface DirectionTabsProps {
  readonly state: PaiBenchState;
  readonly config: PaiBenchConfig;
  readonly showEncode: () => void;
  readonly isEncoding: boolean;
  readonly showDecode: () => void;
  readonly bench: ReturnType<typeof usePaiBench>;
}

/** From drawer to code, or from code to drawer. */
function DirectionTabs({ state, config, showEncode, isEncoding, showDecode, bench }: DirectionTabsProps) {
  const showAllLabel = state.shouldShowAll ? config.hideAllLabel : config.showAllLabel;
  const allButtonClassName = lab.toggle({ active: state.shouldShowAll, outlined: true });
  return (
    <div className={pai.row()}>
      <div className={lab.segment()}>
        <button type={BUTTON_TYPE} onClick={showEncode} className={lab.segmentItem({ active: isEncoding })}>
          {config.encodeLabel}
        </button>
        <button type={BUTTON_TYPE} onClick={showDecode} className={lab.segmentItem({ active: !isEncoding })}>
          {config.decodeLabel}
        </button>
      </div>
      <button type={BUTTON_TYPE} onClick={bench.toggleAll} className={allButtonClassName}>
        {showAllLabel}
      </button>
    </div>
  );
}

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

  const drawerTone = isEncoding ? encodeTone(state.target, state.count) : decodeTone(decoded);
  const drawerLabel = isEncoding ? encodeLabel(state.target, state.count, state.shouldShowAll) : decodeLabel(decoded, state.shouldShowAll);
  const modePanel = isEncoding ? (
    <PaiEncodePanel
      config={config}
      names={names}
      target={state.target}
      count={state.count}
      limit={bench.countLimit}
      onCount={bench.setCount}
    />
  ) : (
    <PaiDecodePanel config={config} names={names} code={state.code} onCode={bench.setCode} />
  );

  return (
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <DirectionTabs state={state} config={config} showEncode={showEncode} isEncoding={isEncoding} showDecode={showDecode} bench={bench} />
      <FormulaBox className={pai.texBox()} tex={names.formulaTex} />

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
          <p className={LAB_LOOKS.centredLabel}>{config.pickHint}</p>
        </div>
        <div className={pai.panel()}>{modePanel}</div>
      </div>
    </LabCard>
  );
}
