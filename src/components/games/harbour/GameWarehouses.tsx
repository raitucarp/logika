import React, { useState } from "react";
import { Box, useCursor } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { constant, isEmpty, map } from "lodash-es";
import { match } from "ts-pattern";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import * as Blocks from "@/components/ui/Blocks";
import { harbourLabels } from "./harbour-labels.styles";
import { PARAPET, WAREHOUSE_ROW, signPlaceOf, type HarbourLayout, type Warehouse } from "./harbour-layout";
import { SignContent } from "./HarbourTags";
import { WarehouseShelf } from "./WarehouseShelf";
import { HarbourLabel } from "./HarbourLabel";
import { Plank } from "./BoardingPlank";
import type { HarbourRules, HarbourState } from "./play/harbour-types";

interface GameWarehousesProps {
  readonly layout: HarbourLayout;
  readonly rules: HarbourRules;
  readonly shown: HarbourState;
  readonly isLabelled: boolean;
  readonly labelSize: number;
  readonly onPress: (index: number) => void;
}

interface GameWarehouseProps extends Omit<GameWarehousesProps, "layout"> {
  readonly warehouse: Warehouse;
  readonly index: number;
}

interface SignLook {
  readonly isClosed: boolean;
  readonly isPicked: boolean;
  readonly isPointedAt: boolean;
}

type SignState = "open" | "hovered" | "picked" | "closed";

const PLANK_TURNS: readonly Place[] = [
  [0, 0, 0.32],
  [0, 0, -0.32],
];
/** The whole godown, from the ground to the top of its sign, answers the pointer. */
const HIT_HEIGHT = WAREHOUSE_ROW.height + PARAPET.height;

const IS_HIT_AREA_DRAWN = false;
/** The sign's label sits on the signboard itself instead of floating over the roof. */
const IS_PINNED_TO_SIGN = true;

const signStateOf = (look: SignLook) =>
  match<SignLook, SignState>(look)
    .with({ isClosed: true }, constant("closed"))
    .with({ isPicked: true }, constant("picked"))
    .with({ isPointedAt: true }, constant("hovered"))
    .otherwise(constant("open"));

/** One godown at play: its sign names the set it keeps, and clicking it sends the chosen crate in. */
const GameWarehouse = ({ warehouse, index, rules, shown, isLabelled, labelSize, onPress }: GameWarehouseProps) => {
  const [isPointedAt, setPointedAt] = useState(false);
  useCursor(isPointedAt);
  const lines = shown.signLines[index];
  const isClosed = isEmpty(lines);
  const state = signStateOf({ isClosed, isPicked: shown.picked === index, isPointedAt });
  const hitPlace: Place = [warehouse.x, HIT_HEIGHT / 2, WAREHOUSE_ROW.z];
  const hitSize: [number, number, number] = [warehouse.width, HIT_HEIGHT, WAREHOUSE_ROW.depth];
  const press = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onPress(index);
  };
  const pointAt = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setPointedAt(true);
  };
  const pointAway = () => setPointedAt(false);
  const renderPlank = (turn: Place, at: number) => <Plank key={at} x={warehouse.x} turn={turn} />;
  const planks = isClosed ? map(PLANK_TURNS, renderPlank) : null;
  const signClassName = harbourLabels.sign({ state });
  const isDetailed = isPointedAt || shown.picked === index;
  const priority = isDetailed ? 2 : 1;
  const signedLines = isClosed ? [index] : lines;
  const badgeClassName = harbourLabels.badge({ state: isClosed ? "closed" : "open" });
  const number = index + 1;
  const signContent =
    isLabelled || isDetailed ? (
      <SignContent
        warehouses={rules.warehouses}
        labels={rules.labels}
        lines={signedLines}
        isClosed={isClosed}
        isDetailed={isDetailed}
      />
    ) : (
      <Blocks.Span className={badgeClassName}>{number}</Blocks.Span>
    );
  return (
    <>
      <Box
        args={hitSize}
        position={hitPlace}
        visible={IS_HIT_AREA_DRAWN}
        onClick={press}
        onPointerOver={pointAt}
        onPointerOut={pointAway}
      />
      {planks}
      <WarehouseShelf warehouse={warehouse} stock={rules.warehouses[index]} />
      <HarbourLabel
        place={signPlaceOf(warehouse)}
        size={labelSize}
        className={signClassName}
        priority={priority}
        isFixed={IS_PINNED_TO_SIGN}
      >
        {signContent}
      </HarbourLabel>
    </>
  );
};

/** The row of warehouses in play: signs, joins and the doors crates go through. */
export function GameWarehouses({ layout, ...props }: GameWarehousesProps) {
  const renderWarehouse = (warehouse: Warehouse, index: number) => (
    <GameWarehouse key={index} warehouse={warehouse} index={index} {...props} />
  );
  const row = map(layout.warehouses, renderWarehouse);
  return <>{row}</>;
}
