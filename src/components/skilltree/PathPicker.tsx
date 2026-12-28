"use client";

import React from "react";
import { GiPathDistance } from "react-icons/gi";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { chip, flexBox, iconStyle } from "@/components/ui/recipes";
import { LEARNING_PATHS, membersOfEntry } from "@/lib/curriculum/graph";
import { UNDERSTOOD_LEVEL, entriesLevel, type MasteryLevel } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { filter, find, map } from "lodash-es";

const { paths: copy } = skilltreeCopy;
const CLASS_NAMES = {
  root: "space-y-2",
  label: "flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-muted",
  labelIcon: iconStyle({ tone: "gold" }),
  chips: flexBox({ wrap: true, align: "none", gap: "1.5" }),
  progress: "text-xs text-ink-muted",
} as const;

type ChapterLevels = Readonly<Record<string, MasteryLevel>>;
type LearningPath = (typeof LEARNING_PATHS)[number];

/** Chapters of a path already understood, a choice counting once. */
const understoodIn = (entries: readonly string[], levels: ChapterLevels) => {
  const isEntriesLevelAboveUnderstoodLevel = (entry: string) =>
    entriesLevel([membersOfEntry(entry)], levels) >= UNDERSTOOD_LEVEL;
  return filter(entries, isEntriesLevelAboveUnderstoodLevel).length;
};

interface ChosenPathProgressProps {
  readonly chosenPath?: LearningPath;
  readonly levels: ChapterLevels;
}

/** The chosen path's book and how far the learner is along it. */
function ChosenPathProgress({ chosenPath, levels }: ChosenPathProgressProps) {
  if (!chosenPath) return null;
  const { book, chapters } = chosenPath;
  const progressLine = `${understoodIn(chapters, levels)}/${chapters.length}`;
  return (
    <p className={CLASS_NAMES.progress}>
      {copy.bookPrefix} <em>{book}</em> · {progressLine} {copy.progressSuffix}
    </p>
  );
}

interface PathPickerProps {
  readonly value: string | null;
  readonly levels: Record<string, MasteryLevel>;
  readonly onChange: (id: string | null) => void;
}

interface PathChipProps {
  readonly name: string;
  readonly isChosen: boolean;
  readonly onChoose: () => void;
}

const PathChip = ({ name, isChosen, onChoose }: PathChipProps) => (
  <button type={BUTTON_TYPE} className={chip({ active: isChosen })} aria-pressed={isChosen} onClick={onChoose}>
    {name}
  </button>
);

type WrapperProps = React.PropsWithChildren;

const PickerStack = ({ children }: WrapperProps) => <div className={CLASS_NAMES.root}>{children}</div>;

const PickerLabel = () => (
  <div className={CLASS_NAMES.label}>
    <GiPathDistance className={CLASS_NAMES.labelIcon} /> {copy.label}
  </div>
);

const ChipRow = ({ children }: WrapperProps) => <div className={CLASS_NAMES.chips}>{children}</div>;

/** The seven textbook paths of OpenLogic, as filters that light their chapters on the tree. */
export function PathPicker({ value, levels, onChange }: PathPickerProps) {
  const isChosenPath = ({ id }: LearningPath) => id === value;
  const chosenPath = find(LEARNING_PATHS, isChosenPath);
  const chooseFree = () => onChange(null);
  const isFree = value === null;
  const renderPathChip = ({ id, name }: LearningPath) => {
    const handleChoose = () => onChange(id);
    const isChosen = value === id;
    return <PathChip key={id} name={name} isChosen={isChosen} onChoose={handleChoose} />;
  };
  const pathChips = map(LEARNING_PATHS, renderPathChip);
  return (
    <PickerStack>
      <PickerLabel />
      <ChipRow>
        <PathChip name={copy.free} isChosen={isFree} onChoose={chooseFree} />
        {pathChips}
      </ChipRow>
      <ChosenPathProgress chosenPath={chosenPath} levels={levels} />
    </PickerStack>
  );
}
