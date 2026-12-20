"use client";

import React, { useMemo, useState } from "react";
import { filter, find, includes, isEmpty, map } from "lodash-es";
import type { GraphArchipelagoConfig, GraphEdge, GraphHarbor, GraphNetwork } from "@/data/schema/graphs-lab";
import { MathTex } from "@/components/MathTex";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { GrfArchipelago3D } from "./GrfArchipelago3D";
import { edgeSetTex, harborName, inEdges, outEdges, pairListTex, vertexSetTex } from "./grf-graph-math";
import { fillTex } from "./relset-math";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { grf } from "./GraphsLabs.styles";

interface GrfArchipelagoCardProps {
  readonly config: GraphArchipelagoConfig;
  readonly harbors: GraphHarbor[];
}

type LaneTone = "out" | "in" | "loop";

const GRF_ARCHIPELAGO_CARD = {
  outSwatch: { className: grf.swatch({ tone: "out" }) },
  inSwatch: { className: grf.swatch({ tone: "in" }) },
  loopSwatch: { className: grf.swatch({ tone: "loop" }) },
} as const;

interface SeaLegendProps {
  readonly config: GraphArchipelagoConfig;
}

/** What the colours of the harbours and lanes mean. */
function SeaLegend({ config }: SeaLegendProps) {
  return (
    <div className={grf.legend()}>
      <span>
        <span {...GRF_ARCHIPELAGO_CARD.outSwatch} /> {config.legendOut}
      </span>
      <span>
        <span {...GRF_ARCHIPELAGO_CARD.inSwatch} /> {config.legendIn}
      </span>
      <span>
        <span {...GRF_ARCHIPELAGO_CARD.loopSwatch} /> {config.legendLoop}
      </span>
    </div>
  );
}

interface PickedReadoutProps {
  readonly v: string | null;
  readonly config: GraphArchipelagoConfig;
  readonly harbors: GraphHarbor[];
  readonly network: GraphNetwork;
}

/** The harbour picked, and the lanes in and out of it. */
function PickedReadout({ v, config, harbors, network }: PickedReadoutProps) {
  const strict = (list: GraphEdge[]) => filter(list, ({ from, to }) => from !== to);
  const groups: { tone: LaneTone; label: string; list: GraphEdge[] }[] =
    v === null
      ? []
      : [
          { tone: "out", label: config.outLabel, list: strict(outEdges(network.edges, v)) },
          { tone: "in", label: config.inLabel, list: strict(inEdges(network.edges, v)) },
          { tone: "loop", label: config.loopLabel, list: filter(network.edges, { from: v, to: v }) },
        ];
  const isLonely = v !== null && isEmpty(outEdges(network.edges, v)) && isEmpty(inEdges(network.edges, v));
  const laneBoxes = map(groups, ({ list, tone, label }) => {
    const laneList = isEmpty(list) ? <span className={LAB_LOOKS.smallLabel}>{config.noneLabel}</span> : <MathTex tex={pairListTex(list)} />;
    return (
      <div key={tone} className={grf.laneBox({ tone })}>
        <div className={LAB_LOOKS.smallCapsLabel}>{label}</div>
        {laneList}
      </div>
    );
  });
  const lonelyNote = isLonely ? <RichLine className={grf.gold()} text={fillTex(config.isolatedNote, { v })} /> : null;
  return v === null ? (
    <RichLine className={grf.readout()} text={config.pickPrompt} />
  ) : (
    <div className={LAB_STACKS.regular}>
      <div className={lab.label()}>
        {v} · {harborName(harbors, v)}
      </div>
      <div className={grf.lanes()}>{laneBoxes}</div>
      {lonelyNote}
    </div>
  );
}

/** Lab 3: sea-lane networks in 3D; click an island to sort its lanes into leaving, arriving and round trips. */
export function GrfArchipelagoCard({ config, harbors }: GrfArchipelagoCardProps) {
  const [networkId, setNetworkId] = useState(config.networks[0]?.id ?? "");
  const [picked, setPicked] = useState<string | null>(null);

  const network = find(config.networks, { id: networkId }) ?? config.networks[0];
  const islands = useMemo(() => map(network.vertices, (id) => find(harbors, { id }) ?? { id, name: id }), [network, harbors]);
  const v = picked !== null && includes(network.vertices, picked) ? picked : null;

  const choose = (id: string) => {
    setNetworkId(id);
    setPicked(null);
  };

  const networkButtons = map(config.networks, ({ id, label }) => {
    const chooseNetwork = () => choose(id);
    const networkButtonClassName = lab.toggle({ active: id === network.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseNetwork} className={networkButtonClassName}>
        {label}
      </button>
    );
  });
  const togglePicked = (id: string) => setPicked(id === v ? null : id);

  const graphTex = `${vertexSetTex(network.vertices)} \\qquad ${edgeSetTex(network.edges)}`;
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={grf.row()} label={config.networksLabel}>
        {networkButtons}
      </LabelledRow>
      <RichLine className={grf.note()} text={network.note} />

      <GrfArchipelago3D harbors={islands} edges={network.edges} picked={v} hint={config.stageHint} onPick={togglePicked} />

      <SeaLegend config={config} />
      <FormulaBox className={grf.setBox()} tex={graphTex} />

      <PickedReadout v={v} config={config} harbors={harbors} network={network} />
    </LabCard>
  );
}
