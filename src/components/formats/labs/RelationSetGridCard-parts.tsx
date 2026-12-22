"use client";

import React from "react";
import { PiEraserBold } from "react-icons/pi";
import { map, size as countOf } from "lodash-es";
import type {
  RelationSetGridConfiguration,
  RelationSetPresetId,
  RelationSetPreset,
} from "@/data/schema/relation-set-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { fillTex, keysToPairTex, setTex } from "./relation-set-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { relationSet as otherRelationSet } from "./RelationSetLabs.styles";

export type Mode = RelationSetPresetId | "custom";

const RELATION_SET_GRID_CARD_GRID_COLUMNS = { className: "grid grid-cols-1 gap-3 sm:grid-cols-[2fr_1fr]" } as const;

interface GridReadoutProps {
  readonly symbol: string;
  readonly keys: string[];
  readonly labels: string[];
  readonly configuration: RelationSetGridConfiguration;
  readonly elementCount: number;
}

/** The relation as a set, and how many pairs it has. */
export function GridReadout({ symbol, keys, labels, configuration, elementCount }: GridReadoutProps) {
  const relationTex = `${symbol} = ${setTex(keysToPairTex(keys, labels))}`;
  return (
    <div {...RELATION_SET_GRID_CARD_GRID_COLUMNS}>
      <div className={LAB_STACKS.close}>
        <div className={LAB_LOOKS.smallCapsLabel}>{configuration.listingLabel}</div>
        <FormulaBox className={otherRelationSet.listing()} tex={relationTex} />
      </div>
      <LabelledRow
        className={otherRelationSet.count()}
        label={configuration.countLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <MathTex
          tex={fillTex(configuration.countTemplate, {
            R: symbol,
            k: String(countOf(keys)),
            t: String(elementCount * elementCount),
          })}
        />
      </LabelledRow>
    </div>
  );
}

interface GridPresetsProps {
  readonly configuration: RelationSetGridConfiguration;
  readonly setMode: React.Dispatch<React.SetStateAction<Mode>>;
  readonly mode: Mode;
  readonly chooseCustom: () => void;
  readonly clear: () => void;
}

/** Relations to start from, or one of your own. */
export function GridPresets({ configuration, setMode, mode, chooseCustom, clear }: GridPresetsProps) {
  const renderPresetButton = ({ id, label }: RelationSetPreset) => {
    const choosePreset = () => setMode(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={choosePreset} className={lab.toggle({ active: mode === id })}>
        <RichMathText text={label} />
      </button>
    );
  };
  const presetButtons = map(configuration.presets, renderPresetButton);
  const customButtonClassName = lab.toggle({ active: mode === "custom" });
  return (
    <div className={LAB_STACKS.regular}>
      <div className={LAB_LOOKS.smallCapsLabel}>{configuration.presetsLabel}</div>
      <div className={otherRelationSet.controlGroup()}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={chooseCustom} className={customButtonClassName}>
          {configuration.customLabel}
        </button>
        <LabAction icon={PiEraserBold} label={configuration.clearLabel} onClick={clear} />
      </div>
    </div>
  );
}
