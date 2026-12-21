"use client";

import React, { useMemo } from "react";
import { map } from "lodash-es";
import { GROUP_ROLE, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { skillStanding, type OwnershipById } from "@/lib/skills/skill-tree";
import type { SkillChapter } from "@/lib/skills/skill-types";
import { FIELD_WIDTH, placeChapter, type PlacedSkill, type SkillLink } from "./skill-placement";
import { SkillNodeButton } from "./SkillNodeButton";
import { skillConstellation as styles } from "./SkillConstellation.styles";

const { skills: copy } = skilltreeCopy;
/** Lines keep their width however the field stretches. */
const LINK_LINE = { vectorEffect: "non-scaling-stroke", strokeLinecap: "round" } as const;
const LINK_LOOK = {
  owned: { stroke: "var(--accent-gold)", strokeWidth: 2.5, strokeOpacity: 0.9 },
  open: { stroke: "currentColor", strokeWidth: 1.5, strokeOpacity: 0.45 },
  alternative: { strokeDasharray: "4 4" },
  solid: { strokeDasharray: "none" },
} as const;
const FIELD_ASPECT = "none";

interface LinkLineProps {
  readonly link: SkillLink;
  readonly ownership: OwnershipById;
}

/** A requirement between two skills of the chapter: gold once both are owned, dashed for an alternative. */
function LinkLine({ link, ownership }: LinkLineProps) {
  const { from, to, isAlternative } = link;
  const isOwnedPath = ownership[from.skill.id] === "dimiliki" && ownership[to.skill.id] === "dimiliki";
  const look = isOwnedPath ? LINK_LOOK.owned : LINK_LOOK.open;
  const dash = isAlternative ? LINK_LOOK.alternative : LINK_LOOK.solid;
  return <line {...LINK_LINE} {...look} {...dash} x1={from.x} y1={from.y} x2={to.x} y2={to.y} />;
}

interface SkillConstellationProps {
  readonly chapter: SkillChapter;
  readonly ownership: OwnershipById;
  readonly selectedSkillId: string;
  readonly onSelectSkill: (skillId: string) => void;
}

type FieldProps = React.PropsWithChildren<{ readonly fieldStyle: React.CSSProperties }>;

const ConstellationField = ({ fieldStyle, children }: FieldProps) => (
  <div role={GROUP_ROLE} aria-label={copy.graphAria} className={styles.field()} style={fieldStyle}>
    {children}
  </div>
);

type EdgeLayerProps = React.PropsWithChildren<{ readonly viewBox: string }>;

/** The lines between skills, drawn under the buttons. */
const EdgeLayer = ({ viewBox, children }: EdgeLayerProps) => (
  <svg
    viewBox={viewBox}
    preserveAspectRatio={FIELD_ASPECT}
    className={styles.edges()}
    aria-hidden={IS_HIDDEN_FROM_READERS}
  >
    {children}
  </svg>
);

/** The chapter's skills as a small passive tree: entrances on top, branches and merges, the peak below. */
export function SkillConstellation({ chapter, ownership, selectedSkillId, onSelectSkill }: SkillConstellationProps) {
  const { placed, links, height } = useMemo(() => placeChapter(chapter), [chapter]);
  const fieldStyle = { height };
  const viewBox = `0 0 ${FIELD_WIDTH} ${height}`;
  const renderLink = (link: SkillLink) => <LinkLine key={link.key} link={link} ownership={ownership} />;
  const renderNode = ({ skill, x, y }: PlacedSkill) => (
    <SkillNodeButton
      key={skill.id}
      skill={skill}
      standing={skillStanding(skill, ownership)}
      x={x}
      y={y}
      isSelected={skill.id === selectedSkillId}
      onSelect={onSelectSkill}
    />
  );
  const linkLines = map(links, renderLink);
  const nodeButtons = map(placed, renderNode);
  return (
    <ConstellationField fieldStyle={fieldStyle}>
      <EdgeLayer viewBox={viewBox}>{linkLines}</EdgeLayer>
      {nodeButtons}
    </ConstellationField>
  );
}
