"use client";

import React, { useMemo, useState } from "react";
import { PiEraserBold } from "react-icons/pi";
import { filter, find, includes, map, size } from "lodash-es";
import type {
  FunctionGraphClothConfiguration,
  FunctionGraphGridCopy,
  FunctionGraphMember,
  FunctionGraphNames,
  FunctionGraphClothPreset,
} from "@/data/schema/function-graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { FunctionGraphFunctionViews } from "./FunctionGraphFunctionViews";
import { checkFunctional, fillSlots } from "./function-graph-graph-math";
import { sortDots, toDots, toggleDot, type Dot } from "./function-graph-dots";
import { LabCard } from "./LabCard";
import { LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { functionGraph } from "./FunctionGraphsLabs.styles";
import { RelationListing, ClothBoard } from "./FunctionGraphClothCard-parts";

interface FunctionGraphClothCardProps {
  readonly configuration: FunctionGraphClothConfiguration;
  readonly domain: FunctionGraphMember[];
  readonly codomain: FunctionGraphMember[];
  readonly names: FunctionGraphNames;
  readonly copy: FunctionGraphGridCopy;
}

const toggleFoldedForToggleFolded = (wasFolded: boolean) => !wasFolded;

/** Lab 1 · wax dots on the cloth: is this set of pairs the graph of a function? */
export function FunctionGraphClothCard({ configuration, domain, codomain, names, copy }: FunctionGraphClothCardProps) {
  const [mode, setMode] = useState(configuration.presets[0]?.id ?? "custom");
  const [custom, setCustom] = useState<Dot[]>([]);
  const [isFolded, setFolded] = useState(false);

  const preset = find(configuration.presets, { id: mode });
  const isNotNarrowRow = ({ id }: FunctionGraphMember) => id !== configuration.narrowRow;
  const rows = isFolded ? filter(codomain, isNotNarrowRow) : codomain;
  const domainIds = useMemo(() => map(domain, "id"), [domain]);
  const rowIds = map(rows, "id");
  const raw = preset ? toDots(preset.dots) : custom;
  const isOnFoldedRow = ({ y }: Dot) => !includes(rowIds, y);
  /** Dots on a folded row leave the cloth with it. */
  const lost = size(filter(raw, isOnFoldedRow));
  const isInRowIds = ({ y }: Dot) => includes(rowIds, y);
  const dots = sortDots(domainIds, rowIds, filter(raw, isInRowIds));
  const check = checkFunctional(domainIds, rowIds, dots);

  const toggle = (x: string, y: string) => {
    setCustom(toggleDot(dots, x, y));
    setMode("custom");
  };
  const clear = () => {
    setCustom([]);
    setMode("custom");
  };
  const renderPresetButton = ({ id, label }: FunctionGraphClothPreset) => {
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

  const functionBody = check.isFunction ? (
    <FunctionGraphFunctionViews domain={domain} codomain={rows} dots={dots} names={names} copy={copy} />
  ) : (
    <RichLine className={functionGraph.note()} text={configuration.waitingNote} />
  );
  const toggleFolded = () => setFolded(toggleFoldedForToggleFolded);
  const foldLabel = isFolded ? configuration.restoreLabel : configuration.narrowLabel;
  const foldedText =
    lost > 0 ? fillSlots(configuration.narrowLostNote, { k: String(lost) }) : configuration.narrowSameNote;
  const foldedNote = isFolded ? <RichLine className={functionGraph.note()} text={foldedText} /> : null;
  const customButtonClassName = lab.toggle({ active: mode === "custom" });

  const foldButtonClassName = lab.toggle({ active: isFolded, outlined: true });
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow className={functionGraph.row()} label={configuration.presetsLabel}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={chooseCustom} className={customButtonClassName}>
          {configuration.customLabel}
        </button>
        <LabAction icon={PiEraserBold} label={configuration.clearLabel} onClick={clear} />
      </LabelledRow>
      <RichLine className={functionGraph.note()} text={modeNote} />

      <ClothBoard
        dots={dots}
        check={check}
        domain={domain}
        rows={rows}
        copy={copy}
        toggle={toggle}
        configuration={configuration}
      />

      <RelationListing isFolded={isFolded} configuration={configuration} rowIds={rowIds} names={names} dots={dots} />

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
