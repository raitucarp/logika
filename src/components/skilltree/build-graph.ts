import { sumBy } from "lodash-es";
import { FORMAT_SEQUENCE, OPENLOGIC_PARTS, type SectionNode } from "@/data/catalog";
import { mergeGraphs, SECTOR_ACCENT_VARS, type TreeEdge } from "./types";
import { buildLiveSector } from "./build-live-sector";
import { buildLockedSector } from "./build-locked-sector";

const SECTOR_ANGLES = [-92, -32, 28, 88, 148, 208];

export function buildSkillTreeGraph(liveSections: SectionNode[], completedKeys: string[]) {
  const upcomingParts = OPENLOGIC_PARTS.slice(1, 13);

  const sectors = SECTOR_ANGLES.map((angle, sIdx) => {
    const accentVar = SECTOR_ACCENT_VARS[sIdx % SECTOR_ACCENT_VARS.length];
    const sec = liveSections[sIdx];
    const offset = (sIdx - liveSections.length) * 3;
    return sec
      ? buildLiveSector(sec, sIdx, angle, accentVar, completedKeys)
      : buildLockedSector(upcomingParts.slice(offset, offset + 3), sIdx, angle, accentVar);
  });

  /** Outer ring linking neighbouring gateways. */
  const ring: TreeEdge[] = SECTOR_ANGLES.map((_, i) => {
    const next = (i + 1) % SECTOR_ANGLES.length;
    return {
      id: `e-ring-${i}-${next}`,
      from: `gw-${i}`,
      to: `gw-${next}`,
      curveOffset: 24,
      lit: false,
      locked: i >= liveSections.length && next >= liveSections.length,
      accentVar: "var(--border-strong)",
    };
  });

  const { nodes, edges, halos } = mergeGraphs([...sectors, { edges: ring }]);
  const completedCount = sumBy(liveSections, (s) => completedKeys.filter((k) => k.startsWith(`${s.id}:`)).length);

  return {
    nodes,
    edges,
    halos,
    nodeMap: new Map(nodes.map((n) => [n.id, n])),
    totalLiveFormats: liveSections.length * FORMAT_SEQUENCE.length,
    completedCount,
  };
}
