"use client";

import React, { useState, useSyncExternalStore } from "react";
import { GiOakLeaf } from "react-icons/gi";
import { match } from "ts-pattern";
import { BUTTON_TYPE } from "@/components/ui/attributes";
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
const MODES = ["tree", "list"] as const;
type Mode = (typeof MODES)[number];
const CLASS_NAMES = {
  titleIcon: "h-5 w-5 text-primary",
  title: "font-display text-2xl font-bold",
  subtitle: text({ size: "md" }),
  source: text({ size: "sm", tone: "muted", className: "mt-1" }),
} as const;

const modeLabelOf = (mode: Mode) =>
  match(mode)
    .with("tree", () => view.treeTab)
    .with("list", () => view.listTab)
    .exhaustive();

interface ModeOptionProps {
  readonly option: Mode;
  readonly isActive: boolean;
  readonly choose: (mode: Mode) => void;
}

function ModeOption({ option, isActive, choose }: ModeOptionProps) {
  const handleChoose = () => choose(option);
  return (
    <button type={BUTTON_TYPE} onClick={handleChoose} aria-pressed={isActive} className={s.modeOption({ active: isActive })}>
      {modeLabelOf(option)}
    </button>
  );
}

/** What the tree shows, and which textbook it was drawn from. */
function TreeIntro() {
  const { chapters, sections, references } = CURRICULUM_SOURCE;
  return (
    <div className={s.intro()}>
      <div className={s.titleRow()}>
        <GiOakLeaf className={CLASS_NAMES.titleIcon} />
        <h2 className={CLASS_NAMES.title}>{view.heading}</h2>
      </div>
      <p className={CLASS_NAMES.subtitle}>{view.subtitle}</p>
      <p className={CLASS_NAMES.source}>
        {source.lead} {chapters} {source.chapters}, {sections} {source.sections},{" "}
        {references} {source.references}.
      </p>
    </div>
  );
}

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
  const [pickedMode, setMode] = useState<Mode | null>(null);
  const isNarrowScreen = useSyncExternalStore(subscribeNarrow, isNarrow, serverNarrow);
  const mode: Mode = pickedMode ?? (isNarrowScreen ? "list" : "tree");
  const [pathId, setPathId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const model = useCurriculumModel(pathId);
  const modeOptions = MODES.map((option) => (
    <ModeOption key={option} option={option} isActive={mode === option} choose={setMode} />
  ));
  const chapterView = match(mode)
    .with("tree", () => <TreeCanvas model={model} selectedId={selectedId} onSelect={setSelectedId} />)
    .with("list", () => <TreeList model={model} selectedId={selectedId} onSelect={setSelectedId} />)
    .exhaustive();

  return (
    <div className={s.root()}>
      <div className={s.header()}>
        <TreeIntro />
        <div className={s.modeSwitch()}>{modeOptions}</div>
      </div>

      <PathPicker value={pathId} levels={model.progress.levels} onChange={setPathId} />
      <TreeLegend counts={model.counts} />

      {chapterView}
    </div>
  );
}
