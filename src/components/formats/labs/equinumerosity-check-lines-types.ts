export interface WhenDinerMissingInput {
  missing: [string, ...string[]];
}

export interface WhenDinerDoubledInput {
  doubled: [string, ...string[]];
}

export interface WhenSharedInput {
  shared: [{ to: string; from: string; from2: string }, ...{ to: string; from: string; from2: string }[]];
}

export interface WhenPlateIdleInput {
  idle: [string, ...string[]];
}

export interface WhenWithClashInput {
  clash: { firstMember: number; secondMember: number; image: number };
}

export interface WhenWithMissInput {
  miss: number;
}

export type NameOfFunction = (id: string) => string;
