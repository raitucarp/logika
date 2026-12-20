"use client";

import { useMemo, useState } from "react";
import { filter, find, includes, isEmpty, map } from "lodash-es";
import type { GraphEdge, GraphNetwork } from "@/data/schema/graphs-lab";
import { MathTex } from "@/components/MathTex";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { GraphArchipelago3D } from "./GraphArchipelago3D";
import { edgeSetTex, harborName, inEdges, outEdges, pairListTex, vertexSetTex } from "./graph-graph-math";
import { fillTex } from "./relation-set-math";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { graph } from "./GraphsLabs.styles";
import type {
  GraphArchipelagoCardProps,
  LaneTone,
  PickedReadoutProps,
  RenderLaneBoxInput,
  SeaLegendProps,
} from "./graph-archipelago-card-types";

const GRAPH_ARCHIPELAGO_CARD = {
  outSwatch: { className: graph.swatch({ tone: "out" }) },
  inSwatch: { className: graph.swatch({ tone: "in" }) },
  loopSwatch: { className: graph.swatch({ tone: "loop" }) },
} as const;

/** What the colours of the harbours and lanes mean. */
function SeaLegend({ configuration }: SeaLegendProps) {
  return (
    <div className={graph.legend()}>
      <span>
        <span {...GRAPH_ARCHIPELAGO_CARD.outSwatch} /> {configuration.legendOut}
      </span>
      <span>
        <span {...GRAPH_ARCHIPELAGO_CARD.inSwatch} /> {configuration.legendIn}
      </span>
      <span>
        <span {...GRAPH_ARCHIPELAGO_CARD.loopSwatch} /> {configuration.legendLoop}
      </span>
    </div>
  );
}

/** The harbour picked, and the lanes in and out of it. */
function PickedReadout({ vertex, configuration, harbors, network }: PickedReadoutProps) {
  const strict = (list: GraphEdge[]) => {
    const isNotLoop = ({ from, to }: GraphEdge) => from !== to;
    return filter(list, isNotLoop);
  };
  const groups: { tone: LaneTone; label: string; list: GraphEdge[] }[] =
    vertex === null
      ? []
      : [
          { tone: "out", label: configuration.outLabel, list: strict(outEdges(network.edges, vertex)) },
          { tone: "in", label: configuration.inLabel, list: strict(inEdges(network.edges, vertex)) },
          { tone: "loop", label: configuration.loopLabel, list: filter(network.edges, { from: vertex, to: vertex }) },
        ];
  const isLonely =
    vertex !== null && isEmpty(outEdges(network.edges, vertex)) && isEmpty(inEdges(network.edges, vertex));
  const renderLaneBox = ({ list, tone, label }: RenderLaneBoxInput) => {
    const laneList = isEmpty(list) ? (
      <span className={LAB_LOOKS.smallLabel}>{configuration.noneLabel}</span>
    ) : (
      <MathTex tex={pairListTex(list)} />
    );
    return (
      <div key={tone} className={graph.laneBox({ tone })}>
        <div className={LAB_LOOKS.smallCapsLabel}>{label}</div>
        {laneList}
      </div>
    );
  };
  const laneBoxes = map(groups, renderLaneBox);
  const lonelyNote = isLonely ? (
    <RichLine className={graph.gold()} text={fillTex(configuration.isolatedNote, { v: vertex })} />
  ) : null;
  return vertex === null ? (
    <RichLine className={graph.readout()} text={configuration.pickPrompt} />
  ) : (
    <div className={LAB_STACKS.regular}>
      <div className={lab.label()}>
        {vertex} · {harborName(harbors, vertex)}
      </div>
      <div className={graph.lanes()}>{laneBoxes}</div>
      {lonelyNote}
    </div>
  );
}

/** Lab 3: sea-lane networks in 3D; click an island to sort its lanes into leaving, arriving and round trips. */
export function GraphArchipelagoCard({ configuration, harbors }: GraphArchipelagoCardProps) {
  const [networkId, setNetworkId] = useState(configuration.networks[0]?.id ?? "");
  const [picked, setPicked] = useState<string | null>(null);

  const network = find(configuration.networks, { id: networkId }) ?? configuration.networks[0];
  const islands = useMemo(() => {
    const findHarbor = (id: string) => find(harbors, { id }) ?? { id, name: id };
    return map(network.vertices, findHarbor);
  }, [network, harbors]);
  const vertex = picked !== null && includes(network.vertices, picked) ? picked : null;

  const choose = (id: string) => {
    setNetworkId(id);
    setPicked(null);
  };
  const renderNetworkButton = ({ id, label }: GraphNetwork) => {
    const chooseNetwork = () => choose(id);
    const networkButtonClassName = lab.toggle({ active: id === network.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseNetwork} className={networkButtonClassName}>
        {label}
      </button>
    );
  };

  const networkButtons = map(configuration.networks, renderNetworkButton);
  const togglePicked = (id: string) => setPicked(id === vertex ? null : id);

  const graphTex = `${vertexSetTex(network.vertices)} \\qquad ${edgeSetTex(network.edges)}`;
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow className={graph.row()} label={configuration.networksLabel}>
        {networkButtons}
      </LabelledRow>
      <RichLine className={graph.note()} text={network.note} />

      <GraphArchipelago3D
        harbors={islands}
        edges={network.edges}
        picked={vertex}
        hint={configuration.stageHint}
        onPick={togglePicked}
      />

      <SeaLegend configuration={configuration} />
      <FormulaBox className={graph.setBox()} tex={graphTex} />

      <PickedReadout vertex={vertex} configuration={configuration} harbors={harbors} network={network} />
    </LabCard>
  );
}
