export interface SubsetsLabConfiguration {
  latticeEyebrow: string;
  latticeTitle: string;
  latticeHint: string;
  latticeInspectPrefix: string;
  selectionPrefix: string;
  instruction: string;
  powerEyebrow: string;
  powerTitle: string;
  baseSymbols: string[];
  baseSetPrefix: string;
  memberUnit: string;
  powerSetMiddle: string;
  subsetSuffix: string;
  sizeSuffix: string;
  newTagPrefix: string;
}

export interface ImportantSetsSample {
  id: string;
  label: string;
  tex: string;
  isNatural: boolean;
  isInteger: boolean;
  isRational: boolean;
  isReal: boolean;
  note: string;
}

export interface ImportantSetsLabConfiguration {
  layersEyebrow: string;
  layersTitle: string;
  pickHint: string;
  samples: ImportantSetsSample[];
  rings: { id: "isNatural" | "isInteger" | "isRational" | "isReal"; symbol: string; label: string; color: string }[];
  loomEyebrow: string;
  loomTitle: string;
  loomHint: string;
  addZeroLabel: string;
  addOneLabel: string;
  popLabel: string;
  clearLabel: string;
  currentPrefix: string;
  emptyStringLabel: string;
}

export interface UnionsLabConfiguration {
  vennEyebrow: string;
  vennTitle: string;
  disjointBadge: string;
  universe: string[];
  firstSetLabel: string;
  secondSetLabel: string;
  cards: { union: string; intersection: string; differenceFirstSecond: string; differenceSecondFirst: string };
  familyEyebrow: string;
  familyTitle: string;
  familyUniverse: string[];
  boxPrefix: string;
  boxSuffix: string;
  bigUnionLabel: string;
  bigInterLabel: string;
}
