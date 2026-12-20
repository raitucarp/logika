"use client";

import React from "react";
import { countBy, find, map } from "lodash-es";
import type { OrdersClassCopy, OrdersClassifierConfig, OrdersPropertyCopy, OrdersStone } from "@/data/schema/orders-lab";
import type { PropertiesGraphCopy } from "@/data/schema/properties-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { useOrdClassifier } from "./use-ord-classifier";
import { LAB_BADGES, LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { OrderClasses, StoneBoard } from "./OrdClassifierCard-parts";

interface OrdClassifierCardProps {
  readonly config: OrdersClassifierConfig;
  readonly stones: OrdersStone[];
  readonly properties: OrdersPropertyCopy[];
  readonly classes: OrdersClassCopy[];
  readonly copy: PropertiesGraphCopy;
}

/** Lab 1: draw a relation on four stones and see which of the five kinds of order it is. */
export function OrdClassifierCard({ config, stones, properties, classes, copy }: OrdClassifierCardProps) {
  const { rel, selected, presetId, focused, setFocused, closure, verdicts, loadPreset, draw, close, clear } = useOrdClassifier(
    config,
    stones,
  );

  const earned = countBy(verdicts, ({ failed }) => failed === null).true ?? 0;
  const preset = find(config.presets, { id: presetId ?? "" });

  const presetButtons = map(config.presets, ({ id, label }) => {
    const loadThisPreset = () => loadPreset(id);
    const presetButtonClassName = lab.toggle({ active: presetId === id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={loadThisPreset} className={presetButtonClassName}>
        {label}
      </button>
    );
  });
  const presetNote = preset ? <RichLine className={prop.note()} text={preset.note} /> : null;

  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <LabHeading tone={LAB_TONES.secondary} eyebrow={config.eyebrow} title={config.title} hint={config.hint} />
        <span className={LAB_BADGES.solid}>
          {config.scorePrefix} {earned}/{verdicts.length}
        </span>
      </div>

      <LabelledRow className={prop.row()} label={config.presetsLabel}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={clear} className={LAB_BUTTONS.outlined}>
          {copy.clearLabel}
        </button>
      </LabelledRow>
      {presetNote}

      <div className={prop.layout()}>
        <StoneBoard
          copy={copy}
          close={close}
          closure={closure}
          verdicts={verdicts}
          focused={focused}
          stones={stones}
          selected={selected}
          config={config}
          rel={rel}
          draw={draw}
        />
        <OrderClasses
          config={config}
          classes={classes}
          properties={properties}
          verdicts={verdicts}
          copy={copy}
          focused={focused}
          setFocused={setFocused}
        />
      </div>
    </section>
  );
}
