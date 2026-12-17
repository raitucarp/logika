import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

const unitTestFiles = ["tests/unit/**/*.test.ts", "tests/unit/**/*.test.tsx"];
const testOptions = { environment: "node", include: unitTestFiles, restoreMocks: true };
const resolveOptions = { tsconfigPaths: true };

export default defineConfig({
  plugins: [react()],
  resolve: resolveOptions,
  test: testOptions,
});
