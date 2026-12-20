"use client";

import React from "react";
import { clamp, filter, map, range } from "lodash-es";
import { useCauWidth } from "./use-cau-width";
import { PICTURE_ROLE } from "./lab-looks";
import { cau } from "./CauchyLabs.styles";
import { PAD, r2, CAU_CHART, EpsilonBand, PairMark, SeriesLine, AxisLine } from "./CauChart-parts";

export interface CauSeries {
  readonly key: string;
  readonly values: number[];
  readonly color: string;
}

export interface CauChartProps {
  readonly height: number;
  readonly last: number;
  readonly series: readonly CauSeries[];
  readonly range: { lo: number; hi: number };
  readonly ell: number;
  /** The band beyond ℓ (value range), green when it holds, red when it fails. */
  readonly band: { lo: number; hi: number; isOk: boolean } | null;
  /** Two points (index, value) that break the band. */
  readonly pair: { m: number; vm: number; n: number; vn: number } | null;
  readonly probe: number | null;
  readonly mark: string;
  readonly tags: { axis: string; ell: string };
  readonly onProbe: (n: number | null) => void;
  readonly onPick: (n: number) => void;
}

/** One chart of terms against n: hover a column to read it, click it to put ℓ there. */
export function CauChart(props: CauChartProps) {
  const { ref, width } = useCauWidth<HTMLDivElement>(560);
  const { height, last, range: yr, ell, band, pair, probe, mark, tags } = props;
  const plotW = Math.max(80, width - PAD.left - PAD.right);
  const step = plotW / Math.max(1, last);
  const x = (n: number) => PAD.left + n * step;
  const span = Math.max(1e-15, yr.hi - yr.lo);
  const yRaw = (v: number) => PAD.top + (1 - (v - yr.lo) / span) * (height - PAD.top - PAD.bottom);
  const y = (v: number) => clamp(yRaw(v), PAD.top, height - PAD.bottom);
  const cut = x(Math.min(ell, last)) + step / 2;
  const every = Math.max(1, Math.ceil(28 / step));
  const ellX = clamp(cut, PAD.left + 30, width - PAD.right - 30);

  const clearProbe = () => props.onProbe(null);
  const axisLines = map([yr.lo, (yr.lo + yr.hi) / 2, yr.hi], (v) => <AxisLine key={v} width={width} y={y} v={v} span={span} mark={mark} />);
  const zeroAxis = { x2: width - PAD.right, y1: r2(y(0)), y2: r2(y(0)) };
  const zeroLine = yr.lo < 0 && yr.hi > 0 ? <line {...CAU_CHART.zeroAxis} {...zeroAxis} /> : null;
  const right = width - PAD.right;
  const bandBox = band ? <EpsilonBand left={cut} right={right} top={y(band.hi)} bottom={y(band.lo)} isOk={band.isOk} /> : null;
  const probeColumns = map(range(0, last + 1), (n) => {
    const columnOpacity = probe === n ? 0.22 : 0;
    const probeTerm = () => props.onProbe(n);
    const pickTerm = () => props.onPick(n);
    const probeColumnKey = `c${n}`;
    const probeColumn = { x: r2(x(n) - step / 2), width: r2(step), height: height - PAD.top - PAD.bottom + 12 };
    return (
      <rect
        key={probeColumnKey}
        {...probeColumn}
        {...CAU_CHART.probeColumn}
        fillOpacity={columnOpacity}
        onMouseEnter={probeTerm}
        onClick={pickTerm}
      />
    );
  });
  const seriesLines = map(props.series, ({ values, color, key }) => (
    <SeriesLine key={key} values={values} yRaw={yRaw} height={height} x={x} y={y} probe={probe} ell={ell} color={color} />
  ));

  const axisLabels = map(
    filter(range(0, last + 1), (n) => n % every === 0),
    (n) => {
      const termNumberKey = `x${n}`;
      const termNumberY = height - PAD.bottom + 16;
      return (
        <text key={termNumberKey} x={r2(x(n))} y={termNumberY} {...CAU_CHART.termNumber}>
          {n}
        </text>
      );
    },
  );
  const drawingViewBox = `0 0 ${width} ${height}`;
  const axisLabelY = height - 4;
  return (
    <div ref={ref} className={cau.board()}>
      <svg width={width} height={height} viewBox={drawingViewBox} role={PICTURE_ROLE} onMouseLeave={clearProbe}>
        {axisLines}
        {zeroLine}
        {bandBox}
        {probeColumns}
        <line x1={r2(cut)} x2={r2(cut)} {...CAU_CHART.cutLine} y2={height - PAD.bottom} />
        <text x={r2(ellX)} {...CAU_CHART.ellLabel}>
          {tags.ell}
        </text>
        {seriesLines}
        <PairMark pair={pair} last={last} x={x} y={y} />
        {axisLabels}
        <text x={width - PAD.right} y={axisLabelY} {...CAU_CHART.axisLabel}>
          {tags.axis}
        </text>
      </svg>
    </div>
  );
}
