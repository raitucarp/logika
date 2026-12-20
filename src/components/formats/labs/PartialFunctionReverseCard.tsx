"use client";

import React, { useMemo, useState } from "react";
import { find, map } from "lodash-es";
import type {
  PartialFunctionNames,
  PartialFunctionReply,
  PartialFunctionReverseConfiguration,
  PartialFunctionSignal,
  PartialFunctionBookPreset,
} from "@/data/schema/partial-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { PartialFunctionStripPanel } from "./PartialFunctionStripPanel";
import { PartialFunctionReverseTables } from "./PartialFunctionReverseTables";
import { PartialFunctionReverseClaims } from "./PartialFunctionReverseClaims";
import { cycleReply, readBook, sortEntries, toEntries, type Entry } from "./partial-function-book-math";
import { buildReverse, claimOne, claimTwo, shareWitness } from "./partial-function-reverse-math";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { partialFunction } from "./PartialLabs.styles";

interface PartialFunctionReverseCardProps {
  readonly configuration: PartialFunctionReverseConfiguration;
  readonly signals: PartialFunctionSignal[];
  readonly replies: PartialFunctionReply[];
  readonly names: PartialFunctionNames;
}

const PARTIAL_FUNCTION_REVERSE_CARD = {
  rule: { className: "text-sm leading-relaxed text-ink-soft" },
  tablesPanel: { className: partialFunction.panel({ className: "space-y-5" }) },
} as const;

/** Lab 2 · the dark point of 1/x, then the book read backwards: g(y) is the unique signal answered by y. */
export function PartialFunctionReverseCard({
  configuration,
  signals,
  replies,
  names,
}: PartialFunctionReverseCardProps) {
  const [presetId, setPresetId] = useState(configuration.presets[0]?.id ?? "");
  const createInitialEntries = () => toEntries(configuration.presets[0]?.entries ?? []);
  const [entries, setEntries] = useState<Entry[]>(createInitialEntries);

  const signalIds = useMemo(() => map(signals, "id"), [signals]);
  const replyIds = useMemo(() => map(replies, "id"), [replies]);
  const sorted = sortEntries(signalIds, replyIds, entries);
  const reading = readBook(signalIds, replyIds, sorted);
  const rows = buildReverse(signalIds, replyIds, sorted);
  const preset = find(configuration.presets, { id: presetId });

  const choose = (id: string) => {
    setPresetId(id);
    setEntries(toEntries(find(configuration.presets, { id })?.entries ?? []));
  };
  const cycle = (x: string) => {
    const updateEntries = (current: Entry[]) => cycleReply(replyIds, current, x);
    setEntries(updateEntries);
    setPresetId("");
  };
  const renderPresetButton = ({ id, label }: PartialFunctionBookPreset) => {
    const choosePreset = () => choose(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={choosePreset} className={lab.toggle({ active: id === presetId })}>
        <RichMathText text={label} />
      </button>
    );
  };

  const presetButtons = map(configuration.presets, renderPresetButton);
  const presetNote = preset ? preset.note : configuration.cycleHint;
  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <PartialFunctionStripPanel configuration={configuration.strip} />

      <LabelledRow className={partialFunction.row()} label={configuration.presetsLabel}>
        {presetButtons}
      </LabelledRow>
      <RichLine className={partialFunction.note()} text={presetNote} />
      <RichLine className={PARTIAL_FUNCTION_REVERSE_CARD.rule.className} text={configuration.reverseRule} />

      <div {...PARTIAL_FUNCTION_REVERSE_CARD.tablesPanel}>
        <PartialFunctionReverseTables
          configuration={configuration}
          signals={signals}
          replies={replies}
          names={names}
          entries={sorted}
          rows={rows}
          onCycle={cycle}
        />
        <PartialFunctionReverseClaims
          configuration={configuration}
          names={names}
          one={claimOne(reading.domain, sorted, rows)}
          two={claimTwo(rows, sorted)}
          witness={shareWitness(rows)}
        />
      </div>
    </LabCard>
  );
}
