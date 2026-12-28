/** The characteristic hue of a picture: the saturation-weighted circular mean of its clearly coloured pixels. */
import { chunk, filter, map, sumBy } from "lodash-es";
import sharp from "sharp";

const SAMPLE_SIDE = 48;
const CHANNELS = 3;
const LEAST_SATURATION = 0.15;
const DARKEST = 0.15;
const LIGHTEST = 0.85;
const DEGREES_PER_RADIAN = 180 / Math.PI;
const FULL_TURN = 360;
const HUE_SECTOR = 60;

const toShare = (byte) => byte / 255;

/** Hue in degrees, saturation and lightness from 0 to 1, of one pixel given as bytes. */
const hueSaturationLightnessOf = ([redByte, greenByte, blueByte]) => {
  const [red, green, blue] = map([redByte, greenByte, blueByte], toShare);
  const brightest = Math.max(red, green, blue);
  const dimmest = Math.min(red, green, blue);
  const lightness = (brightest + dimmest) / 2;
  const spread = brightest - dimmest;
  if (spread === 0) return { hue: 0, saturation: 0, lightness };
  const saturation = lightness > 0.5 ? spread / (2 - brightest - dimmest) : spread / (brightest + dimmest);
  const sector = (() => {
    if (brightest === red) return (green - blue) / spread + (green < blue ? 6 : 0);
    if (brightest === green) return (blue - red) / spread + 2;
    return (red - green) / spread + 4;
  })();
  return { hue: sector * HUE_SECTOR, saturation, lightness };
};

const isClearlyColoured = ({ saturation, lightness }) =>
  saturation > LEAST_SATURATION && lightness > DARKEST && lightness < LIGHTEST;

const acrossOf = ({ hue, saturation }) => Math.cos(hue / DEGREES_PER_RADIAN) * saturation;
const upOf = ({ hue, saturation }) => Math.sin(hue / DEGREES_PER_RADIAN) * saturation;

/** Degrees from 0 to 360 of the weighted mean of the given hues, each weighted by its saturation. */
export const meanHueOf = (colours) => {
  const across = sumBy(colours, acrossOf);
  const up = sumBy(colours, upOf);
  return (Math.atan2(up, across) * DEGREES_PER_RADIAN + FULL_TURN) % FULL_TURN;
};

/** The characteristic hue of the picture at this path, in whole degrees. */
export async function imageHueOf(path) {
  const pixels = await sharp(path).removeAlpha().resize(SAMPLE_SIDE, SAMPLE_SIDE).raw().toBuffer();
  const colours = filter(map(chunk([...pixels], CHANNELS), hueSaturationLightnessOf), isClearlyColoured);
  return Math.round(meanHueOf(colours));
}
