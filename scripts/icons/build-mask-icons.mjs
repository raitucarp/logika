/**
 * Writes src/app/mask-icons.css from src/data/mask-icons.json. Run with `node scripts/icons/build-mask-icons.mjs`
 * after adding an icon to the list; a unit test fails while the stylesheet and the list disagree.
 */
import { writeFileSync } from "node:fs";
import { maskIconCss } from "./mask-icon-css.mjs";

const STYLESHEET = new URL("../../src/app/mask-icons.css", import.meta.url);

writeFileSync(STYLESHEET, maskIconCss());
console.log("mask icons written");
