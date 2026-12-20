import { once } from "lodash-es";

const probeGraphicsSupport = () => {
  try {
    const probeCanvas = document.createElement("canvas");
    return Boolean(probeCanvas.getContext("webgl2"));
  } catch {
    return false;
  }
};

/** Asked once per page: whether the browser can draw the games at all. */
export const supportsWebGl = once(probeGraphicsSupport);
