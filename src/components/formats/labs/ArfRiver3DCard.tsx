"use client";

import React from "react";
import { Package, LifeBuoy, Plus, RotateCcw } from "lucide-react";
import type { ArfRiverConfig } from "@/data/schema/arith-reflections-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { ArfRiver3D } from "./ArfRiver3D";
import { useArfRiver } from "./use-arf-river";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { arf } from "./ArithReflectionsLabs.styles";

const ARF_RIVER3_D_CARD = {
  crateButton: { type: BUTTON_TYPE, className: lab.toggle({ active: true, className: "disabled:opacity-50" }) },
  floatButton: { type: BUTTON_TYPE, className: lab.toggle({ className: "disabled:opacity-50" }) },
  pairButton: { type: BUTTON_TYPE, className: lab.toggle({ outlined: true, className: "disabled:opacity-50" }) },
  crateSwatch: { className: arf.swatch({ kind: "crate" }) },
  floatSwatch: { className: arf.swatch({ kind: "float" }) },
  lineSwatch: { className: arf.swatch({ kind: "line" }) },
  uluSide: { className: arf.side({ who: "ulu", className: "text-sm leading-relaxed text-ink" }) },
  ilirSide: { className: arf.side({ who: "ilir", className: "text-sm leading-relaxed text-ink" }) },
  okVerdict: { className: arf.verdict({ ok: true }) },
} as const;

interface LoadButtonsProps {
  readonly st: ReturnType<typeof useArfRiver>;
  readonly config: ArfRiverConfig;
}

/** The buttons that put a crate, a float or a pair of both on the rope. */
function LoadButtons({ st, config }: LoadButtonsProps) {
  return (
    <div className={arf.row()}>
      <button {...ARF_RIVER3_D_CARD.crateButton} onClick={st.addCrate} disabled={st.isCrateFull}>
        <Package className={LAB_LOOKS.leadingIcon} />
        {config.crateLabel}
      </button>
      <button {...ARF_RIVER3_D_CARD.floatButton} onClick={st.addFloat} disabled={st.isFloatFull}>
        <LifeBuoy className={LAB_LOOKS.leadingIcon} />
        {config.floatLabel}
      </button>
      <button {...ARF_RIVER3_D_CARD.pairButton} onClick={st.addPair} disabled={st.isPairFull}>
        <Plus className={LAB_LOOKS.leadingIcon} />
        {config.pairLabel}
      </button>
      <LabAction icon={RotateCcw} label={config.resetLabel} onClick={st.reset} />
    </div>
  );
}

/**
 * Lab 3 · the Musi in 3D: Tukang Ulu's bamboo raft house and Tukang Ilir's timber-log raft house, built from
 * different plans, take the same cargo. Each keeps its own record (⟨sacks, floats⟩ against the mirrored
 * ‖sacks, floats‖: other sets), yet both ride at the same depth on the gauge; a sack and a float together change
 * both records but not the depth.
 */
export function ArfRiver3DCard({ config }: { readonly config: ArfRiverConfig }) {
  const st = useArfRiver(config);
  const pairNote = st.isPaired ? <RichLine className={arf.note()} text={config.pairNote} /> : null;
  const planNote = st.planLine ? <RichLine className={arf.note()} text={st.planLine} /> : null;
  return (
    <LabCard tone={LAB_TONES.gold} heading={config}>
      <LoadButtons st={st} config={config} />

      <ArfRiver3D max={config.max} view={st.view} hint={config.stageHint} onPick={st.pick} />

      <div className={arf.legend()}>
        <LegendItem className={arf.legendItem()} swatch={ARF_RIVER3_D_CARD.crateSwatch.className} label={config.legendCrate} />
        <LegendItem className={arf.legendItem()} swatch={ARF_RIVER3_D_CARD.floatSwatch.className} label={config.legendFloat} />
        <LegendItem className={arf.legendItem()} swatch={ARF_RIVER3_D_CARD.lineSwatch.className} label={config.legendLine} />
      </div>

      <div className={arf.layout()}>
        <RichLine className={ARF_RIVER3_D_CARD.uluSide.className} text={st.uluLine} />
        <RichLine className={ARF_RIVER3_D_CARD.ilirSide.className} text={st.ilirLine} />
      </div>
      <RichLine className={ARF_RIVER3_D_CARD.okVerdict.className} text={st.levelLine} />
      {pairNote}
      {planNote}
    </LabCard>
  );
}
