"use client";

import React, { useMemo, useState } from "react";
import { find, map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { OrdersHasseConfig } from "@/data/schema/orders-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { OrdHasseSvg } from "./OrdHasseSvg";
import { compare, covers, fillTemplate, levels, pairCount, posetFrom, type Poset } from "./ord-poset-math";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { ord } from "./OrdersLabs.styles";

type Tone = "idle" | "comparable" | "incomparable" | "same";

interface Reading {
  tone: Tone;
  tag?: string;
  note: string;
  formula?: string;
}

/** What the two picks say about each other, in the current (strict or non-strict) mode. */
function readPicks(config: OrdersHasseConfig, poset: Poset, posetCfg: OrdersHasseConfig["posets"][number], strict: boolean, picks: string[]): Reading {
  const texOf = (id: string) => find(poset.nodes, { id })?.tex ?? id;
  const slots = (x: string, y: string) => ({ x: texOf(x), y: texOf(y) });
  return match(picks)
    .with([], () => ({ tone: "idle" as const, note: config.pickPrompt }))
    .with([P.string], () => ({ tone: "idle" as const, note: config.pickSecondPrompt }))
    .with([P.string, P.string], ([x, y]) =>
      match(compare(poset, x, y))
        .with("same", () => ({
          tone: "same" as const,
          tag: config.sameTag,
          note: fillTemplate(strict ? config.sameStrictNote : config.sameNonStrictNote, slots(x, x)),
          formula: strict ? undefined : fillTemplate(posetCfg.holdsTex, slots(x, x)),
        }))
        .with("incomparable", () => ({
          tone: "incomparable" as const,
          tag: config.incomparableTag,
          note: fillTemplate(config.incomparableNote, slots(x, y)),
          formula: `${fillTemplate(posetCfg.failsTex, slots(x, y))} \\qquad ${fillTemplate(posetCfg.failsTex, slots(y, x))}`,
        }))
        .otherwise((c) => {
          const [lo, hi] = c === "below" ? [x, y] : [y, x];
          return {
            tone: "comparable" as const,
            tag: config.comparableTag,
            note: fillTemplate(config.comparableNote, slots(lo, hi)),
            formula: fillTemplate(strict ? posetCfg.strictHoldsTex : posetCfg.holdsTex, slots(lo, hi)),
          };
        })
    )
    .otherwise(() => ({ tone: "idle" as const, note: config.pickPrompt }));
}

/** Lab 2: Hasse diagrams of ⊆ and "divides"; pick two members to see whether they compare. */
export function OrdHasseCard({ config }: { config: OrdersHasseConfig }) {
  const [posetId, setPosetId] = useState(config.posets[0]?.id ?? "");
  const [strict, setStrict] = useState(false);
  const [picks, setPicks] = useState<string[]>([]);

  const posetCfg = find(config.posets, { id: posetId }) ?? config.posets[0];
  const poset = useMemo(() => posetFrom(posetCfg.source), [posetCfg]);
  const layers = useMemo(() => levels(poset), [poset]);
  const lines = useMemo(() => covers(poset), [poset]);
  const reading = readPicks(config, poset, posetCfg, strict, picks);
  const count = String(pairCount(poset, strict));

  const choosePoset = (id: string) => {
    setPosetId(id);
    setPicks([]);
  };
  const pick = (id: string) => setPicks((prev) => (prev.length >= 2 ? [id] : [...prev, id]));

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.posetsLabel}</span>
        {map(config.posets, (p) => (
          <button key={p.id} type="button" onClick={() => choosePoset(p.id)} className={lab.toggle({ active: p.id === posetCfg.id, shape: "pill" })}>
            <RichMathText text={p.label} />
          </button>
        ))}
      </div>
      <p className={prop.note()}><RichMathText text={posetCfg.note} /></p>

      <div className={prop.layout()}>
        <div className={ord.hasseFrame()}>
          <OrdHasseSvg poset={poset} layers={layers} lines={lines} strict={strict} picks={picks} onPick={pick} />
          <div className={prop.relationBox()}>
            <MathTex tex={fillTemplate(strict ? config.strictPairCountTex : config.pairCountTex, { n: count })} />
          </div>
        </div>
        <div className={prop.panel()}>
          <div className={prop.row()}>
            <span className={lab.label()}>{config.modeLabel}</span>
            <div className={lab.segment()}>
              <button type="button" onClick={() => setStrict(false)} className={lab.segmentItem({ active: !strict })}>{config.nonStrictLabel}</button>
              <button type="button" onClick={() => setStrict(true)} className={lab.segmentItem({ active: strict })}>{config.strictLabel}</button>
            </div>
          </div>
          <p className={prop.note()}><RichMathText text={strict ? config.strictNote : config.nonStrictNote} /></p>
          <div className={ord.verdict({ tone: reading.tone })}>
            {reading.tag && reading.tone !== "idle" && <span className={ord.verdictTag({ tone: reading.tone })}>{reading.tag}</span>}
            <p><RichMathText text={reading.note} /></p>
            {reading.formula && <div className={ord.formula()}><MathTex tex={reading.formula} /></div>}
          </div>
          {picks.length > 0 && (
            <button type="button" onClick={() => setPicks([])} className={lab.toggle({ shape: "pill", outlined: true })}>
              {config.clearLabel}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
