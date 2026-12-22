import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// First patched version of each advisory-named package (krizaka-internal#7488). Every copy in the lockfile must reach it:
// zod GHSA-mrhx-c7xc-m3w5 (memory exhaustion on oversized constrained collections) is fixed in 4.6.6, and no 3.x release is patched.
const FLOORS: Readonly<Record<string, string>> = { zod: "4.6.6" };

const parts = (version: string) =>
  version.split(".").map((n) => Number.parseInt(n, 10));

function isBelow(version: string, minimum: string): boolean {
  const [a, b] = [parts(version), parts(minimum)];
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] < b[i];
  return false;
}

/** Versions of `name` in the lockfile's `packages:` entries (two-space indent, `name@version:`). */
function resolvedVersions(lock: string, name: string): string[] {
  const found = new Set<string>();
  for (const line of lock.split("\n")) {
    const match = /^ {2}'?([^@\s']+|@[^@\s']+)@(\d[^\s:('"]*)/.exec(line);
    if (match && match[1] === name) found.add(match[2]);
  }
  return [...found];
}

test("every copy of an advisory-named package is at or above its first patched version", () => {
  const lock = readFileSync(
    new URL("../pnpm-lock.yaml", import.meta.url),
    "utf8"
  );
  for (const [name, floor] of Object.entries(FLOORS)) {
    const versions = resolvedVersions(lock, name);
    assert.ok(versions.length > 0, `${name} is not in the lockfile`);
    for (const v of versions)
      assert.ok(
        !isBelow(v, floor),
        `${name}@${v} is below ${floor}: its Dependabot alert is open`
      );
  }
});
