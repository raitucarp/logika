"use client";

import React, { useState } from "react";
import { CHOSEN_STYLE, StyleTrialContext, type StylePillar, type StyleTrial } from "@/components/daluang/style-trial";
import { StyleTrialPicker } from "@/components/style-sheet/StyleTrialPicker";
import { Box } from "@/components/ui/Blocks";
import { HarbourDiorama } from "./HarbourDiorama";

const VIEW_CLASS_NAME = "flex flex-col gap-4";

type TrialChange = (current: StyleTrial) => StyleTrial;

const flipPillar =
  (pillar: StylePillar): TrialChange =>
  (current: StyleTrial) => ({ ...current, [pillar]: !current[pillar] });

/**
 * The harbour under the same switches as the kampung diorama on the style sheet, so the reviewer can see what each
 * pillar of Realisme Daluang does to it before the game takes any of them on.
 */
export function HarbourStyleTrial() {
  const [trial, setTrial] = useState<StyleTrial>(CHOSEN_STYLE);
  const togglePillar = (pillar: StylePillar) => setTrial(flipPillar(pillar));
  return (
    <Box className={VIEW_CLASS_NAME}>
      <StyleTrialPicker trial={trial} onToggle={togglePillar} />
      <StyleTrialContext.Provider value={trial}>
        <HarbourDiorama />
      </StyleTrialContext.Provider>
    </Box>
  );
}
