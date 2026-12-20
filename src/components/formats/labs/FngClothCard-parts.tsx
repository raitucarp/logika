"use client";

import React from "react";
import { includes, map, some } from "lodash-es";
import { match } from "ts-pattern";
import type { FngClothConfig, FngGridCopy, FngMember, FngNames } from "@/data/schema/function-graphs-lab";
import { MathTex } from "@/components/MathTex";
import { FngClothGrid, type ColumnTone, type DotState } from "./FngClothGrid";
import { FngConditionChecks } from "./FngConditionChecks";
import { dotsTex, fillSlots, hasDot, membersTex, type Dot, type FunctionalCheck } from "./fng-graph-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { fng } from "./FunctionGraphsLabs.styles";

interface RelationListingProps {
  readonly isFolded: boolean;
  readonly config: FngClothConfig;
  readonly rowIds: string[];
  readonly names: FngNames;
  readonly dots: Dot[];
}

/** The pairs on the cloth, written as a set. */
export function RelationListing({ isFolded, config, rowIds, names, dots }: RelationListingProps) {
  const narrowLine = isFolded ? <MathTex tex={fillSlots(config.narrowTex, { B: membersTex(rowIds) })} /> : null;
  const relationTex = `${names.relation} = ${dotsTex(dots)}`;
  return (
    <div className={LAB_STACKS.close}>
      <div className={LAB_LOOKS.smallCapsLabel}>{config.listingLabel}</div>
      <div className={fng.listing()}>
        <MathTex tex={relationTex} />
        {narrowLine}
      </div>
    </div>
  );
}

interface ClothBoardProps {
  readonly dots: Dot[];
  readonly check: FunctionalCheck;
  readonly domain: FngMember[];
  readonly rows: FngMember[];
  readonly copy: FngGridCopy;
  readonly toggle: (x: string, y: string) => void;
  readonly config: FngClothConfig;
}

/** The grid to dot, and the conditions it has to meet. */
export function ClothBoard({ dots, check, domain, rows, copy, toggle, config }: ClothBoardProps) {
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
  return (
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
  );
}
