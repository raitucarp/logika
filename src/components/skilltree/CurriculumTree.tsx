"use client";

import React, { useState, useSyncExternalStore } from "react";
import { match } from "ts-pattern";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { PathPicker } from "./PathPicker";
import { TreeCanvas } from "./TreeCanvas";
import { TreeIntro } from "./TreeIntro";
import { TreeLegend } from "./TreeLegend";
import { TreeList } from "./TreeList";
import { useCurriculumModel } from "./useCurriculumModel";
import type { SkillTreeModel } from "./useSkillTree";
import { curriculumTree as curriculumTreeStyles } from "./CurriculumTree.styles";
import { constant, map } from "lodash-es";

type Option = "list" | "tree";

const { view } = skilltreeCopy;
const MODES = ["tree", "list"] as const;
type Mode = (typeof MODES)[number];
const modeLabelOf = (mode: Mode) =>
  match(mode).with("tree", constant(view.treeTab)).with("list", constant(view.listTab)).exhaustive();

interface ModeOptionProps {
  readonly option: Mode;
  readonly isActive: boolean;
  readonly choose: (mode: Mode) => void;
}

function ModeOption({ option, isActive, choose }: ModeOptionProps) {
  const handleChoose = () => choose(option);
  return (
    <button
      type={BUTTON_TYPE}
      onClick={handleChoose}
      aria-pressed={isActive}
      className={curriculumTreeStyles.modeOption({ active: isActive })}
    >
      {modeLabelOf(option)}
    </button>
  );
}

/** Below this width the list reads better than the canvas, so it is the first view there. */
const NARROW = "(max-width: 767px)";

const subscribeNarrow = (onChange: VoidFunction) => {
  const query = window.matchMedia(NARROW);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const isNarrow = () => window.matchMedia(NARROW).matches;
const serverNarrow = () => false;

type WrapperProps = React.PropsWithChildren;

type TreeHeaderProps = React.PropsWithChildren<{ readonly skills: SkillTreeModel }>;

const TreeStack = ({ children }: WrapperProps) => <div className={curriculumTreeStyles.root()}>{children}</div>;

/** The tree's introduction beside the switch between the canvas and the list. */
const TreeHeader = ({ skills, children }: TreeHeaderProps) => (
  <div className={curriculumTreeStyles.header()}>
    <TreeIntro skills={skills} />
    <div className={curriculumTreeStyles.modeSwitch()}>{children}</div>
  </div>
);

/** The skill tree: every OpenLogic chapter, its prerequisites, and the learner's standing in each. */
export function CurriculumTree() {
  const [pickedMode, setMode] = useState<Mode | null>(null);
  const isNarrowScreen = useSyncExternalStore(subscribeNarrow, isNarrow, serverNarrow);
  const mode: Mode = pickedMode ?? (isNarrowScreen ? "list" : "tree");
  const [pathId, setPathId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const model = useCurriculumModel(pathId);
  const renderModeOption = (option: Option) => (
    <ModeOption key={option} option={option} isActive={mode === option} choose={setMode} />
  );
  const modeOptions = map(MODES, renderModeOption);
  const whenTree = () => <TreeCanvas model={model} selectedId={selectedId} onSelect={setSelectedId} />;
  const whenList = () => <TreeList model={model} selectedId={selectedId} onSelect={setSelectedId} />;
  const chapterView = match(mode).with("tree", whenTree).with("list", whenList).exhaustive();

  return (
    <TreeStack>
      <TreeHeader skills={model.skills}>{modeOptions}</TreeHeader>

      <PathPicker value={pathId} levels={model.progress.levels} onChange={setPathId} />
      <TreeLegend counts={model.counts} />

      {chapterView}
    </TreeStack>
  );
}
