"use client";

import React from "react";
import { fromPairs, indexOf, map, split } from "lodash-es";
import { TONE_HEX, grow } from "./prop-scene-kit";
import { GrfSceneGraph } from "./grf-scene-graph";

export interface GrfSceneProps {
  frame: number;
  t: Record<string, string>;
}

const VIEW = "0 0 880 330";
const idsOf = (t: Record<string, string>) => split(t.harbors ?? "", ",");
/** The example edges, written "1>1,1>2,…" in the stage labels. */
const edgesOf = (t: Record<string, string>) => map(split(t.edges ?? "", ","), (e) => split(e, ">") as [string, string]);
const drawAt = (i: number) => [25 + i * 15, 38 + i * 15] as const;

/** Babak 1: harbours appear (V), lanes are drawn one by one while E fills with the same pairs. */
export function DotsAndArrowsScene({ frame, t }: GrfSceneProps) {
  const ids = idsOf(t);
  const edges = edgesOf(t);
  const nodeOpacity = fromPairs(map(ids, (id, i) => [id, grow(frame, i * 5, i * 5 + 10)]));
  const arrows = map(edges, ([x, y], i) => ({ x, y, p: grow(frame, ...drawAt(i)), tone: "teal" as const }));
  return (
    <svg viewBox={VIEW} style={{ width: "100%", height: "100%" }}>
      <GrfSceneGraph uid="grf-dots" ids={ids} arrows={arrows} x={60} y={36} width={300} title={t.mapTitle} nodeOpacity={nodeOpacity} />
      <g fontSize="26" fill="#F6F0E4">
        <text x={440} y={90} opacity={grow(frame, 8, 20)}>{t.vertexLine}</text>
        <text x={440} y={150} opacity={grow(frame, 20, 26)}>{t.edgeOpen}</text>
        {map(edges, ([x, y], i) => (
          <text key={`${x}-${y}`} x={525 + (i % 2) * 125} y={150 + Math.floor(i / 2) * 44} fill={TONE_HEX.teal} opacity={grow(frame, drawAt(i)[1] - 4, drawAt(i)[1] + 4)}>
            {`⟨${x}, ${y}⟩`}
          </text>
        ))}
        <text x={760} y={150 + Math.floor((edges.length - 1) / 2) * 44} opacity={grow(frame, drawAt(edges.length - 1)[1], drawAt(edges.length - 1)[1] + 6)}>{t.edgeClose}</text>
        <text x={440} y={290} fontSize="20" fill={TONE_HEX.gold} opacity={grow(frame, 92, 104)}>{t.iffLine}</text>
      </g>
    </svg>
  );
}

/** Babak 2: the same E as cells of V × V on the left and as arrows on the right; each cell lights its arrow. */
export function GridAndGraphScene({ frame, t }: GrfSceneProps) {
  const ids = idsOf(t);
  const edges = edgesOf(t);
  const cell = 48;
  const ox = 120;
  const oy = 70;
  const litAt = (x: string, y: string) => {
    const i = indexOf(map(edges, (e) => `${e[0]}>${e[1]}`), `${x}>${y}`);
    return i < 0 ? 0 : grow(frame, ...drawAt(i));
  };
  return (
    <svg viewBox={VIEW} style={{ width: "100%", height: "100%" }}>
      <text x={ox + cell * 2} y={oy - 40} textAnchor="middle" fill="#EBC163" fontSize="19" fontWeight="bold">{t.gridTitle}</text>
      {map(ids, (id, k) => (
        <g key={`h-${id}`} fill="#49B6C6" fontSize="18" fontWeight="bold" textAnchor="middle">
          <text x={ox + k * cell + cell / 2} y={oy - 10}>{id}</text>
          <text x={ox - 18} y={oy + k * cell + cell / 2 + 6}>{id}</text>
        </g>
      ))}
      {map(ids, (x, r) =>
        map(ids, (y, c) => {
          const lit = litAt(x, y);
          return (
            <g key={`${x}-${y}`}>
              <rect x={ox + c * cell + 2} y={oy + r * cell + 2} width={cell - 4} height={cell - 4} rx={8} fill="#13202e" stroke={r === c ? "rgba(235,193,99,0.6)" : "rgba(148,163,184,0.3)"} strokeWidth="1.5" />
              <rect x={ox + c * cell + 2} y={oy + r * cell + 2} width={cell - 4} height={cell - 4} rx={8} fill={TONE_HEX.coral} opacity={lit * 0.9} />
            </g>
          );
        })
      )}
      <text x={455} y={180} textAnchor="middle" fill={TONE_HEX.gold} fontSize="40" opacity={grow(frame, 10, 24)}>⇄</text>
      <GrfSceneGraph
        uid="grf-grid"
        ids={ids}
        arrows={map(edges, ([x, y], i) => ({ x, y, p: grow(frame, ...drawAt(i)), tone: "coral" as const }))}
        x={540}
        y={40}
        width={290}
        title={t.graphTitle}
      />
    </svg>
  );
}

/** Babak 3: one E, two vertex sets: harbour 4 stands alone in ⟨V, E⟩ and is absent from ⟨V′, E⟩. */
export function VertexSetScene({ frame, t }: GrfSceneProps) {
  const ids = idsOf(t);
  const lone = ids[ids.length - 1];
  const arrows = map(edgesOf(t), ([x, y]) => ({ x, y, p: 1 }));
  const pulse = 0.55 + 0.45 * Math.sin(frame / 5);
  return (
    <svg viewBox={VIEW} style={{ width: "100%", height: "100%" }}>
      <GrfSceneGraph uid="grf-v" ids={ids} arrows={arrows} x={70} y={30} width={280} title={t.leftTitle} halo={{ id: lone, opacity: grow(frame, 10, 22) * pulse, tag: t.isolatedTag }} />
      <GrfSceneGraph uid="grf-v2" ids={ids} arrows={arrows} x={530} y={30} width={280} title={t.rightTitle} nodeOpacity={{ [lone]: 1 - grow(frame, 24, 50) }} />
      <g opacity={grow(frame, 70, 82)} transform="translate(440, 312)">
        <rect x={-190} y={-20} width={380} height={34} rx={17} fill="rgba(15,23,42,0.85)" stroke={TONE_HEX.gold} strokeWidth="2" />
        <text y={4} textAnchor="middle" fill={TONE_HEX.gold} fontSize="16" fontWeight="bold">{t.stamp}</text>
      </g>
    </svg>
  );
}
