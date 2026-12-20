"use client";

import React from "react";
import { includes, map, some } from "lodash-es";
import { match } from "ts-pattern";
import type {
  FunctionGraphClothConfiguration,
  FunctionGraphGridCopy,
  FunctionGraphMember,
  FunctionGraphNames,
} from "@/data/schema/function-graphs-lab";
import { MathTex } from "@/components/MathTex";
import { FunctionGraphClothGrid, type ColumnTone, type DotState } from "./FunctionGraphClothGrid";
import { FunctionGraphConditionChecks } from "./FunctionGraphConditionChecks";
import { dotsTex, fillSlots, membersTex, type FunctionalCheck } from "./function-graph-graph-math";
import { hasDot, type Dot } from "./function-graph-dots";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { functionGraph } from "./FunctionGraphsLabs.styles";

interface RelationListingProps {
  readonly isFolded: boolean;
  readonly configuration: FunctionGraphClothConfiguration;
  readonly rowIds: string[];
  readonly names: FunctionGraphNames;
  readonly dots: Dot[];
}

/** The pairs on the cloth, written as a set. */
export function RelationListing({ isFolded, configuration, rowIds, names, dots }: RelationListingProps) {
  const narrowLine = isFolded ? <MathTex tex={fillSlots(configuration.narrowTex, { B: membersTex(rowIds) })} /> : null;
  const relationTex = `${names.relation} = ${dotsTex(dots)}`;
  return (
    <div className={LAB_STACKS.close}>
      <div className={LAB_LOOKS.smallCapsLabel}>{configuration.listingLabel}</div>
      <div className={functionGraph.listing()}>
        <MathTex tex={relationTex} />
        {narrowLine}
      </div>
    </div>
  );
}

interface ClothBoardProps {
  readonly dots: Dot[];
  readonly check: FunctionalCheck;
  readonly domain: FunctionGraphMember[];
  readonly rows: FunctionGraphMember[];
  readonly copy: FunctionGraphGridCopy;
  readonly toggle: (x: string, y: string) => void;
  readonly configuration: FunctionGraphClothConfiguration;
}

const whenBadColumn = () => "bad" as const;
const whenAny = () => "ok" as const;
const otherwisePlain = () => "plain" as const;
const whenNotOn = () => "none" as const;
const whenBadDot = () => "warn" as const;
const otherwiseWax = () => "wax" as const;

/** The grid to dot, and the conditions it has to meet. */
export function ClothBoard({ dots, check, domain, rows, copy, toggle, configuration }: ClothBoardProps) {
  const badX = [...map(check.doubles, "x"), ...check.empties];
  const columnTone = (x: string): ColumnTone =>
    match({ isBad: includes(badX, x), hasAny: some(dots, { x }) })
      .with({ isBad: true }, whenBadColumn)
      .with({ hasAny: true }, whenAny)
      .otherwise(otherwisePlain);
  const dotState = (x: string, y: string): DotState =>
    match({ isOn: hasDot(dots, x, y), isBad: includes(badX, x) })
      .with({ isOn: false }, whenNotOn)
      .with({ isBad: true }, whenBadDot)
      .otherwise(otherwiseWax);
  return (
    <div className={functionGraph.layout()}>
      <FunctionGraphClothGrid
        domain={domain}
        codomain={rows}
        corner={copy.corner}
        columnsCaption={copy.columnsCaption}
        rowsCaption={copy.rowsCaption}
        dotState={dotState}
        columnTone={columnTone}
        onCell={toggle}
      />
      <FunctionGraphConditionChecks configuration={configuration} check={check} domain={domain} />
    </div>
  );
}
