"use client";

import React, { useMemo } from "react";
import { Eraser, HandPlatter } from "lucide-react";
import { find, map } from "lodash-es";
import type { EquMatchConfig } from "@/data/schema/equinumerosity-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { EquMatchRows } from "./EquMatchRows";
import { EquMatchChecks } from "./EquMatchChecks";
import { finiteChecks, ruleChecks } from "./equ-check-lines";
import { endlessRows } from "./equ-endless-rows";
import { useEquMatch } from "./use-equ-match";
import { fill } from "./inv-math";
import { LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { equ } from "./EquinumerosityLabs.styles";

const EQU_MATCH_CARD_CHOSEN_LABEL = { className: lab.label({ className: "flex-1" }) } as const;

/**
 * Lab 1 · the matching bench: lay cords between diners and plates (or pick a rule between endless rows); the
 * bench says whether the cords form a function, an injection, a surjection, and so a bijection: "sama banyak"
 * shown without counting either row.
 */
export function EquMatchCard({ config }: { readonly config: EquMatchConfig }) {
  const bench = useEquMatch(config);
  const { state, finite, infinite, rule, report, ruleReport } = bench;
  const isFinite = state.mode === "finite";
  const nameOf = (id: string) => find(finite?.left, { id })?.name ?? find(finite?.right, { id })?.name ?? id;
  const endless = useMemo(
    () => (infinite && rule && ruleReport ? endlessRows(infinite, rule, ruleReport) : null),
    [infinite, rule, ruleReport],
  );
  const endlessLines = ruleReport && rule ? ruleChecks(config, ruleReport, rule) : [];
  const lines = isFinite ? finiteChecks(config, report, nameOf) : endlessLines;
  const isBijective = isFinite ? report.isBijective : Boolean(ruleReport?.isBijective);
  const presets: { id: string; label: string }[] = isFinite ? config.finite : config.infinite;
  const activeId = isFinite ? state.finiteId : state.infiniteId;

  const showFinite = () => bench.setMode("finite");
  const showInfinite = () => bench.setMode("infinite");
  const presetButtons = map(presets, ({ id, label }) => {
    const pickPreset = () => (isFinite ? bench.pickFinite(id) : bench.pickInfinite(id));
    const presetButtonClassName = lab.toggle({ active: id === activeId, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={pickPreset} className={presetButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  });
  const ruleButtons = map(infinite.rules, ({ id, label }) => {
    const pickThisRule = () => bench.pickRule(id);
    const ruleButtonClassName = lab.toggle({ active: id === rule?.id, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={pickThisRule} className={ruleButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  });
  const ruleRow =
    !isFinite && infinite ? (
      <LabelledRow className={equ.row()} label={config.rulesLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        {ruleButtons}
      </LabelledRow>
    ) : null;
  const presetNote = (isFinite ? finite?.note : infinite?.note) ?? "";
  const leftItems = map(finite?.left, ({ id, name }) => ({ id, text: name }));
  const rightItems = map(finite?.right, ({ id, name }) => ({ id, text: name }));
  const rowCaptions = { leftCaption: infinite?.fromCaption ?? "", rightCaption: infinite?.toCaption ?? "" } as const;
  const endlessMat = endless ? <EquMatchRows {...endless} {...rowCaptions} moreMark={config.moreMark} /> : null;
  const matchRows =
    isFinite && finite ? (
      <EquMatchRows
        left={leftItems}
        right={rightItems}
        links={state.links}
        report={report}
        leftCaption={config.leftCaption}
        rightCaption={config.rightCaption}
        chosen={state.chosen}
        onLeft={bench.chooseLeft}
        onRight={bench.chooseRight}
      />
    ) : (
      endlessMat
    );
  const chosenText = state.chosen ? fill(config.chosenLine, { a: nameOf(state.chosen) }) : config.pickHint;
  const chosenRow = isFinite ? (
    <div className={equ.row()}>
      <RichLine className={EQU_MATCH_CARD_CHOSEN_LABEL.className} text={chosenText} />
      <LabAction icon={HandPlatter} label={config.layLabel} onClick={bench.lay} className={LAB_BUTTONS.main} />
      <LabAction icon={Eraser} label={config.clearLabel} onClick={bench.clear} />
    </div>
  ) : null;
  return (
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <div className={LAB_LOOKS.segment}>
        <button type={BUTTON_TYPE} onClick={showFinite} className={lab.segmentItem({ active: isFinite })}>
          {config.finiteModeLabel}
        </button>
        <button type={BUTTON_TYPE} onClick={showInfinite} className={lab.segmentItem({ active: !isFinite })}>
          {config.infiniteModeLabel}
        </button>
      </div>

      <LabelledRow className={equ.row()} label={config.presetsLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        {presetButtons}
      </LabelledRow>
      {ruleRow}
      <RichLine className={equ.note()} text={presetNote} />

      <div className={equ.mat()}>{matchRows}</div>

      {chosenRow}

      <EquMatchChecks
        lines={lines}
        isBijective={isBijective}
        yes={config.bijectiveYes}
        no={config.bijectiveNo}
        note={config.oneFailsNote}
      />
    </LabCard>
  );
}
