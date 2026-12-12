import type { PartNode } from "@/data/catalog";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { polar, type TreeEdge, type TreeNode } from "./types";

const c = skilltreeCopy.lockedSector;

export function appendLockedSector(
  partSlice: PartNode[],
  sIdx: number,
  baseAngle: number,
  accentVar: string,
  nodes: TreeNode[],
  edges: TreeEdge[]
) {
  const lead = partSlice[0];
  const gwPos = polar(138, baseAngle);
  const gwId = `gw-${sIdx}`;
  nodes.push({
    id: gwId,
    x: gwPos.x,
    y: gwPos.y,
    tier: "locked",
    title: lead ? `${c.gatewayPrefix} ${lead.realmName}` : c.fogTitle,
    subtitle: c.gatewaySubtitle,
    description: lead ? `${lead.title} ${c.gatewayDescriptionSuffix}` : c.gatewayFallbackDescription,
    completed: false,
    unlocked: false,
    accentVar,
  });

  const ksPos = polar(325, baseAngle);
  const ksId = `locked-ks-${sIdx}`;
  nodes.push({
    id: ksId,
    x: ksPos.x,
    y: ksPos.y,
    tier: "locked",
    title: lead ? lead.title : c.keystoneFallbackTitle,
    subtitle: c.keystoneSubtitle,
    description: lead?.description ?? c.keystoneFallbackDescription,
    completed: false,
    unlocked: false,
    accentVar,
  });
  edges.push({ id: `e-${gwId}-${ksId}`, from: gwId, to: ksId, curveOffset: 14, lit: false, locked: true, accentVar });

  [-20, 0, 20].forEach((offset, pIdx) => {
    const pPart = partSlice[pIdx];
    const pPos = polar(448, baseAngle + offset);
    const pId = `locked-not-${sIdx}-${pIdx}`;
    nodes.push({
      id: pId,
      x: pPos.x,
      y: pPos.y,
      tier: "locked",
      title: pPart ? pPart.title : c.branchFallbackTitle,
      subtitle: pPart ? pPart.realmName : c.branchFallbackSubtitle,
      description: pPart?.description ?? c.branchFallbackDescription,
      completed: false,
      unlocked: false,
      accentVar,
    });
    edges.push({ id: `e-${ksId}-${pId}`, from: ksId, to: pId, curveOffset: offset === 0 ? 0 : offset < 0 ? -18 : 18, lit: false, locked: true, accentVar });

    [-6, 0, 6].forEach((subOff, kIdx) => {
      const spPos = polar(542 + (kIdx === 1 ? 26 : 0), baseAngle + offset + subOff);
      const spId = `locked-sm-${sIdx}-${pIdx}-${kIdx}`;
      nodes.push({
        id: spId,
        x: spPos.x,
        y: spPos.y,
        tier: "locked",
        title: pPart ? `${pPart.title} · ${c.nodePrefix} ${kIdx + 1}` : c.nodeFallbackTitle,
        subtitle: c.nodeSubtitle,
        description: c.nodeDescription,
        completed: false,
        unlocked: false,
        accentVar,
      });
      edges.push({ id: `e-${pId}-${spId}`, from: pId, to: spId, curveOffset: subOff * 1.5, lit: false, locked: true, accentVar });
    });
  });
}
