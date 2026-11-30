import { render } from "@testing-library/react";
import { NestedFieldProvider, useNestedFieldContext } from "../context";

function Probe() {
  const { readOnlyFields, localName } = useNestedFieldContext();
  return (
    <pre data-testid="out">{JSON.stringify({ readOnlyFields, localName })}</pre>
  );
}

function read(props: {
  name: string;
  subName: string;
  wildcardName?: string;
  readOnlyFields: Record<string, boolean>;
}) {
  const { getByTestId } = render(
    <NestedFieldProvider {...props}>
      <Probe />
    </NestedFieldProvider>
  );
  return JSON.parse(getByTestId("out").textContent as string);
}

describe("NestedFieldProvider", () => {
  it("strips the parent prefix of a read-only key", () => {
    const out = read({
      name: "items[0]",
      subName: "title",
      readOnlyFields: { "items[0].title": true, "other.title": true },
    });
    expect(out.readOnlyFields).toEqual({ title: true });
    expect(out.localName).toBe("title");
  });

  it("matches the wildcard name literally", () => {
    const out = read({
      name: "items[0]",
      wildcardName: "items[*]",
      subName: "title",
      readOnlyFields: { "items[*].title": true },
    });
    expect(out.readOnlyFields).toEqual({ title: true });
  });

  it("treats a backslash or regex character in a name as plain text", () => {
    const out = read({
      name: "a\\b(c",
      subName: "d",
      readOnlyFields: { "a\\b(c.d": true },
    });
    expect(out.readOnlyFields).toEqual({ d: true });
  });
});
