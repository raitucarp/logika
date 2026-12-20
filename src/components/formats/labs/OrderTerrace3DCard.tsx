"use client";

import React, { useMemo, useState } from "react";
import { find, isEmpty, map } from "lodash-es";
import type { OrdersTerraceConfiguration, OrdersSanctuary } from "@/data/schema/orders-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { OrderTerrace3D } from "./OrderTerrace3D";
import {
  covers,
  fillTemplate,
  firstIncomparable,
  incomparableWith,
  levels,
  strictlyAbove,
  strictlyBelow,
} from "./order-poset-math";
import { posetFromSteps, type PosetNode } from "./order-poset-families";
import { terraceTones } from "./order-terrace-paint";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { order } from "./OrdersLabs.styles";

interface StoneListProps {
  readonly label: string;
  readonly nodes: PosetNode[];
  readonly none: string;
  readonly tone: "above" | "below" | "apart";
}

function StoneList({ label, nodes, none, tone }: StoneListProps) {
  const renderNode = ({ id, text }: PosetNode) => (
    <span key={id} className={order.stoneChip()}>
      {text}
    </span>
  );
  const stoneChips = isEmpty(nodes) ? <span className={lab.label()}>{none}</span> : map(nodes, renderNode);
  return (
    <LabelledRow className={order.stoneList({ tone })} label={label} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <div className={order.stoneChips()}>{stoneChips}</div>
    </LabelledRow>
  );
}

const ORDER_TERRACE_3D_CARD = {
  aboveList: { tone: "above" },
  belowList: { tone: "below" },
  apartList: { tone: "apart" },
  promptDetail: { className: prop.detail({ tone: "idle" }) },
} as const;

interface OrderTerrace3DCardProps {
  readonly configuration: OrdersTerraceConfiguration;
}

/** Lab 3: a stepped sanctuary in 3D; a linear order is one staircase, a partial order branches. */
export function OrderTerrace3DCard({ configuration }: OrderTerrace3DCardProps) {
  const [sanctuaryId, setSanctuaryId] = useState(configuration.sanctuaries[0]?.id ?? "");
  const [selected, setSelected] = useState<string | null>(null);

  const sanctuary = find(configuration.sanctuaries, { id: sanctuaryId }) ?? configuration.sanctuaries[0];
  const poset = useMemo(() => posetFromSteps(sanctuary.stones, sanctuary.steps), [sanctuary]);
  const layers = useMemo(() => levels(poset), [poset]);
  const lines = useMemo(() => covers(poset), [poset]);
  const tones = useMemo(() => terraceTones(poset, selected), [poset, selected]);
  const gap = firstIncomparable(poset);
  const verdict = gap
    ? fillTemplate(configuration.branchingVerdict, { x: gap[0].text, y: gap[1].text })
    : configuration.linearVerdict;
  const picked = find(poset.nodes, { id: selected ?? "" });

  const choose = (id: string) => {
    setSanctuaryId(id);
    setSelected(null);
  };
  const pick = (id: string) => {
    const updateSelected = (previous: string | null) => (previous === id ? null : id);
    return setSelected(updateSelected);
  };
  const renderSanctuaryButton = ({ id, label }: OrdersSanctuary) => {
    const chooseSanctuary = () => choose(id);
    const sanctuaryButtonClassName = lab.toggle({ active: id === sanctuary.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseSanctuary} className={sanctuaryButtonClassName}>
        {label}
      </button>
    );
  };

  const sanctuaryButtons = map(configuration.sanctuaries, renderSanctuaryButton);
  const pickedTag = picked ? `${configuration.selectedPrefix} ${picked.text}` : null;
  const gapClassName = prop.detail({ tone: gap ? "breaks" : "holds" });
  const stonePanel = picked ? (
    <div className={order.stoneLists()}>
      <StoneList
        label={configuration.aboveLabel}
        nodes={strictlyAbove(poset, picked.id)}
        none={configuration.noneLabel}
        {...ORDER_TERRACE_3D_CARD.aboveList}
      />
      <StoneList
        label={configuration.belowLabel}
        nodes={strictlyBelow(poset, picked.id)}
        none={configuration.noneLabel}
        {...ORDER_TERRACE_3D_CARD.belowList}
      />
      <StoneList
        label={configuration.incomparableLabel}
        nodes={incomparableWith(poset, picked.id)}
        none={configuration.noneLabel}
        {...ORDER_TERRACE_3D_CARD.apartList}
      />
    </div>
  ) : (
    <RichLine className={ORDER_TERRACE_3D_CARD.promptDetail.className} text={configuration.pickPrompt} />
  );
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow className={prop.row()} label={configuration.sanctuariesLabel}>
        {sanctuaryButtons}
      </LabelledRow>
      <RichLine className={prop.note()} text={sanctuary.note} />

      <OrderTerrace3D
        sceneKey={sanctuary.id}
        layers={layers}
        lines={lines}
        tones={tones}
        hint={configuration.stageHint}
        tag={pickedTag}
        onPick={pick}
      />

      <RichLine className={gapClassName} text={verdict} />
      {stonePanel}
    </LabCard>
  );
}
