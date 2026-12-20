import type { Page } from "@playwright/test";

/** Enough frames for every part to glide to its place. */
const STILL_AFTER_FRAMES = 90;
const STILLED_SCENE = "html[data-scene-stilled]";

/**
 * Runs in the page, before its own scripts. Scenes move on by one step per frame, so how far they have come depends
 * on how fast the machine draws. This ends a loop that draws WebGL after a fixed number of frames, which leaves the
 * scene in the same pose on every machine; the page's other animations go on.
 */
const stopScenesAfter = (frameLimit: number) => {
  const drawnFrames = new WeakMap<FrameRequestCallback, number>();
  const currentFrame = { hasDrawn: false };
  const { prototype: webGl } = WebGL2RenderingContext;
  const { drawElements } = webGl;
  webGl.drawElements = function drawAndNotice(...drawArguments) {
    currentFrame.hasDrawn = true;
    return drawElements.apply(this, drawArguments);
  };

  const requestFrame = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (callback) => {
    const drawnSoFar = drawnFrames.get(callback) ?? 0;
    if (drawnSoFar >= frameLimit) {
      document.documentElement.setAttribute("data-scene-stilled", "");
      return 0;
    }
    const runAndCount = (time: number) => {
      currentFrame.hasDrawn = false;
      callback(time);
      if (currentFrame.hasDrawn) drawnFrames.set(callback, drawnSoFar + 1);
    };
    return requestFrame(runAndCount);
  };
};

/** Call before opening the page. */
export const stillScenes = (page: Page) => page.addInitScript(stopScenesAfter, STILL_AFTER_FRAMES);

/** Drawn on the processor the frames can take two minutes, so only the time allowed for the whole test counts. */
const STILLED_TIMEOUT = { timeout: 0 };
export const waitForStillScene = (page: Page) => page.locator(STILLED_SCENE).waitFor(STILLED_TIMEOUT);
