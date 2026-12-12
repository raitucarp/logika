import { FORMAT_SEQUENCE, getSectionUrl, type FormatSlug, type SectionNode } from "@/data/catalog";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { PATHWAY_GROUPS, polar, type TreeEdge, type TreeHalo, type TreeNode } from "./types";

const c = skilltreeCopy.liveSector;

export function appendLiveSector(
  sec: SectionNode,
  sIdx: number,
  baseAngle: number,
  accentVar: string,
  completedKeys: string[],
  nodes: TreeNode[],
  edges: TreeEdge[],
  halos: TreeHalo[]
) {
  const formatMap = new Map(FORMAT_SEQUENCE.map((f) => [f.slug, f]));
  const secDone = completedKeys.filter((k) => k.startsWith(`${sec.id}:`)).length;
  const gwPos = polar(138, baseAngle);
  const gwId = `gw-${sIdx}`;

  nodes.push({
    id: gwId,
    x: gwPos.x,
    y: gwPos.y,
    tier: "gateway",
    title: `${c.gatewayPrefix} ${sIdx + 1}: ${sec.shortTitle}`,
    subtitle: sec.questName,
    description: `${secDone} ${c.progressConnector} ${FORMAT_SEQUENCE.length} ${c.progressSuffix}`,
    href: getSectionUrl(sec),
    completed: secDone > 0,
    unlocked: true,
    accentVar,
  });

  const midPos = polar(228, baseAngle + (sIdx % 2 === 0 ? -4 : 4));
  const midId = `mid-${sec.id}`;
  nodes.push({
    id: midId,
    x: midPos.x,
    y: midPos.y,
    tier: "small",
    title: `${c.pathPrefix} ${sec.shortTitle}`,
    subtitle: c.pathSubtitle,
    description: c.pathDescription,
    href: getSectionUrl(sec),
    completed: secDone > 0,
    unlocked: true,
    accentVar,
  });
  edges.push({ id: `e-${gwId}-${midId}`, from: gwId, to: midId, curveOffset: sIdx % 2 === 0 ? 16 : -16, lit: secDone > 0, locked: false, accentVar });

  const ksPos = polar(335, baseAngle);
  const ksId = `ks-${sec.id}`;
  halos.push({ x: ksPos.x, y: ksPos.y, r: 155, accentVar });
  nodes.push({
    id: ksId,
    x: ksPos.x,
    y: ksPos.y,
    tier: "keystone",
    title: sec.title,
    subtitle: `${sec.questName} · ${secDone}/${FORMAT_SEQUENCE.length} ${c.keystoneDoneSuffix}`,
    description: sec.summary,
    xp: sec.estimatedTotalXp,
    href: getSectionUrl(sec),
    completed: secDone >= FORMAT_SEQUENCE.length,
    unlocked: true,
    accentVar,
  });
  edges.push({ id: `e-${midId}-${ksId}`, from: midId, to: ksId, curveOffset: sIdx % 2 === 0 ? -14 : 14, lit: secDone > 0, locked: false, accentVar });

  const groupOffsets = [-24, -8, 8, 24];
  PATHWAY_GROUPS.forEach((grp, gIdx) => {
    const gAngle = baseAngle + groupOffsets[gIdx];
    const notablePos = polar(gIdx === 1 || gIdx === 2 ? 452 : 436, gAngle);
    const notableId = `not-${sec.id}-${grp.key}`;
    const grpDone = grp.slugs.filter((s) => completedKeys.includes(`${sec.id}:${s}`)).length;

    nodes.push({
      id: notableId,
      x: notablePos.x,
      y: notablePos.y,
      tier: "notable",
      title: `${grp.shortLabel} · ${sec.shortTitle}`,
      subtitle: `${grpDone}/${grp.slugs.length} ${c.notableDoneSuffix}`,
      description: `${c.notableDescriptionPrefix} ${grp.shortLabel.toLowerCase()} ${c.notableDescriptionTopic} ${sec.title}.`,
      href: getSectionUrl(sec, grp.slugs[0] as FormatSlug),
      completed: grpDone === grp.slugs.length,
      unlocked: true,
      accentVar,
    });
    edges.push({ id: `e-${ksId}-${notableId}`, from: ksId, to: notableId, curveOffset: gIdx < 2 ? -22 : 22, lit: grpDone > 0, locked: false, accentVar });

    const subAngles = [-5.8, -1.9, 1.9, 5.8];
    const subRadii = [536, 582, 582, 536];
    let prevId: string | null = null;

    grp.slugs.forEach((slug, fIdx) => {
      const fmt = formatMap.get(slug as FormatSlug)!;
      const fPos = polar(subRadii[fIdx], gAngle + subAngles[fIdx]);
      const fId = `fmt-${sec.id}-${fmt.slug}`;
      const isDone = completedKeys.includes(`${sec.id}:${fmt.slug}`);
      nodes.push({
        id: fId,
        x: fPos.x,
        y: fPos.y,
        tier: "small",
        title: `${String(fmt.index).padStart(2, "0")}. ${fmt.title}`,
        subtitle: `${sec.title} · +${fmt.xp} ${c.pointsUnit}`,
        description: fmt.description,
        xp: fmt.xp,
        href: getSectionUrl(sec, fmt.slug),
        completed: isDone,
        unlocked: true,
        accentVar,
      });
      if (fIdx === 0 || fIdx === 3) {
        edges.push({ id: `e-${notableId}-${fId}`, from: notableId, to: fId, curveOffset: fIdx === 0 ? -15 : 15, lit: isDone, locked: false, accentVar });
      }
      if (prevId) {
        const prevDone = completedKeys.includes(`${sec.id}:${grp.slugs[fIdx - 1]}`);
        edges.push({ id: `e-${prevId}-${fId}`, from: prevId, to: fId, curveOffset: 10, lit: isDone && prevDone, locked: false, accentVar });
      }
      prevId = fId;
    });
  });
}
