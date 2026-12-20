"use client";

import React from "react";
import type { PairingBenchConfiguration, PairingNames } from "@/data/schema/pairing-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { PairingDrawerGrid } from "./PairingDrawerGrid";
import { PairingEncodePanel } from "./PairingEncodePanel";
import { PairingDecodePanel } from "./PairingDecodePanel";
import { decodeLabel, decodeTone, encodeLabel, encodeTone } from "./pairing-tones";
import { usePairingBench, type PairingBenchState } from "./use-pairing-bench";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { pairing } from "./PairingLabs.styles";

interface DirectionTabsProps {
  readonly state: PairingBenchState;
  readonly configuration: PairingBenchConfiguration;
  readonly showEncode: () => void;
  readonly isEncoding: boolean;
  readonly showDecode: () => void;
  readonly bench: ReturnType<typeof usePairingBench>;
}

/** From drawer to code, or from code to drawer. */
function DirectionTabs({ state, configuration, showEncode, isEncoding, showDecode, bench }: DirectionTabsProps) {
  const showAllLabel = state.shouldShowAll ? configuration.hideAllLabel : configuration.showAllLabel;
  const allButtonClassName = lab.toggle({ active: state.shouldShowAll, outlined: true });
  return (
    <div className={pairing.row()}>
      <div className={lab.segment()}>
        <button type={BUTTON_TYPE} onClick={showEncode} className={lab.segmentItem({ active: isEncoding })}>
          {configuration.encodeLabel}
        </button>
        <button type={BUTTON_TYPE} onClick={showDecode} className={lab.segmentItem({ active: !isEncoding })}>
          {configuration.decodeLabel}
        </button>
      </div>
      <button type={BUTTON_TYPE} onClick={bench.toggleAll} className={allButtonClassName}>
        {showAllLabel}
      </button>
    </div>
  );
}

interface PairingBenchCardProps {
  readonly configuration: PairingBenchConfiguration;
  readonly names: PairingNames;
}

/**
 * Lab 1 · Engkong Liong's ledger bench. Encoding: pick a drawer ⟨n, m⟩, read its aisle n + m, the
 * triangular number at the head of the aisle and n steps down, and check it by counting along the
 * zig-zag. Decoding: from a code, the largest triangular number not above it gives the aisle, then n and m.
 */
export function PairingBenchCard({ configuration, names }: PairingBenchCardProps) {
  const bench = usePairingBench(configuration);
  const { state, decoded } = bench;
  const isEncoding = state.mode === "encode";
  const focus = isEncoding ? state.target : decoded;

  const showEncode = () => bench.setMode("encode");
  const showDecode = () => bench.setMode("decode");

  const drawerTone = isEncoding ? encodeTone(state.target, state.count) : decodeTone(decoded);
  const drawerLabel = isEncoding
    ? encodeLabel(state.target, state.count, state.shouldShowAll)
    : decodeLabel(decoded, state.shouldShowAll);
  const modePanel = isEncoding ? (
    <PairingEncodePanel
      configuration={configuration}
      names={names}
      target={state.target}
      count={state.count}
      limit={bench.countLimit}
      onCount={bench.setCount}
    />
  ) : (
    <PairingDecodePanel configuration={configuration} names={names} code={state.code} onCode={bench.setCode} />
  );

  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <DirectionTabs
        state={state}
        configuration={configuration}
        showEncode={showEncode}
        isEncoding={isEncoding}
        showDecode={showDecode}
        bench={bench}
      />
      <FormulaBox className={pairing.texBox()} tex={names.formulaTex} />

      <div className={pairing.layout()}>
        <div className={pairing.panel()}>
          <PairingDrawerGrid
            rows={configuration.size}
            columns={configuration.size}
            names={names}
            toneOf={drawerTone}
            labelOf={drawerLabel}
            onPick={bench.pick}
            lit={focus}
          />
          <p className={LAB_LOOKS.centredLabel}>{configuration.pickHint}</p>
        </div>
        <div className={pairing.panel()}>{modePanel}</div>
      </div>
    </LabCard>
  );
}
