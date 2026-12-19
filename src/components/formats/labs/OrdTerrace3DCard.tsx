"use client";

import React, { useMemo, useState } from "react";
import { find, isEmpty, map } from "lodash-es";
import type { OrdersTerraceConfig } from "@/data/schema/orders-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { OrdTerrace3D } from "./OrdTerrace3D";
import {
  covers,
  fillTemplate,
  firstIncomparable,
  incomparableWith,
  levels,
  posetFromSteps,
  strictlyAbove,
  strictlyBelow,
  type PosetNode,
} from "./ord-poset-math";
import { terraceTones } from "./ord-terrace-paint";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { ord } from "./OrdersLabs.styles";

function StoneList({ label, nodes, none, tone }: { readonly label: string; readonly nodes: PosetNode[]; readonly none: string; readonly tone: "above" | "below" | "apart" }) {
  const stoneChips = isEmpty(nodes) ? <span className={lab.label()}>{none}</span> : map(nodes, ({ id, text }) => <span key={id} className={ord.stoneChip()}>{text}</span>);
  return (
    <div className={ord.stoneList({ tone })}>
      <span className={lab.label({ size: "xs", caps: true })}>{label}</span>
      <div className={ord.stoneChips()}>
        {stoneChips}
      </div>
    </div>
  );
}

/** Lab 3: a stepped sanctuary in 3D; a linear order is one staircase, a partial order branches. */
export function OrdTerrace3DCard({ config }: { readonly config: OrdersTerraceConfig }) {
  const [sanctuaryId, setSanctuaryId] = useState(config.sanctuaries[0]?.id ?? "");
  const [selected, setSelected] = useState<string | null>(null);

  const sanctuary = find(config.sanctuaries, { id: sanctuaryId }) ?? config.sanctuaries[0];
  const poset = useMemo(() => posetFromSteps(sanctuary.stones, sanctuary.steps), [sanctuary]);
  const layers = useMemo(() => levels(poset), [poset]);
  const lines = useMemo(() => covers(poset), [poset]);
  const tones = useMemo(() => terraceTones(poset, selected), [poset, selected]);
  const gap = firstIncomparable(poset);
  const verdict = gap ? fillTemplate(config.branchingVerdict, { x: gap[0].text, y: gap[1].text }) : config.linearVerdict;
  const picked = find(poset.nodes, { id: selected ?? "" });

  const choose = (id: string) => {
    setSanctuaryId(id);
    setSelected(null);
  };
  const pick = (id: string) => setSelected((prev) => (prev === id ? null : id));

  const sanctuaryButtons = map(config.sanctuaries, ({ id, label }) => {
    const chooseSanctuary = () => choose(id);
    return (
      <button key={id} type="button" onClick={chooseSanctuary} className={lab.toggle({ active: id === sanctuary.id, shape: "pill" })}>
        {label}
      </button>
    );
  });
  const pickedTag = picked ? `${config.selectedPrefix} ${picked.text}` : null;
  const gapClassName = prop.detail({ tone: gap ? "breaks" : "holds" });
  const stonePanel = picked ? (
    <div className={ord.stoneLists()}>
      <StoneList label={config.aboveLabel} nodes={strictlyAbove(poset, picked.id)} none={config.noneLabel} tone="above" />
      <StoneList label={config.belowLabel} nodes={strictlyBelow(poset, picked.id)} none={config.noneLabel} tone="below" />
      <StoneList label={config.incomparableLabel} nodes={incomparableWith(poset, picked.id)} none={config.noneLabel} tone="apart" />
    </div>
  ) : (
    <p className={prop.detail({ tone: "idle" })}><RichMathText text={config.pickPrompt} /></p>
  );
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.sanctuariesLabel}</span>
        {sanctuaryButtons}
      </div>
      <p className={prop.note()}><RichMathText text={sanctuary.note} /></p>

      <OrdTerrace3D
        sceneKey={sanctuary.id}
        layers={layers}
        lines={lines}
        tones={tones}
        hint={config.stageHint}
        tag={pickedTag}
        onPick={pick}
      />

      <p className={gapClassName}><RichMathText text={verdict} /></p>
      {stonePanel}
    </section>
  );
}
