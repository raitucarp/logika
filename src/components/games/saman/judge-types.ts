export interface WhenUnplacedInput {
  who: string[];
}

export interface BrokenFlaw {
  readonly kind: "broken";
  readonly empty: string[];
  readonly shared: string[];
}

export interface UnshownFlaw {
  readonly kind: "unshown";
  readonly empty: string[];
  readonly shared: string[];
}

export interface WhenCallsInput {
  left: number;
}

export interface FlawTextInput {
  readonly empty: string[];
  readonly shared: string[];
}
