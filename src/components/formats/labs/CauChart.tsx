"use client";

import React from "react";
import { clamp, filter, map, range, round } from "lodash-es";
import { useCauWidth } from "./use-cau-width";
import { cau } from "./CauchyLabs.styles";

export interface CauSeries {
  readonly key: string;
  readonly values: number[];
  readonly color: string;
}

export interface CauChartProps {
  readonly height: number;
  readonly last: number;
  readonly series: CauSeries[];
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

const PAD = { left: 64, right: 16, top: 28, bottom: 30 };
const INK = "var(--ink-secondary)";
const r2 = (v: number) => round(v, 2);

/** A tick value written with enough places for the span shown, with a true minus sign. */
export function tickText(v: number, span: number, mark: string) {
  const places = clamp(Math.ceil(-Math.log10(Math.max(span, 1e-12))) + 1, 0, 9);
  const s = Math.abs(v).toFixed(places).replace(".", mark);
  return v < -0.5 * 10 ** -places ? `−${s}` : s;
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
  const axisLines = map([yr.lo, (yr.lo + yr.hi) / 2, yr.hi], (v) => (
    <g key={v}>
      <line x1={PAD.left} x2={width - PAD.right} y1={r2(y(v))} y2={r2(y(v))} stroke={INK} strokeOpacity={0.15} />
      <text x={PAD.left - 6} y={r2(y(v))} textAnchor="end" dominantBaseline="middle" fontSize={12} fill={INK}>{tickText(v, span, mark)}</text>
    </g>
  ));
  const zeroLine = yr.lo < 0 && yr.hi > 0 ? <line x1={PAD.left} x2={width - PAD.right} y1={r2(y(0))} y2={r2(y(0))} stroke={INK} strokeOpacity={0.5} /> : null;
  const bandFill = band?.isOk ? "#2a9d8f" : "#e06a4f";
  const bandStroke = band?.isOk ? "#1f7f78" : "#c0392b";
  const bandBox = band ? (
    <rect x={r2(cut)} width={r2(Math.max(0, width - PAD.right - cut))} y={r2(y(band.hi))} height={r2(Math.max(2, y(band.lo) - y(band.hi)))}
    fill={bandFill} fillOpacity={0.2} stroke={bandStroke} strokeDasharray="5 3" />
  ) : null;
  const probeColumns = map(range(0, last + 1), (n) => {
    const columnOpacity = probe === n ? 0.22 : 0;
    const probeTerm = () => props.onProbe(n);
    const pickTerm = () => props.onPick(n);
    return (
      <rect key={`c${n}`} x={r2(x(n) - step / 2)} width={r2(step)} y={PAD.top - 6} height={height - PAD.top - PAD.bottom + 12}
        fill="#e2b23c" fillOpacity={columnOpacity} className="cursor-pointer"
        onMouseEnter={probeTerm} onClick={pickTerm} />
    );
  });
  const seriesLines = map(props.series, ({ values, color, key }) => {
    const termMarks = map(values, (v, n) => {
      const isOut = yRaw(v) < PAD.top - 0.5 || yRaw(v) > height - PAD.bottom + 0.5;
      const outPath = `M${r2(x(n) - 4)} ${r2(y(v))} L${r2(x(n) + 4)} ${r2(y(v))} L${r2(x(n))} ${r2(y(v) + (yRaw(v) < PAD.top ? -6 : 6))} Z`;
      const dotRadius = probe === n ? 6 : 4.5;
      const dotOpacity = n > ell ? 1 : 0.45;
      return isOut
        ? <path key={n} d={outPath} fill={color} fillOpacity={0.5} />
        : <circle key={n} cx={r2(x(n))} cy={r2(y(v))} r={dotRadius} fill={color} fillOpacity={dotOpacity} stroke="#fff" strokeWidth={1} />;
    });
    const linePoints = map(values, (v, n) => `${r2(x(n))},${r2(y(v))}`).join(" ");
    return (
      <g key={key} pointerEvents="none">
        <polyline points={linePoints} fill="none" stroke={color} strokeOpacity={0.35} strokeWidth={1.5} />
        {termMarks}
      </g>
    );
  });
  const pairMark = pair && pair.n <= last ? (
    <g pointerEvents="none" stroke="#c0392b" strokeWidth={2} fill="none">
      <line x1={r2(x(pair.m))} y1={r2(y(pair.vm))} x2={r2(x(pair.n))} y2={r2(y(pair.vn))} strokeDasharray="4 3" />
      <circle cx={r2(x(pair.m))} cy={r2(y(pair.vm))} r={9} />
      <circle cx={r2(x(pair.n))} cy={r2(y(pair.vn))} r={9} />
    </g>
  ) : null;
  const axisLabels = map(filter(range(0, last + 1), (n) => n % every === 0), (n) => (
    <text key={`x${n}`} x={r2(x(n))} y={height - PAD.bottom + 16} textAnchor="middle" fontSize={12} fill={INK}>{n}</text>
  ));
  return (
    <div ref={ref} className={cau.board()}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" onMouseLeave={clearProbe}>
        {axisLines}
        {zeroLine}
        {bandBox}
        {probeColumns}
        <line x1={r2(cut)} x2={r2(cut)} y1={PAD.top - 8} y2={height - PAD.bottom} stroke="#a8761c" strokeWidth={2} strokeDasharray="6 4" pointerEvents="none" />
        <text x={r2(ellX)} y={13} textAnchor="middle" fontSize={13} fontWeight="bold" fill="var(--ink-primary)">{tags.ell}</text>
        {seriesLines}
        {pairMark}
        {axisLabels}
        <text x={width - PAD.right} y={height - 4} textAnchor="end" fontSize={12} fontStyle="italic" fill={INK}>{tags.axis}</text>
      </svg>
    </div>
  );
}
