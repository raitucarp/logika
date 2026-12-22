"use client";

import { clamp, find, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inverse-math-text";
import { fillPlan, type PairingAlternativePlacement } from "../labs/pairing-alternative-math";
import {
  HUE,
  HullSvg,
  MarkSvg,
  PAIRING_ALTERNATIVE_VIEW,
  exampleOf,
  type SeatCell,
} from "./pairing-alternative-scene-kit";
import { FULL_SIZE, type ActionProps, type StageLabels } from "./stage-kit";
import { COLUMNS, FILL_SCENE, GRID, ROWS, SeatCells } from "./pairing-alternative-scene-fill-parts";
import * as Drawing from "@/components/ui/Drawing";

const HULL = { x: 100, y: 20, cell: 44 };
const START = 6;
const PER = 5;

interface RowLabelsProps {
  readonly last: PairingAlternativePlacement | null;
  readonly labels: StageLabels;
}

/** The mark of each clan and the pattern of its seats. */
function RowLabels({ last, labels }: RowLabelsProps) {
  const renderRowLabel = (row: number) => {
    const patternFill = last?.first === row ? HUE.gold : HUE.muted;
    const patternText = row === 0 ? labels.rowOdd : fill(labels.rowPattern ?? "", { pow: 2 ** row });
    const rowLabelKey = `r${row}`;
    const rowMarkY = GRID.y + row * GRID.height + GRID.height / 2;
    const patternLabelY = GRID.y + row * GRID.height + 20;
    return (
      <g key={rowLabelKey}>
        <MarkSvg {...FILL_SCENE.rowMark} y={rowMarkY} clan={row} />
        <text {...FILL_SCENE.patternLabel} y={patternLabelY} fill={patternFill}>
          {patternText}
        </text>
      </g>
    );
  };
  const rowLabels = map(range(ROWS), renderRowLabel);
  return <>{rowLabels}</>;
}

const whenHasCandidateAndFirstOfClan = () => ({ clan: null, tone: "next" as const });
const otherwiseEmptySeat = () => ({ clan: null, tone: "empty" as const });
const renderColumnNumber = (index: number) => {
  const columnNumberKey = `c${index}`;
  const columnNumberX = GRID.x + index * GRID.width + GRID.width / 2;
  return (
    <text key={columnNumberKey} x={columnNumberX} {...FILL_SCENE.columnNumber}>
      {index}
    </text>
  );
};

/** Babak 1: clan after clan takes every other empty seat; the array of the source fills underneath. */
export function FillScene({ frame, labels }: ActionProps) {
  const { seats } = exampleOf(labels);
  const plan = fillPlan(seats);
  const seatedCount = clamp(Math.floor((frame - START) / PER) + 1, 0, plan.length);
  const last = seatedCount > 0 ? plan[seatedCount - 1] : null;
  const clan = seatedCount < plan.length ? plan[seatedCount].first : null;
  const at = (seat: number) => find(plan, { seat });

  const cellOf = (seat: number): SeatCell => {
    const placement = at(seat);
    const isLatestPlacement = (candidate: PairingAlternativePlacement | undefined) =>
      candidate !== undefined && candidate.order === seatedCount - 1;
    const whenLatestPlacement = (matchedPlacement: PairingAlternativePlacement | undefined) => ({
      clan: matchedPlacement?.first ?? null,
      tone: "current" as const,
    });
    const hasCandidateAndOrderBelowSeatedCount = (candidate: PairingAlternativePlacement | undefined) =>
      candidate !== undefined && candidate.order < seatedCount;
    const whenPlacedEarlier = (matchedPlacement: PairingAlternativePlacement | undefined) => ({
      clan: matchedPlacement?.first ?? null,
      tone: "filled" as const,
    });
    const hasCandidateAndFirstOfClan = (candidate: PairingAlternativePlacement | undefined) =>
      candidate !== undefined && candidate.first === clan;
    return match(placement)
      .when(isLatestPlacement, whenLatestPlacement)
      .when(hasCandidateAndOrderBelowSeatedCount, whenPlacedEarlier)
      .when(hasCandidateAndFirstOfClan, whenHasCandidateAndFirstOfClan)
      .otherwise(otherwiseEmptySeat);
  };

  const columnNumbers = map(range(COLUMNS), renderColumnNumber);

  const placeLine = last ? (
    <Drawing.Text {...FILL_SCENE.placeText}>
      {fill(labels.placeLine ?? "⟨{{n}}, {{m}}⟩ → {{seat}}", {
        n: last.first,
        m: last.second,
        seat: last.seat,
        clan: last.first,
      })}
    </Drawing.Text>
  ) : null;
  const nextLine =
    clan !== null ? (
      <Drawing.Text {...FILL_SCENE.nextText}>{fill(labels.nextLine ?? "", { clan })}</Drawing.Text>
    ) : null;
  const doneTextOpacity = grow(frame, START + plan.length * PER + 2, START + plan.length * PER + 10);
  return (
    <Drawing.Canvas viewBox={PAIRING_ALTERNATIVE_VIEW} style={FULL_SIZE}>
      <HullSvg {...HULL} seats={seats} cellOf={cellOf} bowLabel={labels.bowLabel} />
      <Drawing.Text {...FILL_SCENE.captionText}>{labels.rowsCaption}</Drawing.Text>
      {columnNumbers}
      <RowLabels last={last} labels={labels} />
      <SeatCells at={at} seatedCount={seatedCount} />
      <Drawing.Text {...FILL_SCENE.titleText}>{labels.fillTitle}</Drawing.Text>
      {placeLine}
      {nextLine}
      <Drawing.Text {...FILL_SCENE.doneText} opacity={doneTextOpacity}>
        {fill(labels.doneLine ?? "", { seats })}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
