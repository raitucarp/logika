"use client";

import React from "react";
import { find, isEmpty, join, map, size } from "lodash-es";
import { match } from "ts-pattern";
import type { PtlMember, PtlNames, PtlReverseConfig, PtlSignal } from "@/data/schema/partial-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { fillSlots, valueOf, type Entry } from "./ptl-book-math";
import type { ReverseRow } from "./ptl-reverse-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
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

const PTL_REVERSE_TABLES = {
  signalButton: {
    type: BUTTON_TYPE,
    className: lab.toggle({ outlined: true, className: "flex items-center justify-between gap-2 text-left" }),
  },
  signal: { className: "flex items-center" },
  replyName: { className: "text-xs text-ink-muted" },
  signalGrid: { className: "grid grid-cols-1 gap-1.5" },
} as const;

interface ReplyRowProps {
  readonly r: ReverseRow;
  readonly g: string;
  readonly config: PtlReverseConfig;
}

/** One reply, and the signal the reversed book gives for it. */
function ReplyRow({ r, g, config }: ReplyRowProps) {
  const reverseTex = r.g ? `${g}(${r.y}) = ${r.g}` : `${g}(${r.y}) \\uparrow`;
  return (
    <li className={ptl.chip({ tone: chipTone(r) })}>
      <MathTex tex={reverseTex} />
      <span className={LAB_LOOKS.subtitle}>
        <RichMathText text={reasonOf(config, r)} />
      </span>
    </li>
  );
}

interface SignalButtonProps {
  readonly entries: Entry[];
  readonly id: string;
  readonly onCycle: (x: string) => void;
  readonly color: string;
  readonly fn: string;
  readonly replies: PtlMember[];
  readonly config: PtlReverseConfig;
  readonly name: string;
}

/** One signal and its reply. */
function SignalButton({ entries, id, onCycle, color, fn, replies, config, name }: SignalButtonProps) {
  const y = valueOf(entries, id);
  const cycleSignal = () => onCycle(id);
  const swatchStyle: React.CSSProperties = { backgroundColor: color };
  const signalTex = y ? `${fn}(${id}) = ${y}` : `${fn}(${id}) \\uparrow`;
  const replyName = y ? find(replies, { id: y })?.name : config.darkLabel;
  return (
    <button {...PTL_REVERSE_TABLES.signalButton} onClick={cycleSignal} title={name}>
      <span {...PTL_REVERSE_TABLES.signal}>
        <span className={ptl.swatch()} style={swatchStyle} />
        <MathTex tex={signalTex} />
      </span>
      <span {...PTL_REVERSE_TABLES.replyName}>{replyName}</span>
    </button>
  );
}

/** Left: f, one button per signal that cycles its reply. Right: g read backwards, one line per reply. */
export function PtlReverseTables({ config, signals, replies, names, entries, rows, onCycle }: PtlReverseTablesProps) {
  const { fn, reverse: g } = names;
  const signalButtons = map(signals, ({ id, color, name }) => (
    <SignalButton
      key={id}
      entries={entries}
      id={id}
      onCycle={onCycle}
      color={color}
      fn={fn}
      replies={replies}
      config={config}
      name={name}
    />
  ));
  const reverseRows = map(rows, (r) => <ReplyRow key={r.y} r={r} g={g} config={config} />);
  return (
    <div className={ptl.pair()}>
      <div className={ptl.frame()}>
        <span className={LAB_LOOKS.smallCapsLabel}>
          <RichMathText text={config.fLabel} />
        </span>
        <div {...PTL_REVERSE_TABLES.signalGrid}>{signalButtons}</div>
      </div>
      <div className={ptl.frame()}>
        <span className={LAB_LOOKS.smallCapsLabel}>
          <RichMathText text={config.gLabel} />
        </span>
        <ul className={LAB_STACKS.close}>{reverseRows}</ul>
      </div>
    </div>
  );
}
