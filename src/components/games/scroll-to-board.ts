/** Room left between the site's header and the top of the board, in pixels. */
const BOARD_GAP = 8;
const HEADER_SELECTOR = "header";

/**
 * Scrolls the page so the board's top, with its goal and counters, sits just under the site's sticky header. The
 * header's height is measured each time, since it differs between a phone and a desktop.
 */
export function scrollToBoard(board: HTMLElement | null): void {
  if (!board) return;
  const header = document.querySelector(HEADER_SELECTOR);
  const headerBottom = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
  const top = board.getBoundingClientRect().top + window.scrollY - headerBottom - BOARD_GAP;
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
}
