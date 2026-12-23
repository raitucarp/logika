"use client";

import React, { useMemo, useState } from "react";
import { DaluangStage } from "@/components/daluang/DaluangStage";
import { FormulaPanel } from "@/components/game-kit/hud/FormulaPanel";
import { useGameSound } from "@/components/game-kit/sound/sound-setting";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import { Paragraph } from "@/components/ui/Blocks";
import gamesCopy from "@/data/copy/games.json";
import type { GameEvent } from "../engine/types";
import type { SceneGameProps } from "../scene-game";
import { HarbourBoat } from "./HarbourBoat";
import { HarbourCamera } from "./HarbourCamera";
import { HarbourCargo } from "./HarbourCargo";
import { HarbourGround } from "./HarbourGround";
import { HarbourLanterns, waterLanternsOf } from "./HarbourLanterns";
import { harbourLayoutFor, type HarbourLayout } from "./harbour-layout";
import { HarbourPier } from "./HarbourPier";
import { HarbourPlay } from "./HarbourPlay";
import { touchWorded } from "./touch-words";
import { CAMERA_OFFSET } from "./harbour-view";
import { HarbourWarehouses } from "./HarbourWarehouses";
import { isHarbourLabels, isHarbourSpecification } from "./play/harbour-guards";
import { createRules } from "./play/harbour-state";
import type { BoardReport } from "./use-board-report";

interface HarbourSceneryProps {
  readonly layout: HarbourLayout;
}

const { canvasLabel, noWebgl } = gamesCopy;
const VIEW = "isometric";
/** The board frame names the scene and takes its keys; the stage inside it only draws. */
const STAGE_ROLE = "presentation";
/** Isolated, so the lettering over the harbour stays under the board's chips and cards. */
const STAGE_CLASS_NAME = "absolute inset-0 isolate";
const STILL_CLASS_NAME = "absolute inset-0 flex items-center justify-center p-8 text-center text-sm font-semibold";
const STILL_PICTURE = <Paragraph className={STILL_CLASS_NAME}>{noWebgl}</Paragraph>;
const HAS_BELT_CRATES = false;
const ORIGIN: Place = [0, 0, 0];
const EMPTY_BOARD: BoardReport = { rows: [], chosen: null, chosenNote: null };

/** The approved diorama, sized for the level's row of warehouses, with the belt left empty for play. */
const HarbourScenery = ({ layout }: HarbourSceneryProps) => {
  const waterLanterns = useMemo(() => waterLanternsOf(layout), [layout]);
  return (
    <>
      <HarbourCamera layout={layout} />
      <HarbourGround layout={layout} lanterns={waterLanterns} />
      <HarbourPier layout={layout} />
      <HarbourWarehouses layout={layout} />
      <HarbourBoat layout={layout} />
      <HarbourCargo layout={layout} hasBeltCrates={HAS_BELT_CRATES} />
      <HarbourLanterns layout={layout} />
    </>
  );
};

/**
 * Dermaga Rempah on the Realisme Daluang stage. Crates of spices (or numbers) come ashore on the belt; the harbour
 * master sends each one to the warehouse whose set equals the crate's set, sends look-alikes back to the boat, and
 * joins warehouses whose differently worded signs name the same set.
 */
export function HarbourGame({ game, levelIndex, runId, isActive, onEvent, controlsRef }: SceneGameProps) {
  const { labels, levels } = game;
  const { specification } = levels[levelIndex];
  const rules = useMemo(
    () =>
      isHarbourSpecification(specification) && isHarbourLabels(labels) ? createRules(specification, labels) : null,
    [specification, labels]
  );
  const layout = useMemo(() => harbourLayoutFor(rules?.warehouses.length ?? 0), [rules]);
  const [board, setBoard] = useState(EMPTY_BOARD);
  const [isLabelled, setLabelled] = useState(true);
  const toggleLabels = () => setLabelled(!isLabelled);
  const [isSoundOn, toggleSound] = useGameSound();
  const runKey = `${levelIndex}-${runId}`;
  const tellWorded = (event: GameEvent) => onEvent(touchWorded(event));
  const play = rules ? (
    <HarbourPlay
      key={runKey}
      rules={rules}
      layout={layout}
      isActive={isActive}
      onEvent={tellWorded}
      controlsRef={controlsRef}
      isLabelled={isLabelled}
      onBoard={setBoard}
      isSoundOn={isSoundOn}
    />
  ) : null;
  const panel =
    rules && isActive ? (
      <FormulaPanel
        rows={board.rows}
        chosen={board.chosen}
        chosenNote={board.chosenNote}
        isLabelled={isLabelled}
        onToggleLabels={toggleLabels}
        isSoundOn={isSoundOn}
        onToggleSound={toggleSound}
      />
    ) : null;
  return (
    <>
      <DaluangStage
        label={canvasLabel}
        stillPicture={STILL_PICTURE}
        cameraPosition={CAMERA_OFFSET}
        cameraTarget={ORIGIN}
        view={VIEW}
        role={STAGE_ROLE}
        className={STAGE_CLASS_NAME}
      >
        <HarbourScenery layout={layout} />
        {play}
      </DaluangStage>
      {panel}
    </>
  );
}

export default HarbourGame;
