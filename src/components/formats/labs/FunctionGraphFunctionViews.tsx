"use client";

import React from "react";
import { map } from "lodash-es";
import type { FunctionGraphGridCopy, FunctionGraphMember, FunctionGraphNames } from "@/data/schema/function-graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { FunctionGraphArrowDiagram } from "./FunctionGraphArrowDiagram";
import { valueAt } from "./function-graph-graph-math";
import { type Dot } from "./function-graph-dots";
import { LAB_LOOKS } from "./lab-looks";
import { functionGraph } from "./FunctionGraphsLabs.styles";

interface FunctionGraphFunctionViewsProps {
  readonly domain: FunctionGraphMember[];
  readonly codomain: FunctionGraphMember[];
  readonly dots: Dot[];
  readonly names: FunctionGraphNames;
  readonly copy: FunctionGraphGridCopy;
}

interface ValueTableProps {
  readonly domain: FunctionGraphMember[];
  readonly dots: Dot[];
  readonly copy: FunctionGraphGridCopy;
}

/** The function as a table of inputs and values. */
function ValueTable({ domain, dots, copy }: ValueTableProps) {
  const renderValueRow = ({ id }: FunctionGraphMember) => {
    const valueText = valueAt(dots, id) ?? "?";
    return (
      <tr key={id}>
        <td className={functionGraph.td()}>{id}</td>
        <td className={functionGraph.td()}>{valueText}</td>
      </tr>
    );
  };
  const valueRows = map(domain, renderValueRow);
  return (
    <div className={functionGraph.frame()}>
      <span className={LAB_LOOKS.smallCapsLabel}>
        <RichMathText text={copy.tableLabel} />
      </span>
      <table className={functionGraph.table()}>
        <thead>
          <tr>
            <th className={functionGraph.th()}>
              <RichMathText text={copy.tableArgumentHead} />
            </th>
            <th className={functionGraph.th()}>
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
export function FunctionGraphFunctionViews({ domain, codomain, dots, names, copy }: FunctionGraphFunctionViewsProps) {
  return (
    <div className={functionGraph.pair()}>
      <div className={functionGraph.frame()}>
        <span className={LAB_LOOKS.smallCapsLabel}>
          <RichMathText text={copy.arrowLabel} />
        </span>
        <FunctionGraphArrowDiagram
          domain={domain}
          codomain={codomain}
          dots={dots}
          domainName={names.domain}
          codomainName={names.codomain}
        />
      </div>
      <ValueTable domain={domain} dots={dots} copy={copy} />
    </div>
  );
}
