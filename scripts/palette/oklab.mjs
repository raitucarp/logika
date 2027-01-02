/**
 * Colour arithmetic for the cover palette survey: sRGB bytes to and from OKLab (where distances match how far apart two
 * colours look), OKLCH lightness, chroma and hue, hex text, and the WCAG contrast ratio of two colours.
 */
import { clamp, map, padStart, round } from "lodash-es";

const DEGREES_PER_RADIAN = 180 / Math.PI;
const FULL_TURN = 360;
const BYTE = 255;

/** sRGB channel from 0 to 1 to linear light, and back. */
const toLinear = (channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
const toGamma = (channel) => (channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055);
const toShare = (byte) => byte / BYTE;

/** OKLab of a colour given as sRGB bytes. */
export const oklabOfBytes = ([redByte, greenByte, blueByte]) => {
  const [red, green, blue] = map(map([redByte, greenByte, blueByte], toShare), toLinear);
  const long = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue);
  const middle = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue);
  const short = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue);
  return {
    lightness: 0.2104542553 * long + 0.793617785 * middle - 0.0040720468 * short,
    greenRed: 1.9779984951 * long - 2.428592205 * middle + 0.4505937099 * short,
    blueYellow: 0.0259040371 * long + 0.7827717662 * middle - 0.808675766 * short,
  };
};

/** sRGB bytes of an OKLab colour, clipped into the screen's gamut. */
export const bytesOfOklab = ({ lightness, greenRed, blueYellow }) => {
  const long = (lightness + 0.3963377774 * greenRed + 0.2158037573 * blueYellow) ** 3;
  const middle = (lightness - 0.1055613458 * greenRed - 0.0638541728 * blueYellow) ** 3;
  const short = (lightness - 0.0894841775 * greenRed - 1.291485548 * blueYellow) ** 3;
  const linear = [
    4.0767416621 * long - 3.3077115913 * middle + 0.2309699292 * short,
    -1.2684380046 * long + 2.6097574011 * middle - 0.3413193965 * short,
    -0.0041960863 * long - 0.7034186147 * middle + 1.707614701 * short,
  ];
  const toByte = (channel) => round(clamp(toGamma(clamp(channel, 0, 1)), 0, 1) * BYTE);
  return map(linear, toByte);
};

/** Lightness, chroma and hue in degrees of an OKLab colour. */
export const oklchOf = ({ lightness, greenRed, blueYellow }) => ({
  lightness,
  chroma: Math.hypot(greenRed, blueYellow),
  hue: (Math.atan2(blueYellow, greenRed) * DEGREES_PER_RADIAN + FULL_TURN) % FULL_TURN,
});

/** The OKLab colour of the given lightness, chroma and hue. */
export const oklabOfOklch = ({ lightness, chroma, hue }) => ({
  lightness,
  greenRed: chroma * Math.cos(hue / DEGREES_PER_RADIAN),
  blueYellow: chroma * Math.sin(hue / DEGREES_PER_RADIAN),
});

const hexPairOf = (byte) => padStart(byte.toString(16), 2, "0");

export const hexOfBytes = (bytes) => `#${map(bytes, hexPairOf).join("")}`;

const bytePairsOf = (hex) => [hex.slice(1, 3), hex.slice(3, 5), hex.slice(5, 7)];
const byteOfPair = (pair) => Number.parseInt(pair, 16);

export const bytesOfHex = (hex) => map(bytePairsOf(hex), byteOfPair);

/** WCAG relative luminance of sRGB bytes. */
const luminanceOf = (bytes) => {
  const [red, green, blue] = map(map(bytes, toShare), toLinear);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

/** WCAG contrast ratio of two hex colours, from 1 to 21. */
export const contrastOf = (firstHex, secondHex) => {
  const luminances = [luminanceOf(bytesOfHex(firstHex)), luminanceOf(bytesOfHex(secondHex))];
  return (Math.max(...luminances) + 0.05) / (Math.min(...luminances) + 0.05);
};

/** The colour `share` of the way from `base` to `tint`, mixed in OKLab as CSS `color-mix(in oklab, …)` does. */
export const mixOf = (tintHex, share, baseHex) => {
  const tint = oklabOfBytes(bytesOfHex(tintHex));
  const base = oklabOfBytes(bytesOfHex(baseHex));
  const blend = (key) => base[key] + (tint[key] - base[key]) * share;
  return hexOfBytes(
    bytesOfOklab({ lightness: blend("lightness"), greenRed: blend("greenRed"), blueYellow: blend("blueYellow") })
  );
};
