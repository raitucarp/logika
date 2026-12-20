"use client";

import React, { useId } from "react";
import { constant, findIndex, flatMap, includes, map, max, some } from "lodash-es";
import { match } from "ts-pattern";
import type { EquinumerosityLink } from "@/data/schema/equinumerosity-lab";
import { ARROWHEADS, ArrowheadMarker } from "./ArrowheadMarker";
import { PICTURE_ROLE } from "./lab-looks";
import { equinumerosity } from "./EquinumerosityLabs.styles";
import type {
  EquinumerosityTrayDiagramProps,
  ReadItemLengthInput,
  RenderItemInput,
  TrayArrows,
  TrayColumn,
  TrayKind,
} from "./equinumerosity-tray-types";

const PITCH = 40;
const TOP = 48;
const PAD = 72;
const TEAL = "var(--accent-secondary)";
const CORAL = "var(--accent-primary)";
const INK = "var(--ink-primary)";

const fillOf = (kind: TrayKind) =>
  match(kind)
    .with("diner", constant("#f2c9a8"))
    .with("plate", constant("#fbf6ec"))
    .with("bowl", constant("#e9cf8a"))
    .exhaustive();

const EQUINUMEROSITY_TRAY_STEPS = {
  columnName: { y: 22, textAnchor: "middle", fontSize: "15", fontWeight: "bold", fill: "var(--ink-muted)" },
  link: { strokeWidth: "2.5" },
  itemBox: { height: 28, rx: 14 },
  itemLabel: { textAnchor: "middle", fontSize: "14.5", fontWeight: "bold", fill: "#3b2414" },
} as const;

const readItemLength = ({ text }: ReadItemLengthInput) => text.length;
const readTextLengths = ({ items }: TrayColumn) => map(items, readItemLength);
const readColumnLength = ({ items }: TrayColumn) => items.length;

/** Trays side by side, each a column of members, with cords (and arrowheads) from one tray to another. */
export function EquinumerosityTrayDiagram({ columns, arrows }: EquinumerosityTrayDiagramProps) {
  const uniqueIdentifier = useId().replace(/:/g, "");
  const longest = max(flatMap(columns, readTextLengths)) ?? 6;
  const boxWidth = Math.max(64, longest * 8.6 + 22);
  const pitchX = boxWidth + 96;
  const width = 2 * PAD + (columns.length - 1) * pitchX + boxWidth - 64;
  const rows = max(map(columns, readColumnLength)) ?? 1;
  const height = TOP + rows * PITCH + 10;
  const centerX = (column: number) => PAD + (boxWidth - 64) / 2 + column * pitchX;
  const centerY = (column: number, id: string) =>
    TOP +
    16 +
    Math.max(0, findIndex(columns[column]?.items, { id })) * PITCH +
    ((rows - (columns[column]?.items.length ?? 0)) * PITCH) / 2;
  const has = (column: number, id: string) => findIndex(columns[column]?.items, { id }) >= 0;
  const lonely = ({ from, report, to }: TrayArrows, column: number, id: string) =>
    (column === from && (includes(report?.missing, id) || includes(report?.doubled, id))) ||
    (column === to && includes(report?.idle, id));

  const svgStyle: React.CSSProperties = { minWidth: Math.round(width * 0.85) };
  const renderArrowHead = (arrowKind: string) => {
    const headFill = arrowKind === "t" ? TEAL : CORAL;
    const headId = `${uniqueIdentifier}${arrowKind}`;
    return <ArrowheadMarker key={arrowKind} id={headId} color={headFill} shape={ARROWHEADS.flush} />;
  };
  const arrowHeads = map(["t", "c"], renderArrowHead);
  const renderColumnName = ({ caption }: TrayColumn, column: number) => {
    const columnNameKey = `cap${column}`;
    return (
      <text key={columnNameKey} x={centerX(column)} {...EQUINUMEROSITY_TRAY_STEPS.columnName}>
        {caption}
      </text>
    );
  };
  const columnNames = map(columns, renderColumnName);
  const renderArrowLinks = ({ links, from, to, report }: TrayArrows, index: number) => {
    const renderLink = (link: EquinumerosityLink) => {
      if (!has(from, link.from) || !has(to, link.to)) return null;
      const isBad = includes(report?.doubled, link.from) || some(report?.shared, { to: link.to });
      const direction = to > from ? 1 : -1;
      const x1 = centerX(from) + (direction * boxWidth) / 2;
      const x2 = centerX(to) - (direction * boxWidth) / 2 - direction * 3;
      const linkStroke = isBad ? CORAL : TEAL;
      const linkHead = `url(#${uniqueIdentifier}${isBad ? "c" : "t"})`;
      const linkKey = `${index}-${link.from}-${link.to}`;
      return (
        <line
          key={linkKey}
          x1={x1}
          y1={centerY(from, link.from)}
          x2={x2}
          y2={centerY(to, link.to)}
          stroke={linkStroke}
          {...EQUINUMEROSITY_TRAY_STEPS.link}
          markerEnd={linkHead}
        />
      );
    };
    return map(links, renderLink);
  };
  const linkLines = flatMap(arrows, renderArrowLinks);
  const createItemBox = ({ items, kind }: TrayColumn, column: number) => {
    const renderItem = ({ id, isMarked, text }: RenderItemInput) => {
      const leavesMemberLonely = (arrow: TrayArrows) => lonely(arrow, column, id);
      const isOdd = some(arrows, leavesMemberLonely);
      const boxStroke = match({ isOdd, isMarked })
        .with({ isOdd: true }, constant(CORAL))
        .with({ isMarked: true }, constant("var(--accent-gold)"))
        .otherwise(constant(INK));
      const boxStrokeWidth = isOdd || isMarked ? 2.5 : 1.2;
      const boxDash = isOdd ? "4 3" : undefined;
      const itemKey = `${column}-${id}`;
      const itemBox = { x: centerX(column) - boxWidth / 2, y: centerY(column, id) - 14, width: boxWidth };
      const itemLabelY = centerY(column, id) + 5;
      return (
        <g key={itemKey}>
          <rect
            {...itemBox}
            {...EQUINUMEROSITY_TRAY_STEPS.itemBox}
            fill={fillOf(kind)}
            stroke={boxStroke}
            strokeWidth={boxStrokeWidth}
            strokeDasharray={boxDash}
          />
          <text x={centerX(column)} y={itemLabelY} {...EQUINUMEROSITY_TRAY_STEPS.itemLabel}>
            {text}
          </text>
        </g>
      );
    };
    return map(items, renderItem);
  };
  const itemBoxes = flatMap(columns, createItemBox);
  const drawingViewBox = `0 0 ${width} ${height}`;
  return (
    <svg viewBox={drawingViewBox} className={equinumerosity.svg()} style={svgStyle} role={PICTURE_ROLE}>
      <defs>{arrowHeads}</defs>
      {columnNames}
      {linkLines}
      {itemBoxes}
    </svg>
  );
}
