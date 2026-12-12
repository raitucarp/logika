import { compact, flatMap } from "lodash-es";
import { FORMAT_SEQUENCE, getSectionUrl, type FormatSlug, type SectionNode } from "@/data/catalog";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { mergeGraphs, PATHWAY_GROUPS, polar, type TreeEdge, type TreeGraph, type TreeNode } from "./types";

const c = skilltreeCopy.liveSector;
const GROUP_OFFSETS = [-24, -8, 8, 24];
/** Leaf fan per pathway size: angles (deg) and radii, keyed by how many formats the group holds. */
const LEAF_FANS: Record<number, { angles: number[]; radii: number[] }> = {
  4: { angles: [-5.8, -1.9, 1.9, 5.8], radii: [536, 582, 582, 536] },
  5: { angles: [-7.4, -3.7, 0, 3.7, 7.4], radii: [530, 568, 604, 568, 530] },
};
const FORMAT_BY_SLUG = new Map(FORMAT_SEQUENCE.map((f) => [f.slug, f]));

export function buildLiveSector(
  sec: SectionNode,
  sIdx: number,
  baseAngle: number,
  accentVar: string,
  completedKeys: string[]
): TreeGraph {
  const done = (slug: string) => completedKeys.includes(`${sec.id}:${slug}`);
  const secDone = completedKeys.filter((k) => k.startsWith(`${sec.id}:`)).length;
  const at = (r: number, angle: number) => polar(r, angle);
  const node = (n: Omit<TreeNode, "x" | "y" | "unlocked" | "accentVar">, pos: { x: number; y: number }): TreeNode => ({
    ...n, x: pos.x, y: pos.y, unlocked: true, accentVar,
  });
  const edge = (from: string, to: string, curveOffset: number, lit: boolean): TreeEdge => ({
    id: `e-${from}-${to}`, from, to, curveOffset, lit, locked: false, accentVar,
  });
  const flip = (even: number) => (sIdx % 2 === 0 ? even : -even);

  const gwId = `gw-${sIdx}`;
  const midId = `mid-${sec.id}`;
  const ksId = `ks-${sec.id}`;
  const ksPos = at(335, baseAngle);
  const trunk: Partial<TreeGraph> = {
    halos: [{ x: ksPos.x, y: ksPos.y, r: 155, accentVar }],
    nodes: [
      node({
        id: gwId, tier: "gateway", title: `${c.gatewayPrefix} ${sIdx + 1}: ${sec.shortTitle}`, subtitle: sec.questName,
        description: `${secDone} ${c.progressConnector} ${FORMAT_SEQUENCE.length} ${c.progressSuffix}`,
        href: getSectionUrl(sec), completed: secDone > 0,
      }, at(138, baseAngle)),
      node({
        id: midId, tier: "small", title: `${c.pathPrefix} ${sec.shortTitle}`, subtitle: c.pathSubtitle,
        description: c.pathDescription, href: getSectionUrl(sec), completed: secDone > 0,
      }, at(228, baseAngle + flip(-4))),
      node({
        id: ksId, tier: "keystone", title: sec.title,
        subtitle: `${sec.questName} · ${secDone}/${FORMAT_SEQUENCE.length} ${c.keystoneDoneSuffix}`,
        description: sec.summary, xp: sec.estimatedTotalXp, href: getSectionUrl(sec),
        completed: secDone >= FORMAT_SEQUENCE.length,
      }, ksPos),
    ],
    edges: [edge(gwId, midId, flip(16), secDone > 0), edge(midId, ksId, flip(-14), secDone > 0)],
  };

  const group = (grp: (typeof PATHWAY_GROUPS)[number], gIdx: number): Partial<TreeGraph> => {
    const gAngle = baseAngle + GROUP_OFFSETS[gIdx];
    const notableId = `not-${sec.id}-${grp.key}`;
    const grpDone = grp.slugs.filter(done).length;
    const fan = LEAF_FANS[grp.slugs.length];
    const leaves = grp.slugs.map((slug, fIdx) => {
      const fmt = FORMAT_BY_SLUG.get(slug as FormatSlug)!;
      return { fmt, fIdx, id: `fmt-${sec.id}-${fmt.slug}`, isDone: done(fmt.slug), pos: at(fan.radii[fIdx], gAngle + fan.angles[fIdx]) };
    });
    return {
      nodes: [
        node({
          id: notableId, tier: "notable", title: `${grp.shortLabel} · ${sec.shortTitle}`,
          subtitle: `${grpDone}/${grp.slugs.length} ${c.notableDoneSuffix}`,
          description: `${c.notableDescriptionPrefix} ${grp.shortLabel.toLowerCase()} ${c.notableDescriptionTopic} ${sec.title}.`,
          href: getSectionUrl(sec, grp.slugs[0] as FormatSlug), completed: grpDone === grp.slugs.length,
        }, at(gIdx === 1 || gIdx === 2 ? 452 : 436, gAngle)),
        ...leaves.map(({ fmt, id, isDone, pos }) =>
          node({
            id, tier: "small", title: `${String(fmt.index).padStart(2, "0")}. ${fmt.title}`,
            subtitle: `${sec.title} · +${fmt.xp} ${c.pointsUnit}`, description: fmt.description, xp: fmt.xp,
            href: getSectionUrl(sec, fmt.slug), completed: isDone,
          }, pos)
        ),
      ],
      edges: [
        edge(ksId, notableId, gIdx < 2 ? -22 : 22, grpDone > 0),
        ...flatMap(leaves, ({ fIdx, id, isDone }) => {
          const prev = leaves[fIdx - 1];
          return compact([
            (fIdx === 0 || fIdx === 3) && edge(notableId, id, fIdx === 0 ? -15 : 15, isDone),
            prev && edge(prev.id, id, 10, isDone && prev.isDone),
          ]);
        }),
      ],
    };
  };

  return mergeGraphs([trunk, ...PATHWAY_GROUPS.map(group)]);
}
