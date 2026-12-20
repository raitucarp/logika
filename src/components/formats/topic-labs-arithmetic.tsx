"use client";

import { IntegersLabs } from "./labs/IntegersLabs";
import { RationalsLabs } from "./labs/RationalsLabs";
import { RealLineLabs } from "./labs/RealLineLabs";
import { CutsLabs } from "./labs/CutsLabs";
import { CauchyLabs } from "./labs/CauchyLabs";
import { ArithmeticReflectionsLabs } from "./labs/ArithmeticReflectionsLabs";
import { OrderedFieldsLabs } from "./labs/OrderedFieldsLabs";
import { createChapterLabs } from "./chapter-labs";
import type { Interactive } from "./topic-module-types";

interface IntegersLabsEntryProps {
  interactive: Interactive;
}

function IntegersLabsEntry({ interactive }: IntegersLabsEntryProps) {
  return <IntegersLabs configuration={interactive.integers} challenge={interactive.challenge} />;
}

function RationalsLabsEntry({ interactive }: IntegersLabsEntryProps) {
  return <RationalsLabs configuration={interactive.rationals} challenge={interactive.challenge} />;
}

function RealLineLabsEntry({ interactive }: IntegersLabsEntryProps) {
  return <RealLineLabs configuration={interactive.realLine} challenge={interactive.challenge} />;
}

function CutsLabsEntry({ interactive }: IntegersLabsEntryProps) {
  return <CutsLabs configuration={interactive.cuts} challenge={interactive.challenge} />;
}

function CauchyLabsEntry({ interactive }: IntegersLabsEntryProps) {
  return <CauchyLabs configuration={interactive.cauchy} challenge={interactive.challenge} />;
}

function ArithmeticReflectionsLabsEntry({ interactive }: IntegersLabsEntryProps) {
  return (
    <ArithmeticReflectionsLabs configuration={interactive.arithmeticReflections} challenge={interactive.challenge} />
  );
}

function OrderedFieldsLabsEntry({ interactive }: IntegersLabsEntryProps) {
  return <OrderedFieldsLabs configuration={interactive.orderedFields} challenge={interactive.challenge} />;
}

/** Bespoke labs of each topic in the chapter "Aritmetisasi". */
export const ArithmeticChapterLabs = createChapterLabs({
  "bilangan-bulat": IntegersLabsEntry,
  "bilangan-rasional": RationalsLabsEntry,
  "garis-real": RealLineLabsEntry,
  "potongan-dedekind": CutsLabsEntry,
  "barisan-cauchy": CauchyLabsEntry,
  "renungan-aritmetisasi": ArithmeticReflectionsLabsEntry,
  "gelanggang-dan-medan": OrderedFieldsLabsEntry,
});
