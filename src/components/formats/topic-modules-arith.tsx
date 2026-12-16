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
import { ArithReflectionsLabs } from "./labs/ArithReflectionsLabs";
import { ArithReflectionsComposition } from "./remotion/ArithReflectionsComposition";
import { OrderedFieldsLabs } from "./labs/OrderedFieldsLabs";
import { OrderedFieldsComposition } from "./remotion/OrderedFieldsComposition";
import type { Interactive, TopicModule } from "./topic-module-types";

function IntegersLabsEntry({ interactive }: { interactive: Interactive }) {
  return <IntegersLabs config={interactive.integers} challenge={interactive.challenge} />;
}

function RationalsLabsEntry({ interactive }: { interactive: Interactive }) {
  return <RationalsLabs config={interactive.rationals} challenge={interactive.challenge} />;
}

function RealLineLabsEntry({ interactive }: { interactive: Interactive }) {
  return <RealLineLabs config={interactive.realLine} challenge={interactive.challenge} />;
}

function CutsLabsEntry({ interactive }: { interactive: Interactive }) {
  return <CutsLabs config={interactive.cuts} challenge={interactive.challenge} />;
}

function CauchyLabsEntry({ interactive }: { interactive: Interactive }) {
  return <CauchyLabs config={interactive.cauchy} challenge={interactive.challenge} />;
}

function ArithReflectionsLabsEntry({ interactive }: { interactive: Interactive }) {
  return <ArithReflectionsLabs config={interactive.arithReflections} challenge={interactive.challenge} />;
}

function OrderedFieldsLabsEntry({ interactive }: { interactive: Interactive }) {
  return <OrderedFieldsLabs config={interactive.orderedFields} challenge={interactive.challenge} />;
}

/** Bespoke labs and animation of each topic in the chapter "Aritmetisasi". */
export const ARITH_TOPIC_MODULES: Record<string, TopicModule> = {
  "bilangan-bulat": { Labs: IntegersLabsEntry, Composition: IntegersComposition },
  "bilangan-rasional": { Labs: RationalsLabsEntry, Composition: RationalsComposition },
  "garis-real": { Labs: RealLineLabsEntry, Composition: RealLineComposition },
  "potongan-dedekind": { Labs: CutsLabsEntry, Composition: CutsComposition },
  "barisan-cauchy": { Labs: CauchyLabsEntry, Composition: CauchyComposition },
  "renungan-aritmetisasi": { Labs: ArithReflectionsLabsEntry, Composition: ArithReflectionsComposition },
  "gelanggang-dan-medan": { Labs: OrderedFieldsLabsEntry, Composition: OrderedFieldsComposition },
};
