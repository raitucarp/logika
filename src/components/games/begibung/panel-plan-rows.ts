export type KeyId = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "minus" | "back" | "a" | "b" | "disp";

/** Keypad grids: [key, columns spanned] per line (wide: two lines of 9 units; tall: three of 6). */
export const WIDE: [KeyId, number][][] = [
  [
    ["1", 1],
    ["2", 1],
    ["3", 1],
    ["4", 1],
    ["5", 1],
    ["6", 1],
    ["7", 1],
    ["disp", 2],
  ],
  [
    ["8", 1],
    ["9", 1],
    ["0", 1],
    ["minus", 1],
    ["back", 1],
    ["a", 2],
    ["b", 2],
  ],
];

export const TALL: [KeyId, number][][] = [
  [
    ["1", 1],
    ["2", 1],
    ["3", 1],
    ["4", 1],
    ["5", 1],
    ["back", 1],
  ],
  [
    ["6", 1],
    ["7", 1],
    ["8", 1],
    ["9", 1],
    ["0", 1],
    ["minus", 1],
  ],
  [
    ["disp", 2],
    ["a", 2],
    ["b", 2],
  ],
];
