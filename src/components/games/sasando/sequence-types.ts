export interface WhenConstInput {
  basePitch: string;
}

export interface WhenInversePitchInput {
  basePitch: string;
  offset: string;
  power?: number;
}

export interface WhenAlternatingPitchInput {
  basePitch: string;
  offset: string;
}

export interface WhenGeometricPitchInput {
  basePitch: string;
  offset: string;
  ratio: string;
}

export interface WhenFlipPitchInput {
  evenPitch: string;
  oddPitch: string;
}

export interface WhenDecimalPitchInput {
  radicand: number;
  up?: boolean;
}

export interface WhenDecimalLimitInput {
  radicand: number;
}

export interface WhenInverseSettlesInput {
  offset: string;
  power?: number;
}

export interface WhenAlternatingSettlesInput {
  offset: string;
}

export interface GeometricTuning {
  ratio: string;
  offset: string;
}

export interface WhenDecimalSettlesInput {
  up?: boolean;
  radicand: number;
}
