"use client";

import React, { useMemo, useState } from "react";
import { filter, find, fromPairs, map } from "lodash-es";
import type { TreesKonigConfig } from "@/data/schema/trees-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { TreKonig3D } from "./TreKonig3D";
import { fanVisible, konigVisible, tipAfter } from "./tre-konig-math";
import { childMark, childTag, konigStatus, seqText, type KonigMode } from "./tre-konig-status";
import { banyanTones } from "./tre-banyan-paint";
import { LAB_BADGES, LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { tre } from "./TreesLabs.styles";

const TRE_KONIG3_D_CARD_FAN_DETAIL = { className: prop.detail({ tone: "breaks" }) } as const;

interface ModeTabsProps {
  readonly chooseMode: (next: KonigMode) => void;
  readonly mode: KonigMode;
  readonly config: TreesKonigConfig;
}

/** Kőnig's argument, or the fan that has no endless path. */
function ModeTabs({ chooseMode, mode, config }: ModeTabsProps) {
  const reset = () => chooseMode(mode);
  const chooseKonig = () => chooseMode("konig");
  const chooseFan = () => chooseMode("fan");
  const konigButtonClassName = lab.segmentItem({ active: mode === "konig" });
  const fanButtonClassName = lab.segmentItem({ active: mode === "fan" });
  return (
    <LabelledRow className={prop.row()} label={config.modesLabel}>
      <div className={lab.segment()}>
        <button type={BUTTON_TYPE} onClick={chooseKonig} className={konigButtonClassName}>
          {config.konigLabel}
        </button>
        <button type={BUTTON_TYPE} onClick={chooseFan} className={fanButtonClassName}>
          {config.fanLabel}
        </button>
      </div>
      <button type={BUTTON_TYPE} onClick={reset} className={LAB_BUTTONS.outlined}>
        {config.resetLabel}
      </button>
    </LabelledRow>
  );
}

/** Lab 3: walk up an endless, finitely branching banyan by always taking a child with endless descendants. */
export function TreKonig3DCard({ config }: { readonly config: TreesKonigConfig }) {
  const [mode, setMode] = useState<KonigMode>("konig");
  const [steps, setSteps] = useState(0);
  const [dead, setDead] = useState<string | null>(null);

  const knots = useMemo(() => (mode === "konig" ? konigVisible(steps) : fanVisible(config.fanShown)), [mode, steps, config.fanShown]);
  const tip = mode === "konig" ? tipAfter(steps) : "";
  const choices = filter(knots, "isChoice");
  const marks = useMemo(() => fromPairs(map(filter(knots, "isChoice"), (k) => [k.id, childMark(config, k)])), [knots, config]);
  const tones = useMemo(() => banyanTones(knots, tip, dead), [knots, tip, dead]);
  const status = konigStatus(config, { mode, steps, dead, tip, knots });

  const pick = (id: string) => {
    const knot = find(knots, { id });
    if (!knot?.isChoice) return;
    if (mode === "konig" && !Number.isFinite(knot.descendants)) {
      setSteps((s) => s + 1);
      setDead(null);
      return;
    }
    setDead(id);
  };
  const chooseMode = (next: KonigMode) => {
    setMode(next);
    setSteps(0);
    setDead(null);
  };

  const stepBadge =
    mode === "konig" ? (
      <span className={LAB_BADGES.solid}>
        {config.stepPrefix} {steps}
      </span>
    ) : null;

  const modeNote = mode === "konig" ? config.konigNote : config.fanNote;
  const stageTag = mode === "konig" ? seqText(tip) : null;
  const pathRow =
    mode === "konig" ? (
      <LabelledRow className={tre.pathRow()} label={config.pathLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <span className={tre.pathStep()}>{seqText(tip)}</span>
      </LabelledRow>
    ) : null;
  const choiceButtons = map(choices, (k) => {
    const pickChoice = () => pick(k.id);
    const choiceClassName = tre.choice({ state: k.id === dead ? "dead" : "idle" });
    return (
      <button key={k.id} type={BUTTON_TYPE} onClick={pickChoice} className={choiceClassName}>
        <span className={tre.choiceId()}>{seqText(k.id)}</span>
        <span className={tre.choiceTag({ infinite: !Number.isFinite(k.descendants) })}>{childTag(config, k)}</span>
      </button>
    );
  });
  const fanVerdict = mode === "fan" ? <RichLine className={TRE_KONIG3_D_CARD_FAN_DETAIL.className} text={config.fanVerdict} /> : null;

  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <LabHeading tone={LAB_TONES.primary} eyebrow={config.eyebrow} title={config.title} hint={config.hint} />
        {stepBadge}
      </div>

      <ModeTabs chooseMode={chooseMode} mode={mode} config={config} />
      <RichLine className={prop.note()} text={modeNote} />

      <TreKonig3D knots={knots} marks={marks} tones={tones} hint={config.stageHint} tag={stageTag} onPick={pick} />

      {pathRow}
      <div className={tre.choiceRow()}>{choiceButtons}</div>
      <RichLine className={prop.detail({ tone: status.tone })} text={status.text} />
      {fanVerdict}
    </section>
  );
}
