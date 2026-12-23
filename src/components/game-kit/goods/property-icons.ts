import { GOOD_ICONS } from "./good-icons";
import { circle, type IconShape } from "./icon-shape";

/** An open crate with nothing in it: the picture of the empty set. */
export const EMPTY_CRATE_ICON: readonly IconShape[] = [
  {
    tag: "path",
    attributes: {
      d: "M3 9 L12 5 L21 9 L21 18 L12 22 L3 18Z",
      fill: "#b98a52",
      stroke: "#6b4a2a",
      strokeWidth: 1.2,
      strokeLinejoin: "round",
    },
  },
  {
    tag: "path",
    attributes: { d: "M3 9 L12 13 L21 9 M12 13 L12 22", stroke: "#6b4a2a", strokeWidth: 1.2, fill: "none" },
  },
  { tag: "path", attributes: { d: "M5 9.4 L12 6.3 L19 9.4 L12 12.4Z", fill: "#4a3320" } },
];

/** The properties set-builder signs ask about, each with an emblem of its own. */
export const PROPERTY_ICONS: Readonly<Record<string, readonly IconShape[]>> = {
  bintang: [GOOD_ICONS.belimbing[0]],
  bulat: [{ tag: "circle", attributes: { cx: 12, cy: 12, r: 8, fill: "none", stroke: "#3b4a6b", strokeWidth: 2.4 } }],
  kuning: [circle(12, 12, 8, "#e6c02e")],
  ungu: [circle(12, 12, 8, "#5e2a6e")],
  buah: [
    circle(9, 14, 6, "#d0503a"),
    circle(15.5, 13, 5.5, "#e09a2a"),
    { tag: "rect", attributes: { x: 11.4, y: 3, width: 1.4, height: 5, fill: "#4f7a32" } },
  ],
  genap: [circle(8, 12, 3.4, "#2f6b4a"), circle(16, 12, 3.4, "#2f6b4a")],
  sempurna: [circle(12, 12, 8, "#2f6b4a"), circle(12, 12, 4, "#f3e8cf")],
  semua: [circle(5, 12, 2.6, "#2f6b4a"), circle(12, 12, 2.6, "#2f6b4a"), circle(19, 12, 2.6, "#2f6b4a")],
  rempah: [
    circle(12, 13, 6, "#5b3420"),
    { tag: "path", attributes: { d: "M12 3 L12 8", stroke: "#4a2616", strokeWidth: 2.4, strokeLinecap: "round" } },
  ],
};
