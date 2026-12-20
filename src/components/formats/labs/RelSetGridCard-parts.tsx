"use client";

import React from "react";
import { Eraser } from "lucide-react";
import { map, size as countOf } from "lodash-es";
import type { RelSetGridConfig, RelSetPresetId } from "@/data/schema/relation-set-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { fillTex, keysToPairTex, setTex } from "./relset-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { relSet as s } from "./RelSetLabs.styles";

export type Mode = RelSetPresetId | "custom";

const REL_SET_GRID_CARD_GRID_COLUMNS = { className: "grid grid-cols-1 gap-3 sm:grid-cols-[2fr_1fr]" } as const;

interface GridReadoutProps {
  readonly symbol: string;
  readonly keys: string[];
  readonly labels: string[];
  readonly config: RelSetGridConfig;
  readonly n: number;
}

/** The relation as a set, and how many pairs it has. */
export function GridReadout({ symbol, keys, labels, config, n }: GridReadoutProps) {
  const relationTex = `${symbol} = ${setTex(keysToPairTex(keys, labels))}`;
  return (
    <div {...REL_SET_GRID_CARD_GRID_COLUMNS}>
      <div className={LAB_STACKS.close}>
        <div className={LAB_LOOKS.smallCapsLabel}>{config.listingLabel}</div>
        <FormulaBox className={s.listing()} tex={relationTex} />
      </div>
      <LabelledRow className={s.count()} label={config.countLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <MathTex tex={fillTex(config.countTemplate, { R: symbol, k: String(countOf(keys)), t: String(n * n) })} />
      </LabelledRow>
    </div>
  );
}

interface GridPresetsProps {
  readonly config: RelSetGridConfig;
  readonly setMode: React.Dispatch<React.SetStateAction<Mode>>;
  readonly mode: Mode;
  readonly chooseCustom: () => void;
  readonly clear: () => void;
}

/** Relations to start from, or one of your own. */
export function GridPresets({ config, setMode, mode, chooseCustom, clear }: GridPresetsProps) {
  const presetButtons = map(config.presets, ({ id, label }) => {
    const choosePreset = () => setMode(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={choosePreset} className={lab.toggle({ active: mode === id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const customButtonClassName = lab.toggle({ active: mode === "custom" });
  return (
    <div className={LAB_STACKS.regular}>
      <div className={LAB_LOOKS.smallCapsLabel}>{config.presetsLabel}</div>
      <div className={s.controlGroup()}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={chooseCustom} className={customButtonClassName}>
          {config.customLabel}
        </button>
        <LabAction icon={Eraser} label={config.clearLabel} onClick={clear} />
      </div>
    </div>
  );
}
