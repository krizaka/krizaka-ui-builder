import { isUnsafeKey, parsePathPart } from "./parse-path-part";

export const getDeep = (node: Record<string, any>, path: string): any => {
  const pathParts = path.split(".");

  return pathParts.reduce((acc, item) => {
    if (!acc) return;

    const { prop, idxStr } = parsePathPart(item);

    if (isUnsafeKey(prop)) return;

    const val = acc[prop];

    if (idxStr && val) {
      return val[parseInt(idxStr)];
    }

    return val;
  }, node);
};
