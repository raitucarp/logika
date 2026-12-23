import React from "react";
import { times } from "lodash-es";
import type { IconType } from "react-icons";
import { GiBarn, GiCandleFlame, GiHourglass, GiWoodenCrate } from "react-icons/gi";
import type { HudIcon, HudItem } from "./engine/types";
import { hud as hudStyles } from "./IsometricGameShell.styles";

const ICON_OF: Record<HudIcon, IconType> = {
  crate: GiWoodenCrate,
  lives: GiCandleFlame,
  time: GiHourglass,
  twins: GiBarn,
};
/** The pictures only echo the counter; its label is the name read out. */
const IS_DECORATIVE = true;
const NO_LAMPS: readonly boolean[] = [];
const LAMPS_CLASS_NAME = hudStyles.lamps();
const LABEL_CLASS_NAME = hudStyles.chipLabel();
const VALUE_CLASS_NAME = hudStyles.chipValue();

interface LampProps {
  readonly isLit: boolean;
}

const Lamp = ({ isLit }: LampProps) => {
  const lampClassName = hudStyles.lamp({ state: isLit ? "lit" : "out" });
  return <GiCandleFlame className={lampClassName} aria-hidden={IS_DECORATIVE} />;
};

const renderLamp = (isLit: boolean, index: number) => <Lamp key={index} isLit={isLit} />;

/** The lamps a level began with, lit for every life still held, so they go out one by one. */
const lampsOf = ({ icon, total, value }: HudItem) => {
  const held = Number(value);
  const isHeld = (index: number) => index < held;
  return icon === "lives" && total ? times(total, isHeld) : NO_LAMPS;
};

/** One counter over the board: its picture, its name, and its number in the steady figures of the code font. */
export const HudChip = (item: HudItem) => {
  const { label, value, tone = "default", icon } = item;
  const lamps = lampsOf(item);
  const hasLamps = lamps.length > 0;
  const Icon = icon ? ICON_OF[icon] : null;
  const iconClassName = hudStyles.chipIcon({ lamps: hasLamps ? "phoneOnly" : "always" });
  const picture = Icon ? <Icon className={iconClassName} aria-hidden={IS_DECORATIVE} /> : null;
  const drawnLamps = lamps.map(renderLamp);
  const lampRow = hasLamps ? <span className={LAMPS_CLASS_NAME}>{drawnLamps}</span> : null;
  return (
    <span className={hudStyles.chip({ tone })}>
      {picture}
      <span className={LABEL_CLASS_NAME}>{label}</span>
      {lampRow}
      <span className={VALUE_CLASS_NAME}>{value}</span>
    </span>
  );
};
