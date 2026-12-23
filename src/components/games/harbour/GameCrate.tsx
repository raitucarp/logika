import React, { useRef, useState, type RefObject } from "react";
import { useCursor } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { constant, find } from "lodash-es";
import { match } from "ts-pattern";
import type { Group } from "three";
import { useStageMotion } from "@/components/daluang/stage-motion";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import * as Scene from "@/components/ui/Scene";
import { ChosenRim } from "./ChosenRim";
import { useCrateDimming } from "./crate-glow";
import { GAME_CRATE, ridingPose, stillPose } from "./crate-motion";
import { CrateContent } from "./HarbourTags";
import { CrateBody } from "./OpenCrate";
import type { FormulaMember } from "@/components/game-kit/hud/FormulaMembers";
import { harbourLabels } from "./harbour-labels.styles";
import type { HarbourLayout } from "./harbour-layout";
import { HarbourLabel } from "./HarbourLabel";
import { HarbourSetup } from "./harbour-setup";
import type { HarbourCrate, HarbourState } from "./play/harbour-types";

interface GameCrateProps {
  readonly crate: HarbourCrate;
  readonly layout: HarbourLayout;
  readonly latest: RefObject<HarbourState>;
  readonly isChosen: boolean;
  /** Another crate is chosen, so this one steps back. */
  readonly isDimmed: boolean;
  /** The contents as written, e.g. {pala, pala, cengkih}, each with its name. */
  readonly members: readonly FormulaMember[];
  readonly isTagShown: boolean;
  /** Wide boards explain the chosen crate over the scene; on phones the panel does. */
  readonly hasDetail: boolean;
  readonly labelSize: number;
  readonly onPress: (id: number) => void;
}

const LID = GAME_CRATE.height / 2;
const TAG_PLACE: Place = [0, LID + 0.32, 0];
/** An idle crate's chip of pictures sits just over its rim. */
const CHIP_PLACE: Place = [0, LID + 0.16, 0];
interface TagLook {
  readonly isChosen: boolean;
  readonly isPointedAt: boolean;
}

type TagState = "idle" | "hovered" | "chosen";

const tagStateOf = (look: TagLook) =>
  match<TagLook, TagState>(look)
    .with({ isChosen: true }, constant("chosen"))
    .with({ isPointedAt: true }, constant("hovered"))
    .otherwise(constant("idle"));

/** A crate on the belt: it hops ashore, rides, lifts when chosen and lurches at a wrong door, as the play says. */
export function GameCrate({
  crate,
  layout,
  latest,
  isChosen,
  isDimmed,
  members,
  isTagShown,
  hasDetail,
  labelSize,
  onPress,
}: GameCrateProps) {
  const group = useRef<Group>(null);
  const body = useRef<Group>(null);
  useCrateDimming(body, isDimmed);
  const isMoving = useStageMotion();
  const [isPointedAt, setPointedAt] = useState(false);
  useCursor(isPointedAt);

  const follow = () => {
    const { crates, now } = latest.current;
    const current = find(crates, { id: crate.id }) ?? crate;
    const pose = isMoving ? ridingPose(layout, current, now, isChosen) : stillPose(layout, current, isChosen);
    if (group.current) HarbourSetup.pose(group.current, pose);
  };
  useFrame(follow);

  const press = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onPress(crate.id);
  };
  const pointAt = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setPointedAt(true);
  };
  const pointAway = () => setPointedAt(false);
  const tagState = tagStateOf({ isChosen, isPointedAt });
  const isLabelled = isTagShown || isChosen || isPointedAt;
  const priority = Number(isChosen) * 3 + Number(isPointedAt) * 2;
  const tagClassName = harbourLabels.tag({ state: tagState });
  const isIdle = !isChosen && !isPointedAt;
  const tagPlace = isIdle ? CHIP_PLACE : TAG_PLACE;
  const bodyDepth = tagPlace[1] + LID;
  const label = isLabelled ? (
    <HarbourLabel
      place={tagPlace}
      size={labelSize}
      className={tagClassName}
      priority={priority}
      isFixed={isIdle}
      bodyDepth={bodyDepth}
    >
      <CrateContent members={members} isChosen={isChosen} isPointedAt={isPointedAt} hasDetail={hasDetail} />
    </HarbourLabel>
  ) : null;
  const ring = isChosen ? <ChosenRim /> : null;
  return (
    <Scene.Group ref={group} onClick={press} onPointerOver={pointAt} onPointerOut={pointAway}>
      <Scene.Group ref={body}>
        <CrateBody items={crate.items} />
      </Scene.Group>
      {ring}
      {label}
    </Scene.Group>
  );
}
