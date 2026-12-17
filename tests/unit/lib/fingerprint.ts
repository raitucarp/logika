import { createHash } from "node:crypto";

/**
 * A short, stable digest of any JSON-able output. Snapshots keep readable samples in full and only the
 * digest of everything else, so a change anywhere fails the test without a multi-megabyte snapshot file.
 */
export function fingerprint(output: unknown): string {
  const serialized = JSON.stringify(output);
  const digest = createHash("sha256").update(serialized).digest("hex");
  return digest.slice(0, 16);
}
