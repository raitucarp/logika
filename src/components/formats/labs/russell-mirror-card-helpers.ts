export const TAP_SHRINK = { scale: 0.95 };

export const VERDICT_FROM = { opacity: 0, y: 10 };

export const VERDICT_TO = { opacity: 1, y: 0 };

export const RUSSELL_MIRROR_CARD_CHAIN_MOTION = { initial: false } as const;

export const whenNothingAssumed = () => [];

export const whenWithoutAssumption = () => "idle" as const;

export const whenReachedEnd = () => "flip" as const;

export const whenAssumedInside = () => "in" as const;

export const whenAssumptionOut = () => "out" as const;
