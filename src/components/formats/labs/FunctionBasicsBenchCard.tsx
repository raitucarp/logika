"use client";

import React from "react";
import { map } from "lodash-es";
import type {
  FunctionBasicsBenchConfiguration,
  FunctionBasicsVerdictCopy,
  FunctionBasicsMapping,
} from "@/data/schema/function-basics-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { FunctionBasicsMapSvg } from "./FunctionBasicsMapSvg";
import { FunctionBasicsVerdictPanel } from "./FunctionBasicsVerdictPanel";
import { arrowsTex, fillSlots, nameOf } from "./function-basics-function-math";
import { useFunctionBasicsMapping } from "./use-function-basics-mapping";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";

interface FunctionBasicsBenchCardProps {
  readonly configuration: FunctionBasicsBenchConfiguration;
  readonly verdict: FunctionBasicsVerdictCopy;
}

/** Lab 1: a mapping bench. Draw arrows from the daerah asal to the daerah kawan and watch the verdict change. */
export function FunctionBasicsBenchCard({ configuration, verdict }: FunctionBasicsBenchCardProps) {
  const mapping = useFunctionBasicsMapping(configuration.presets);
  if (!mapping.preset) return null;
  const { preset } = mapping;
  const hint =
    mapping.picked === null
      ? configuration.pickHint
      : fillSlots(configuration.pickedHint, { x: nameOf(preset.domain, mapping.picked) });
  const renderPresetButton = ({ id, label }: FunctionBasicsMapping) => {
    const chooseThisPreset = () => mapping.choose(id);
    const presetButtonClassName = lab.toggle({ active: id === mapping.presetId && !mapping.isEdited, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisPreset} className={presetButtonClassName}>
        {label}
      </button>
    );
  };

  const presetButtons = map(configuration.presets, renderPresetButton);
  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <LabelledRow className={prop.row()} label={configuration.presetsLabel}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={mapping.clear} className={LAB_BUTTONS.outlined}>
          {configuration.clearLabel}
        </button>
      </LabelledRow>
      <RichLine className={prop.note()} text={preset.note} />

      <div className={prop.layout()}>
        <div className={prop.graphFrame()}>
          <FunctionBasicsMapSvg
            domain={preset.domain}
            codomain={preset.codomain}
            arrows={mapping.arrows}
            report={mapping.report}
            domainLabel={configuration.domainLabel}
            codomainLabel={configuration.codomainLabel}
            selected={mapping.picked}
            onDomainClick={mapping.pickArgument}
            onCodomainClick={mapping.pickValue}
          />
          <RichLine className={prop.graphHint()} text={hint} />
          <LabelledRow
            className={prop.relationBox()}
            label={configuration.relationLabel}
            labelClassName={LAB_LOOKS.smallCapsLabel}
          >
            <FormulaBox tex={arrowsTex(mapping.arrows)} />
          </LabelledRow>
        </div>
        <FunctionBasicsVerdictPanel
          copy={verdict}
          mapping={preset}
          report={mapping.report}
          label={configuration.checklistLabel}
        />
      </div>
    </LabCard>
  );
}
