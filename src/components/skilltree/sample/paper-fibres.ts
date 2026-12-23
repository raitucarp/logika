/**
 * The grain of daluang: long fibres beaten flat, crossing one another, with darker flecks of bark. Drawn once as a small
 * tile by the browser's own noise filter and laid over the whole frame, never per node, so it costs one image.
 */
import { join } from "lodash-es";
const FIBRE_TILE = join(
  [
    "<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'>",
    "<filter id='along'><feTurbulence type='fractalNoise' baseFrequency='0.012 0.42' numOctaves='3' seed='3'/>",
    "<feColorMatrix values='0 0 0 0 0.42 0 0 0 0 0.33 0 0 0 0 0.2 0 0 0 0.16 0'/></filter>",
    "<filter id='across'><feTurbulence type='fractalNoise' baseFrequency='0.38 0.016' numOctaves='2' seed='9'/>",
    "<feColorMatrix values='0 0 0 0 0.42 0 0 0 0 0.33 0 0 0 0 0.2 0 0 0 0.1 0'/></filter>",
    "<rect width='100%' height='100%' filter='url(#along)'/>",
    "<rect width='100%' height='100%' filter='url(#across)'/>",
    "</svg>",
  ],
  ""
);

/** The fibre tile as a style for the overlay that lies over the paper. */
export const PAPER_FIBRES = { backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(FIBRE_TILE)}")` } as const;
