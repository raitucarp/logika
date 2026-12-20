import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

const unitTestFiles = ["tests/unit/**/*.test.ts", "tests/unit/**/*.test.tsx"];
/** On a developer's machine the first failure ends the run, so it can be fixed at once. */
const bail = process.env.CI ? 0 : 1;
const testOptions = { environment: "node", include: unitTestFiles, restoreMocks: true, bail };
const resolveOptions = { tsconfigPaths: true };

export default defineConfig({
  plugins: [react()],
  resolve: resolveOptions,
  test: testOptions,
});
