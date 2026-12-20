"use client";

import React from "react";
import { includes, some } from "lodash-es";
import { match } from "ts-pattern";
import type {
  FunctionGraphBenchConfiguration,
  FunctionGraphGridCopy,
  FunctionGraphMember,
  FunctionGraphNames,
} from "@/data/schema/function-graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { FunctionGraphClothGrid, type DotState } from "./FunctionGraphClothGrid";
import { FunctionGraphArrowDiagram } from "./FunctionGraphArrowDiagram";
import { droppedBy } from "./function-graph-graph-math";
import { type Dot } from "./function-graph-dots";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { functionGraph } from "./FunctionGraphsLabs.styles";

const FUNCTION_GRAPH_BENCH_CARD = {
  waxSwatch: { className: functionGraph.swatch({ tone: "wax" }) },
  ghostSwatch: { className: functionGraph.swatch({ tone: "ghost" }) },
  hitSwatch: { className: functionGraph.swatch({ tone: "hit" }) },
} as const;

interface BenchViewsProps {
  readonly dots: Dot[];
  readonly chosen: string[];
  readonly image: string[];
  readonly domain: FunctionGraphMember[];
  readonly codomain: FunctionGraphMember[];
  readonly copy: FunctionGraphGridCopy;
  readonly toggleColumn: (x: string) => void;
  readonly configuration: FunctionGraphBenchConfiguration;
  readonly kept: Dot[];
  readonly names: FunctionGraphNames;
}

interface ArrowViewProps {
  readonly copy: FunctionGraphGridCopy;
  readonly domain: FunctionGraphMember[];
  readonly codomain: FunctionGraphMember[];
  readonly kept: Dot[];
  readonly dots: Dot[];
  readonly chosen: string[];
  readonly image: string[];
  readonly names: FunctionGraphNames;
}

/** The same function as arrows, the dropped ones faint. */
function ArrowView({ copy, domain, codomain, kept, dots, chosen, image, names }: ArrowViewProps) {
  return (
    <div className={functionGraph.frame()}>
      <span className={LAB_LOOKS.smallCapsLabel}>
        <RichMathText text={copy.arrowLabel} />
      </span>
      <FunctionGraphArrowDiagram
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
  );
}

interface ClothLegendProps {
  readonly configuration: FunctionGraphBenchConfiguration;
}

/** What the colours on the grid mean. */
function ClothLegend({ configuration }: ClothLegendProps) {
  return (
    <div className={functionGraph.legend()}>
      <span>
        <span {...FUNCTION_GRAPH_BENCH_CARD.waxSwatch} /> {configuration.keptLegend}
      </span>
      <span>
        <span {...FUNCTION_GRAPH_BENCH_CARD.ghostSwatch} /> {configuration.droppedLegend}
      </span>
      <span>
        <span {...FUNCTION_GRAPH_BENCH_CARD.hitSwatch} /> {configuration.hitLegend}
      </span>
    </div>
  );
}

const whenNotOn = () => "none" as const;
const whenChosen = () => "wax" as const;
const otherwiseGhost = () => "ghost" as const;

/** The restricted function on the grid and as arrows. */
export function BenchViews({
  dots,
  chosen,
  image,
  domain,
  codomain,
  copy,
  toggleColumn,
  configuration,
  kept,
  names,
}: BenchViewsProps) {
  const dotState = (x: string, y: string): DotState =>
    match({ isOn: some(dots, { x, y }), isChosen: includes(chosen, x) })
      .with({ isOn: false }, whenNotOn)
      .with({ isChosen: true }, whenChosen)
      .otherwise(otherwiseGhost);
  const columnTone = (x: string) => (includes(chosen, x) ? "chosen" : "out");
  const rowTone = (y: string) => (includes(image, y) ? "hit" : "plain");
  return (
    <div className={LAB_STACKS.wide}>
      <FunctionGraphClothGrid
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
      <ClothLegend configuration={configuration} />
      <ArrowView
        copy={copy}
        domain={domain}
        codomain={codomain}
        kept={kept}
        dots={dots}
        chosen={chosen}
        image={image}
        names={names}
      />
    </div>
  );
}
