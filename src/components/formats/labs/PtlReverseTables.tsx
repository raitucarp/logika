"use client";

import React from "react";
import { find, isEmpty, join, map, size } from "lodash-es";
import { match } from "ts-pattern";
import type { PtlMember, PtlNames, PtlReverseConfig, PtlSignal } from "@/data/schema/partial-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { fillSlots, valueOf, type Entry } from "./ptl-book-math";
import type { ReverseRow } from "./ptl-reverse-math";
import { lab } from "./lab.styles";
import { ptl } from "./PartialLabs.styles";

interface PtlReverseTablesProps {
  config: PtlReverseConfig;
  signals: PtlSignal[];
  replies: PtlMember[];
  names: PtlNames;
  entries: Entry[];
  rows: ReverseRow[];
  onCycle: (x: string) => void;
}

const reasonOf = (config: PtlReverseConfig, r: ReverseRow) =>
  match(size(r.xs))
    .with(0, () => fillSlots(config.gNone, { y: r.y }))
    .with(1, () => fillSlots(config.gUnique, { y: r.y, x: r.g ?? "" }))
    .otherwise(() => fillSlots(config.gMany, { y: r.y, xs: join(r.xs, ", ") }));

const chipTone = (r: ReverseRow) =>
  match({ unique: r.g !== null, none: isEmpty(r.xs) })
    .with({ unique: true }, () => "answered" as const)
    .with({ none: true }, () => "idle" as const)
    .otherwise(() => "flicker" as const);

/** Left: f, one button per signal that cycles its reply. Right: g read backwards, one line per reply. */
export function PtlReverseTables({ config, signals, replies, names, entries, rows, onCycle }: PtlReverseTablesProps) {
  const { fn, reverse: g } = names;
  return (
    <div className={ptl.pair()}>
      <div className={ptl.frame()}>
        <span className={lab.label({ size: "xs", caps: true })}><RichMathText text={config.fLabel} /></span>
        <div className="grid grid-cols-1 gap-1.5">
          {map(signals, (s) => {
            const y = valueOf(entries, s.id);
            return (
              <button key={s.id} type="button" onClick={() => onCycle(s.id)} title={s.name} className={lab.toggle({ outlined: true, className: "flex items-center justify-between gap-2 text-left" })}>
                <span className="flex items-center">
                  <span className={ptl.swatch()} style={{ backgroundColor: s.color }} />
                  <MathTex tex={y ? `${fn}(${s.id}) = ${y}` : `${fn}(${s.id}) \\uparrow`} />
                </span>
                <span className="text-xs text-ink-muted">{y ? find(replies, { id: y })?.name : config.darkLabel}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className={ptl.frame()}>
        <span className={lab.label({ size: "xs", caps: true })}><RichMathText text={config.gLabel} /></span>
        <ul className="space-y-1.5">
          {map(rows, (r) => (
            <li key={r.y} className={ptl.chip({ tone: chipTone(r) })}>
              <MathTex tex={r.g ? `${g}(${r.y}) = ${r.g}` : `${g}(${r.y}) \\uparrow`} />
              <span className="block text-xs text-ink-soft"><RichMathText text={reasonOf(config, r)} /></span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
