"use client";

import React from "react";
import { countBy, find, map } from "lodash-es";
import type {
  OrdersClassCopy,
  OrdersClassifierConfiguration,
  OrdersPropertyCopy,
  OrdersStone,
  OrdersPreset,
} from "@/data/schema/orders-lab";
import type { PropertiesGraphCopy } from "@/data/schema/properties-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { useOrderClassifier } from "./use-order-classifier";
import { LAB_BUTTONS, LAB_LOOKS } from "./lab-looks";
import { LabScoreHeader } from "./LabScoreHeader";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { OrderClasses, StoneBoard } from "./OrderClassifierCard-parts";
import type { ClassVerdict } from "./order-order-math";

interface OrderClassifierCardProps {
  readonly configuration: OrdersClassifierConfiguration;
  readonly stones: OrdersStone[];
  readonly properties: OrdersPropertyCopy[];
  readonly classes: OrdersClassCopy[];
  readonly copy: PropertiesGraphCopy;
}

const hasNoFailure = ({ failed }: ClassVerdict) => failed === null;

/** Lab 1: draw a relation on four stones and see which of the five kinds of order it is. */
export function OrderClassifierCard({ configuration, stones, properties, classes, copy }: OrderClassifierCardProps) {
  const { relation, selected, presetId, focused, setFocused, closure, verdicts, loadPreset, draw, close, clear } =
    useOrderClassifier(configuration, stones);

  const earned = countBy(verdicts, hasNoFailure).true ?? 0;
  const preset = find(configuration.presets, { id: presetId ?? "" });
  const renderPresetButton = ({ id, label }: OrdersPreset) => {
    const loadThisPreset = () => loadPreset(id);
    const presetButtonClassName = lab.toggle({ active: presetId === id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={loadThisPreset} className={presetButtonClassName}>
        {label}
      </button>
    );
  };

  const presetButtons = map(configuration.presets, renderPresetButton);
  const presetNote = preset ? <RichLine className={prop.note()} text={preset.note} /> : null;

  return (
    <section className={LAB_LOOKS.card}>
      <LabScoreHeader heading={configuration}>
        {configuration.scorePrefix} {earned}/{verdicts.length}
      </LabScoreHeader>

      <LabelledRow className={prop.row()} label={configuration.presetsLabel}>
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
          configuration={configuration}
          relation={relation}
          draw={draw}
        />
        <OrderClasses
          configuration={configuration}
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
