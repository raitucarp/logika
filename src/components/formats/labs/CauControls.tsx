"use client";

import React from "react";
import { Search, ZoomIn } from "lucide-react";
import { map } from "lodash-es";
import type { CauFrac } from "@/data/schema/cauchy-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { LAB_BUTTONS, LAB_LOOKS, LAB_STACKS, RANGE_TYPE } from "./lab-looks";
import { lab } from "./lab.styles";
import { cau } from "./CauchyLabs.styles";

/** A row of chips: the sequences (or pairs) on offer. */
export function CauChips({
  label,
  items,
  active,
  onPick,
}: {
  readonly label: string;
  readonly items: { id: string; label: string }[];
  readonly active: number;
  readonly onPick: (i: number) => void;
}) {
  const sequenceButtons = map(items, ({ id, label }, i) => {
    const pickSequence = () => onPick(i);
    const sequenceButtonClassName = lab.toggle({ active: i === active, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={pickSequence} className={sequenceButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  });
  return (
    <LabelledRow className={LAB_STACKS.close} label={label} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <div className={cau.row()}>{sequenceButtons}</div>
    </LabelledRow>
  );
}

/** The choice of ε (a positive rational), shown as fractions. */
export function CauEpsChips({
  label,
  epsilons,
  active,
  onPick,
}: {
  readonly label: string;
  readonly epsilons: CauFrac[];
  readonly active: number;
  readonly onPick: (i: number) => void;
}) {
  const epsilonButtons = map(epsilons, ({ q, p }, i) => {
    const pickEpsilon = () => onPick(i);
    const epsilonText = q === 1 ? p : `${p}/${q}`;
    const epsilonButtonKey = `${p}/${q}`;
    const epsilonButtonClassName = lab.toggle({ active: i === active, shape: "tile", className: "px-3" });
    return (
      <button key={epsilonButtonKey} type={BUTTON_TYPE} onClick={pickEpsilon} className={epsilonButtonClassName}>
        {epsilonText}
      </button>
    );
  });
  return (
    <LabelledRow className={cau.row()} label={label}>
      {epsilonButtons}
    </LabelledRow>
  );
}

interface CauEllRowProps {
  readonly label: string;
  readonly ell: number;
  readonly maxEll: number;
  readonly findLabel: string;
  readonly zoomLabel: string;
  readonly isZoomed: boolean;
  readonly onEll: (v: number) => void;
  readonly onFind: () => void;
  readonly onZoom: () => void;
}

const CAU_ELL_ROW_ELL_SLIDER = { type: RANGE_TYPE, min: 0, className: cau.slider() } as const;

/** ℓ on a slider, with Bapa Lodo's “find ℓ” and a zoom onto the terms beyond ℓ. */
export function CauEllRow(p: CauEllRowProps) {
  const changeEll = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => p.onEll(Number(target.value));
  const zoomButtonClassName = lab.toggle({ active: p.isZoomed, outlined: true });
  return (
    <div className={LAB_STACKS.regular}>
      <LabelledRow className={cau.sliderRow()} label={p.label}>
        <input {...CAU_ELL_ROW_ELL_SLIDER} max={p.maxEll} value={p.ell} onChange={changeEll} aria-label={p.label} />
        <span className={cau.value()}>{p.ell}</span>
      </LabelledRow>
      <div className={cau.row()}>
        <LabAction icon={Search} label={p.findLabel} onClick={p.onFind} className={LAB_BUTTONS.main} />
        <LabAction icon={ZoomIn} label={p.zoomLabel} onClick={p.onZoom} aria-pressed={p.isZoomed} className={zoomButtonClassName} />
      </div>
    </div>
  );
}
