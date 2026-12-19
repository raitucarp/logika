export type Stars = 1 | 2 | 3;

/** Stars earned for a score: three or more gives three, and a finished level never gives fewer than one. */
export const toStars = (score: number): Stars => {
  if (score >= 3) return 3;
  return score >= 2 ? 2 : 1;
};
