"use client";

import React from "react";
import { clamp, filter, map, range } from "lodash-es";
import { useCauchyWidth } from "./use-cauchy-width";
import { PICTURE_ROLE } from "./lab-looks";
import { cauchy } from "./CauchyLabs.styles";
import { PAD, roundToHundredth, CAUCHY_CHART, EpsilonBand, PairMark, SeriesLine, AxisLine } from "./CauchyChart-parts";

export interface CauchySeries {
  readonly key: string;
  readonly values: number[];
  readonly color: string;
}

export interface CauchyChartProps {
  readonly height: number;
  readonly last: number;
  readonly series: readonly CauchySeries[];
  readonly range: { low: number; high: number };
  readonly limit: number;
  /** The band beyond ℓ (value range), green when it holds, red when it fails. */
  readonly band: { low: number; high: number; isOk: boolean } | null;
  /** Two points (index, value) that break the band. */
  readonly pair: { firstIndex: number; firstValue: number; secondIndex: number; secondValue: number } | null;
  readonly probe: number | null;
  readonly mark: string;
  readonly tags: { axis: string; limit: string };
  readonly onProbe: (termIndex: number | null) => void;
  readonly onPick: (termIndex: number) => void;
}

/** One chart of terms against n: hover a column to read it, click it to put ℓ there. */
export function CauchyChart(props: CauchyChartProps) {
  const { ref, width } = useCauchyWidth<HTMLDivElement>(560);
  const { height, last, range: valueRange, limit, band, pair, probe, mark, tags } = props;
  const plotWidth = Math.max(80, width - PAD.left - PAD.right);
  const step = plotWidth / Math.max(1, last);
  const x = (termIndex: number) => PAD.left + termIndex * step;
  const span = Math.max(1e-15, valueRange.high - valueRange.low);
  const yRaw = (termValue: number) =>
    PAD.top + (1 - (termValue - valueRange.low) / span) * (height - PAD.top - PAD.bottom);
  const y = (termValue: number) => clamp(yRaw(termValue), PAD.top, height - PAD.bottom);
  const cut = x(Math.min(limit, last)) + step / 2;
  const every = Math.max(1, Math.ceil(28 / step));
  const limitX = clamp(cut, PAD.left + 30, width - PAD.right - 30);

  const clearProbe = () => props.onProbe(null);
  const renderAxisLine = (tickValue: number) => (
    <AxisLine key={tickValue} width={width} y={y} tickValue={tickValue} span={span} mark={mark} />
  );
  const axisLines = map([valueRange.low, (valueRange.low + valueRange.high) / 2, valueRange.high], renderAxisLine);
  const zeroAxis = { x2: width - PAD.right, y1: roundToHundredth(y(0)), y2: roundToHundredth(y(0)) };
  const zeroLine = valueRange.low < 0 && valueRange.high > 0 ? <line {...CAUCHY_CHART.zeroAxis} {...zeroAxis} /> : null;
  const right = width - PAD.right;
  const bandBox = band ? (
    <EpsilonBand left={cut} right={right} top={y(band.high)} bottom={y(band.low)} isOk={band.isOk} />
  ) : null;
  const renderProbeColumn = (index: number) => {
    const columnOpacity = probe === index ? 0.22 : 0;
    const probeTerm = () => props.onProbe(index);
    const pickTerm = () => props.onPick(index);
    const probeColumnKey = `c${index}`;
    const probeColumn = {
      x: roundToHundredth(x(index) - step / 2),
      width: roundToHundredth(step),
      height: height - PAD.top - PAD.bottom + 12,
    };
    return (
      <rect
        key={probeColumnKey}
        {...probeColumn}
        {...CAUCHY_CHART.probeColumn}
        fillOpacity={columnOpacity}
        onMouseEnter={probeTerm}
        onClick={pickTerm}
      />
    );
  };
  const probeColumns = map(range(0, last + 1), renderProbeColumn);
  const renderSeriesLine = ({ values, color, key }: CauchySeries) => (
    <SeriesLine
      key={key}
      values={values}
      yRaw={yRaw}
      height={height}
      x={x}
      y={y}
      probe={probe}
      limit={limit}
      color={color}
    />
  );
  const seriesLines = map(props.series, renderSeriesLine);
  const isLabeledIndex = (index: number) => index % every === 0;
  const renderAxisLabel = (termIndex: number) => {
    const termNumberKey = `x${termIndex}`;
    const termNumberY = height - PAD.bottom + 16;
    return (
      <text key={termNumberKey} x={roundToHundredth(x(termIndex))} y={termNumberY} {...CAUCHY_CHART.termNumber}>
        {termIndex}
      </text>
    );
  };

  const axisLabels = map(filter(range(0, last + 1), isLabeledIndex), renderAxisLabel);
  const drawingViewBox = `0 0 ${width} ${height}`;
  const axisLabelY = height - 4;
  return (
    <div ref={ref} className={cauchy.board()}>
      <svg width={width} height={height} viewBox={drawingViewBox} role={PICTURE_ROLE} onMouseLeave={clearProbe}>
        {axisLines}
        {zeroLine}
        {bandBox}
        {probeColumns}
        <line
          x1={roundToHundredth(cut)}
          x2={roundToHundredth(cut)}
          {...CAUCHY_CHART.cutLine}
          y2={height - PAD.bottom}
        />
        <text x={roundToHundredth(limitX)} {...CAUCHY_CHART.limitLabel}>
          {tags.limit}
        </text>
        {seriesLines}
        <PairMark pair={pair} last={last} x={x} y={y} />
        {axisLabels}
        <text x={width - PAD.right} y={axisLabelY} {...CAUCHY_CHART.axisLabel}>
          {tags.axis}
        </text>
      </svg>
    </div>
  );
}
