"use client";

import React, { useMemo, useState } from "react";
import { find, isEmpty, map } from "lodash-es";
import type { OrdersTerraceConfig } from "@/data/schema/orders-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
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
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { ord } from "./OrdersLabs.styles";

function StoneList({
  label,
  nodes,
  none,
  tone,
}: {
  readonly label: string;
  readonly nodes: PosetNode[];
  readonly none: string;
  readonly tone: "above" | "below" | "apart";
}) {
  const stoneChips = isEmpty(nodes) ? (
    <span className={lab.label()}>{none}</span>
  ) : (
    map(nodes, ({ id, text }) => (
      <span key={id} className={ord.stoneChip()}>
        {text}
      </span>
    ))
  );
  return (
    <LabelledRow className={ord.stoneList({ tone })} label={label} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <div className={ord.stoneChips()}>{stoneChips}</div>
    </LabelledRow>
  );
}

const ORD_TERRACE3_D_CARD = {
  aboveList: { tone: "above" },
  belowList: { tone: "below" },
  apartList: { tone: "apart" },
  promptDetail: { className: prop.detail({ tone: "idle" }) },
} as const;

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
    const sanctuaryButtonClassName = lab.toggle({ active: id === sanctuary.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseSanctuary} className={sanctuaryButtonClassName}>
        {label}
      </button>
    );
  });
  const pickedTag = picked ? `${config.selectedPrefix} ${picked.text}` : null;
  const gapClassName = prop.detail({ tone: gap ? "breaks" : "holds" });
  const stonePanel = picked ? (
    <div className={ord.stoneLists()}>
      <StoneList
        label={config.aboveLabel}
        nodes={strictlyAbove(poset, picked.id)}
        none={config.noneLabel}
        {...ORD_TERRACE3_D_CARD.aboveList}
      />
      <StoneList
        label={config.belowLabel}
        nodes={strictlyBelow(poset, picked.id)}
        none={config.noneLabel}
        {...ORD_TERRACE3_D_CARD.belowList}
      />
      <StoneList
        label={config.incomparableLabel}
        nodes={incomparableWith(poset, picked.id)}
        none={config.noneLabel}
        {...ORD_TERRACE3_D_CARD.apartList}
      />
    </div>
  ) : (
    <RichLine className={ORD_TERRACE3_D_CARD.promptDetail.className} text={config.pickPrompt} />
  );
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={prop.row()} label={config.sanctuariesLabel}>
        {sanctuaryButtons}
      </LabelledRow>
      <RichLine className={prop.note()} text={sanctuary.note} />

      <OrdTerrace3D
        sceneKey={sanctuary.id}
        layers={layers}
        lines={lines}
        tones={tones}
        hint={config.stageHint}
        tag={pickedTag}
        onPick={pick}
      />

      <RichLine className={gapClassName} text={verdict} />
      {stonePanel}
    </LabCard>
  );
}
