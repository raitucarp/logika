"use client";

import React, { useState } from "react";
import { Eraser } from "lucide-react";
import { filter, find, map, range, size as countOf, take } from "lodash-es";
import type { RelSetGridConfig, RelSetPresetId } from "@/data/schema/relation-set-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { RelSetPairGrid, type GridCell } from "./RelSetPairGrid";
import { cellKey, fillTex, keysToPairTex, presetTest, relationKeys, sameRelation, setTex, toggleKey } from "./relset-math";
import { lab } from "./lab.styles";
import { relSet as s } from "./RelSetLabs.styles";

type Mode = RelSetPresetId | "custom";

const withinSize = (keys: string[], n: number) =>
  filter(keys, (k) => Math.max(...map(k.split("-"), Number)) < n);

/** Experiment 1 · dye the cells of A × A by hand or by preset and read the relation as a set of pairs. */
export function RelSetGridCard({ config }: { config: RelSetGridConfig }) {
  const [n, setN] = useState(Math.min(4, config.elements.length));
  const [mode, setMode] = useState<Mode>("less");
  const [custom, setCustom] = useState<string[]>([]);
  const [focus, setFocus] = useState<GridCell>(null);

  const labels = take(config.elements, n);
  const preset = find(config.presets, (p) => p.id === mode);
  const keys = preset ? relationKeys(n, presetTest(preset.id)) : withinSize(custom, n);
  const symbol = preset ? preset.symbolTex : config.customSymbolTex;
  const matched = preset ? undefined : find(config.presets, (p) => sameRelation(keys, relationKeys(n, presetTest(p.id))));
  const focusIn = focus !== null && keys.includes(cellKey(focus.i, focus.j));
  const readoutTex = focus
    ? fillTex(focusIn ? config.inTemplate : config.outTemplate, { x: labels[focus.i], y: labels[focus.j], R: symbol })
    : null;

  const toggle = (i: number, j: number) => {
    setCustom(toggleKey(keys, cellKey(i, j)));
    setMode("custom");
  };
  const clear = () => {
    setCustom([]);
    setMode("custom");
  };

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={s.controls()}>
        <div className={s.controlGroup()}>
          <span className={lab.label()}>{config.sizeLabel}</span>
          {map(range(1, config.elements.length + 1), (k) => (
            <button key={k} type="button" onClick={() => setN(k)} className={lab.toggle({ active: n === k, shape: "circle" })}>
              {k}
            </button>
          ))}
        </div>
        <span className={lab.badge({ tone: "selection" })}><MathTex tex={`A = ${setTex(labels)}`} /></span>
      </div>

      <div className="space-y-2">
        <div className={lab.label({ size: "xs", caps: true })}>{config.presetsLabel}</div>
        <div className={s.controlGroup()}>
          {map(config.presets, (p) => (
            <button key={p.id} type="button" onClick={() => setMode(p.id)} className={lab.toggle({ active: mode === p.id })}>
              <RichMathText text={p.label} />
            </button>
          ))}
          <button type="button" onClick={() => setMode("custom")} className={lab.toggle({ active: mode === "custom" })}>
            {config.customLabel}
          </button>
          <button type="button" onClick={clear} className={lab.toggle({ shape: "pill", outlined: true })}>
            <Eraser className="mr-1 inline h-3.5 w-3.5" />{config.clearLabel}
          </button>
        </div>
      </div>

      <div className={s.layout()}>
        <RelSetPairGrid labels={labels} onKeys={keys} cornerLabel={config.cornerLabel} focus={focus} onFocus={setFocus} onToggle={toggle} />
        <div className={s.panel()}>
          <div className={s.readout({ tone: readoutTex === null ? "idle" : focusIn ? "member" : "outsider" })}>
            {readoutTex === null ? <RichMathText text={config.pickPrompt} /> : <MathTex tex={readoutTex} />}
          </div>
          {preset && <div className={s.formula()}><MathTex tex={preset.ruleTex} /></div>}
          <p className={s.note()}><RichMathText text={preset ? preset.note : config.customNote} /></p>
          {matched && (
            <p className={s.match()}>
              {config.matchPrefix} <RichMathText text={matched.label} />
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[2fr_1fr]">
        <div className="space-y-1.5">
          <div className={lab.label({ size: "xs", caps: true })}>{config.listingLabel}</div>
          <div className={s.listing()}><MathTex tex={`${symbol} = ${setTex(keysToPairTex(keys, labels))}`} /></div>
        </div>
        <div className={s.count()}>
          <span className={lab.label({ size: "xs", caps: true })}>{config.countLabel}</span>
          <MathTex tex={fillTex(config.countTemplate, { R: symbol, k: String(countOf(keys)), t: String(n * n) })} />
        </div>
      </div>
    </section>
  );
}
