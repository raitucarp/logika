import type { Page } from "@playwright/test";

const RELEASED_MARK = "data-shaders-released";

/**
 * Runs in the page, before its own scripts. The graphics card answers that no program is ready until the test lets it,
 * so the time a scene spends waiting for its programs does not depend on the machine.
 */
const holdPrograms = (releasedMark: string) => {
  /** COMPLETION_STATUS_KHR, from the KHR_parallel_shader_compile extension. */
  const completionStatus = 0x91b1;
  const { prototype: webGl } = WebGL2RenderingContext;
  const { getProgramParameter } = webGl;
  webGl.getProgramParameter = function answerWhenReleased(program, parameterName) {
    const isReleased = document.documentElement.hasAttribute(releasedMark);
    const isHeld = parameterName === completionStatus && !isReleased;
    return isHeld ? false : getProgramParameter.call(this, program, parameterName);
  };
};

const addMark = (mark: string) => document.documentElement.setAttribute(mark, "");

/** Call before opening the page. */
export const holdShaders = (page: Page) => page.addInitScript(holdPrograms, RELEASED_MARK);
export const releaseShaders = (page: Page) => page.evaluate(addMark, RELEASED_MARK);
