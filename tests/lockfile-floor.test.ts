import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// First patched version of each advisory-named package, one floor per major (krizaka-internal#7488, #7063).
// A copy takes the floor of its own major; a copy of a major below the lowest floor takes the lowest one, so it fails.
// zod GHSA-mrhx-c7xc-m3w5 (memory exhaustion on oversized constrained collections): fixed in 4.6.6, no 3.x release is patched.
// semver GHSA-rfgr-cjwv-66j6 (ReDoS in range parsing): 5.7.3, 6.3.2, 7.8.6.
// postcss-selector-parser GHSA-67xj-gfww-g738 (quadratic selector parsing): 6.1.6, 7.1.8.
const FLOORS: Readonly<Record<string, Readonly<Record<number, string>>>> = {
  zod: { 4: "4.6.6" },
  semver: { 5: "5.7.3", 6: "6.3.2", 7: "7.8.6" },
  "postcss-selector-parser": { 6: "6.1.6", 7: "7.1.8" },
};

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

function floorOf(name: string, version: string): string {
  const byMajor = FLOORS[name];
  const major = parts(version)[0];
  if (byMajor[major]) return byMajor[major];
  const lowest = Math.min(...Object.keys(byMajor).map(Number));
  return major < lowest ? byMajor[lowest] : "0.0.0";
}

/** The copies of `lock` that sit below their floor, as « name@version (floor) ». A package of the table gone from the lock is reported. */
function belowFloor(lock: string, names: readonly string[]): string[] {
  const reports: string[] = [];
  for (const name of names) {
    const versions = resolvedVersions(lock, name);
    if (versions.length === 0) reports.push(`${name} is not in the lockfile`);
    for (const v of versions)
      if (isBelow(v, floorOf(name, v)))
        reports.push(`${name}@${v} (floor ${floorOf(name, v)})`);
  }
  return reports;
}

const lockfile = () =>
  readFileSync(new URL("../pnpm-lock.yaml", import.meta.url), "utf8");

test("every copy of an advisory-named package is at or above its first patched version", () => {
  assert.deepEqual(belowFloor(lockfile(), ["zod"]), []);
});

test("every semver copy is at or above the patched release of its own major", () => {
  assert.deepEqual(belowFloor(lockfile(), ["semver"]), []);
});

test("every postcss-selector-parser copy is at or above the patched release of its own major", () => {
  assert.deepEqual(belowFloor(lockfile(), ["postcss-selector-parser"]), []);
});

test("a copy of a major below its lowest floor is reported", () => {
  const lock = [
    "packages:",
    "",
    "  zod@3.25.76:",
    "  semver@4.3.6:",
    "  postcss-selector-parser@5.0.0:",
  ].join("\n");
  assert.deepEqual(
    belowFloor(lock, ["zod", "semver", "postcss-selector-parser"]),
    [
      "zod@3.25.76 (floor 4.6.6)",
      "semver@4.3.6 (floor 5.7.3)",
      "postcss-selector-parser@5.0.0 (floor 6.1.6)",
    ]
  );
});

test("a major of the table gone from the lockfile passes, and a package gone is reported", () => {
  const lock = "packages:\n\n  semver@6.3.2:\n";
  assert.deepEqual(belowFloor(lock, ["semver"]), []);
  assert.deepEqual(belowFloor(lock, ["zod"]), ["zod is not in the lockfile"]);
});
