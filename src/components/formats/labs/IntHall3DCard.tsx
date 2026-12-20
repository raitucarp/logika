"use client";

import React, { useMemo } from "react";
import { Archive, RotateCcw } from "lucide-react";
import type { IntHallConfig } from "@/data/schema/integers-lab";
import { LabAction } from "./LabAction";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { pairText } from "./int-math";
import { IntHall3D } from "./IntHall3D";
import { ZigStepper } from "./ZigStepper";
import { useIntHall } from "./use-int-hall";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_TONES } from "./lab-looks";
import { int } from "./IntegersLabs.styles";

const INT_HALL3_D_CARD = {
  goldStep: { className: int.step({ tone: "gold" }) },
  okVerdict: { className: int.verdict({ ok: true }) },
  inSwatch: { className: int.swatch({ kind: "in" }) },
  outSwatch: { className: int.swatch({ kind: "out" }) },
  boxSwatch: { className: int.swatch({ kind: "box" }) },
} as const;

/**
 * Lab 3 · the auction hall in 3D: Wahyu lays each boat's slip on the table, its crates in and out stacked beside
 * it; "file" sends the slip flying into Mbah Sumi's box for its balance. Boxes fill with slips that look nothing
 * alike yet share a balance; click a box to read them. The steppers write a slip of your own.
 */
export function IntHall3DCard({ config }: { readonly config: IntHallConfig }) {
  const st = useIntHall(config);
  const words = useMemo(
    () => ({ stageIn: config.stageIn, stageOut: config.stageOut, sumi: config.stageSumi, wahyu: config.stageWahyu }),
    [config.stageIn, config.stageOut, config.stageSumi, config.stageWahyu],
  );

  const changeIn = (v: number) => st.setField("masuk", v);
  const changeOut = (v: number) => st.setField("keluar", v);
  const filedNote = st.filedLine ? <RichLine className={INT_HALL3_D_CARD.goldStep.className} text={st.filedLine} /> : null;
  const pickedNote = st.pickedLine ? <RichLine className={INT_HALL3_D_CARD.okVerdict.className} text={st.pickedLine} /> : null;
  const doneNote = st.isDone ? <RichLine className={int.note()} text={config.doneLine} /> : null;
  return (
    <LabCard tone={LAB_TONES.gold} heading={config}>
      <div className={int.row()}>
        <ZigStepper label={config.masukLabel} value={st.current.masuk} max={config.max} onChange={changeIn} />
        <ZigStepper label={config.keluarLabel} value={st.current.keluar} max={config.max} onChange={changeOut} />
        <LabAction icon={Archive} label={config.fileLabel} onClick={st.file} className={LAB_BUTTONS.main} />
        <LabAction icon={RotateCcw} label={config.resetLabel} onClick={st.reset} />
      </div>

      <IntHall3D max={config.max} words={words} view={st.view} hint={config.stageHint} onPick={st.pick} />

      <div className={int.legend()}>
        <LegendItem className={int.legendItem()} swatch={INT_HALL3_D_CARD.inSwatch.className} label={config.legendIn} />
        <LegendItem className={int.legendItem()} swatch={INT_HALL3_D_CARD.outSwatch.className} label={config.legendOut} />
        <LegendItem className={int.legendItem()} swatch={INT_HALL3_D_CARD.boxSwatch.className} label={config.legendBox} />
      </div>

      <div className={int.panel()}>
        <RichLine className={int.step()} text={fill(config.tableLine, { boat: st.current.boat, pair: pairText(st.current) })} />
        {filedNote}
        {pickedNote}
        {doneNote}
      </div>
    </LabCard>
  );
}
