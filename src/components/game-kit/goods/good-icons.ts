import { map, range } from "lodash-es";

import { circle, turned, type IconShape } from "./icon-shape";

export type { IconShape } from "./icon-shape";

const eighthOf = (index: number) => index * 45;
const twelfthOf = (index: number) => index * 30;
const eighths = map(range(8), eighthOf);
const ring = map(range(12), twelfthOf);

const starAnisePod = (degrees: number) =>
  turned({ tag: "ellipse", attributes: { cx: 12, cy: 6.2, rx: 2.2, ry: 5, fill: "#6a3220" } }, degrees);
const starAniseSeed = (degrees: number) => turned(circle(12, 5.4, 1.2, "#c08448"), degrees);
const rambutanHair = (degrees: number) =>
  turned(
    { tag: "path", attributes: { d: "M12 4.8 L12 1.6", stroke: "#d0503a", strokeWidth: 1.6, strokeLinecap: "round" } },
    degrees
  );

/**
 * Small flat pictures of the goods, in the colours and outlines of their models, for the formula panel: each member
 * of a set gets a face beside its name.
 */
export const GOOD_ICONS: Readonly<Record<string, readonly IconShape[]>> = {
  pala: [
    circle(12, 13, 7.5, "#5b3420"),
    {
      tag: "path",
      attributes: {
        d: "M6 9 C10 13 9 18 12 20.5 M18 9 C14 13 15 18 12 20.5 M12 5.5 C10.5 11 13.5 15 12 20.5",
        stroke: "#c42a2e",
        strokeWidth: 1.7,
        fill: "none",
      },
    },
  ],
  cengkih: [
    { tag: "rect", attributes: { x: 10.8, y: 9, width: 2.6, height: 13, rx: 1.2, fill: "#4a2616" } },
    {
      tag: "path",
      attributes: { d: "M12 1.5 L13.8 5 L17.8 6.2 L13.8 7.6 L12 11 L10.2 7.6 L6.2 6.2 L10.2 5Z", fill: "#5e3019" },
    },
    circle(12, 6.2, 2.1, "#7b4a2c"),
  ],
  kayumanis: [
    { tag: "rect", attributes: { x: 2.5, y: 6, width: 19, height: 5.5, rx: 2.7, fill: "#9a5a2c" } },
    { tag: "rect", attributes: { x: 2.5, y: 13, width: 19, height: 5.5, rx: 2.7, fill: "#8a4e24" } },
    { tag: "ellipse", attributes: { cx: 19.5, cy: 8.75, rx: 1.5, ry: 2.4, fill: "#5e3216" } },
    { tag: "ellipse", attributes: { cx: 19.5, cy: 15.75, rx: 1.5, ry: 2.4, fill: "#5e3216" } },
  ],
  lada: [
    circle(7.5, 17, 3, "#26201c"),
    circle(12.5, 17.5, 3, "#26201c"),
    circle(17, 16.5, 3, "#3a2c24"),
    circle(10, 12, 3, "#5a2f22"),
    circle(15, 11.5, 3, "#26201c"),
    circle(12.5, 7, 3, "#26201c"),
  ],
  "bunga-lawang": [...map(eighths, starAnisePod), circle(12, 12, 2, "#4a2216"), ...map(eighths, starAniseSeed)],
  kunyit: [
    { tag: "rect", attributes: { x: 3, y: 10, width: 18, height: 5, rx: 2.5, fill: "#a86a2c" } },
    {
      tag: "rect",
      attributes: { x: 9, y: 4, width: 4.5, height: 9, rx: 2.2, fill: "#9a5f26", transform: "rotate(25 11 8)" },
    },
    circle(20, 12.5, 2.2, "#e8a22c"),
    circle(4, 12.5, 2.2, "#e8a22c"),
  ],
  belimbing: [
    {
      tag: "path",
      attributes: {
        d: "M12 2 L14.6 8.6 L21.5 9 L16.2 13.4 L18 20.4 L12 16.6 L6 20.4 L7.8 13.4 L2.5 9 L9.4 8.6Z",
        fill: "#e2bf37",
        stroke: "#a8861c",
        strokeWidth: 1,
        strokeLinejoin: "round",
      },
    },
  ],
  manggis: [
    circle(12, 14, 7.8, "#4a1a34"),
    {
      tag: "ellipse",
      attributes: { cx: 8.8, cy: 6.8, rx: 3.2, ry: 1.6, fill: "#5e6d2c", transform: "rotate(-20 8.8 6.8)" },
    },
    {
      tag: "ellipse",
      attributes: { cx: 15.2, cy: 6.8, rx: 3.2, ry: 1.6, fill: "#5e6d2c", transform: "rotate(20 15.2 6.8)" },
    },
    { tag: "rect", attributes: { x: 11.3, y: 2, width: 1.4, height: 5, fill: "#5e6d2c" } },
  ],
  rambutan: [...map(ring, rambutanHair), circle(12, 12, 7, "#a82a26")],
  mangga: [
    {
      tag: "ellipse",
      attributes: { cx: 12.5, cy: 13.5, rx: 8.5, ry: 6.5, fill: "#e09a2a", transform: "rotate(-18 12.5 13.5)" },
    },
    { tag: "ellipse", attributes: { cx: 7, cy: 5.5, rx: 4, ry: 1.6, fill: "#4f7a32", transform: "rotate(-30 7 5.5)" } },
  ],
};
