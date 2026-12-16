"use client";

import React from "react";
import { Search, ZoomIn } from "lucide-react";
import { map } from "lodash-es";
import type { CauFrac } from "@/data/schema/cauchy-lab";
import { RichMathText } from "@/components/RichMathText";
import { lab } from "./lab.styles";
import { cau } from "./CauchyLabs.styles";

/** A row of chips: the sequences (or pairs) on offer. */
export function CauChips({ label, items, active, onPick }: { label: string; items: { id: string; label: string }[]; active: number; onPick: (i: number) => void }) {
  return (
    <div className="space-y-1.5">
      <span className={lab.label({ size: "xs", caps: true })}>{label}</span>
      <div className={cau.row()}>
        {map(items, (it, i) => (
          <button key={it.id} type="button" onClick={() => onPick(i)} className={lab.toggle({ active: i === active, outlined: true })}>
            <RichMathText text={it.label} />
          </button>
        ))}
      </div>
    </div>
  );
}

/** The choice of ε (a positive rational), shown as fractions. */
export function CauEpsChips({ label, epsilons, active, onPick }: { label: string; epsilons: CauFrac[]; active: number; onPick: (i: number) => void }) {
  return (
    <div className={cau.row()}>
      <span className={lab.label()}>{label}</span>
      {map(epsilons, (e, i) => (
        <button key={`${e.p}/${e.q}`} type="button" onClick={() => onPick(i)} className={lab.toggle({ active: i === active, shape: "tile", className: "px-3" })}>
          {e.q === 1 ? e.p : `${e.p}/${e.q}`}
        </button>
      ))}
    </div>
  );
}

interface CauEllRowProps {
  label: string;
  ell: number;
  maxEll: number;
  findLabel: string;
  zoomLabel: string;
  zoom: boolean;
  onEll: (v: number) => void;
  onFind: () => void;
  onZoom: () => void;
}

/** ℓ on a slider, with Bapa Lodo's “find ℓ” and a zoom onto the terms beyond ℓ. */
export function CauEllRow(p: CauEllRowProps) {
  return (
    <div className="space-y-2">
      <div className={cau.sliderRow()}>
        <span className={lab.label()}>{p.label}</span>
        <input type="range" min={0} max={p.maxEll} value={p.ell} onChange={(e) => p.onEll(Number(e.target.value))} className={cau.slider()} aria-label={p.label} />
        <span className={cau.value()}>{p.ell}</span>
      </div>
      <div className={cau.row()}>
        <button type="button" onClick={p.onFind} className={lab.toggle({ active: true })}>
          <Search className="mr-1 inline h-3.5 w-3.5" />{p.findLabel}
        </button>
        <button type="button" onClick={p.onZoom} className={lab.toggle({ active: p.zoom, outlined: true })} aria-pressed={p.zoom}>
          <ZoomIn className="mr-1 inline h-3.5 w-3.5" />{p.zoomLabel}
        </button>
      </div>
    </div>
  );
}
