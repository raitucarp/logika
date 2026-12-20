"use client";

import React from "react";
import { RelationSetLabs } from "./labs/RelationSetLabs";
import { ReflectionsLabs } from "./labs/ReflectionsLabs";
import { PropertiesLabs } from "./labs/PropertiesLabs";
import { EquivalenceLabs } from "./labs/EquivalenceLabs";
import { OrdersLabs } from "./labs/OrdersLabs";
import { GraphsLabs } from "./labs/GraphsLabs";
import { TreesLabs } from "./labs/TreesLabs";
import { OperationsLabs } from "./labs/OperationsLabs";
import { RelationSetComposition } from "./remotion/RelationSetComposition";
import { ReflectionsComposition } from "./remotion/ReflectionsComposition";
import { PropertiesComposition } from "./remotion/PropertiesComposition";
import { EquivalenceComposition } from "./remotion/EquivalenceComposition";
import { OrdersComposition } from "./remotion/OrdersComposition";
import { GraphsComposition } from "./remotion/GraphsComposition";
import { TreesComposition } from "./remotion/TreesComposition";
import { OperationsComposition } from "./remotion/OperationsComposition";
import type { Interactive, TopicModule } from "./topic-module-types";

interface RelationSetLabsEntryProps {
  interactive: Interactive;
}

function RelationSetLabsEntry({ interactive }: RelationSetLabsEntryProps) {
  return <RelationSetLabs configuration={interactive.relationSet} challenge={interactive.challenge} />;
}

function ReflectionsLabsEntry({ interactive }: RelationSetLabsEntryProps) {
  return <ReflectionsLabs configuration={interactive.reflections} challenge={interactive.challenge} />;
}

function PropertiesLabsEntry({ interactive }: RelationSetLabsEntryProps) {
  return <PropertiesLabs configuration={interactive.properties} challenge={interactive.challenge} />;
}

function EquivalenceLabsEntry({ interactive }: RelationSetLabsEntryProps) {
  return <EquivalenceLabs configuration={interactive.equivalence} challenge={interactive.challenge} />;
}

function OrdersLabsEntry({ interactive }: RelationSetLabsEntryProps) {
  return <OrdersLabs configuration={interactive.orders} challenge={interactive.challenge} />;
}

function GraphsLabsEntry({ interactive }: RelationSetLabsEntryProps) {
  return <GraphsLabs configuration={interactive.graphs} challenge={interactive.challenge} />;
}

function TreesLabsEntry({ interactive }: RelationSetLabsEntryProps) {
  return <TreesLabs configuration={interactive.trees} challenge={interactive.challenge} />;
}

function OperationsLabsEntry({ interactive }: RelationSetLabsEntryProps) {
  return <OperationsLabs configuration={interactive.operations} challenge={interactive.challenge} />;
}

/** Bespoke labs and animation of each topic in the chapter "Relasi". */
export const RELATION_TOPIC_MODULES: Record<string, TopicModule> = {
  "relasi-sebagai-himpunan": { Labs: RelationSetLabsEntry, Composition: RelationSetComposition },
  "renungan-relasi": { Labs: ReflectionsLabsEntry, Composition: ReflectionsComposition },
  "sifat-khusus-relasi": { Labs: PropertiesLabsEntry, Composition: PropertiesComposition },
  "relasi-ekuivalensi": { Labs: EquivalenceLabsEntry, Composition: EquivalenceComposition },
  urutan: { Labs: OrdersLabsEntry, Composition: OrdersComposition },
  graf: { Labs: GraphsLabsEntry, Composition: GraphsComposition },
  pohon: { Labs: TreesLabsEntry, Composition: TreesComposition },
  "operasi-relasi": { Labs: OperationsLabsEntry, Composition: OperationsComposition },
};
