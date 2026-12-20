"use client";

import React, { useMemo, useState } from "react";
import { find, map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { OrdersHasseConfig } from "@/data/schema/orders-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { OrdHasseSvg } from "./OrdHasseSvg";
import { compare, covers, fillTemplate, levels, pairCount, posetFrom, type Poset } from "./ord-poset-math";
import { LAB_BUTTONS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { ord } from "./OrdersLabs.styles";
import { StrictnessTabs } from "./OrdHasseCard-parts";

type Tone = "idle" | "comparable" | "incomparable" | "same";

interface Reading {
  readonly tone: Tone;
  readonly tag?: string;
  readonly note: string;
  readonly formula?: string;
}

/** What the two picks say about each other, in the current (strict or non-strict) mode. */
function readPicks(
  config: OrdersHasseConfig,
  poset: Poset,
  posetCfg: OrdersHasseConfig["posets"][number],
  isStrict: boolean,
  picks: string[],
): Reading {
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
          note: fillTemplate(isStrict ? config.sameStrictNote : config.sameNonStrictNote, slots(x, x)),
          formula: isStrict ? undefined : fillTemplate(posetCfg.holdsTex, slots(x, x)),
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
            formula: fillTemplate(isStrict ? posetCfg.strictHoldsTex : posetCfg.holdsTex, slots(lo, hi)),
          };
        }),
    )
    .otherwise(() => ({ tone: "idle" as const, note: config.pickPrompt }));
}

/** Lab 2: Hasse diagrams of ⊆ and "divides"; pick two members to see whether they compare. */
export function OrdHasseCard({ config }: { readonly config: OrdersHasseConfig }) {
  const [posetId, setPosetId] = useState(config.posets[0]?.id ?? "");
  const [isStrict, setStrict] = useState(false);
  const [picks, setPicks] = useState<string[]>([]);

  const posetCfg = find(config.posets, { id: posetId }) ?? config.posets[0];
  const poset = useMemo(() => posetFrom(posetCfg.source), [posetCfg]);
  const layers = useMemo(() => levels(poset), [poset]);
  const lines = useMemo(() => covers(poset), [poset]);
  const reading = readPicks(config, poset, posetCfg, isStrict, picks);
  const count = String(pairCount(poset, isStrict));

  const choosePoset = (id: string) => {
    setPosetId(id);
    setPicks([]);
  };
  const pick = (id: string) => setPicks((prev) => (prev.length >= 2 ? [id] : [...prev, id]));

  const posetButtons = map(config.posets, ({ id, label }) => {
    const chooseThisPoset = () => choosePoset(id);
    const posetButtonClassName = lab.toggle({ active: id === posetCfg.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisPoset} className={posetButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  });
  const pairCountTex = fillTemplate(isStrict ? config.strictPairCountTex : config.pairCountTex, { n: count });
  const chooseLoose = () => setStrict(false);
  const chooseStrict = () => setStrict(true);
  const strictnessNote = isStrict ? config.strictNote : config.nonStrictNote;
  const verdictTag =
    reading.tag && reading.tone !== "idle" ? <span className={ord.verdictTag({ tone: reading.tone })}>{reading.tag}</span> : null;
  const readingFormula = reading.formula ? <FormulaBox className={ord.formula()} tex={reading.formula} /> : null;
  const clearPicks = () => setPicks([]);
  const clearButton =
    picks.length > 0 ? (
      <button type={BUTTON_TYPE} onClick={clearPicks} className={LAB_BUTTONS.outlined}>
        {config.clearLabel}
      </button>
    ) : null;
  return (
    <LabCard tone={LAB_TONES.gold} heading={config}>
      <LabelledRow className={prop.row()} label={config.posetsLabel}>
        {posetButtons}
      </LabelledRow>
      <RichLine className={prop.note()} text={posetCfg.note} />

      <div className={prop.layout()}>
        <div className={ord.hasseFrame()}>
          <OrdHasseSvg poset={poset} layers={layers} lines={lines} isStrict={isStrict} picks={picks} onPick={pick} />
          <FormulaBox className={prop.relationBox()} tex={pairCountTex} />
        </div>
        <div className={prop.panel()}>
          <StrictnessTabs config={config} chooseLoose={chooseLoose} isStrict={isStrict} chooseStrict={chooseStrict} />
          <RichLine className={prop.note()} text={strictnessNote} />
          <div className={ord.verdict({ tone: reading.tone })}>
            {verdictTag}
            <RichLine text={reading.note} />
            {readingFormula}
          </div>
          {clearButton}
        </div>
      </div>
    </LabCard>
  );
}
