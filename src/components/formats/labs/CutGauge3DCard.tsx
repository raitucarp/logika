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
export function CutGauge3DCard({ config }: { config: CutGaugeConfig }) {
  const g = useCutGauge(config);
  const n = g.texts.length;
  const topText = g.top >= 0 && g.top < n ? g.texts[g.top] : null;
  const above = topText !== null ? aboveNotch(g.topK, g.win.d, g.level) : null;
  const wet = g.pickedFrac ? cmpQ(g.pickedFrac, g.level) < 0 : false;
  const square = g.pickedFrac ? squareCheck(g.pickedFrac, g.level) : null;
  const tag = g.picked === null ? null : fill(wet ? config.pickIn : config.pickOut, { q: g.pickedText, level: g.levelText });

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
          {map(config.levels, (l) => (
            <button key={l.id} type="button" aria-pressed={l.id === g.levelId} onClick={() => g.pickLevel(l.id)} className={lab.toggle({ active: l.id === g.levelId, outlined: true })}>
              <RichMathText text={l.label} />
            </button>
          ))}
        </div>
      </div>
      <div className={cut.row()}>
        <button type="button" onClick={g.fall} disabled={!g.canFall} className={lab.toggle({ outlined: true })}><ArrowDown className="mr-1 inline h-3.5 w-3.5" />{config.fallLabel}</button>
        <button type="button" onClick={g.rise} disabled={!g.canRise} className={lab.toggle({ outlined: true })}><ArrowUp className="mr-1 inline h-3.5 w-3.5" />{config.riseLabel}</button>
        <button type="button" onClick={() => g.setZoom(g.zoomIndex - 1)} disabled={g.zoomIndex === 0} className={lab.toggle({ outlined: true })}><ZoomOut className="mr-1 inline h-3.5 w-3.5" />{config.zoomOutLabel}</button>
        <button type="button" onClick={() => g.setZoom(g.zoomIndex + 1)} disabled={g.deepest} className={lab.toggle({ active: !g.deepest })}><ZoomIn className="mr-1 inline h-3.5 w-3.5" />{config.zoomInLabel}</button>
      </div>
      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.zoomLabel}</span>
        <div className={cut.row()}>
          {map(config.zooms, (z, i) => (
            <button key={z.d} type="button" aria-pressed={i === g.zoomIndex} onClick={() => g.setZoom(i)} className={lab.toggle({ active: i === g.zoomIndex, outlined: true })}>{z.label}</button>
          ))}
        </div>
      </div>

      <CutGauge3D
        spec={g.spec}
        view={{ level: g.levelPos, top: g.top, picked: g.picked }}
        hint={config.stageHint}
        caption={fill(config.levelCaption, { level: g.levelText })}
        tag={tag}
        onPick={g.pick}
      />

      <div className={cut.panel()}>
        {topText !== null ? (
          <p className={cut.step({ tone: "water" })}><RichMathText text={fill(config.highestLine, { q: topText, between: ft(above), level: g.levelText })} /></p>
        ) : (
          <p className={cut.step()}><RichMathText text={config.idleLine} /></p>
        )}
        {g.onLine && g.top + 1 < n && <p className={cut.step({ tone: "gold" })}><RichMathText text={fill(config.onLineLine, { q: g.texts[g.top + 1] ?? "", level: g.levelText })} /></p>}
        {tag && (
          <p className={cut.step({ tone: wet ? "water" : "plain" })}>
            <RichMathText text={tag} />
            {square && <> <RichMathText text={fill(config.squareLine, { q: ft(g.pickedFrac), qq: ft(square.qq), n: square.n, rel: square.rel })} /></>}
          </p>
        )}
        {g.deepest && <p className={cut.note()}><RichMathText text={config.deepestNote} /></p>}
      </div>
    </section>
  );
}
