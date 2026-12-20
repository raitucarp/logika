"use client";

import React from "react";
import { map } from "lodash-es";
import type { FngGridCopy, FngMember, FngNames } from "@/data/schema/function-graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { FngArrowDiagram } from "./FngArrowDiagram";
import { valueAt, type Dot } from "./fng-graph-math";
import { LAB_LOOKS } from "./lab-looks";
import { fng } from "./FunctionGraphsLabs.styles";

interface FngFunctionViewsProps {
  readonly domain: FngMember[];
  readonly codomain: FngMember[];
  readonly dots: Dot[];
  readonly names: FngNames;
  readonly copy: FngGridCopy;
}

interface ValueTableProps {
  readonly domain: FngMember[];
  readonly dots: Dot[];
  readonly copy: FngGridCopy;
}

/** The function as a table of inputs and values. */
function ValueTable({ domain, dots, copy }: ValueTableProps) {
  const valueRows = map(domain, ({ id }) => (
    <tr key={id}>
      <td className={fng.td()}>{id}</td>
      <td className={fng.td()}>{valueAt(dots, id) ?? "?"}</td>
    </tr>
  ));
  return (
    <div className={fng.frame()}>
      <span className={LAB_LOOKS.smallCapsLabel}>
        <RichMathText text={copy.tableLabel} />
      </span>
      <table className={fng.table()}>
        <thead>
          <tr>
            <th className={fng.th()}>
              <RichMathText text={copy.tableArgHead} />
            </th>
            <th className={fng.th()}>
              <RichMathText text={copy.tableValueHead} />
            </th>
          </tr>
        </thead>
        <tbody>{valueRows}</tbody>
      </table>
    </div>
  );
}

/** The same function three ways at once: the cloth (outside), its arrow diagram and its table of values. */
export function FngFunctionViews({ domain, codomain, dots, names, copy }: FngFunctionViewsProps) {
  return (
    <div className={fng.pair()}>
      <div className={fng.frame()}>
        <span className={LAB_LOOKS.smallCapsLabel}>
          <RichMathText text={copy.arrowLabel} />
        </span>
        <FngArrowDiagram domain={domain} codomain={codomain} dots={dots} domainName={names.domain} codomainName={names.codomain} />
      </div>
      <ValueTable domain={domain} dots={dots} copy={copy} />
    </div>
  );
}
