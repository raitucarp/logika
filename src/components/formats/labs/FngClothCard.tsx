"use client";

import React, { useMemo, useState } from "react";
import { Eraser } from "lucide-react";
import { filter, find, includes, map, size, some } from "lodash-es";
import { match } from "ts-pattern";
import type { FngClothConfig, FngGridCopy, FngMember, FngNames } from "@/data/schema/function-graphs-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { FngClothGrid, type ColumnTone, type DotState } from "./FngClothGrid";
import { FngConditionChecks } from "./FngConditionChecks";
import { FngFunctionViews } from "./FngFunctionViews";
import { checkFunctional, dotsTex, fillSlots, hasDot, membersTex, sortDots, toDots, toggleDot, type Dot } from "./fng-graph-math";
import { lab } from "./lab.styles";
import { fng } from "./FunctionGraphsLabs.styles";

interface FngClothCardProps {
  readonly config: FngClothConfig;
  readonly domain: FngMember[];
  readonly codomain: FngMember[];
  readonly names: FngNames;
  readonly copy: FngGridCopy;
}

/** Lab 1 · wax dots on the cloth: is this set of pairs the graph of a function? */
export function FngClothCard({ config, domain, codomain, names, copy }: FngClothCardProps) {
  const [mode, setMode] = useState(config.presets[0]?.id ?? "custom");
  const [custom, setCustom] = useState<Dot[]>([]);
  const [isFolded, setFolded] = useState(false);

  const preset = find(config.presets, { id: mode });
  const rows = isFolded ? filter(codomain, ({ id }) => id !== config.narrowRow) : codomain;
  const domainIds = useMemo(() => map(domain, "id"), [domain]);
  const rowIds = map(rows, "id");
  const raw = preset ? toDots(preset.dots) : custom;
  /** Dots on a folded row leave the cloth with it. */
  const lost = size(filter(raw, ({ y }) => !includes(rowIds, y)));
  const dots = sortDots(domainIds, rowIds, filter(raw, ({ y }) => includes(rowIds, y)));
  const check = checkFunctional(domainIds, rowIds, dots);
  const badX = [...map(check.doubles, "x"), ...check.empties];

  const columnTone = (x: string): ColumnTone =>
    match({ isBad: includes(badX, x), hasAny: some(dots, { x }) })
      .with({ isBad: true }, () => "bad" as const)
      .with({ hasAny: true }, () => "ok" as const)
      .otherwise(() => "plain" as const);

  const dotState = (x: string, y: string): DotState =>
    match({ isOn: hasDot(dots, x, y), isBad: includes(badX, x) })
      .with({ isOn: false }, () => "none" as const)
      .with({ isBad: true }, () => "warn" as const)
      .otherwise(() => "wax" as const);

  const toggle = (x: string, y: string) => {
    setCustom(toggleDot(dots, x, y));
    setMode("custom");
  };
  const clear = () => {
    setCustom([]);
    setMode("custom");
  };

  const presetButtons = map(config.presets, ({ id, label }) => {
    const choosePreset = () => setMode(id);
    return (
      <button key={id} type="button" onClick={choosePreset} className={lab.toggle({ active: mode === id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const chooseCustom = () => setMode("custom");
  const modeNote = preset ? preset.note : config.customNote;
  const narrowLine = isFolded ? <MathTex tex={fillSlots(config.narrowTex, { B: membersTex(rowIds) })} /> : null;
  const functionBody = check.isFunction ? (
    <FngFunctionViews domain={domain} codomain={rows} dots={dots} names={names} copy={copy} />
  ) : (
    <p className={fng.note()}><RichMathText text={config.waitingNote} /></p>
  );
  const toggleFolded = () => setFolded((wasFolded) => !wasFolded);
  const foldLabel = isFolded ? config.restoreLabel : config.narrowLabel;
  const foldedText = lost > 0 ? fillSlots(config.narrowLostNote, { k: String(lost) }) : config.narrowSameNote;
  const foldedNote = isFolded ? (
    <p className={fng.note()}>
      <RichMathText text={foldedText} />
    </p>
  ) : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={fng.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {presetButtons}
        <button type="button" onClick={chooseCustom} className={lab.toggle({ active: mode === "custom" })}>
          {config.customLabel}
        </button>
        <button type="button" onClick={clear} className={lab.toggle({ outlined: true })}>
          <Eraser className="mr-1 inline h-3.5 w-3.5" />{config.clearLabel}
        </button>
      </div>
      <p className={fng.note()}><RichMathText text={modeNote} /></p>

      <div className={fng.layout()}>
        <FngClothGrid
          domain={domain}
          codomain={rows}
          corner={copy.corner}
          columnsCaption={copy.columnsCaption}
          rowsCaption={copy.rowsCaption}
          dotState={dotState}
          columnTone={columnTone}
          onCell={toggle}
        />
        <FngConditionChecks config={config} check={check} domain={domain} />
      </div>

      <div className="space-y-1.5">
        <div className={lab.label({ size: "xs", caps: true })}>{config.listingLabel}</div>
        <div className={fng.listing()}>
          <MathTex tex={`${names.relation} = ${dotsTex(dots)}`} />
          {narrowLine}
        </div>
      </div>

      {functionBody}

      <div className="space-y-2">
        <button type="button" onClick={toggleFolded} className={lab.toggle({ active: isFolded, outlined: true })}>
          <RichMathText text={foldLabel} />
        </button>
        {foldedNote}
      </div>
    </section>
  );
}
