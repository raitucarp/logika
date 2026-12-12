import { FORMAT_SEQUENCE, OPENLOGIC_PARTS, type SectionNode } from "@/data/catalog";
import { SECTOR_ACCENT_VARS, type TreeEdge, type TreeHalo, type TreeNode } from "./types";
import { appendLiveSector } from "./build-live-sector";
import { appendLockedSector } from "./build-locked-sector";

export function buildSkillTreeGraph(liveSections: SectionNode[], completedKeys: string[]) {
  const nodes: TreeNode[] = [];
  const edges: TreeEdge[] = [];
  const halos: TreeHalo[] = [];
  const sectorAngles = [-92, -32, 28, 88, 148, 208];
  const upcomingParts = OPENLOGIC_PARTS.slice(1, 13);

  sectorAngles.forEach((angle, sIdx) => {
    const accentVar = SECTOR_ACCENT_VARS[sIdx % SECTOR_ACCENT_VARS.length];
    const sec = liveSections[sIdx];
    if (sec) {
      appendLiveSector(sec, sIdx, angle, accentVar, completedKeys, nodes, edges, halos);
    } else {
      const offset = (sIdx - liveSections.length) * 3;
      appendLockedSector(upcomingParts.slice(offset, offset + 3), sIdx, angle, accentVar, nodes, edges);
    }
  });

  for (let i = 0; i < sectorAngles.length; i++) {
    const next = (i + 1) % sectorAngles.length;
    edges.push({
      id: `e-ring-${i}-${next}`,
      from: `gw-${i}`,
      to: `gw-${next}`,
      curveOffset: 24,
      lit: false,
      locked: i >= liveSections.length && next >= liveSections.length,
      accentVar: "var(--border-strong)",
    });
  }

  const completedCount = liveSections.reduce(
    (acc, s) => acc + completedKeys.filter((k) => k.startsWith(`${s.id}:`)).length,
    0
  );

  return {
    nodes,
    edges,
    halos,
    nodeMap: new Map(nodes.map((n) => [n.id, n])),
    totalLiveFormats: liveSections.length * FORMAT_SEQUENCE.length,
    completedCount,
  };
}
