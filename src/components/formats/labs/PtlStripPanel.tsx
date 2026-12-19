"use client";

import React, { useState } from "react";
import { map, range, round } from "lodash-es";
import type { PtlStripConfig } from "@/data/schema/partial-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { fillSlots } from "./ptl-book-math";
import { decimalPlain, decimalTex, fractionPlain, fractionTex, reciprocal } from "./ptl-strip-math";
import { lab } from "./lab.styles";
import { ptl } from "./PartialLabs.styles";

const W = 320;
const PAD = 22;
const TOP_Y = 40;
const LOW_Y = 104;
const GOLD = "var(--accent-gold)";
const TEAL = "var(--accent-secondary)";
const RED = "var(--accent-primary)";
const INK = "var(--ink-secondary)";

/** The example f(x) = 1/x on a strip of the real line: every x has its value below it, except x = 0. */
export function PtlStripPanel({ config }: { readonly config: PtlStripConfig }) {
  const [x, setX] = useState(config.start);
  const { min, max, step } = config;
  const px = (v: number) => round(PAD + ((Math.max(min, Math.min(max, v)) - min) / (max - min)) * (W - 2 * PAD), 2);
  const value = reciprocal(x, step);
  const grid = map(range(0, Math.round((max - min) / step) + 1), (k) => round(min + k * step, 4));
  const slots = value ? { x: decimalPlain(x), y: fractionPlain(value) } : { x: "0", y: "" };
  const texSlots = value ? { x: decimalTex(x), y: fractionTex(value) } : { x: "0", y: "" };

  const strandPaths = map(grid, (g) => {
    const r = reciprocal(g, step);
    return r && Math.abs(r.value) <= max ? (
      <path key={`ghost-${g}`} d={`M${px(g)} ${TOP_Y} L${px(r.value)} ${LOW_Y}`} stroke={INK} strokeWidth="0.6" opacity={0.25} />
    ) : null;
  });
  const axes = map([TOP_Y, LOW_Y], (y) => {
    const axisTicks = map(range(Math.ceil(min), Math.floor(max) + 1), (t) => (
      <g key={t}>
        <path d={`M${px(t)} ${y - 4} V${y + 4}`} stroke={INK} strokeWidth="1" />
        <text x={px(t)} y={y + 16} textAnchor="middle" fontSize="12" fill="var(--ink-muted)">{t}</text>
      </g>
    ));
    return (
      <g key={y}>
        <path d={`M${PAD - 8} ${y} H${W - PAD + 8}`} stroke={INK} strokeWidth="1.4" />
        {axisTicks}
      </g>
    );
  });
  const pickedStrand = value ? (
    <g>
      <path d={`M${px(x)} ${TOP_Y} L${px(value.value)} ${LOW_Y}`} stroke={GOLD} strokeWidth="2.4" />
      <circle cx={px(value.value)} cy={LOW_Y} r={6} fill={TEAL} />
      <circle cx={px(x)} cy={TOP_Y} r={6} fill={GOLD} />
    </g>
  ) : (
    <g>
      <circle cx={px(0)} cy={TOP_Y} r={6} fill="var(--bg-surface)" stroke={RED} strokeWidth="2" strokeDasharray="2 2" />
      <text x={px(0) + 12} y={TOP_Y - 8} fontSize="16" fontWeight="bold" fill={RED}>↑</text>
    </g>
  );
  const changeX = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => setX(Number(target.value));
  const valueTex = value ? fillSlots(config.definedTex, texSlots) : config.undefinedTex;
  const valueNote = value ? fillSlots(config.definedNote, slots) : config.undefinedNote;
  return (
    <div className={ptl.frame({ className: "space-y-3" })}>
      <div>
        <h3 className="font-display text-lg font-bold"><RichMathText text={config.title} /></h3>
        <p className="mt-1 text-sm leading-relaxed text-ink-soft"><RichMathText text={config.hint} /></p>
      </div>
      <svg viewBox={`0 0 ${W} 136`} className="h-auto w-full select-none" fill="none">
        <text x={PAD} y={16} fontSize="12" fill="var(--ink-muted)">{config.argLine}</text>
        <text x={PAD} y={130} fontSize="12" fill="var(--ink-muted)">{config.valueLine}</text>
        {strandPaths}
        {axes}
        {pickedStrand}
      </svg>
      <label className="block space-y-1">
        <span className={lab.label()}><RichMathText text={config.sliderLabel} /></span>
        <input type="range" min={min} max={max} step={step} value={x} onChange={changeX} className={ptl.slider()} />
      </label>
      <div className={ptl.listing()}>
        <MathTex tex={valueTex} />
        <MathTex tex={config.domTex} />
      </div>
      <p className={ptl.note()}><RichMathText text={valueNote} /></p>
    </div>
  );
}
