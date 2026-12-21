"use client";

import React from "react";
import { match } from "ts-pattern";
import { PiSunDuotone, PiMoonStarsDuotone, PiCheckBold } from "react-icons/pi";
import { ICON_SIZES } from "@/components/ui/attributes";
import type { ModePreset } from "./presets";

interface ChosenMarkProps {
  readonly isChosen: boolean;
  readonly className: string;
}

/** A check mark beside the chosen option; nothing beside the others. */
export function ChosenMark({ isChosen, className }: ChosenMarkProps) {
  if (!isChosen) return null;
  return <PiCheckBold className={className} />;
}

const whenLight = () => <PiSunDuotone className={ICON_SIZES.md} />;
const whenDark = () => <PiMoonStarsDuotone className={ICON_SIZES.md} />;

interface ModeIconProps {
  readonly mode: ModePreset["id"];
}

export const ModeIcon = ({ mode }: ModeIconProps) =>
  match(mode).with("light", whenLight).with("dark", whenDark).exhaustive();
