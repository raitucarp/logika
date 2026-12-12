import type { PartNode } from "@/data/catalog";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { mergeGraphs, polar, type TreeEdge, type TreeGraph, type TreeNode } from "./types";

const c = skilltreeCopy.lockedSector;
const BRANCH_OFFSETS = [-20, 0, 20];
const LEAF_OFFSETS = [-6, 0, 6];

type LockedNodeInput = Pick<TreeNode, "id" | "title" | "subtitle" | "description"> & { pos: { x: number; y: number } };

export function buildLockedSector(partSlice: PartNode[], sIdx: number, baseAngle: number, accentVar: string): TreeGraph {
  const node = ({ id, pos, title, subtitle, description }: LockedNodeInput): TreeNode => ({
    id, x: pos.x, y: pos.y, tier: "locked", title, subtitle, description, completed: false, unlocked: false, accentVar,
  });
  const edge = (from: string, to: string, curveOffset: number): TreeEdge => ({
    id: `e-${from}-${to}`, from, to, curveOffset, lit: false, locked: true, accentVar,
  });

  const lead = partSlice[0];
  const gwId = `gw-${sIdx}`;
  const ksId = `locked-ks-${sIdx}`;
  const trunk: Partial<TreeGraph> = {
    nodes: [
      node({
        id: gwId,
        pos: polar(138, baseAngle),
        title: lead ? `${c.gatewayPrefix} ${lead.realmName}` : c.fogTitle,
        subtitle: c.gatewaySubtitle,
        description: lead ? `${lead.title} ${c.gatewayDescriptionSuffix}` : c.gatewayFallbackDescription,
      }),
      node({
        id: ksId,
        pos: polar(325, baseAngle),
        title: lead ? lead.title : c.keystoneFallbackTitle,
        subtitle: c.keystoneSubtitle,
        description: lead?.description ?? c.keystoneFallbackDescription,
      }),
    ],
    edges: [edge(gwId, ksId, 14)],
  };

  const branch = (offset: number, pIdx: number): Partial<TreeGraph> => {
    const pPart = partSlice[pIdx];
    const pId = `locked-not-${sIdx}-${pIdx}`;
    const leaves = LEAF_OFFSETS.map((subOff, kIdx) => ({
      subOff,
      id: `locked-sm-${sIdx}-${pIdx}-${kIdx}`,
      pos: polar(542 + (kIdx === 1 ? 26 : 0), baseAngle + offset + subOff),
      title: pPart ? `${pPart.title} · ${c.nodePrefix} ${kIdx + 1}` : c.nodeFallbackTitle,
    }));
    return {
      nodes: [
        node({
          id: pId,
          pos: polar(448, baseAngle + offset),
          title: pPart ? pPart.title : c.branchFallbackTitle,
          subtitle: pPart ? pPart.realmName : c.branchFallbackSubtitle,
          description: pPart?.description ?? c.branchFallbackDescription,
        }),
        ...leaves.map((leaf) => node({ ...leaf, subtitle: c.nodeSubtitle, description: c.nodeDescription })),
      ],
      edges: [
        edge(ksId, pId, Math.sign(offset) * 18),
        ...leaves.map((leaf) => edge(pId, leaf.id, leaf.subOff * 1.5)),
      ],
    };
  };

  return mergeGraphs([trunk, ...BRANCH_OFFSETS.map(branch)]);
}
