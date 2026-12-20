"use client";

import React, { useMemo, useState } from "react";
import { Eraser } from "lucide-react";
import { find, map } from "lodash-es";
import type { PtlBookConfig, PtlNames, PtlReply, PtlSignal, PtlTableCopy } from "@/data/schema/partial-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { PtlWallGrid } from "./PtlWallGrid";
import { PtlBookChecks } from "./PtlBookChecks";
import { readBook, sortEntries, toEntries, toggleEntry, type Entry } from "./ptl-book-math";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { ptl } from "./PartialLabs.styles";
import { BookViews } from "./PtlBookCard-parts";

interface PtlBookCardProps {
  readonly config: PtlBookConfig;
  readonly signals: PtlSignal[];
  readonly replies: PtlReply[];
  readonly names: PtlNames;
  readonly copy: PtlTableCopy;
}

/** Lab 1 · the keeper's code book as Nurul's chalk wall: draw or wipe dots and watch "partial function" and "total" live. */
export function PtlBookCard({ config, signals, replies, names, copy }: PtlBookCardProps) {
  const [mode, setMode] = useState(config.presets[0]?.id ?? "custom");
  const [custom, setCustom] = useState<Entry[]>([]);

  const signalIds = useMemo(() => map(signals, "id"), [signals]);
  const replyIds = useMemo(() => map(replies, "id"), [replies]);
  const preset = find(config.presets, { id: mode });
  const entries = sortEntries(signalIds, replyIds, preset ? toEntries(preset.entries) : custom);
  const reading = readBook(signalIds, replyIds, entries);

  const toggle = (x: string, y: string) => {
    setCustom(toggleEntry(entries, x, y));
    setMode("custom");
  };
  const clear = () => {
    setCustom([]);
    setMode("custom");
  };

  const presetButtons = map(config.presets, ({ id, label }) => {
    const choosePreset = () => setMode(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={choosePreset} className={lab.toggle({ active: mode === id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const chooseCustom = () => setMode("custom");
  const modeNote = preset ? preset.note : config.customNote;

  const customButtonClassName = lab.toggle({ active: mode === "custom" });
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={ptl.row()} label={config.presetsLabel}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={chooseCustom} className={customButtonClassName}>
          {config.customLabel}
        </button>
        <LabAction icon={Eraser} label={config.clearLabel} onClick={clear} />
      </LabelledRow>
      <RichLine className={ptl.note()} text={modeNote} />

      <div className={ptl.layout()}>
        <PtlWallGrid signals={signals} replies={replies} entries={entries} reading={reading} copy={copy} onCell={toggle} />
        <PtlBookChecks config={config} reading={reading} signals={signals} />
      </div>

      <BookViews
        reading={reading}
        names={names}
        entries={entries}
        config={config}
        replyIds={replyIds}
        copy={copy}
        signals={signals}
        replies={replies}
      />
    </LabCard>
  );
}
