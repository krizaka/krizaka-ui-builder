import { getDeep } from "../get-deep";

describe("getDeep", () => {
  it("reads nested props and array items", () => {
    expect(getDeep({ a: { b: [{ c: 1 }, { c: 2 }] } }, "a.b[1].c")).toBe(2);
  });

  it("returns undefined for a missing path", () => {
    expect(getDeep({ a: 1 }, "x.y")).toBeUndefined();
  });

  it("never reads inherited prototype members", () => {
    expect(getDeep({}, "__proto__")).toBeUndefined();
    expect(getDeep({}, "constructor.prototype")).toBeUndefined();
  });
});
