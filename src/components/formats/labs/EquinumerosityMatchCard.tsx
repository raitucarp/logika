"use client";

import { useMemo } from "react";
import { PiEraserBold, PiBowlFoodBold } from "react-icons/pi";
import { find, map } from "lodash-es";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { EquinumerosityMatchRows } from "./EquinumerosityMatchRows";
import { EquinumerosityMatchChecks } from "./EquinumerosityMatchChecks";
import { finiteChecks, ruleChecks } from "./equinumerosity-check-lines";
import { endlessRows } from "./equinumerosity-endless-rows";
import { useEquinumerosityMatch } from "./use-equinumerosity-match";
import { fill } from "./inverse-math-text";
import { LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { equinumerosity } from "./EquinumerosityLabs.styles";
import type { EquinumerosityRule } from "@/data/schema/equinumerosity-lab-match";
import type { EquinumerosityMatchCardProps, RenderPresetButtonInput } from "./equinumerosity-match-card-types";
import { createLeftItem, EQUINUMEROSITY_MATCH_CARD_CHOSEN_LABEL } from "./equinumerosity-match-card-helpers";

const EQUINUMEROSITY_MATCH_CARD_LAY_BUTTON = { icon: PiBowlFoodBold, className: LAB_BUTTONS.main } as const;

/**
 * Lab 1 · the matching bench: lay cords between diners and plates (or pick a rule between endless rows); the
 * bench says whether the cords form a function, an injection, a surjection, and so a bijection: "sama banyak"
 * shown without counting either row.
 */
export function EquinumerosityMatchCard({ configuration }: EquinumerosityMatchCardProps) {
  const bench = useEquinumerosityMatch(configuration);
  const { state, finite, infinite, rule, report, ruleReport } = bench;
  const isFinite = state.mode === "finite";
  const nameOf = (id: string) => find(finite?.left, { id })?.name ?? find(finite?.right, { id })?.name ?? id;
  const endless = useMemo(
    () => (infinite && rule && ruleReport ? endlessRows(infinite, rule, ruleReport) : null),
    [infinite, rule, ruleReport]
  );
  const endlessLines = ruleReport && rule ? ruleChecks(configuration, ruleReport, rule) : [];
  const lines = isFinite ? finiteChecks(configuration, report, nameOf) : endlessLines;
  const isBijective = isFinite ? report.isBijective : Boolean(ruleReport?.isBijective);
  const presets: { id: string; label: string }[] = isFinite ? configuration.finite : configuration.infinite;
  const activeId = isFinite ? state.finiteId : state.infiniteId;

  const showFinite = () => bench.setMode("finite");
  const showInfinite = () => bench.setMode("infinite");
  const renderPresetButton = ({ id, label }: RenderPresetButtonInput) => {
    const pickPreset = () => (isFinite ? bench.pickFinite(id) : bench.pickInfinite(id));
    const presetButtonClassName = lab.toggle({ active: id === activeId, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={pickPreset} className={presetButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  };
  const presetButtons = map(presets, renderPresetButton);
  const renderRuleButton = ({ id, label }: EquinumerosityRule) => {
    const pickThisRule = () => bench.pickRule(id);
    const ruleButtonClassName = lab.toggle({ active: id === rule?.id, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={pickThisRule} className={ruleButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  };
  const ruleButtons = map(infinite.rules, renderRuleButton);
  const ruleRow =
    !isFinite && infinite ? (
      <LabelledRow
        className={equinumerosity.row()}
        label={configuration.rulesLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        {ruleButtons}
      </LabelledRow>
    ) : null;
  const presetNote = (isFinite ? finite?.note : infinite?.note) ?? "";
  const leftItems = map(finite?.left, createLeftItem);
  const rightItems = map(finite?.right, createLeftItem);
  const rowCaptions = { leftCaption: infinite?.fromCaption ?? "", rightCaption: infinite?.toCaption ?? "" } as const;
  const endlessMaterial = endless ? (
    <EquinumerosityMatchRows {...endless} {...rowCaptions} moreMark={configuration.moreMark} />
  ) : null;
  const matchRows =
    isFinite && finite ? (
      <EquinumerosityMatchRows
        left={leftItems}
        right={rightItems}
        links={state.links}
        report={report}
        leftCaption={configuration.leftCaption}
        rightCaption={configuration.rightCaption}
        chosen={state.chosen}
        onLeft={bench.chooseLeft}
        onRight={bench.chooseRight}
      />
    ) : (
      endlessMaterial
    );
  const chosenText = state.chosen
    ? fill(configuration.chosenLine, { a: nameOf(state.chosen) })
    : configuration.pickHint;
  const chosenRow = isFinite ? (
    <div className={equinumerosity.row()}>
      <RichLine className={EQUINUMEROSITY_MATCH_CARD_CHOSEN_LABEL.className} text={chosenText} />
      <LabAction {...EQUINUMEROSITY_MATCH_CARD_LAY_BUTTON} label={configuration.layLabel} onClick={bench.lay} />
      <LabAction icon={PiEraserBold} label={configuration.clearLabel} onClick={bench.clear} />
    </div>
  ) : null;
  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <div className={LAB_LOOKS.segment}>
        <button type={BUTTON_TYPE} onClick={showFinite} className={lab.segmentItem({ active: isFinite })}>
          {configuration.finiteModeLabel}
        </button>
        <button type={BUTTON_TYPE} onClick={showInfinite} className={lab.segmentItem({ active: !isFinite })}>
          {configuration.infiniteModeLabel}
        </button>
      </div>

      <LabelledRow
        className={equinumerosity.row()}
        label={configuration.presetsLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        {presetButtons}
      </LabelledRow>
      {ruleRow}
      <RichLine className={equinumerosity.note()} text={presetNote} />

      <div className={equinumerosity.material()}>{matchRows}</div>

      {chosenRow}

      <EquinumerosityMatchChecks
        lines={lines}
        isBijective={isBijective}
        yes={configuration.bijectiveYes}
        no={configuration.bijectiveNo}
        note={configuration.oneFailsNote}
      />
    </LabCard>
  );
}
