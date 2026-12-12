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

function StoneList({ label, nodes, none, tone }: { label: string; nodes: PosetNode[]; none: string; tone: "above" | "below" | "apart" }) {
  return (
    <div className={ord.stoneList({ tone })}>
      <span className={lab.label({ size: "xs", caps: true })}>{label}</span>
      <div className={ord.stoneChips()}>
        {isEmpty(nodes) ? <span className={lab.label()}>{none}</span> : map(nodes, (n) => <span key={n.id} className={ord.stoneChip()}>{n.text}</span>)}
      </div>
    </div>
  );
}

/** Lab 3: a stepped sanctuary in 3D; a linear order is one staircase, a partial order branches. */
export function OrdTerrace3DCard({ config }: { config: OrdersTerraceConfig }) {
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

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.sanctuariesLabel}</span>
        {map(config.sanctuaries, (s) => (
          <button key={s.id} type="button" onClick={() => choose(s.id)} className={lab.toggle({ active: s.id === sanctuary.id, shape: "pill" })}>
            {s.label}
          </button>
        ))}
      </div>
      <p className={prop.note()}><RichMathText text={sanctuary.note} /></p>

      <OrdTerrace3D
        sceneKey={sanctuary.id}
        layers={layers}
        lines={lines}
        tones={tones}
        hint={config.stageHint}
        tag={picked ? `${config.selectedPrefix} ${picked.text}` : null}
        onPick={pick}
      />

      <p className={prop.detail({ tone: gap ? "breaks" : "holds" })}><RichMathText text={verdict} /></p>
      {picked ? (
        <div className={ord.stoneLists()}>
          <StoneList label={config.aboveLabel} nodes={strictlyAbove(poset, picked.id)} none={config.noneLabel} tone="above" />
          <StoneList label={config.belowLabel} nodes={strictlyBelow(poset, picked.id)} none={config.noneLabel} tone="below" />
          <StoneList label={config.incomparableLabel} nodes={incomparableWith(poset, picked.id)} none={config.noneLabel} tone="apart" />
        </div>
      ) : (
        <p className={prop.detail({ tone: "idle" })}><RichMathText text={config.pickPrompt} /></p>
      )}
    </section>
  );
}
