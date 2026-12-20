export const whenZeroLimit = () => "zero" as const;

export const whenLimitAboveZero = () => "pos" as const;

export const otherwiseNegative = () => "neg" as const;
