"use client";

import React from "react";
import { includes } from "lodash-es";
import { equinumerosity } from "./EquinumerosityLabs.styles";
import {
  CORAL,
  EQUINUMEROSITY_MATCH_ROWS,
  EquinumerosityMatchRowsProps,
  INK,
} from "./equinumerosity-match-rows-drawing";

const keyDown = (mapping?: VoidFunction) => (event: React.KeyboardEvent) => {
  if (mapping && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    mapping();
  }
};

interface PlateProps {
  readonly xOf: (memberCount: number, index: number) => number;
  readonly rowsProps: EquinumerosityMatchRowsProps;
  readonly memberIndex: number;
  readonly id: string;
  readonly text: string;
}

/** One member of the lower row, dashed when nothing reaches it. */
export function Plate({ xOf, rowsProps, memberIndex, id, text }: PlateProps) {
  const x = xOf(rowsProps.right.length, memberIndex);
  const isIdle = includes(rowsProps.report.idle, id);
  const action = rowsProps.onRight ? () => rowsProps.onRight?.(id) : undefined;
  const nodeClassName = action ? equinumerosity.node() : undefined;
  const nodeTabIndex = action ? 0 : undefined;
  const nodeRole = action ? "button" : undefined;
  const plateStroke = isIdle ? CORAL : INK;
  const plateStrokeWidth = isIdle ? 3 : 1.5;
  const plateDash = isIdle ? "4 3" : undefined;
  return (
    <g
      className={nodeClassName}
      onClick={action}
      onKeyDown={keyDown(action)}
      tabIndex={nodeTabIndex}
      role={nodeRole}
      aria-label={text}
    >
      <ellipse {...EQUINUMEROSITY_MATCH_ROWS.plateRing} cx={x} />
      <ellipse
        cx={x}
        {...EQUINUMEROSITY_MATCH_ROWS.plate}
        stroke={plateStroke}
        strokeWidth={plateStrokeWidth}
        strokeDasharray={plateDash}
      />
      <ellipse cx={x} {...EQUINUMEROSITY_MATCH_ROWS.plateRim} />
      <text x={x} {...EQUINUMEROSITY_MATCH_ROWS.plateLabel}>
        {text}
      </text>
    </g>
  );
}

interface DinerProps {
  readonly xOf: (memberCount: number, index: number) => number;
  readonly rowsProps: EquinumerosityMatchRowsProps;
  readonly memberIndex: number;
  readonly id: string;
  readonly text: string;
}

/** One member of the upper row, dashed when it has no cord or too many. */
export function Diner({ xOf, rowsProps, memberIndex, id, text }: DinerProps) {
  const x = xOf(rowsProps.left.length, memberIndex);
  const isLonely = includes(rowsProps.report.missing, id) || includes(rowsProps.report.doubled, id);
  const action = rowsProps.onLeft ? () => rowsProps.onLeft?.(id) : undefined;
  const nodeClassName = action ? equinumerosity.node() : undefined;
  const nodeTabIndex = action ? 0 : undefined;
  const nodeRole = action ? "button" : undefined;
  const chosenOpacity = rowsProps.chosen === id ? 1 : 0;
  const dinerStroke = isLonely ? CORAL : INK;
  const dinerStrokeWidth = isLonely ? 3 : 1.5;
  const dinerDash = isLonely ? "4 3" : undefined;
  return (
    <g
      className={nodeClassName}
      onClick={action}
      onKeyDown={keyDown(action)}
      tabIndex={nodeTabIndex}
      role={nodeRole}
      aria-label={text}
    >
      <circle {...EQUINUMEROSITY_MATCH_ROWS.dinerRing} cx={x} opacity={chosenOpacity} />
      <circle
        cx={x}
        {...EQUINUMEROSITY_MATCH_ROWS.diner}
        stroke={dinerStroke}
        strokeWidth={dinerStrokeWidth}
        strokeDasharray={dinerDash}
      />
      <circle cx={x} {...EQUINUMEROSITY_MATCH_ROWS.dinerHead} />
      <text x={x} {...EQUINUMEROSITY_MATCH_ROWS.guestLabel}>
        {text}
      </text>
    </g>
  );
}
