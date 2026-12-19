import { once } from "lodash-es";

/** Asked once per page: whether the browser can draw the games at all. */
export const supportsWebGl = once(() => {
  try {
    const probeCanvas = document.createElement("canvas");
    return Boolean(probeCanvas.getContext("webgl2"));
  } catch {
    return false;
  }
});
