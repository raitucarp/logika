"use client";

import React from "react";
import { find } from "lodash-es";
import type { OrdersClassCopy, OrdersClassifierConfig, OrdersPropertyCopy, OrdersStone, OrderClassId } from "@/data/schema/orders-lab";
import type { PropertiesGraphCopy, PropertiesArrow } from "@/data/schema/properties-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { PropArrowGraph } from "./PropArrowGraph";
import { OrdClassPanel } from "./OrdClassPanel";
import { focusFor, relationTex } from "./prop-witness";
import { useOrdClassifier } from "./use-ord-classifier";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { ord } from "./OrdersLabs.styles";
import type { ClassVerdict } from "./ord-order-math";

interface OrderClassesProps {
  readonly config: OrdersClassifierConfig;
  readonly classes: OrdersClassCopy[];
  readonly properties: OrdersPropertyCopy[];
  readonly verdicts: ClassVerdict[];
  readonly copy: PropertiesGraphCopy;
  readonly focused: OrderClassId | null;
  readonly setFocused: React.Dispatch<React.SetStateAction<OrderClassId | null>>;
}

/** The kinds of order, each with the properties it asks for. */
export function OrderClasses({ config, classes, properties, verdicts, copy, focused, setFocused }: OrderClassesProps) {
  return (
    <LabelledRow className={prop.panel()} label={config.classesLabel}>
      <OrdClassPanel
        classes={classes}
        properties={properties}
        verdicts={verdicts}
        copy={copy}
        failPrefix={config.failPrefix}
        focused={focused}
        onFocus={setFocused}
      />
    </LabelledRow>
  );
}

interface StoneBoardProps {
  readonly copy: PropertiesGraphCopy;
  readonly close: (kind: "add" | "remove") => void;
  readonly closure: ReturnType<typeof useOrdClassifier>["closure"];
  readonly verdicts: ClassVerdict[];
  readonly focused: OrderClassId | null;
  readonly stones: OrdersStone[];
  readonly selected: string | null;
  readonly config: OrdersClassifierConfig;
  readonly rel: PropertiesArrow[];
  readonly draw: (id: string) => void;
}

/** The stones, the relation drawn on them and its diagonal. */
export function StoneBoard({ copy, close, closure, verdicts, focused, stones, selected, config, rel, draw }: StoneBoardProps) {
  const focusVerdict = find(verdicts, ({ id }) => id === focused);
  const selectedName = find(stones, { id: selected ?? "" })?.name;
  const graphFocus = focusVerdict ? focusFor(focusVerdict.witness) : null;
  const graphHint = selectedName ? `${copy.selectedPrefix} ${selectedName}${copy.selectedSuffix}` : copy.pickHint;
  const addIdentity = () => close("add");
  const removeIdentity = () => close("remove");
  const closureText = closure === "add" ? config.addIdNote : config.removeIdNote;
  const closureNote = closure ? <RichLine className={prop.note()} text={closureText} /> : null;
  const addButtonClassName = lab.toggle({ active: closure === "add", shape: "pill" });
  const removeButtonClassName = lab.toggle({ active: closure === "remove", shape: "pill" });
  return (
    <div className={prop.graphFrame()}>
      <PropArrowGraph stalls={stones} rel={rel} selected={selected} focus={graphFocus} onNodeClick={draw} />
      <p className={prop.graphHint()}>{graphHint}</p>
      <LabelledRow className={prop.relationBox()} label={copy.relationLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        {" "}
        <MathTex tex={relationTex(rel)} />
      </LabelledRow>
      <LabelledRow className={ord.closureRow()} label={config.closureLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <button type={BUTTON_TYPE} onClick={addIdentity} className={addButtonClassName}>
          <RichMathText text={config.addIdLabel} />
        </button>
        <button type={BUTTON_TYPE} onClick={removeIdentity} className={removeButtonClassName}>
          <RichMathText text={config.removeIdLabel} />
        </button>
      </LabelledRow>
      {closureNote}
    </div>
  );
}
