import type { Page } from "@playwright/test";

const LATE_SHADERS_COUNT = "data-late-shaders";

/** Runs in the page, before its own scripts: counts the programs prepared after a scene first appears on the page. */
const countLatePrograms = (countAttribute: string) => {
  const { prototype: webGl } = WebGL2RenderingContext;
  const { drawElements, linkProgram } = webGl;
  const shownContexts = new WeakSet<WebGL2RenderingContext>();
  webGl.drawElements = function drawAndNotice(...drawArguments) {
    const isDrawnOnPage = this.getParameter(this.FRAMEBUFFER_BINDING) === null;
    if (isDrawnOnPage) shownContexts.add(this);
    return drawElements.apply(this, drawArguments);
  };
  webGl.linkProgram = function linkAndCount(program) {
    const { documentElement: root } = document;
    const lateCount = Number(root.getAttribute(countAttribute));
    if (shownContexts.has(this)) root.setAttribute(countAttribute, String(lateCount + 1));
    linkProgram.call(this, program);
  };
};

const readCount = (countAttribute: string) => Number(document.documentElement.getAttribute(countAttribute));

/** Call before opening the page. */
export const watchLateShaders = (page: Page) => page.addInitScript(countLatePrograms, LATE_SHADERS_COUNT);
export const countLateShaders = (page: Page) => page.evaluate(readCount, LATE_SHADERS_COUNT);
