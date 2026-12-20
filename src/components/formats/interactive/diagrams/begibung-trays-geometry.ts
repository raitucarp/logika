import { map, round } from "lodash-es";
import { INK, washOf } from "./inks";

export const WOOD = washOf(INK.gold, 16);

export const centerX = 60;

export const centerY = 32;

export const SUBS = ["₁", "₂", "₃", "₄"];

const createAngle = (halfTurns: number) => halfTurns * Math.PI;

/** The four guests sit on the diagonals of the berugaq floor: t₁ front left, then round. */
const ANGLES = map([0.75, 0.25, -0.25, -0.75], createAngle);

const point = (radius: number, angle: number, squash = 0.62) => ({
  x: round(centerX + radius * Math.cos(angle), 2),
  y: round(centerY + radius * Math.sin(angle) * squash, 2),
});

export const guestAt = (index: number) => point(25, ANGLES[index]);

export const plateAt = (index: number) => point(15, ANGLES[index]);

/** Kobokan k_i: right of plate p_i as guest t_i sees it. */
export const bowlAt = (index: number) => {
  const plate = plateAt(index);
  const angle = ANGLES[index];
  return { x: round(plate.x + 6 * Math.sin(angle), 2), y: round(plate.y - 6 * Math.cos(angle) * 0.62, 2) };
};
