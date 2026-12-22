"use client";

import React from "react";
import { PiPackageBold, PiLifebuoyBold, PiPlusBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import type { ArithmetizationRiverConfiguration } from "@/data/schema/arithmetic-reflections-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { ArithmetizationRiver3D } from "./ArithmetizationRiver3D";
import { useArithmetizationRiver } from "./use-arithmetization-river";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { arithmetization } from "./ArithmeticReflectionsLabs.styles";

const ARITHMETIZATION_RIVER_3D_CARD = {
  crateButton: { type: BUTTON_TYPE, className: lab.toggle({ active: true, className: "disabled:opacity-50" }) },
  floatButton: { type: BUTTON_TYPE, className: lab.toggle({ className: "disabled:opacity-50" }) },
  pairButton: { type: BUTTON_TYPE, className: lab.toggle({ outlined: true, className: "disabled:opacity-50" }) },
  crateSwatch: { className: arithmetization.swatch({ kind: "crate" }) },
  floatSwatch: { className: arithmetization.swatch({ kind: "float" }) },
  lineSwatch: { className: arithmetization.swatch({ kind: "line" }) },
  uluSide: { className: arithmetization.side({ who: "ulu", className: "text-sm leading-relaxed text-ink" }) },
  ilirSide: { className: arithmetization.side({ who: "ilir", className: "text-sm leading-relaxed text-ink" }) },
  okVerdict: { className: arithmetization.verdict({ ok: true }) },
} as const;

interface LoadButtonsProps {
  readonly state: ReturnType<typeof useArithmetizationRiver>;
  readonly configuration: ArithmetizationRiverConfiguration;
}

/** The buttons that put a crate, a float or a pair of both on the rope. */
function LoadButtons({ state, configuration }: LoadButtonsProps) {
  return (
    <div className={arithmetization.row()}>
      <button {...ARITHMETIZATION_RIVER_3D_CARD.crateButton} onClick={state.addCrate} disabled={state.isCrateFull}>
        <PiPackageBold className={LAB_LOOKS.leadingIcon} />
        {configuration.crateLabel}
      </button>
      <button {...ARITHMETIZATION_RIVER_3D_CARD.floatButton} onClick={state.addFloat} disabled={state.isFloatFull}>
        <PiLifebuoyBold className={LAB_LOOKS.leadingIcon} />
        {configuration.floatLabel}
      </button>
      <button {...ARITHMETIZATION_RIVER_3D_CARD.pairButton} onClick={state.addPair} disabled={state.isPairFull}>
        <PiPlusBold className={LAB_LOOKS.leadingIcon} />
        {configuration.pairLabel}
      </button>
      <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={state.reset} />
    </div>
  );
}

interface ArithmetizationRiver3DCardProps {
  readonly configuration: ArithmetizationRiverConfiguration;
}

/**
 * Lab 3 · the Musi in 3D: Tukang Ulu's bamboo raft house and Tukang Ilir's timber-log raft house, built from
 * different plans, take the same cargo. Each keeps its own record (⟨sacks, floats⟩ against the mirrored
 * ‖sacks, floats‖: other sets), yet both ride at the same depth on the gauge; a sack and a float together change
 * both records but not the depth.
 */
export function ArithmetizationRiver3DCard({ configuration }: ArithmetizationRiver3DCardProps) {
  const state = useArithmetizationRiver(configuration);
  const pairNote = state.isPaired ? (
    <RichLine className={arithmetization.note()} text={configuration.pairNote} />
  ) : null;
  const planNote = state.planLine ? <RichLine className={arithmetization.note()} text={state.planLine} /> : null;
  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <LoadButtons state={state} configuration={configuration} />

      <ArithmetizationRiver3D
        max={configuration.max}
        view={state.view}
        hint={configuration.stageHint}
        onPick={state.pick}
      />

      <div className={arithmetization.legend()}>
        <LegendItem
          className={arithmetization.legendItem()}
          swatch={ARITHMETIZATION_RIVER_3D_CARD.crateSwatch.className}
          label={configuration.legendCrate}
        />
        <LegendItem
          className={arithmetization.legendItem()}
          swatch={ARITHMETIZATION_RIVER_3D_CARD.floatSwatch.className}
          label={configuration.legendFloat}
        />
        <LegendItem
          className={arithmetization.legendItem()}
          swatch={ARITHMETIZATION_RIVER_3D_CARD.lineSwatch.className}
          label={configuration.legendLine}
        />
      </div>

      <div className={arithmetization.layout()}>
        <RichLine className={ARITHMETIZATION_RIVER_3D_CARD.uluSide.className} text={state.uluLine} />
        <RichLine className={ARITHMETIZATION_RIVER_3D_CARD.ilirSide.className} text={state.ilirLine} />
      </div>
      <RichLine className={ARITHMETIZATION_RIVER_3D_CARD.okVerdict.className} text={state.levelLine} />
      {pairNote}
      {planNote}
    </LabCard>
  );
}
