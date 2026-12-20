"use client";

import React from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { map } from "lodash-es";
import type { CauSasandoConfig } from "@/data/schema/cauchy-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { CauSasando3D } from "./CauSasando3D";
import { CauBisectTable } from "./CauBisectTable";
import { CauChips } from "./CauControls";
import { fill } from "./inv-math";
import { useCauSasando } from "./use-cau-sasando";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { cau } from "./CauchyLabs.styles";

const CAU_SASANDO3_D_CARD = {
  goldStep: { className: cau.step({ tone: "gold" }) },
  trailingIcon: { className: "ml-1 inline h-3.5 w-3.5" },
  fSwatch: { className: cau.swatch({ kind: "f" }) },
  gSwatch: { className: cau.swatch({ kind: "g" }) },
  ceilingSwatch: { className: cau.swatch({ kind: "a" }) },
  lubSwatch: { className: cau.swatch({ kind: "lub" }) },
  okVerdict: { className: cau.verdict({ ok: true, className: "space-y-2" }) },
} as const;

interface SasandoReadoutProps {
  readonly st: ReturnType<typeof useCauSasando>;
  readonly config: CauSasandoConfig;
  readonly isAtEnd: boolean;
  readonly mark: string;
}

/** What each halving found, down to the least upper bound. */
function SasandoReadout({ st, config, isAtEnd, mark }: SasandoReadoutProps) {
  const pickedNote = st.picked ? (
    <RichLine className={CAU_SASANDO3_D_CARD.goldStep.className} text={fill(config.picks[st.picked], st.slots)} />
  ) : null;
  const stepClassName = cau.step({ tone: st.n === 0 ? "plain" : "ok" });
  const gapNote =
    st.n > 0 ? (
      <span className={cau.why()}>
        <RichMathText text={fill(config.gapLine, st.slots)} />
      </span>
    ) : null;
  const endNote = isAtEnd ? <RichLine className={CAU_SASANDO3_D_CARD.goldStep.className} text={fill(config.endLine, st.slots)} /> : null;
  const verdictItems = map(config.verdictLines, (line) => <RichLine key={line} text={line} />);
  return (
    <div className={cau.panel()}>
      <RichLine className={cau.note()} text={st.set.note} />
      {pickedNote}
      <p className={stepClassName}>
        <RichMathText text={fill(st.moveLine, st.prevSlots)} />
        {gapNote}
      </p>
      {endNote}
      <CauBisectTable config={config} rows={st.rows} n={st.n} mark={mark} />
      <div {...CAU_SASANDO3_D_CARD.okVerdict}>{verdictItems}</div>
    </div>
  );
}

interface HalvingButtonsProps {
  readonly st: ReturnType<typeof useCauSasando>;
  readonly config: CauSasandoConfig;
  readonly isAtEnd: boolean;
}

/** Step through the halvings, or let them run. */
function HalvingButtons({ st, config, isAtEnd }: HalvingButtonsProps) {
  const playIcon = st.isLive ? <Pause className={LAB_LOOKS.leadingIcon} /> : <Play className={LAB_LOOKS.leadingIcon} />;
  const playLabel = st.isLive ? config.pauseLabel : config.playLabel;
  const isAtStart = st.n === 0;
  const playButtonClassName = lab.toggle({ active: st.isLive, outlined: true });
  const isUntouched = st.n === 0;
  return (
    <div className={cau.row()}>
      <LabAction icon={ChevronLeft} label={config.backLabel} onClick={st.back} disabled={isAtStart} />
      <button type={BUTTON_TYPE} onClick={st.step} disabled={isAtEnd} className={lab.toggle({ active: !isAtEnd })}>
        {config.stepLabel}
        <ChevronRight {...CAU_SASANDO3_D_CARD.trailingIcon} />
      </button>
      <button type={BUTTON_TYPE} onClick={st.togglePlay} disabled={isAtEnd} className={playButtonClassName}>
        {playIcon}
        {playLabel}
      </button>
      <LabAction icon={RotateCcw} label={config.resetLabel} onClick={st.reset} disabled={isUntouched} />
    </div>
  );
}

/**
 * Lab 3 · the sasando in 3D: Ita tunes a string of Bapa Lodo's sasando from above and from below, halving the gap
 * with every turn of the peg, while the bamboo scale beside it zooms in two times at every step.
 */
export function CauSasando3DCard({ config, mark }: { readonly config: CauSasandoConfig; readonly mark: string }) {
  const st = useCauSasando(config, mark);
  const isAtEnd = st.n >= config.maxSteps;

  return (
    <LabCard tone={LAB_TONES.gold} heading={config}>
      <CauChips label={config.setsLabel} items={config.sets} active={st.setIdx} onPick={st.chooseSet} />
      <RichLine className={cau.texBox()} text={st.set.setTex} />
      <HalvingButtons st={st} config={config} isAtEnd={isAtEnd} />

      <CauSasando3D
        setId={st.set.id}
        rows={st.views}
        n={st.n}
        lub={st.lub}
        lubText={st.lubText}
        picked={st.picked}
        hint={config.stageHint}
        tag={st.tag}
        onPick={st.pick}
      />
      <div className={cau.legend()}>
        <LegendItem className={cau.legendItem()} swatch={CAU_SASANDO3_D_CARD.fSwatch.className} label={config.legendF} />
        <LegendItem className={cau.legendItem()} swatch={CAU_SASANDO3_D_CARD.gSwatch.className} label={config.legendG} />
        <LegendItem className={cau.legendItem()} swatch={CAU_SASANDO3_D_CARD.ceilingSwatch.className} label={config.legendA} />
        <LegendItem className={cau.legendItem()} swatch={CAU_SASANDO3_D_CARD.lubSwatch.className} label={config.legendLub} />
      </div>

      <SasandoReadout st={st} config={config} isAtEnd={isAtEnd} mark={mark} />
    </LabCard>
  );
}
