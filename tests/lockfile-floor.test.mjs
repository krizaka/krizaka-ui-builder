import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// parse5 GHSA advisory (krizaka-internal#7670): the first patched version is 8.1.1.
const FLOOR = [8, 1, 1];

const isBelow = (version) => {
  const parts = version.split(".").map((n) => Number.parseInt(n, 10));
  for (let i = 0; i < 3; i++) if (parts[i] !== FLOOR[i]) return parts[i] < FLOOR[i];
  return false;
};

test("every parse5 copy is at or above 8.1.1", () => {
  const lock = readFileSync(new URL("../pnpm-lock.yaml", import.meta.url), "utf8");
  const versions = new Set();
  for (const line of lock.split("\n")) {
    const match = /^ {2}'?parse5@(\d[^\s:('"]*)/.exec(line);
    if (match) versions.add(match[1]);
  }
  assert.ok(versions.size > 0, "parse5 is not in the lockfile");
  for (const v of versions) assert.ok(!isBelow(v), `parse5@${v} is below 8.1.1`);
});
