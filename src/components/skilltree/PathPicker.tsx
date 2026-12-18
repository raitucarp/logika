"use client";

import React from "react";
import { GiPathDistance } from "react-icons/gi";
import { chip } from "@/components/ui/recipes";
import { LEARNING_PATHS, membersOfEntry } from "@/lib/curriculum/graph";
import { UNDERSTOOD_LEVEL, entriesLevel, type MasteryLevel } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";

const { paths: t } = skilltreeCopy;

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
    <p className="text-xs text-ink-muted">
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

/** The seven textbook paths of OpenLogic, as filters that light their chapters on the tree. */
export function PathPicker({ value, levels, onChange }: PathPickerProps) {
  const chosenPath = LEARNING_PATHS.find(({ id }) => id === value);
  const chooseFree = () => onChange(null);
  const pathChips = LEARNING_PATHS.map(({ id, name }) => {
    const handleChoose = () => onChange(id);
    return (
      <button key={id} type="button" className={chip({ active: value === id })} onClick={handleChoose}>
        {name}
      </button>
    );
  });
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-muted">
        <GiPathDistance className="h-4 w-4 text-gold" /> {t.label}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <button type="button" className={chip({ active: value === null })} onClick={chooseFree}>
          {t.free}
        </button>
        {pathChips}
      </div>
      <ChosenPathProgress chosenPath={chosenPath} levels={levels} />
    </div>
  );
}
