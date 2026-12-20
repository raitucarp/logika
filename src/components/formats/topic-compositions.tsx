"use client";

import type { ComponentType } from "react";
import { ExtensionalityComposition } from "./remotion/ExtensionalityComposition";
import { SubsetsComposition } from "./remotion/SubsetsComposition";
import { ImportantSetsComposition } from "./remotion/ImportantSetsComposition";
import { UnionsIntersectionsComposition } from "./remotion/UnionsIntersectionsComposition";
import { PairsComposition } from "./remotion/PairsComposition";
import { RussellComposition } from "./remotion/RussellComposition";
import { RelationSetComposition } from "./remotion/RelationSetComposition";
import { ReflectionsComposition } from "./remotion/ReflectionsComposition";
import { PropertiesComposition } from "./remotion/PropertiesComposition";
import { EquivalenceComposition } from "./remotion/EquivalenceComposition";
import { OrdersComposition } from "./remotion/OrdersComposition";
import { GraphsComposition } from "./remotion/GraphsComposition";
import { TreesComposition } from "./remotion/TreesComposition";
import { OperationsComposition } from "./remotion/OperationsComposition";
import { FunctionBasicsComposition } from "./remotion/FunctionBasicsComposition";
import { FunctionKindsComposition } from "./remotion/FunctionKindsComposition";
import { FunctionGraphsComposition } from "./remotion/FunctionGraphsComposition";
import { InversesComposition } from "./remotion/InversesComposition";
import { ChainComposition } from "./remotion/ChainComposition";
import { PartialComposition } from "./remotion/PartialComposition";
import { EnumerationComposition } from "./remotion/EnumerationComposition";
import { ZigzagComposition } from "./remotion/ZigzagComposition";
import { PairingComposition } from "./remotion/PairingComposition";
import { PairingAltComposition } from "./remotion/PairingAltComposition";
import { DiagonalComposition } from "./remotion/DiagonalComposition";
import { ReductionComposition } from "./remotion/ReductionComposition";
import { CantorComposition } from "./remotion/CantorComposition";
import { EquinumerosityComposition } from "./remotion/EquinumerosityComposition";
import { SchroderComposition } from "./remotion/SchroderComposition";
import { IntegersComposition } from "./remotion/IntegersComposition";
import { RationalsComposition } from "./remotion/RationalsComposition";
import { RealLineComposition } from "./remotion/RealLineComposition";
import { CutsComposition } from "./remotion/CutsComposition";
import { CauchyComposition } from "./remotion/CauchyComposition";
import { ArithmeticReflectionsComposition } from "./remotion/ArithmeticReflectionsComposition";
import { OrderedFieldsComposition } from "./remotion/OrderedFieldsComposition";
import type { CompositionProps } from "./remotion/StageHeader";

/** The animation of each topic, shown by the animation format only. */
const TOPIC_COMPOSITIONS: Record<string, ComponentType<CompositionProps>> = {
  ekstensionalitas: ExtensionalityComposition,
  "himpunan-bagian": SubsetsComposition,
  "himpunan-penting": ImportantSetsComposition,
  "gabungan-dan-irisan": UnionsIntersectionsComposition,
  "pasangan-dan-produk": PairsComposition,
  "paradoks-russell": RussellComposition,
  "relasi-sebagai-himpunan": RelationSetComposition,
  "renungan-relasi": ReflectionsComposition,
  "sifat-khusus-relasi": PropertiesComposition,
  "relasi-ekuivalensi": EquivalenceComposition,
  urutan: OrdersComposition,
  graf: GraphsComposition,
  pohon: TreesComposition,
  "operasi-relasi": OperationsComposition,
  "dasar-fungsi": FunctionBasicsComposition,
  "jenis-fungsi": FunctionKindsComposition,
  "fungsi-sebagai-relasi": FunctionGraphsComposition,
  "invers-fungsi": InversesComposition,
  "komposisi-fungsi": ChainComposition,
  "fungsi-parsial": PartialComposition,
  "himpunan-terbilang": EnumerationComposition,
  "zig-zag-cantor": ZigzagComposition,
  "fungsi-pemasangan": PairingComposition,
  "pemasangan-alternatif": PairingAltComposition,
  "himpunan-tak-terbilang": DiagonalComposition,
  reduksi: ReductionComposition,
  "teorema-cantor": CantorComposition,
  "sama-banyak": EquinumerosityComposition,
  "schroder-bernstein": SchroderComposition,
  "bilangan-bulat": IntegersComposition,
  "bilangan-rasional": RationalsComposition,
  "garis-real": RealLineComposition,
  "potongan-dedekind": CutsComposition,
  "barisan-cauchy": CauchyComposition,
  "renungan-aritmetisasi": ArithmeticReflectionsComposition,
  "gelanggang-dan-medan": OrderedFieldsComposition,
};

export function getTopicComposition(slug: string): ComponentType<CompositionProps> | undefined {
  return TOPIC_COMPOSITIONS[slug];
}
