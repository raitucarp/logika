import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import nextConfiguration from "../../../next.config";

/*
 * The 404 page leans on Next.js's experimental global-not-found.tsx. The built page itself is checked end to end in
 * tests/e2e/not-found.spec.ts; this guards the setup it depends on.
 */
const GLOBAL_NOT_FOUND_FILE = "src/app/global-not-found.tsx";
/** A root not-found.tsx would be sent inside every page's payload, header and footer included. */
const ROOT_NOT_FOUND_FILES = ["src/app/not-found.tsx", "src/app/not-found.jsx", "src/app/not-found.js"];

describe("the site-wide 404 page", () => {
  it("is turned on in the Next.js configuration of a static export", () => {
    expect(nextConfiguration.output).toBe("export");
    expect(nextConfiguration.experimental?.globalNotFound).toBe(true);
  });

  it("is the global one, with no root not-found page beside it", () => {
    expect(existsSync(GLOBAL_NOT_FOUND_FILE)).toBe(true);
    expect(ROOT_NOT_FOUND_FILES.filter(existsSync)).toEqual([]);
  });

  it("brings its own styles and the shared document, since it renders outside the root layout", () => {
    const source = readFileSync(GLOBAL_NOT_FOUND_FILE, "utf8");
    expect(source).toContain('import "./globals.css";');
    expect(source).toContain("<RootDocument>");
  });
});
