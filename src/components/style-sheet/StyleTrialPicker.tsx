import React from "react";
import { map } from "lodash-es";
import { STYLE_PILLARS, type StylePillar, type StyleTrial } from "@/components/daluang/style-trial";
import { Box, Span } from "@/components/ui/Blocks";
import { ChoiceButton } from "@/components/ui/ChoiceButton";
import styleSheetCopy from "@/data/copy/style-sheet.json";

interface StyleTrialPickerProps {
  readonly trial: StyleTrial;
  readonly onToggle: (pillar: StylePillar) => void;
}

const { trialHeading, trialLabels } = styleSheetCopy;
const CLASS_NAMES = {
  picker: "flex flex-wrap items-center gap-2",
  label: "text-sm font-semibold text-ink-muted",
  choice: "rounded-full border px-3 py-1 text-sm",
  on: "border-secondary bg-secondary text-paper",
  off: "border-ink/15",
} as const;

/** Switches each pillar of the new look on or off, so the reviewer can see what each one changes on its own. */
export function StyleTrialPicker({ trial, onToggle }: StyleTrialPickerProps) {
  const renderPillar = (pillar: StylePillar) => {
    const toggle = () => onToggle(pillar);
    const className = `${CLASS_NAMES.choice} ${trial[pillar] ? CLASS_NAMES.on : CLASS_NAMES.off}`;
    return (
      <ChoiceButton key={pillar} className={className} onChoose={toggle}>
        {trialLabels[pillar]}
      </ChoiceButton>
    );
  };
  const pillarButtons = map(STYLE_PILLARS, renderPillar);
  return (
    <Box className={CLASS_NAMES.picker}>
      <Span className={CLASS_NAMES.label}>{trialHeading}</Span>
      {pillarButtons}
    </Box>
  );
}
