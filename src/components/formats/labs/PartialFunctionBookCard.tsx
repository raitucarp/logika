"use client";

import React, { useMemo, useState } from "react";
import { PiEraserBold } from "react-icons/pi";
import { find, map } from "lodash-es";
import type {
  PartialFunctionBookConfiguration,
  PartialFunctionNames,
  PartialFunctionReply,
  PartialFunctionSignal,
  PartialFunctionTableCopy,
  PartialFunctionBookPreset,
} from "@/data/schema/partial-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { PartialFunctionWallGrid } from "./PartialFunctionWallGrid";
import { PartialFunctionBookChecks } from "./PartialFunctionBookChecks";
import { readBook, sortEntries, toEntries, toggleEntry, type Entry } from "./partial-function-book-math";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { partialFunction } from "./PartialLabs.styles";
import { BookViews } from "./PartialFunctionBookCard-parts";

interface PartialFunctionBookCardProps {
  readonly configuration: PartialFunctionBookConfiguration;
  readonly signals: PartialFunctionSignal[];
  readonly replies: PartialFunctionReply[];
  readonly names: PartialFunctionNames;
  readonly copy: PartialFunctionTableCopy;
}

/** Lab 1 · the keeper's code book as Nurul's chalk wall: draw or wipe dots and watch "partial function" and "total" live. */
export function PartialFunctionBookCard({
  configuration,
  signals,
  replies,
  names,
  copy,
}: PartialFunctionBookCardProps) {
  const [mode, setMode] = useState(configuration.presets[0]?.id ?? "custom");
  const [custom, setCustom] = useState<Entry[]>([]);

  const signalIds = useMemo(() => map(signals, "id"), [signals]);
  const replyIds = useMemo(() => map(replies, "id"), [replies]);
  const preset = find(configuration.presets, { id: mode });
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
  const renderPresetButton = ({ id, label }: PartialFunctionBookPreset) => {
    const choosePreset = () => setMode(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={choosePreset} className={lab.toggle({ active: mode === id })}>
        <RichMathText text={label} />
      </button>
    );
  };

  const presetButtons = map(configuration.presets, renderPresetButton);
  const chooseCustom = () => setMode("custom");
  const modeNote = preset ? preset.note : configuration.customNote;

  const customButtonClassName = lab.toggle({ active: mode === "custom" });
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow className={partialFunction.row()} label={configuration.presetsLabel}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={chooseCustom} className={customButtonClassName}>
          {configuration.customLabel}
        </button>
        <LabAction icon={PiEraserBold} label={configuration.clearLabel} onClick={clear} />
      </LabelledRow>
      <RichLine className={partialFunction.note()} text={modeNote} />

      <div className={partialFunction.layout()}>
        <PartialFunctionWallGrid
          signals={signals}
          replies={replies}
          entries={entries}
          reading={reading}
          copy={copy}
          onCell={toggle}
        />
        <PartialFunctionBookChecks configuration={configuration} reading={reading} signals={signals} />
      </div>

      <BookViews
        reading={reading}
        names={names}
        entries={entries}
        configuration={configuration}
        replyIds={replyIds}
        copy={copy}
        signals={signals}
        replies={replies}
      />
    </LabCard>
  );
}
