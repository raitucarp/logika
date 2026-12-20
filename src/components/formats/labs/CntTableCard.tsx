"use client";

import React from "react";
import { Dices, Eraser, ListChecks, Play, UserRound } from "lucide-react";
import { map, take } from "lodash-es";
import type { CntNames, CntTableConfig } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { CntListGrid } from "./CntListGrid";
import { CntTableReadout } from "./CntTableReadout";
import { fill } from "./inv-math";
import { useCntTable } from "./use-cnt-table";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { cnt } from "./CantorLabs.styles";

interface TableBoardProps {
  readonly names: CntNames;
  readonly state: ReturnType<typeof useCntTable>["state"];
  readonly config: CntTableConfig;
  readonly t: ReturnType<typeof useCntTable>;
}

/** The table of lists and the buttons that build the new one. */
function TableBoard({ names, state, config, t }: TableBoardProps) {
  const houses = take(names.houses, state.n);
  const gridHintText = `${config.toggleHint} ${config.diagonalHead}`;
  return (
    <div className={cnt.panel()}>
      <CntListGrid
        houses={houses}
        grid={state.grid}
        bar={t.bar}
        built={state.built}
        compare={state.compare}
        cornerLabel={config.cornerLabel}
        listName={names.listName}
        barName={names.barName}
        onToggle={t.toggle}
        onPickRow={t.pickRow}
      />
      <RichLine className={lab.label()} text={gridHintText} />
      <div className={cnt.row()}>
        <LabAction
          icon={ListChecks}
          label={config.buildNextLabel}
          onClick={t.buildNext}
          disabled={t.isDone}
          className={lab.toggle({ active: !t.isDone })}
        />
        <LabAction icon={Play} label={config.buildAllLabel} onClick={t.buildAll} disabled={t.isDone} />
      </div>
    </div>
  );
}

/**
 * Lab 1 · Mpok Romlah's sheet of guest lists. Each house x writes g(x) ⊆ A; the list nobody holds,
 * A̅ = {x ∈ A | x ∉ g(x)}, is built house by house from the flipped diagonal, and every row differs from it at
 * its own house. The counter sets the n houses against the 2ⁿ possible lists; "only itself" is x ↦ {x}.
 */
export function CntTableCard({ config, names }: { readonly config: CntTableConfig; readonly names: CntNames }) {
  const t = useCntTable(config, names);
  const { state } = t;

  const sizeButtons = map(config.sizes, (n) => {
    const chooseSize = () => t.setSize(n);
    const sizeButtonClassName = lab.toggle({ active: state.n === n, outlined: true });
    return (
      <button key={n} type={BUTTON_TYPE} onClick={chooseSize} className={sizeButtonClassName}>
        {fill(config.sizeLabel, { n })}
      </button>
    );
  });
  const presetButtons = map(config.presets, ({ id, label }) => {
    const choosePreset = () => t.choose(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={choosePreset} className={lab.toggle({ active: state.presetId === id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const selfButtonClassName = lab.toggle({ active: t.isSelfListed, outlined: true });
  const namesTex = `${names.gTex} \\qquad ${names.barTex}`;

  return (
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <div className={cnt.row()}>{sizeButtons}</div>
      <LabelledRow className={cnt.row()} label={config.presetsLabel}>
        {presetButtons}
        <LabAction icon={Dices} label={config.randomLabel} onClick={t.random} />
        <LabAction icon={UserRound} label={config.selfLabel} onClick={t.onlySelf} className={selfButtonClassName} />
        <LabAction icon={Eraser} label={config.clearLabel} onClick={t.clear} />
      </LabelledRow>
      <FormulaBox className={cnt.texBox()} tex={namesTex} />

      <div className={cnt.layout()}>
        <TableBoard names={names} state={state} config={config} t={t} />
        <CntTableReadout
          config={config}
          shorts={t.shorts}
          grid={state.grid}
          bar={t.bar}
          built={state.built}
          compare={state.compare}
          held={t.held}
          isSelfListed={t.isSelfListed}
        />
      </div>
    </LabCard>
  );
}
