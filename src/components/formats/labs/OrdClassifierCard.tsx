"use client";

import React, { useMemo, useState } from "react";
import { countBy, find, map } from "lodash-es";
import type {
  OrderClassId,
  OrdersClassCopy,
  OrdersClassifierConfig,
  OrdersPropertyCopy,
  OrdersStone,
} from "@/data/schema/orders-lab";
import type { PropertiesGraphCopy } from "@/data/schema/properties-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { PropArrowGraph } from "./PropArrowGraph";
import { OrdClassPanel } from "./OrdClassPanel";
import { classReport, toTuples, withDiagonal, withoutDiagonal } from "./ord-order-math";
import { focusFor, relationTex } from "./prop-witness";
import { usePropRelation } from "./use-prop-relation";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { ord } from "./OrdersLabs.styles";

interface OrdClassifierCardProps {
  config: OrdersClassifierConfig;
  stones: OrdersStone[];
  properties: OrdersPropertyCopy[];
  classes: OrdersClassCopy[];
  copy: PropertiesGraphCopy;
}

type Closure = "add" | "remove" | null;

/** Lab 1: draw a relation on four stones and see which of the five kinds of order it is. */
export function OrdClassifierCard({ config, stones, properties, classes, copy }: OrdClassifierCardProps) {
  const domain = useMemo(() => map(stones, "id"), [stones]);
  const { rel, selected, clickNode, replace } = usePropRelation(domain, toTuples(config.startArrows));
  const [focused, setFocused] = useState<OrderClassId | null>(null);
  const [presetId, setPresetId] = useState<string | null>(null);
  const [closure, setClosure] = useState<Closure>(null);

  const verdicts = classReport(domain, rel);
  const focusVerdict = find(verdicts, (v) => v.id === focused);
  const earned = countBy(verdicts, (v) => v.failed === null).true ?? 0;
  const preset = find(config.presets, { id: presetId ?? "" });
  const selectedName = find(stones, { id: selected ?? "" })?.name;

  const loadPreset = (id: string) => {
    const next = find(config.presets, { id });
    if (!next) return;
    setPresetId(id);
    setClosure(null);
    replace(toTuples(next.arrows));
  };

  const draw = (id: string) => {
    setPresetId(null);
    setClosure(null);
    clickNode(id);
  };

  const close = (kind: "add" | "remove") => {
    setPresetId(null);
    setClosure(kind);
    replace(kind === "add" ? withDiagonal(domain, rel) : withoutDiagonal(rel));
  };

  const clear = () => {
    setPresetId(null);
    setClosure(null);
    replace([]);
  };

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
        {map(config.presets, (p) => (
          <button key={p.id} type="button" onClick={() => loadPreset(p.id)} className={lab.toggle({ active: presetId === p.id, shape: "pill" })}>
            {p.label}
          </button>
        ))}
        <button type="button" onClick={clear} className={lab.toggle({ shape: "pill", outlined: true })}>
          {copy.clearLabel}
        </button>
      </div>
      {preset && <p className={prop.note()}><RichMathText text={preset.note} /></p>}

      <div className={prop.layout()}>
        <div className={prop.graphFrame()}>
          <PropArrowGraph
            stalls={stones}
            rel={rel}
            selected={selected}
            focus={focusVerdict ? focusFor(focusVerdict.witness) : null}
            onNodeClick={draw}
          />
          <p className={prop.graphHint()}>
            {selectedName ? `${copy.selectedPrefix} ${selectedName}${copy.selectedSuffix}` : copy.pickHint}
          </p>
          <div className={prop.relationBox()}>
            <span className={lab.label({ size: "xs", caps: true })}>{copy.relationLabel}</span>{" "}
            <MathTex tex={relationTex(rel)} />
          </div>
          <div className={ord.closureRow()}>
            <span className={lab.label({ size: "xs", caps: true })}>{config.closureLabel}</span>
            <button type="button" onClick={() => close("add")} className={lab.toggle({ active: closure === "add", shape: "pill" })}>
              <RichMathText text={config.addIdLabel} />
            </button>
            <button type="button" onClick={() => close("remove")} className={lab.toggle({ active: closure === "remove", shape: "pill" })}>
              <RichMathText text={config.removeIdLabel} />
            </button>
          </div>
          {closure && (
            <p className={prop.note()}><RichMathText text={closure === "add" ? config.addIdNote : config.removeIdNote} /></p>
          )}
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
