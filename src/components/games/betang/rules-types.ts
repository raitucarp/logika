export interface IsFromDoorOnwardInput {
  from: number;
}

export interface IsNotExceptedInput {
  except?: number[];
}

export interface IsOnStepInput {
  from: number;
  step: number;
}

export interface IsSquareDoorInput {
  both?: boolean;
}

export interface IsMultipleDoorInput {
  of: number[];
}

export interface IsListedDoorInput {
  items: number[];
}

export interface MultipleTarget {
  readonly kind: "mult";
  readonly of: number[];
}

export interface WhenLinearInput {
  slope: number;
  intercept: number;
}
