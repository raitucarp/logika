"use client";

import React from "react";
import { GiCrown, GiSparkles } from "react-icons/gi";
import { constant } from "lodash-es";
import { match } from "ts-pattern";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import skilltreeCopy from "@/data/copy/skilltree.json";
import type { Skill, SkillKind, SkillStanding } from "@/lib/skills/skill-types";
import { skillConstellation as styles } from "./SkillConstellation.styles";

const { skills: copy } = skilltreeCopy;

interface KindIconProps {
  readonly kind: SkillKind;
}

/** A crown for the peak, a spark for a notable, nothing for a small passive. */
function KindIcon({ kind }: KindIconProps) {
  const iconClassName = styles.nodeIcon({ kind });
  const drawCrown = () => <GiCrown className={iconClassName} />;
  const drawSpark = () => <GiSparkles className={iconClassName} />;
  return match(kind).with("puncak", drawCrown).with("utama", drawSpark).with("kecil", constant(null)).exhaustive();
}

interface SkillNodeButtonProps {
  readonly skill: Skill;
  readonly standing: SkillStanding;
  /** Percent of the field width. */
  readonly x: number;
  /** Pixels from the top of the field. */
  readonly y: number;
  readonly isSelected: boolean;
  readonly onSelect: (skillId: string) => void;
}

/** One skill on the chapter's tree, sized by its kind and coloured by where the reader stands. */
function NodeButtonView({ skill, standing, x, y, isSelected, onSelect }: SkillNodeButtonProps) {
  const { id, name, kind } = skill;
  const handleSelect = () => onSelect(id);
  const position = { left: `${x}%`, top: y };
  const accessibleName = `${name}, ${copy.kind[kind]}, ${copy.standing[standing]}`;
  const nodeClassName = styles.node({ kind, standing, selected: isSelected });
  return (
    <button
      type={BUTTON_TYPE}
      title={name}
      aria-label={accessibleName}
      aria-pressed={isSelected}
      className={nodeClassName}
      style={position}
      onClick={handleSelect}
    >
      <KindIcon kind={kind} />
    </button>
  );
}

/** A skill on the constellation: its kind's icon, lit by how far the learner has it. */
export const SkillNodeButton = (props: SkillNodeButtonProps) => <NodeButtonView {...props} />;
