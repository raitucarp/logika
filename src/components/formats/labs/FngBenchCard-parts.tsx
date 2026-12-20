"use client";

import React from "react";
import { includes, some } from "lodash-es";
import { match } from "ts-pattern";
import type { FngBenchConfig, FngGridCopy, FngMember, FngNames } from "@/data/schema/function-graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { FngClothGrid, type DotState } from "./FngClothGrid";
import { FngArrowDiagram } from "./FngArrowDiagram";
import { droppedBy, type Dot } from "./fng-graph-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { fng } from "./FunctionGraphsLabs.styles";

const FNG_BENCH_CARD = {
  waxSwatch: { className: fng.swatch({ tone: "wax" }) },
  ghostSwatch: { className: fng.swatch({ tone: "ghost" }) },
  hitSwatch: { className: fng.swatch({ tone: "hit" }) },
} as const;

interface BenchViewsProps {
  readonly dots: Dot[];
  readonly chosen: string[];
  readonly image: string[];
  readonly domain: FngMember[];
  readonly codomain: FngMember[];
  readonly copy: FngGridCopy;
  readonly toggleColumn: (x: string) => void;
  readonly config: FngBenchConfig;
  readonly kept: Dot[];
  readonly names: FngNames;
}

interface ArrowViewProps {
  readonly copy: FngGridCopy;
  readonly domain: FngMember[];
  readonly codomain: FngMember[];
  readonly kept: Dot[];
  readonly dots: Dot[];
  readonly chosen: string[];
  readonly image: string[];
  readonly names: FngNames;
}

/** The same function as arrows, the dropped ones faint. */
function ArrowView({ copy, domain, codomain, kept, dots, chosen, image, names }: ArrowViewProps) {
  return (
    <div className={fng.frame()}>
      <span className={LAB_LOOKS.smallCapsLabel}>
        <RichMathText text={copy.arrowLabel} />
      </span>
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
  );
}

interface ClothLegendProps {
  readonly config: FngBenchConfig;
}

/** What the colours on the grid mean. */
function ClothLegend({ config }: ClothLegendProps) {
  return (
    <div className={fng.legend()}>
      <span>
        <span {...FNG_BENCH_CARD.waxSwatch} /> {config.keptLegend}
      </span>
      <span>
        <span {...FNG_BENCH_CARD.ghostSwatch} /> {config.droppedLegend}
      </span>
      <span>
        <span {...FNG_BENCH_CARD.hitSwatch} /> {config.hitLegend}
      </span>
    </div>
  );
}

/** The restricted function on the grid and as arrows. */
export function BenchViews({ dots, chosen, image, domain, codomain, copy, toggleColumn, config, kept, names }: BenchViewsProps) {
  const dotState = (x: string, y: string): DotState =>
    match({ isOn: some(dots, { x, y }), isChosen: includes(chosen, x) })
      .with({ isOn: false }, () => "none" as const)
      .with({ isChosen: true }, () => "wax" as const)
      .otherwise(() => "ghost" as const);
  const columnTone = (x: string) => (includes(chosen, x) ? "chosen" : "out");
  const rowTone = (y: string) => (includes(image, y) ? "hit" : "plain");
  return (
    <div className={LAB_STACKS.wide}>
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
      <ClothLegend config={config} />
      <ArrowView copy={copy} domain={domain} codomain={codomain} kept={kept} dots={dots} chosen={chosen} image={image} names={names} />
    </div>
  );
}
