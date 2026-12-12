/** Wording + sample data for the bespoke labs of the "pasangan-dan-produk" topic. */
export interface PairsLabPairConfig {
  eyebrow: string;
  title: string;
  hint: string;
  elements: string[];
  firstLabel: string;
  secondLabel: string;
  swapLabel: string;
  unorderedLabel: string;
  orderedLabel: string;
  kuratowskiLabel: string;
  equalVerdict: string;
  differentVerdict: string;
  sameElementNote: string;
  readFirstNote: string;
  readSecondNote: string;
  boxOuterLabel: string;
  boxFirstLabel: string;
  boxSecondLabel: string;
}

export interface PairsLabProductConfig {
  eyebrow: string;
  title: string;
  hint: string;
  universeA: string[];
  universeB: string[];
  setALabel: string;
  setBLabel: string;
  rowPrefix: string;
  countLabel: string;
  emptyNote: string;
  swapLabel: string;
  swappedNote: string;
  inspectPrefix: string;
}

export interface PairsLabCubeConfig {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  alphabet: string[];
  sizeLabel: string;
  powerLabel: string;
  inspectPrefix: string;
  nestedLabel: string;
  wordLabel: string;
  countLabel: string;
  wordsTitle: string;
  wordsHint: string;
  emptyWordLabel: string;
  lengthPrefix: string;
  moreSuffix: string;
}

export interface PairsLabConfig {
  pair: PairsLabPairConfig;
  product: PairsLabProductConfig;
  cube: PairsLabCubeConfig;
}
