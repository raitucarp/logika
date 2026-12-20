"use client";

import React, { useMemo, useState } from "react";
import { Eraser } from "lucide-react";
import { filter, find, includes, map, size } from "lodash-es";
import type { FngClothConfig, FngGridCopy, FngMember, FngNames } from "@/data/schema/function-graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { FngFunctionViews } from "./FngFunctionViews";
import { checkFunctional, fillSlots, sortDots, toDots, toggleDot, type Dot } from "./fng-graph-math";
import { LabCard } from "./LabCard";
import { LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { fng } from "./FunctionGraphsLabs.styles";
import { RelationListing, ClothBoard } from "./FngClothCard-parts";

interface FngClothCardProps {
  readonly config: FngClothConfig;
  readonly domain: FngMember[];
  readonly codomain: FngMember[];
  readonly names: FngNames;
  readonly copy: FngGridCopy;
}

/** Lab 1 · wax dots on the cloth: is this set of pairs the graph of a function? */
export function FngClothCard({ config, domain, codomain, names, copy }: FngClothCardProps) {
  const [mode, setMode] = useState(config.presets[0]?.id ?? "custom");
  const [custom, setCustom] = useState<Dot[]>([]);
  const [isFolded, setFolded] = useState(false);

  const preset = find(config.presets, { id: mode });
  const rows = isFolded ? filter(codomain, ({ id }) => id !== config.narrowRow) : codomain;
  const domainIds = useMemo(() => map(domain, "id"), [domain]);
  const rowIds = map(rows, "id");
  const raw = preset ? toDots(preset.dots) : custom;
  /** Dots on a folded row leave the cloth with it. */
  const lost = size(filter(raw, ({ y }) => !includes(rowIds, y)));
  const dots = sortDots(
    domainIds,
    rowIds,
    filter(raw, ({ y }) => includes(rowIds, y)),
  );
  const check = checkFunctional(domainIds, rowIds, dots);

  const toggle = (x: string, y: string) => {
    setCustom(toggleDot(dots, x, y));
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

  const functionBody = check.isFunction ? (
    <FngFunctionViews domain={domain} codomain={rows} dots={dots} names={names} copy={copy} />
  ) : (
    <RichLine className={fng.note()} text={config.waitingNote} />
  );
  const toggleFolded = () => setFolded((wasFolded) => !wasFolded);
  const foldLabel = isFolded ? config.restoreLabel : config.narrowLabel;
  const foldedText = lost > 0 ? fillSlots(config.narrowLostNote, { k: String(lost) }) : config.narrowSameNote;
  const foldedNote = isFolded ? <RichLine className={fng.note()} text={foldedText} /> : null;
  const customButtonClassName = lab.toggle({ active: mode === "custom" });

  const foldButtonClassName = lab.toggle({ active: isFolded, outlined: true });
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={fng.row()} label={config.presetsLabel}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={chooseCustom} className={customButtonClassName}>
          {config.customLabel}
        </button>
        <LabAction icon={Eraser} label={config.clearLabel} onClick={clear} />
      </LabelledRow>
      <RichLine className={fng.note()} text={modeNote} />

      <ClothBoard dots={dots} check={check} domain={domain} rows={rows} copy={copy} toggle={toggle} config={config} />

      <RelationListing isFolded={isFolded} config={config} rowIds={rowIds} names={names} dots={dots} />

      {functionBody}

      <div className={LAB_STACKS.regular}>
        <button type={BUTTON_TYPE} onClick={toggleFolded} className={foldButtonClassName}>
          <RichMathText text={foldLabel} />
        </button>
        {foldedNote}
      </div>
    </LabCard>
  );
}
