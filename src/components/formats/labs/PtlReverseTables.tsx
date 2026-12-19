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
  readonly config: PtlReverseConfig;
  readonly signals: PtlSignal[];
  readonly replies: PtlMember[];
  readonly names: PtlNames;
  readonly entries: Entry[];
  readonly rows: ReverseRow[];
  readonly onCycle: (x: string) => void;
}

const reasonOf = ({ gNone, gUnique, gMany }: PtlReverseConfig, { xs, y, g }: ReverseRow) =>
  match(size(xs))
    .with(0, () => fillSlots(gNone, { y }))
    .with(1, () => fillSlots(gUnique, { y, x: g ?? "" }))
    .otherwise(() => fillSlots(gMany, { y, xs: join(xs, ", ") }));

const chipTone = ({ g, xs }: ReverseRow) =>
  match({ isUnique: g !== null, isUnreached: isEmpty(xs) })
    .with({ isUnique: true }, () => "answered" as const)
    .with({ isUnreached: true }, () => "idle" as const)
    .otherwise(() => "flicker" as const);

/** Left: f, one button per signal that cycles its reply. Right: g read backwards, one line per reply. */
export function PtlReverseTables({ config, signals, replies, names, entries, rows, onCycle }: PtlReverseTablesProps) {
  const { fn, reverse: g } = names;
  const signalButtons = map(signals, ({ id, color, name }) => {
    const y = valueOf(entries, id);
    const cycleSignal = () => onCycle(id);
    const swatchStyle: React.CSSProperties = { backgroundColor: color };
    const signalTex = y ? `${fn}(${id}) = ${y}` : `${fn}(${id}) \\uparrow`;
    const replyName = y ? find(replies, { id: y })?.name : config.darkLabel;
    return (
      <button key={id} type="button" onClick={cycleSignal} title={name} className={lab.toggle({ outlined: true, className: "flex items-center justify-between gap-2 text-left" })}>
        <span className="flex items-center">
          <span className={ptl.swatch()} style={swatchStyle} />
          <MathTex tex={signalTex} />
        </span>
        <span className="text-xs text-ink-muted">{replyName}</span>
      </button>
    );
  });
  const reverseRows = map(rows, (r) => {
    const reverseTex = r.g ? `${g}(${r.y}) = ${r.g}` : `${g}(${r.y}) \\uparrow`;
    return (
      <li key={r.y} className={ptl.chip({ tone: chipTone(r) })}>
        <MathTex tex={reverseTex} />
        <span className="block text-xs text-ink-soft"><RichMathText text={reasonOf(config, r)} /></span>
      </li>
    );
  });
  return (
    <div className={ptl.pair()}>
      <div className={ptl.frame()}>
        <span className={lab.label({ size: "xs", caps: true })}><RichMathText text={config.fLabel} /></span>
        <div className="grid grid-cols-1 gap-1.5">
          {signalButtons}
        </div>
      </div>
      <div className={ptl.frame()}>
        <span className={lab.label({ size: "xs", caps: true })}><RichMathText text={config.gLabel} /></span>
        <ul className="space-y-1.5">
          {reverseRows}
        </ul>
      </div>
    </div>
  );
}
