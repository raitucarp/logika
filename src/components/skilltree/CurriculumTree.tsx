"use client";

import React, { useState, useSyncExternalStore } from "react";
import { GiOakLeaf } from "react-icons/gi";
import { text } from "@/components/ui/recipes";
import { CURRICULUM_SOURCE } from "@/lib/curriculum/graph";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { PathPicker } from "./PathPicker";
import { TreeCanvas } from "./TreeCanvas";
import { TreeLegend } from "./TreeLegend";
import { TreeList } from "./TreeList";
import { useCurriculumModel } from "./useCurriculumModel";
import { curriculumTree as s } from "./CurriculumTree.styles";

const { view, source } = skilltreeCopy;
type Mode = "tree" | "list";
/** Below this width the list reads better than the canvas, so it is the first view there. */
const NARROW = "(max-width: 767px)";

const subscribeNarrow = (onChange: () => void) => {
  const query = window.matchMedia(NARROW);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const isNarrow = () => window.matchMedia(NARROW).matches;
const serverNarrow = () => false;

/** The skill tree: every OpenLogic chapter, its prerequisites, and the learner's standing in each. */
export function CurriculumTree() {
  const [picked, setMode] = useState<Mode | null>(null);
  const narrow = useSyncExternalStore(subscribeNarrow, isNarrow, serverNarrow);
  const mode: Mode = picked ?? (narrow ? "list" : "tree");
  const [pathId, setPathId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const model = useCurriculumModel(pathId);

  return (
    <div className={s.root()}>
      <div className={s.header()}>
        <div className={s.intro()}>
          <div className={s.titleRow()}>
            <GiOakLeaf className="h-5 w-5 text-primary" />
            <h2 className="font-display text-2xl font-bold">{view.heading}</h2>
          </div>
          <p className={text({ size: "md" })}>{view.subtitle}</p>
          <p className={text({ size: "sm", tone: "muted", className: "mt-1" })}>
            {source.lead} {CURRICULUM_SOURCE.chapters} {source.chapters}, {CURRICULUM_SOURCE.sections} {source.sections},{" "}
            {CURRICULUM_SOURCE.references} {source.references}.
          </p>
        </div>
        <div className={s.modeSwitch()}>
          {(["tree", "list"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={s.modeOption({ active: mode === m })}
            >
              {m === "tree" ? view.treeTab : view.listTab}
            </button>
          ))}
        </div>
      </div>

      <PathPicker value={pathId} levels={model.progress.levels} onChange={setPathId} />
      <TreeLegend counts={model.counts} />

      {mode === "tree" ? (
        <TreeCanvas model={model} selectedId={selectedId} onSelect={setSelectedId} />
      ) : (
        <TreeList model={model} selectedId={selectedId} onSelect={setSelectedId} />
      )}
    </div>
  );
}
