import React from "react";
import { Box } from "@/components/ui/Blocks";

export interface SpecimenNoteProps {
  readonly name: string;
  readonly note: string;
}

type SpecimenNameProps = Pick<SpecimenNoteProps, "name">;
type SpecimenDescriptionProps = Pick<SpecimenNoteProps, "note">;

const NOTE_CLASS_NAME = "rounded-2xl border border-ink/10 p-4";
const NAME_CLASS_NAME = "font-semibold";
const DESCRIPTION_CLASS_NAME = "text-sm text-ink-muted";

const SpecimenName = ({ name }: SpecimenNameProps) => <dt className={NAME_CLASS_NAME}>{name}</dt>;

const SpecimenDescription = ({ note }: SpecimenDescriptionProps) => <dd className={DESCRIPTION_CLASS_NAME}>{note}</dd>;

/** One entry of the legend: the specimen's name and what it shows. */
export const SpecimenNote = ({ name, note }: SpecimenNoteProps) => (
  <Box className={NOTE_CLASS_NAME}>
    <SpecimenName name={name} />
    <SpecimenDescription note={note} />
  </Box>
);
