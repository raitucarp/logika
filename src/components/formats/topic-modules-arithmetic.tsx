"use client";

import { IntegersLabs } from "./labs/IntegersLabs";
import { IntegersComposition } from "./remotion/IntegersComposition";
import { RationalsLabs } from "./labs/RationalsLabs";
import { RationalsComposition } from "./remotion/RationalsComposition";
import { RealLineLabs } from "./labs/RealLineLabs";
import { RealLineComposition } from "./remotion/RealLineComposition";
import { CutsLabs } from "./labs/CutsLabs";
import { CutsComposition } from "./remotion/CutsComposition";
import { CauchyLabs } from "./labs/CauchyLabs";
import { CauchyComposition } from "./remotion/CauchyComposition";
import { ArithmeticReflectionsLabs } from "./labs/ArithmeticReflectionsLabs";
import { ArithmeticReflectionsComposition } from "./remotion/ArithmeticReflectionsComposition";
import { OrderedFieldsLabs } from "./labs/OrderedFieldsLabs";
import { OrderedFieldsComposition } from "./remotion/OrderedFieldsComposition";
import type { Interactive, TopicModule } from "./topic-module-types";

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

/** Bespoke labs and animation of each topic in the chapter "Aritmetisasi". */
export const ARITHMETIC_TOPIC_MODULES: Record<string, TopicModule> = {
  "bilangan-bulat": { Labs: IntegersLabsEntry, Composition: IntegersComposition },
  "bilangan-rasional": { Labs: RationalsLabsEntry, Composition: RationalsComposition },
  "garis-real": { Labs: RealLineLabsEntry, Composition: RealLineComposition },
  "potongan-dedekind": { Labs: CutsLabsEntry, Composition: CutsComposition },
  "barisan-cauchy": { Labs: CauchyLabsEntry, Composition: CauchyComposition },
  "renungan-aritmetisasi": { Labs: ArithmeticReflectionsLabsEntry, Composition: ArithmeticReflectionsComposition },
  "gelanggang-dan-medan": { Labs: OrderedFieldsLabsEntry, Composition: OrderedFieldsComposition },
};
