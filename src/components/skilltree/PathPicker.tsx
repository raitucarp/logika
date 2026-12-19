"use client";

import React from "react";
import { GiPathDistance } from "react-icons/gi";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { chip } from "@/components/ui/recipes";
import { LEARNING_PATHS, membersOfEntry } from "@/lib/curriculum/graph";
import { UNDERSTOOD_LEVEL, entriesLevel, type MasteryLevel } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";

const { paths: t } = skilltreeCopy;
const CLASS_NAMES = {
  root: "space-y-2",
  label: "flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-muted",
  labelIcon: "h-4 w-4 text-gold",
  chips: "flex flex-wrap gap-1.5",
  progress: "text-xs text-ink-muted",
} as const;

type ChapterLevels = Readonly<Record<string, MasteryLevel>>;
type LearningPath = (typeof LEARNING_PATHS)[number];

/** Chapters of a path already understood, a choice counting once. */
const understoodIn = (entries: readonly string[], levels: ChapterLevels) =>
  entries.filter((entry) => entriesLevel([membersOfEntry(entry)], levels) >= UNDERSTOOD_LEVEL).length;

/** The chosen path's book and how far the learner is along it. */
function ChosenPathProgress({ chosenPath, levels }: { readonly chosenPath?: LearningPath; readonly levels: ChapterLevels }) {
  if (!chosenPath) return null;
  const { book, chapters } = chosenPath;
  const progressLine = `${understoodIn(chapters, levels)}/${chapters.length}`;
  return (
    <p className={CLASS_NAMES.progress}>
      {t.bookPrefix} <em>{book}</em> · {progressLine}{" "}
      {t.progressSuffix}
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
  <button type={BUTTON_TYPE} className={chip({ active: isChosen })} onClick={onChoose}>
    {name}
  </button>
);

/** The seven textbook paths of OpenLogic, as filters that light their chapters on the tree. */
export function PathPicker({ value, levels, onChange }: PathPickerProps) {
  const chosenPath = LEARNING_PATHS.find(({ id }) => id === value);
  const chooseFree = () => onChange(null);
  const isFree = value === null;
  const pathChips = LEARNING_PATHS.map(({ id, name }) => {
    const handleChoose = () => onChange(id);
    const isChosen = value === id;
    return <PathChip key={id} name={name} isChosen={isChosen} onChoose={handleChoose} />;
  });
  return (
    <div className={CLASS_NAMES.root}>
      <div className={CLASS_NAMES.label}>
        <GiPathDistance className={CLASS_NAMES.labelIcon} /> {t.label}
      </div>
      <div className={CLASS_NAMES.chips}>
        <PathChip name={t.free} isChosen={isFree} onChoose={chooseFree} />
        {pathChips}
      </div>
      <ChosenPathProgress chosenPath={chosenPath} levels={levels} />
    </div>
  );
}
