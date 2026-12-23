/** One shape of a pictogram, drawn on a 24 × 24 grid. */
export interface IconShape {
  readonly tag: "circle" | "ellipse" | "path" | "rect";
  readonly attributes: Readonly<Record<string, string | number>>;
}

export const circle = (centreX: number, centreY: number, radius: number, fill: string): IconShape => ({
  tag: "circle",
  attributes: { cx: centreX, cy: centreY, r: radius, fill },
});
export const turned = (shape: IconShape, degrees: number): IconShape => ({
  ...shape,
  attributes: { ...shape.attributes, transform: `rotate(${degrees} 12 12)` },
});
