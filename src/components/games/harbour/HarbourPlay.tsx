import React, { type RefObject } from "react";
import { Box } from "@react-three/drei";
import { useThree, type ThreeEvent } from "@react-three/fiber";
import { map } from "lodash-es";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import type { GameEvent } from "../engine/types";
import type { GameControls } from "../scene-game";
import { CameraShake } from "./CameraShake";
import { GameBoat } from "./GameBoat";
import { GameCrate } from "./GameCrate";
import { GameDepartures } from "./GameDepartures";
import { GameMarks } from "./GameMarks";
import { GameWarehouses } from "./GameWarehouses";
import { useHarbourView } from "./HarbourCamera";
import { HarbourPorters } from "./HarbourPorters";
import { PIER_HEIGHTS, spanMiddle, spanWidth, type HarbourLayout } from "./harbour-layout";
import { labelSizeOf } from "./harbour-view";
import type { HarbourCrate, HarbourRules } from "./play/harbour-types";
import { membersIn, useBoardReport, type BoardReader } from "./use-board-report";
import { useHarbourSounds } from "./use-harbour-sounds";
import { useHarbourPlay } from "./use-harbour-play";

interface HarbourPlayProps {
  readonly rules: HarbourRules;
  readonly layout: HarbourLayout;
  readonly isActive: boolean;
  readonly onEvent: (event: GameEvent) => void;
  readonly controlsRef: RefObject<GameControls | null>;
  /** Floating labels over crates and signs; the formula panel shows them either way. */
  readonly isLabelled: boolean;
  readonly onBoard: BoardReader;
  /** The player lets the games knock on wood. */
  readonly isSoundOn: boolean;
}

/** The whole harbour floor at deck height: a click that lands on no crate, warehouse or boat lets the crate go. */
const FLOOR_DEPTH = 6.4;
const FLOOR_THICKNESS = 0.02;
const IS_FLOOR_DRAWN = false;
/** Below this board width the chosen crate is explained in the panel, not over the scene. */
const NARROW_STAGE = 480;

/**
 * One run of a level on the harbour: the crates the play has put on the belt, the signs and doors of the warehouses,
 * the boat, and the marks of what just happened.
 */
export function HarbourPlay({
  rules,
  layout,
  isActive,
  onEvent,
  controlsRef,
  isLabelled,
  onBoard,
  isSoundOn,
}: HarbourPlayProps) {
  const { latest, shown, presses } = useHarbourPlay({ rules, isActive, onEvent, controlsRef });
  const view = useHarbourView(layout);
  const { size: canvasSize } = useThree();
  /** On a phone, idle crates keep to their open boxes; the chosen or touched one shows its tag. */
  const isWide = canvasSize.width >= NARROW_STAGE;
  const labelSize = labelSizeOf(view);
  useBoardReport(rules, shown, onBoard);
  useHarbourSounds(shown, isSoundOn);
  const { labels } = rules;
  const membersOf = membersIn(labels);
  const isOtherChosen = ({ id }: HarbourCrate) => shown.selected !== null && shown.selected !== id;
  const renderCrate = (crate: HarbourCrate) => (
    <GameCrate
      key={crate.id}
      crate={crate}
      layout={layout}
      latest={latest}
      isChosen={shown.selected === crate.id}
      isDimmed={isOtherChosen(crate)}
      members={membersOf(crate.items)}
      isTagShown={isLabelled}
      hasDetail={isWide}
      labelSize={labelSize}
      onPress={presses.crate}
    />
  );
  const crates = map(shown.crates, renderCrate);
  const floorSize: [number, number, number] = [spanWidth(layout.ground), FLOOR_THICKNESS, FLOOR_DEPTH];
  const floorPlace: Place = [spanMiddle(layout.ground), PIER_HEIGHTS.top, 0];
  const letGo = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    presses.nothing();
  };
  return (
    <>
      <CameraShake layout={layout} latest={latest} />
      <Box args={floorSize} position={floorPlace} visible={IS_FLOOR_DRAWN} onClick={letGo} />
      {crates}
      <GameDepartures departures={shown.departures} layout={layout} latest={latest} />
      <GameWarehouses
        layout={layout}
        rules={rules}
        shown={shown}
        isLabelled={isLabelled}
        labelSize={labelSize}
        onPress={presses.warehouse}
      />
      <GameBoat layout={layout} label={labels.boat} labelSize={labelSize} onPress={presses.boat} />
      <GameMarks marks={shown.marks} layout={layout} latest={latest} labelSize={labelSize} />
      <HarbourPorters layout={layout} latest={latest} />
    </>
  );
}
