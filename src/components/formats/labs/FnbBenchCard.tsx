"use client";

import React from "react";
import { map } from "lodash-es";
import type { FnbBenchConfig, FnbVerdictCopy } from "@/data/schema/function-basics-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { FnbMapSvg } from "./FnbMapSvg";
import { FnbVerdictPanel } from "./FnbVerdictPanel";
import { arrowsTex, fillSlots, nameOf } from "./fnb-function-math";
import { useFnbMapping } from "./use-fnb-mapping";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";

/** Lab 1: a mapping bench. Draw arrows from the daerah asal to the daerah kawan and watch the verdict change. */
export function FnbBenchCard({ config, verdict }: { readonly config: FnbBenchConfig; readonly verdict: FnbVerdictCopy }) {
  const m = useFnbMapping(config.presets);
  if (!m.preset) return null;
  const { preset } = m;
  const hint = m.picked === null ? config.pickHint : fillSlots(config.pickedHint, { x: nameOf(preset.domain, m.picked) });

  const presetButtons = map(config.presets, ({ id, label }) => {
    const chooseThisPreset = () => m.choose(id);
    const presetButtonClassName = lab.toggle({ active: id === m.presetId && !m.isEdited, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisPreset} className={presetButtonClassName}>
        {label}
      </button>
    );
  });
  return (
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <LabelledRow className={prop.row()} label={config.presetsLabel}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={m.clear} className={LAB_BUTTONS.outlined}>
          {config.clearLabel}
        </button>
      </LabelledRow>
      <RichLine className={prop.note()} text={preset.note} />

      <div className={prop.layout()}>
        <div className={prop.graphFrame()}>
          <FnbMapSvg
            domain={preset.domain}
            codomain={preset.codomain}
            arrows={m.arrows}
            report={m.report}
            domainLabel={config.domainLabel}
            codomainLabel={config.codomainLabel}
            selected={m.picked}
            onDomainClick={m.pickArgument}
            onCodomainClick={m.pickValue}
          />
          <RichLine className={prop.graphHint()} text={hint} />
          <LabelledRow className={prop.relationBox()} label={config.relationLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
            <FormulaBox tex={arrowsTex(m.arrows)} />
          </LabelledRow>
        </div>
        <FnbVerdictPanel copy={verdict} mapping={preset} report={m.report} label={config.checklistLabel} />
      </div>
    </LabCard>
  );
}
