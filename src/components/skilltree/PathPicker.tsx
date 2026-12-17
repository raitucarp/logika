"use client";

import React from "react";
import { GiPathDistance } from "react-icons/gi";
import { chip } from "@/components/ui/recipes";
import { LEARNING_PATHS, membersOfEntry } from "@/lib/curriculum/graph";
import { entriesLevel, type MasteryLevel } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";

const { paths: t } = skilltreeCopy;

/** Chapters of a path already understood, a choice counting once. */
const understoodIn = (entries: readonly string[], levels: Readonly<Record<string, MasteryLevel>>) =>
  entries.filter((e) => entriesLevel([membersOfEntry(e)], levels) >= 2).length;

/** The seven textbook paths of OpenLogic, as filters that light their chapters on the tree. */
export function PathPicker({
  value,
  levels,
  onChange,
}: {
  value: string | null;
  levels: Record<string, MasteryLevel>;
  onChange: (id: string | null) => void;
}) {
  const chosen = LEARNING_PATHS.find((p) => p.id === value);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-muted">
        <GiPathDistance className="h-4 w-4 text-gold" /> {t.label}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <button type="button" className={chip({ active: value === null })} onClick={() => onChange(null)}>
          {t.free}
        </button>
        {LEARNING_PATHS.map((p) => (
          <button key={p.id} type="button" className={chip({ active: value === p.id })} onClick={() => onChange(p.id)}>
            {p.name}
          </button>
        ))}
      </div>
      {chosen && (
        <p className="text-xs text-ink-muted">
          {t.bookPrefix} <em>{chosen.book}</em> · {understoodIn(chosen.chapters, levels)}/{chosen.chapters.length}{" "}
          {t.progressSuffix}
        </p>
      )}
    </div>
  );
}
