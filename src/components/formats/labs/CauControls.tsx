"use client";

import React from "react";
import { Search, ZoomIn } from "lucide-react";
import { map } from "lodash-es";
import type { CauFrac } from "@/data/schema/cauchy-lab";
import { RichMathText } from "@/components/RichMathText";
import { lab } from "./lab.styles";
import { cau } from "./CauchyLabs.styles";

/** A row of chips: the sequences (or pairs) on offer. */
export function CauChips({ label, items, active, onPick }: { readonly label: string; readonly items: { id: string; label: string }[]; readonly active: number; readonly onPick: (i: number) => void }) {
  const sequenceButtons = map(items, ({ id, label }, i) => {
    const pickSequence = () => onPick(i);
    return (
      <button key={id} type="button" onClick={pickSequence} className={lab.toggle({ active: i === active, outlined: true })}>
        <RichMathText text={label} />
      </button>
    );
  });
  return (
    <div className="space-y-1.5">
      <span className={lab.label({ size: "xs", caps: true })}>{label}</span>
      <div className={cau.row()}>
        {sequenceButtons}
      </div>
    </div>
  );
}

/** The choice of ε (a positive rational), shown as fractions. */
export function CauEpsChips({ label, epsilons, active, onPick }: { readonly label: string; readonly epsilons: CauFrac[]; readonly active: number; readonly onPick: (i: number) => void }) {
  const epsilonButtons = map(epsilons, ({ q, p }, i) => {
    const pickEpsilon = () => onPick(i);
    const epsilonText = q === 1 ? p : `${p}/${q}`;
    return (
      <button key={`${p}/${q}`} type="button" onClick={pickEpsilon} className={lab.toggle({ active: i === active, shape: "tile", className: "px-3" })}>
        {epsilonText}
      </button>
    );
  });
  return (
    <div className={cau.row()}>
      <span className={lab.label()}>{label}</span>
      {epsilonButtons}
    </div>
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

/** ℓ on a slider, with Bapa Lodo's “find ℓ” and a zoom onto the terms beyond ℓ. */
export function CauEllRow(p: CauEllRowProps) {
  const changeEll = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => p.onEll(Number(target.value));
  return (
    <div className="space-y-2">
      <div className={cau.sliderRow()}>
        <span className={lab.label()}>{p.label}</span>
        <input type="range" min={0} max={p.maxEll} value={p.ell} onChange={changeEll} className={cau.slider()} aria-label={p.label} />
        <span className={cau.value()}>{p.ell}</span>
      </div>
      <div className={cau.row()}>
        <button type="button" onClick={p.onFind} className={lab.toggle({ active: true })}>
          <Search className="mr-1 inline h-3.5 w-3.5" />{p.findLabel}
        </button>
        <button type="button" onClick={p.onZoom} className={lab.toggle({ active: p.isZoomed, outlined: true })} aria-pressed={p.isZoomed}>
          <ZoomIn className="mr-1 inline h-3.5 w-3.5" />{p.zoomLabel}
        </button>
      </div>
    </div>
  );
}
