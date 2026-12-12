"use client";

import React, { useMemo, useState } from "react";
import { filter, find, includes, isEmpty, map } from "lodash-es";
import type { GraphArchipelagoConfig, GraphEdge, GraphHarbor } from "@/data/schema/graphs-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { GrfArchipelago3D } from "./GrfArchipelago3D";
import { edgeSetTex, harborName, inEdges, outEdges, pairListTex, vertexSetTex } from "./grf-graph-math";
import { fillTex } from "./relset-math";
import { lab } from "./lab.styles";
import { grf } from "./GraphsLabs.styles";

interface GrfArchipelagoCardProps {
  config: GraphArchipelagoConfig;
  harbors: GraphHarbor[];
}

type LaneTone = "out" | "in" | "loop";

/** Lab 3: sea-lane networks in 3D; click an island to sort its lanes into leaving, arriving and round trips. */
export function GrfArchipelagoCard({ config, harbors }: GrfArchipelagoCardProps) {
  const [networkId, setNetworkId] = useState(config.networks[0]?.id ?? "");
  const [picked, setPicked] = useState<string | null>(null);

  const network = find(config.networks, { id: networkId }) ?? config.networks[0];
  const islands = useMemo(
    () => map(network.vertices, (id) => find(harbors, { id }) ?? { id, name: id }),
    [network, harbors]
  );
  const v = picked !== null && includes(network.vertices, picked) ? picked : null;
  const strict = (list: GraphEdge[]) => filter(list, (e) => e.from !== e.to);
  const groups: { tone: LaneTone; label: string; list: GraphEdge[] }[] = v === null ? [] : [
    { tone: "out", label: config.outLabel, list: strict(outEdges(network.edges, v)) },
    { tone: "in", label: config.inLabel, list: strict(inEdges(network.edges, v)) },
    { tone: "loop", label: config.loopLabel, list: filter(network.edges, { from: v, to: v }) },
  ];
  const lonely = v !== null && isEmpty(outEdges(network.edges, v)) && isEmpty(inEdges(network.edges, v));

  const choose = (id: string) => {
    setNetworkId(id);
    setPicked(null);
  };

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={grf.row()}>
        <span className={lab.label()}>{config.networksLabel}</span>
        {map(config.networks, (n) => (
          <button key={n.id} type="button" onClick={() => choose(n.id)} className={lab.toggle({ active: n.id === network.id, shape: "pill" })}>
            {n.label}
          </button>
        ))}
      </div>
      <p className={grf.note()}><RichMathText text={network.note} /></p>

      <GrfArchipelago3D harbors={islands} edges={network.edges} picked={v} hint={config.stageHint} onPick={(id) => setPicked(id === v ? null : id)} />

      <div className={grf.legend()}>
        <span><span className={grf.swatch({ tone: "out" })} /> {config.legendOut}</span>
        <span><span className={grf.swatch({ tone: "in" })} /> {config.legendIn}</span>
        <span><span className={grf.swatch({ tone: "loop" })} /> {config.legendLoop}</span>
      </div>
      <div className={grf.setBox()}>
        <MathTex tex={`${vertexSetTex(network.vertices)} \\qquad ${edgeSetTex(network.edges)}`} />
      </div>

      {v === null ? (
        <p className={grf.readout()}><RichMathText text={config.pickPrompt} /></p>
      ) : (
        <div className="space-y-2">
          <div className={lab.label()}>{v} · {harborName(harbors, v)}</div>
          <div className={grf.lanes()}>
            {map(groups, (g) => (
              <div key={g.tone} className={grf.laneBox({ tone: g.tone })}>
                <div className={lab.label({ size: "xs", caps: true })}>{g.label}</div>
                {isEmpty(g.list) ? <span className={lab.label({ size: "xs" })}>{config.noneLabel}</span> : <MathTex tex={pairListTex(g.list)} />}
              </div>
            ))}
          </div>
          {lonely && <p className={grf.gold()}><RichMathText text={fillTex(config.isolatedNote, { v })} /></p>}
        </div>
      )}
    </section>
  );
}
