"use client";

import React from "react";
import { PiDiceFiveBold, PiEraserBold, PiListChecksBold, PiPlayBold, PiUserBold } from "react-icons/pi";
import { map, take } from "lodash-es";
import type { CountNames, CountTableConfiguration, CountListPreset } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { CountListGrid } from "./CountListGrid";
import { CountTableReadout } from "./CountTableReadout";
import { fill } from "./inverse-math-text";
import { useCountTable } from "./use-count-table";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { count } from "./CantorLabs.styles";

interface TableBoardProps {
  readonly names: CountNames;
  readonly state: ReturnType<typeof useCountTable>["state"];
  readonly configuration: CountTableConfiguration;
  readonly table: ReturnType<typeof useCountTable>;
}

/** The table of lists and the buttons that build the new one. */
function TableBoard({ names, state, configuration, table }: TableBoardProps) {
  const houses = take(names.houses, state.houseCount);
  const gridHintText = `${configuration.toggleHint} ${configuration.diagonalHead}`;
  return (
    <div className={count.panel()}>
      <CountListGrid
        houses={houses}
        grid={state.grid}
        bar={table.bar}
        built={state.built}
        compare={state.compare}
        cornerLabel={configuration.cornerLabel}
        listName={names.listName}
        barName={names.barName}
        onToggle={table.toggle}
        onPickRow={table.pickRow}
      />
      <RichLine className={lab.label()} text={gridHintText} />
      <div className={count.row()}>
        <LabAction
          icon={PiListChecksBold}
          label={configuration.buildNextLabel}
          onClick={table.buildNext}
          disabled={table.isDone}
          className={lab.toggle({ active: !table.isDone })}
        />
        <LabAction
          icon={PiPlayBold}
          label={configuration.buildAllLabel}
          onClick={table.buildAll}
          disabled={table.isDone}
        />
      </div>
    </div>
  );
}

interface CountTableCardProps {
  readonly configuration: CountTableConfiguration;
  readonly names: CountNames;
}

/**
 * Lab 1 · Mpok Romlah's sheet of guest lists. Each house x writes g(x) ⊆ A; the list nobody holds,
 * A̅ = {x ∈ A | x ∉ g(x)}, is built house by house from the flipped diagonal, and every row differs from it at
 * its own house. The counter sets the n houses against the 2ⁿ possible lists; "only itself" is x ↦ {x}.
 */
export function CountTableCard({ configuration, names }: CountTableCardProps) {
  const table = useCountTable(configuration, names);
  const { state } = table;
  const renderSizeButton = (siz: number) => {
    const chooseSize = () => table.setSize(siz);
    const sizeButtonClassName = lab.toggle({ active: state.houseCount === siz, outlined: true });
    return (
      <button key={siz} type={BUTTON_TYPE} onClick={chooseSize} className={sizeButtonClassName}>
        {fill(configuration.sizeLabel, { n: siz })}
      </button>
    );
  };

  const sizeButtons = map(configuration.sizes, renderSizeButton);
  const renderPresetButton = ({ id, label }: CountListPreset) => {
    const choosePreset = () => table.choose(id);
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        onClick={choosePreset}
        className={lab.toggle({ active: state.presetId === id })}
      >
        <RichMathText text={label} />
      </button>
    );
  };
  const presetButtons = map(configuration.presets, renderPresetButton);
  const selfButtonClassName = lab.toggle({ active: table.isSelfListed, outlined: true });
  const namesTex = `${names.mapTex} \\qquad ${names.barTex}`;

  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <div className={count.row()}>{sizeButtons}</div>
      <LabelledRow className={count.row()} label={configuration.presetsLabel}>
        {presetButtons}
        <LabAction icon={PiDiceFiveBold} label={configuration.randomLabel} onClick={table.random} />
        <LabAction
          icon={PiUserBold}
          label={configuration.selfLabel}
          onClick={table.onlySelf}
          className={selfButtonClassName}
        />
        <LabAction icon={PiEraserBold} label={configuration.clearLabel} onClick={table.clear} />
      </LabelledRow>
      <FormulaBox className={count.texBox()} tex={namesTex} />

      <div className={count.layout()}>
        <TableBoard names={names} state={state} configuration={configuration} table={table} />
        <CountTableReadout
          configuration={configuration}
          shorts={table.shorts}
          grid={state.grid}
          bar={table.bar}
          built={state.built}
          compare={state.compare}
          held={table.held}
          isSelfListed={table.isSelfListed}
        />
      </div>
    </LabCard>
  );
}
