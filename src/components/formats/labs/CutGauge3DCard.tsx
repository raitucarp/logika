"use client";

import React from "react";
import { ArrowDown, ArrowUp, ZoomIn, ZoomOut } from "lucide-react";
import { map } from "lodash-es";
import type { CutGaugeConfig } from "@/data/schema/cuts-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { CutGauge3D } from "./CutGauge3D";
import { useCutGauge } from "./use-cut-gauge";
import { aboveNotch, squareCheck } from "./cut-gauge-math";
import { cmpQ } from "./cut-real";
import { ft } from "./cut-check-lines";
import { fill } from "./inv-math";
import { lab } from "./lab.styles";
import { cut } from "./CutsLabs.styles";

/**
 * Lab 3 · the gauge of Lake Limboto in 3D: the water line cuts the post of fraction notches. Every notch below it
 * is submerged, and however far the post is zoomed there is never a highest submerged notch.
 */
export function CutGauge3DCard({ config }: { readonly config: CutGaugeConfig }) {
  const g = useCutGauge(config);
  const n = g.texts.length;
  const topText = g.top >= 0 && g.top < n ? g.texts[g.top] : null;
  const above = topText !== null ? aboveNotch(g.topK, g.win.d, g.level) : null;
  const isWet = g.pickedFrac ? cmpQ(g.pickedFrac, g.level) < 0 : false;
  const square = g.pickedFrac ? squareCheck(g.pickedFrac, g.level) : null;
  const tag = g.picked === null ? null : fill(isWet ? config.pickIn : config.pickOut, { q: g.pickedText, level: g.levelText });

  const levelButtons = map(config.levels, ({ id, label }) => {
    const chooseLevel = () => g.pickLevel(id);
    return (
      <button key={id} type="button" aria-pressed={id === g.levelId} onClick={chooseLevel} className={lab.toggle({ active: id === g.levelId, outlined: true })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const zoomOut = () => g.setZoom(g.zoomIndex - 1);
  const zoomIn = () => g.setZoom(g.zoomIndex + 1);
  const zoomButtons = map(config.zooms, ({ d, label }, i) => {
    const chooseZoom = () => g.setZoom(i);
    return (
      <button key={d} type="button" aria-pressed={i === g.zoomIndex} onClick={chooseZoom} className={lab.toggle({ active: i === g.zoomIndex, outlined: true })}>{label}</button>
    );
  });
  const gaugeView = { level: g.levelPos, top: g.top, picked: g.picked };
  const topNote = topText !== null ? (
    <p className={cut.step({ tone: "water" })}><RichMathText text={fill(config.highestLine, { q: topText, between: ft(above), level: g.levelText })} /></p>
  ) : (
    <p className={cut.step()}><RichMathText text={config.idleLine} /></p>
  );
  const onLineNote = g.isOnLine && g.top + 1 < n ? <p className={cut.step({ tone: "gold" })}><RichMathText text={fill(config.onLineLine, { q: g.texts[g.top + 1] ?? "", level: g.levelText })} /></p> : null;
  const pickedClassName = cut.step({ tone: isWet ? "water" : "plain" });
  const squareNote = square ? <> <RichMathText text={fill(config.squareLine, { q: ft(g.pickedFrac), qq: ft(square.qq), n: square.n, rel: square.rel })} /></> : null;
  const pickedNote = tag ? (
    <p className={pickedClassName}>
      <RichMathText text={tag} />
      {squareNote}
    </p>
  ) : null;
  const deepestNote = g.isDeepest ? <p className={cut.note()}><RichMathText text={config.deepestNote} /></p> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.levelsLabel}</span>
        <div className={cut.row()}>
          {levelButtons}
        </div>
      </div>
      <div className={cut.row()}>
        <button type="button" onClick={g.fall} disabled={!g.canFall} className={lab.toggle({ outlined: true })}><ArrowDown className="mr-1 inline h-3.5 w-3.5" />{config.fallLabel}</button>
        <button type="button" onClick={g.rise} disabled={!g.canRise} className={lab.toggle({ outlined: true })}><ArrowUp className="mr-1 inline h-3.5 w-3.5" />{config.riseLabel}</button>
        <button type="button" onClick={zoomOut} disabled={g.zoomIndex === 0} className={lab.toggle({ outlined: true })}><ZoomOut className="mr-1 inline h-3.5 w-3.5" />{config.zoomOutLabel}</button>
        <button type="button" onClick={zoomIn} disabled={g.isDeepest} className={lab.toggle({ active: !g.isDeepest })}><ZoomIn className="mr-1 inline h-3.5 w-3.5" />{config.zoomInLabel}</button>
      </div>
      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.zoomLabel}</span>
        <div className={cut.row()}>
          {zoomButtons}
        </div>
      </div>

      <CutGauge3D
        spec={g.spec}
        view={gaugeView}
        hint={config.stageHint}
        caption={fill(config.levelCaption, { level: g.levelText })}
        tag={tag}
        onPick={g.pick}
      />

      <div className={cut.panel()}>
        {topNote}
        {onLineNote}
        {pickedNote}
        {deepestNote}
      </div>
    </section>
  );
}
