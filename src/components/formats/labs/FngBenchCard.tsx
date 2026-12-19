"use client";

import React, { useMemo, useState } from "react";
import { find, includes, map, size, some } from "lodash-es";
import { match } from "ts-pattern";
import type { FngBenchConfig, FngGridCopy, FngMember, FngNames } from "@/data/schema/function-graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { FngClothGrid, type DotState } from "./FngClothGrid";
import { FngArrowDiagram } from "./FngArrowDiagram";
import { FngBenchReadout } from "./FngBenchReadout";
import { droppedBy, imageOf, inOrder, mergedRows, restrictTo, toDots, toggleMember } from "./fng-graph-math";
import { lab } from "./lab.styles";
import { fng } from "./FunctionGraphsLabs.styles";

interface FngBenchCardProps {
  readonly config: FngBenchConfig;
  readonly domain: FngMember[];
  readonly codomain: FngMember[];
  readonly names: FngNames;
  readonly copy: FngGridCopy;
}

/** Lab 2 · choose C ⊆ A by its columns: the restriction keeps the dots of C, the image lights the rows they reach. */
export function FngBenchCard({ config, domain, codomain, names, copy }: FngBenchCardProps) {
  const [fnId, setFnId] = useState(config.functions[0]?.id ?? "");
  const [picked, setPicked] = useState<string[]>(config.startC);

  const domainIds = useMemo(() => map(domain, "id"), [domain]);
  const rowIds = useMemo(() => map(codomain, "id"), [codomain]);
  const fn = find(config.functions, { id: fnId }) ?? config.functions[0];
  const dots = useMemo(() => toDots(fn.dots), [fn]);
  const chosen = inOrder(domainIds, picked);
  const kept = restrictTo(dots, chosen);
  const image = imageOf(rowIds, dots, chosen);
  const isWhole = size(chosen) === size(domainIds);

  const dotState = (x: string, y: string): DotState =>
    match({ isOn: some(dots, { x, y }), isChosen: includes(chosen, x) })
      .with({ isOn: false }, () => "none" as const)
      .with({ isChosen: true }, () => "wax" as const)
      .otherwise(() => "ghost" as const);

  const functionButtons = map(config.functions, ({ id, label }) => {
    const chooseFunction = () => setFnId(id);
    return (
      <button key={id} type="button" onClick={chooseFunction} className={lab.toggle({ active: id === fn.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const memberButtons = map(domain, ({ id, name }) => {
    const toggleThisMember = () => setPicked((p) => toggleMember(p, id));
    return (
      <button key={id} type="button" title={name} onClick={toggleThisMember} className={lab.memberToggle({ active: includes(chosen, id), fill: "secondary", shape: "letter" })}>
        {id}
      </button>
    );
  });
  const pickAll = () => setPicked(domainIds);
  const pickNone = () => setPicked([]);
  const columnTone = (x: string) => (includes(chosen, x) ? "chosen" : "out");
  const rowTone = (y: string) => (includes(image, y) ? "hit" : "plain");
  const toggleColumn = (x: string) => setPicked((p) => toggleMember(p, x));
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={fng.row()}>
        <span className={lab.label()}>{config.functionsLabel}</span>
        {functionButtons}
      </div>
      <p className={fng.note()}><RichMathText text={fn.note} /></p>

      <div className={fng.row()}>
        <span className={lab.label()}><RichMathText text={config.subsetLabel} /></span>
        {memberButtons}
        <button type="button" onClick={pickAll} className={lab.toggle({ outlined: true, active: isWhole })}>{config.allLabel}</button>
        <button type="button" onClick={pickNone} className={lab.toggle({ outlined: true })}>{config.noneLabel}</button>
      </div>

      <div className={fng.layout()}>
        <div className="space-y-3">
          <FngClothGrid
            domain={domain}
            codomain={codomain}
            corner={copy.corner}
            columnsCaption={copy.columnsCaption}
            rowsCaption={copy.rowsCaption}
            dotState={dotState}
            columnTone={columnTone}
            rowTone={rowTone}
            onColumn={toggleColumn}
          />
          <div className={fng.legend()}>
            <span><span className={fng.swatch({ tone: "wax" })} /> {config.keptLegend}</span>
            <span><span className={fng.swatch({ tone: "ghost" })} /> {config.droppedLegend}</span>
            <span><span className={fng.swatch({ tone: "hit" })} /> {config.hitLegend}</span>
          </div>
          <div className={fng.frame()}>
            <span className={lab.label({ size: "xs", caps: true })}><RichMathText text={copy.arrowLabel} /></span>
            <FngArrowDiagram
              domain={domain}
              codomain={codomain}
              dots={kept}
              ghosts={droppedBy(dots, chosen)}
              ringedX={chosen}
              litY={image}
              domainName={names.domain}
              codomainName={names.codomain}
            />
          </div>
        </div>
        <FngBenchReadout config={config} names={names} chosen={chosen} kept={kept} image={image} merged={mergedRows(rowIds, dots, chosen)} isWhole={isWhole} />
      </div>
    </section>
  );
}
