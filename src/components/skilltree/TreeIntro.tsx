"use client";

import React from "react";
import { GiOakLeaf } from "react-icons/gi";
import { replace } from "lodash-es";
import { heading, text } from "@/components/ui/recipes";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { everySkillOf, ownedCountOf } from "@/lib/skills/skill-tree";
import type { SkillTreeModel } from "./useSkillTree";
import { curriculumTree as curriculumTreeStyles } from "./CurriculumTree.styles";

const { view } = skilltreeCopy;
const OWNED_SLOT = "{owned}";
const TOTAL_SLOT = "{total}";
const CLASS_NAMES = {
  titleIcon: "h-5 w-5 text-primary",
  title: heading({ level: "2xl" }),
  lead: text({ size: "md", tone: "ink" }),
  owned: text({ size: "sm", tone: "gold", weight: "semibold" }),
  guide: text({ size: "sm", tone: "muted" }),
} as const;

interface TreeIntroProps {
  readonly skills: SkillTreeModel;
}

/** How many abilities are already the reader's; nothing until the skill files have arrived. */
function OwnedLine({ skills: { chapters, ownership } }: TreeIntroProps) {
  if (!chapters) return null;
  const { owned, total } = ownedCountOf(everySkillOf(chapters), ownership);
  const ownedText = replace(replace(view.ownedLine, OWNED_SLOT, String(owned)), TOTAL_SLOT, String(total));
  return <p className={CLASS_NAMES.owned}>{ownedText}</p>;
}

/** The title with its leaf. */
const IntroTitle = () => (
  <div className={curriculumTreeStyles.titleRow()}>
    <GiOakLeaf className={CLASS_NAMES.titleIcon} />
    <h2 className={CLASS_NAMES.title}>{view.heading}</h2>
  </div>
);

/** The opening sentence: what the reader will be able to do. */
const IntroLead = () => <p className={CLASS_NAMES.lead}>{view.lead}</p>;

/** How to read the lines, and when an ability becomes the reader's: quieter than the opening sentence. */
const ReadingGuide = () => (
  <div className={curriculumTreeStyles.guide()}>
    <p className={CLASS_NAMES.guide}>{view.subtitle}</p>
    <p className={CLASS_NAMES.guide}>{view.ownershipRule}</p>
  </div>
);

type IntroBoxProps = React.PropsWithChildren;

const IntroBox = ({ children }: IntroBoxProps) => <div className={curriculumTreeStyles.intro()}>{children}</div>;

/** The tree's opening: what the reader will be able to do, how much is already theirs, then how to read the tree. */
export function TreeIntro({ skills }: TreeIntroProps) {
  return (
    <IntroBox>
      <IntroTitle />
      <IntroLead />
      <OwnedLine skills={skills} />
      <ReadingGuide />
    </IntroBox>
  );
}
