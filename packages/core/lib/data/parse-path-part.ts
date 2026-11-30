/** Keys that would reach Object.prototype through an assignment or a read. */
const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export function isUnsafeKey(key: string): boolean {
  return UNSAFE_KEYS.has(key);
}

/**
 * Split one segment of a dot path ("items[2]") into its prop and optional index.
 */
export function parsePathPart(part: string): {
  prop: string;
  idxStr: string | undefined;
} {
  const open = part.indexOf("[");

  if (open === -1) return { prop: part, idxStr: undefined };

  return {
    prop: part.slice(0, open),
    idxStr: part
      .slice(open + 1)
      .split("]")
      .join(""),
  };
}
