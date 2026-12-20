"use client";

import React, { useMemo, useState } from "react";
import { find, map } from "lodash-es";
import type { PtlNames, PtlReply, PtlReverseConfig, PtlSignal } from "@/data/schema/partial-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { PtlStripPanel } from "./PtlStripPanel";
import { PtlReverseTables } from "./PtlReverseTables";
import { PtlReverseClaims } from "./PtlReverseClaims";
import { cycleReply, readBook, sortEntries, toEntries, type Entry } from "./ptl-book-math";
import { buildReverse, claimOne, claimTwo, shareWitness } from "./ptl-reverse-math";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { ptl } from "./PartialLabs.styles";

interface PtlReverseCardProps {
  readonly config: PtlReverseConfig;
  readonly signals: PtlSignal[];
  readonly replies: PtlReply[];
  readonly names: PtlNames;
}

const PTL_REVERSE_CARD = {
  rule: { className: "text-sm leading-relaxed text-ink-soft" },
  tablesPanel: { className: ptl.panel({ className: "space-y-5" }) },
} as const;

/** Lab 2 · the dark point of 1/x, then the book read backwards: g(y) is the unique signal answered by y. */
export function PtlReverseCard({ config, signals, replies, names }: PtlReverseCardProps) {
  const [presetId, setPresetId] = useState(config.presets[0]?.id ?? "");
  const [entries, setEntries] = useState<Entry[]>(() => toEntries(config.presets[0]?.entries ?? []));

  const signalIds = useMemo(() => map(signals, "id"), [signals]);
  const replyIds = useMemo(() => map(replies, "id"), [replies]);
  const sorted = sortEntries(signalIds, replyIds, entries);
  const reading = readBook(signalIds, replyIds, sorted);
  const rows = buildReverse(signalIds, replyIds, sorted);
  const preset = find(config.presets, { id: presetId });

  const choose = (id: string) => {
    setPresetId(id);
    setEntries(toEntries(find(config.presets, { id })?.entries ?? []));
  };
  const cycle = (x: string) => {
    setEntries((e) => cycleReply(replyIds, e, x));
    setPresetId("");
  };

  const presetButtons = map(config.presets, ({ id, label }) => {
    const choosePreset = () => choose(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={choosePreset} className={lab.toggle({ active: id === presetId })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const presetNote = preset ? preset.note : config.cycleHint;
  return (
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <PtlStripPanel config={config.strip} />

      <LabelledRow className={ptl.row()} label={config.presetsLabel}>
        {presetButtons}
      </LabelledRow>
      <RichLine className={ptl.note()} text={presetNote} />
      <RichLine className={PTL_REVERSE_CARD.rule.className} text={config.gRule} />

      <div {...PTL_REVERSE_CARD.tablesPanel}>
        <PtlReverseTables config={config} signals={signals} replies={replies} names={names} entries={sorted} rows={rows} onCycle={cycle} />
        <PtlReverseClaims
          config={config}
          names={names}
          one={claimOne(reading.dom, sorted, rows)}
          two={claimTwo(rows, sorted)}
          witness={shareWitness(rows)}
        />
      </div>
    </LabCard>
  );
}
