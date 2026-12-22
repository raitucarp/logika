import { useEffect, useState } from "react";
import { once } from "lodash-es";
import { DataTexture, TextureLoader, type Texture } from "three";
import { ThreeSetup } from "./three-setup";

/** The fibres of the paper the whole scene is drawn on: the height map of the painted daluang texture. */
const PAPER_FIBRE = "/images/tekstur/peta/serat-daluang-tinggi.webp";

/** Middle grey: the ink pass multiplies by 0.9 + 0.2 × fibre, which leaves every colour as it is at one half. */
const MIDDLE_GREY = 128;
const OPAQUE = 255;

/** A one-pixel fibre that changes nothing, so the ink pass can draw before the real fibre has arrived. */
const createSmoothPaper = () => {
  const paper = new DataTexture(new Uint8Array([MIDDLE_GREY, MIDDLE_GREY, MIDDLE_GREY, OPAQUE]), 1, 1);
  ThreeSetup.markChanged(paper);
  return paper;
};

export const SMOOTH_PAPER = createSmoothPaper();

const repeatAcrossScreen = (fibre: Texture) => {
  ThreeSetup.repeatEverywhere(fibre);
  return fibre;
};

/** One download for every stage on the page, started by the first stage that draws. */
const downloadPaperFibre = () => new TextureLoader().loadAsync(PAPER_FIBRE).then(repeatAcrossScreen);
const loadPaperFibre = once(downloadPaperFibre);

/**
 * The paper fibre for the ink pass, without ever making the scene wait for it: smooth paper first, the real fibre
 * once it has arrived. A fibre that fails to load leaves the paper smooth.
 */
export function usePaperFibre(): Texture {
  const [fibre, setFibre] = useState<Texture>(SMOOTH_PAPER);
  const fetchFibre = () => {
    const isCancelled = { current: false };
    const showFibre = (loaded: Texture) => {
      if (!isCancelled.current) setFibre(loaded);
    };
    const keepSmoothPaper = () => undefined;
    loadPaperFibre().then(showFibre, keepSmoothPaper);
    const cancel = () => {
      isCancelled.current = true;
    };
    return cancel;
  };
  useEffect(fetchFibre, []);
  return fibre;
}
