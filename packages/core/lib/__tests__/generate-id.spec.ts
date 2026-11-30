import { generateId } from "../generate-id";

const UUID =
  "[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}";

describe("generateId", () => {
  it("returns a v4 UUID without a type", () => {
    expect(generateId()).toMatch(new RegExp(`^${UUID}$`));
  });

  it("prefixes the type", () => {
    expect(generateId("Hero")).toMatch(new RegExp(`^Hero-${UUID}$`));
  });

  it("draws every id from crypto.randomUUID", () => {
    const spy = jest
      .spyOn(crypto, "randomUUID")
      .mockReturnValue("11111111-1111-4111-8111-111111111111");

    expect(generateId("a")).toBe("a-11111111-1111-4111-8111-111111111111");
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });
});
