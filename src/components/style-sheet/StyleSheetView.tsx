"use client";

import React, { useState } from "react";
import { map } from "lodash-es";
import type { GraphicsQuality } from "@/components/daluang/quality";
import { CHOSEN_STYLE, StyleTrialContext, type StylePillar, type StyleTrial } from "@/components/daluang/style-trial";
import { Box, DefinitionList, Paragraph, SectionHeading, Span } from "@/components/ui/Blocks";
import { ChoiceButton } from "@/components/ui/ChoiceButton";
import styleSheetCopy from "@/data/copy/style-sheet.json";
import { SpecimenNote, type SpecimenNoteProps } from "./SpecimenNote";
import { KampungDiorama } from "./diorama/KampungDiorama";
import { LogoVersions } from "./LogoVersions";
import { StyleSheetScene } from "./StyleSheetScene";
import { StyleTrialPicker } from "./StyleTrialPicker";

type QualityChoice = GraphicsQuality | "auto";

interface QualityPickerProps {
  readonly chosen: QualityChoice;
  readonly onChoose: (choice: QualityChoice) => void;
}

const { qualityHeading, qualityLabels, dioramaHeading, dioramaLead, specimensHeading, specimens } = styleSheetCopy;
const CHOICE_ORDER: readonly QualityChoice[] = ["auto", "strong", "medium", "weak"];
const CLASS_NAMES = {
  view: "space-y-6",
  picker: "flex flex-wrap items-center gap-2",
  pickerLabel: "text-sm font-semibold text-ink-muted",
  choice: "rounded-full border px-3 py-1 text-sm",
  chosen: "border-primary bg-primary text-paper",
  notChosen: "border-ink/15",
  legendHeading: "font-display text-2xl font-bold",
  dioramaLead: "max-w-3xl text-ink-muted",
  legend: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
} as const;

/** Lets the reviewer compare the same scene at each quality, or leave the choice to the device. */
function QualityPicker({ chosen, onChoose }: QualityPickerProps) {
  const renderChoice = (choice: QualityChoice) => {
    const choose = () => onChoose(choice);
    const className = `${CLASS_NAMES.choice} ${choice === chosen ? CLASS_NAMES.chosen : CLASS_NAMES.notChosen}`;
    return (
      <ChoiceButton key={choice} className={className} onChoose={choose}>
        {qualityLabels[choice]}
      </ChoiceButton>
    );
  };
  const choiceButtons = map(CHOICE_ORDER, renderChoice);
  return (
    <Box className={CLASS_NAMES.picker}>
      <Span className={CLASS_NAMES.pickerLabel}>{qualityHeading}</Span>
      {choiceButtons}
    </Box>
  );
}

interface SpecimenCopy extends SpecimenNoteProps {
  readonly key: string;
}

const renderSpecimenNote = ({ key, name, note }: SpecimenCopy) => <SpecimenNote key={key} name={name} note={note} />;
const SPECIMEN_NOTES = map(specimens, renderSpecimenNote);

/** The style sheet: sketches for the new mark, the benchmark diorama, the specimen scene, a quality picker to compare tiers, and what each
 * specimen tests. */
export function StyleSheetView() {
  const [chosen, setChosen] = useState<QualityChoice>("auto");
  const quality = chosen === "auto" ? undefined : chosen;
  const [trial, setTrial] = useState<StyleTrial>(CHOSEN_STYLE);
  const flip = (pillar: StylePillar) => (current: StyleTrial) => ({ ...current, [pillar]: !current[pillar] });
  const togglePillar = (pillar: StylePillar) => setTrial(flip(pillar));
  return (
    <Box className={CLASS_NAMES.view}>
      <LogoVersions />
      <QualityPicker chosen={chosen} onChoose={setChosen} />
      <StyleTrialPicker trial={trial} onToggle={togglePillar} />
      <SectionHeading className={CLASS_NAMES.legendHeading}>{dioramaHeading}</SectionHeading>
      <Paragraph className={CLASS_NAMES.dioramaLead}>{dioramaLead}</Paragraph>
      <StyleTrialContext.Provider value={trial}>
        <KampungDiorama quality={quality} />
        <StyleSheetScene quality={quality} />
      </StyleTrialContext.Provider>
      <SectionHeading className={CLASS_NAMES.legendHeading}>{specimensHeading}</SectionHeading>
      <DefinitionList className={CLASS_NAMES.legend}>{SPECIMEN_NOTES}</DefinitionList>
    </Box>
  );
}
