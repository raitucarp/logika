/**
 * Kin-group colours shared by the 2D board, the remainder bins and the 3D village. The first three are
 * the ikat dyes of the three woe of Kampung Sekerabat: indigo (nila), noni red (mengkudu), turmeric (kunyit).
 */
export const CLASS_HEX = [
  "#4a5bc4",
  "#d0452f",
  "#e0a930",
  "#1f8f8a",
  "#3c8d4f",
  "#c2558f",
  "#8a5a36",
  "#2f8fc0",
  "#7a6a5a",
];

/** Colour of a house that belongs to no kin group yet. */
export const NEUTRAL_HEX = "#8a94a6";

export const classHex = (index: number) => (index < 0 ? NEUTRAL_HEX : CLASS_HEX[index % CLASS_HEX.length]);

/** Same colour at a lower opacity, for fills behind chips and nodes. */
export const classTint = (index: number, percent: number) =>
  `color-mix(in srgb, ${classHex(index)} ${percent}%, transparent)`;
