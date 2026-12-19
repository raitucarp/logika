"use client";

import React from "react";
import { countBy, find, map } from "lodash-es";
import type { OrdersClassCopy, OrdersClassifierConfig, OrdersPropertyCopy, OrdersStone } from "@/data/schema/orders-lab";
import type { PropertiesGraphCopy } from "@/data/schema/properties-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { PropArrowGraph } from "./PropArrowGraph";
import { OrdClassPanel } from "./OrdClassPanel";
import { focusFor, relationTex } from "./prop-witness";
import { useOrdClassifier } from "./use-ord-classifier";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { ord } from "./OrdersLabs.styles";

interface OrdClassifierCardProps {
  readonly config: OrdersClassifierConfig;
  readonly stones: OrdersStone[];
  readonly properties: OrdersPropertyCopy[];
  readonly classes: OrdersClassCopy[];
  readonly copy: PropertiesGraphCopy;
}

/** Lab 1: draw a relation on four stones and see which of the five kinds of order it is. */
export function OrdClassifierCard({ config, stones, properties, classes, copy }: OrdClassifierCardProps) {
  const { rel, selected, presetId, focused, setFocused, closure, verdicts, loadPreset, draw, close, clear } = useOrdClassifier(config, stones);
  const focusVerdict = find(verdicts, ({ id }) => id === focused);
  const earned = countBy(verdicts, ({ failed }) => failed === null).true ?? 0;
  const preset = find(config.presets, { id: presetId ?? "" });
  const selectedName = find(stones, { id: selected ?? "" })?.name;

  const presetButtons = map(config.presets, ({ id, label }) => {
    const loadThisPreset = () => loadPreset(id);
    return (
      <button key={id} type="button" onClick={loadThisPreset} className={lab.toggle({ active: presetId === id, shape: "pill" })}>
        {label}
      </button>
    );
  });
  const presetNote = preset ? <p className={prop.note()}><RichMathText text={preset.note} /></p> : null;
  const graphFocus = focusVerdict ? focusFor(focusVerdict.witness) : null;
  const graphHint = selectedName ? `${copy.selectedPrefix} ${selectedName}${copy.selectedSuffix}` : copy.pickHint;
  const addIdentity = () => close("add");
  const removeIdentity = () => close("remove");
  const closureText = closure === "add" ? config.addIdNote : config.removeIdNote;
  const closureNote = closure ? <p className={prop.note()}><RichMathText text={closureText} /></p> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
          <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
        </div>
        <span className={lab.badge({ tone: "solid" })}>{config.scorePrefix} {earned}/{verdicts.length}</span>
      </div>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {presetButtons}
        <button type="button" onClick={clear} className={lab.toggle({ shape: "pill", outlined: true })}>
          {copy.clearLabel}
        </button>
      </div>
      {presetNote}

      <div className={prop.layout()}>
        <div className={prop.graphFrame()}>
          <PropArrowGraph
            stalls={stones}
            rel={rel}
            selected={selected}
            focus={graphFocus}
            onNodeClick={draw}
          />
          <p className={prop.graphHint()}>
            {graphHint}
          </p>
          <div className={prop.relationBox()}>
            <span className={lab.label({ size: "xs", caps: true })}>{copy.relationLabel}</span>{" "}
            <MathTex tex={relationTex(rel)} />
          </div>
          <div className={ord.closureRow()}>
            <span className={lab.label({ size: "xs", caps: true })}>{config.closureLabel}</span>
            <button type="button" onClick={addIdentity} className={lab.toggle({ active: closure === "add", shape: "pill" })}>
              <RichMathText text={config.addIdLabel} />
            </button>
            <button type="button" onClick={removeIdentity} className={lab.toggle({ active: closure === "remove", shape: "pill" })}>
              <RichMathText text={config.removeIdLabel} />
            </button>
          </div>
          {closureNote}
        </div>
        <div className={prop.panel()}>
          <span className={lab.label()}>{config.classesLabel}</span>
          <OrdClassPanel
            classes={classes}
            properties={properties}
            verdicts={verdicts}
            copy={copy}
            failPrefix={config.failPrefix}
            focused={focused}
            onFocus={setFocused}
          />
        </div>
      </div>
    </section>
  );
}
