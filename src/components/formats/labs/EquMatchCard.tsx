"use client";

import React, { useMemo } from "react";
import { Eraser, HandPlatter } from "lucide-react";
import { find, map } from "lodash-es";
import type { EquMatchConfig } from "@/data/schema/equinumerosity-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { EquMatchRows } from "./EquMatchRows";
import { EquMatchChecks } from "./EquMatchChecks";
import { finiteChecks, ruleChecks } from "./equ-check-lines";
import { endlessRows } from "./equ-endless-rows";
import { useEquMatch } from "./use-equ-match";
import { fill } from "./inv-math";
import { lab } from "./lab.styles";
import { equ } from "./EquinumerosityLabs.styles";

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
  const endless = useMemo(() => (infinite && rule && ruleReport ? endlessRows(infinite, rule, ruleReport) : null), [infinite, rule, ruleReport]);
  const endlessLines = ruleReport && rule ? ruleChecks(config, ruleReport, rule) : [];
  const lines = isFinite ? finiteChecks(config, report, nameOf) : endlessLines;
  const isBijective = isFinite ? report.isBijective : Boolean(ruleReport?.isBijective);
  const presets: { id: string; label: string }[] = isFinite ? config.finite : config.infinite;
  const activeId = isFinite ? state.finiteId : state.infiniteId;

  const showFinite = () => bench.setMode("finite");
  const showInfinite = () => bench.setMode("infinite");
  const presetButtons = map(presets, ({ id, label }) => {
    const pickPreset = () => (isFinite ? bench.pickFinite(id) : bench.pickInfinite(id));
    return (
      <button key={id} type="button" onClick={pickPreset} className={lab.toggle({ active: id === activeId, outlined: true })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const ruleButtons = map(infinite.rules, ({ id, label }) => {
    const pickThisRule = () => bench.pickRule(id);
    return (
      <button key={id} type="button" onClick={pickThisRule} className={lab.toggle({ active: id === rule?.id, outlined: true })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const ruleRow = !isFinite && infinite ? (
    <div className={equ.row()}>
      <span className={lab.label({ size: "xs", caps: true })}>{config.rulesLabel}</span>
      {ruleButtons}
    </div>
  ) : null;
  const presetNote = (isFinite ? finite?.note : infinite?.note) ?? "";
  const leftItems = map(finite?.left, ({ id, name }) => ({ id, text: name }));
  const rightItems = map(finite?.right, ({ id, name }) => ({ id, text: name }));
  const endlessMat = endless ? (
    <EquMatchRows {...endless} leftCaption={infinite?.fromCaption ?? ""} rightCaption={infinite?.toCaption ?? ""} moreMark={config.moreMark} />
  ) : null;
  const matchRows = isFinite && finite ? (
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
  ) : endlessMat;
  const chosenText = state.chosen ? fill(config.chosenLine, { a: nameOf(state.chosen) }) : config.pickHint;
  const chosenRow = isFinite ? (
    <div className={equ.row()}>
      <p className={lab.label({ className: "flex-1" })}>
        <RichMathText text={chosenText} />
      </p>
      <button type="button" onClick={bench.lay} className={lab.toggle({ active: true })}>
        <HandPlatter className="mr-1 inline h-3.5 w-3.5" />{config.layLabel}
      </button>
      <button type="button" onClick={bench.clear} className={lab.toggle({ outlined: true })}>
        <Eraser className="mr-1 inline h-3.5 w-3.5" />{config.clearLabel}
      </button>
    </div>
  ) : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={lab.segment({ className: "w-fit" })}>
        <button type="button" onClick={showFinite} className={lab.segmentItem({ active: isFinite })}>{config.finiteModeLabel}</button>
        <button type="button" onClick={showInfinite} className={lab.segmentItem({ active: !isFinite })}>{config.infiniteModeLabel}</button>
      </div>

      <div className={equ.row()}>
        <span className={lab.label({ size: "xs", caps: true })}>{config.presetsLabel}</span>
        {presetButtons}
      </div>
      {ruleRow}
      <p className={equ.note()}><RichMathText text={presetNote} /></p>

      <div className={equ.mat()}>
        {matchRows}
      </div>

      {chosenRow}

      <EquMatchChecks lines={lines} isBijective={isBijective} yes={config.bijectiveYes} no={config.bijectiveNo} note={config.oneFailsNote} />
    </section>
  );
}
