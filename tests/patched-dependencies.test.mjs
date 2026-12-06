import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// Dependabot alerts of krizaka-internal#5759 that a parent keeps pinned: the lockfile may hold no version below the patched one.
const PATCHED = {
  minimatch: "11.0.10",
  glob: "14.0.6",
  "js-yaml": "3.15.2",
  browserslist: "4.28.7",
  "baseline-browser-mapping": "2.11.0",
  immutable: "5.1.8",
  esbuild: "0.28.1",
  "@babel/core": "7.29.6",
};
// Old majors that stay (a package that is not in the advisory's range): only the major a pin moves is checked.
const MAJOR_OF = {
  minimatch: 11,
  glob: 14,
  "js-yaml": 3,
  browserslist: 4,
  "baseline-browser-mapping": 2,
  immutable: 5,
  esbuild: 0,
  "@babel/core": 7,
};

const parts = (version) =>
  version.split(".").map((n) => Number.parseInt(n, 10));
const isBelow = (version, minimum) => {
  const [a, b] = [parts(version), parts(minimum)];
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] < b[i];
  return false;
};

function resolvedVersions(lock, name) {
  const found = [];
  for (const line of lock.split("\n")) {
    const match = /^ {2}'?([^@\s']+|@[^@\s']+)@(\d[^\s:('"]*)/.exec(line);
    if (match && match[1] === name) found.push(match[2]);
  }
  return [...new Set(found)];
}

test("the lockfile holds no version of a pinned package below its patched release", () => {
  const lock = readFileSync(
    new URL("../pnpm-lock.yaml", import.meta.url),
    "utf8"
  );
  for (const [name, minimum] of Object.entries(PATCHED)) {
    const versions = resolvedVersions(lock, name).filter(
      (v) => parts(v)[0] === MAJOR_OF[name] || name === "js-yaml"
    );
    assert.ok(
      versions.length > 0,
      `${name} is not in the lockfile: drop it from this test`
    );
    for (const v of versions) {
      const floor = name === "js-yaml" && parts(v)[0] >= 4 ? "4.3.2" : minimum;
      assert.ok(
        !isBelow(v, floor),
        `${name}@${v} is below ${floor}: its Dependabot alert is open again`
      );
    }
  }
});
