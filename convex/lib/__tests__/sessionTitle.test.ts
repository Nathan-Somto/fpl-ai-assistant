import { deriveSessionTitle } from "../sessionTitle";

describe("deriveSessionTitle", () => {
  it("returns a short message unchanged", () => {
    expect(deriveSessionTitle("Should I captain Haaland?")).toBe("Should I captain Haaland?");
  });

  it("truncates a long message at a word boundary with an ellipsis", () => {
    const long =
      "Should I take a hit to bring in Palmer this week or wait until my free transfer next gameweek instead";
    const title = deriveSessionTitle(long);
    expect(title.length).toBeLessThanOrEqual(49);
    expect(title.endsWith("…")).toBe(true);
    expect(title.endsWith(" …")).toBe(false);
  });

  it("collapses internal whitespace and newlines", () => {
    expect(deriveSessionTitle("hello\n\n  world")).toBe("hello world");
  });

  it("returns a fallback title for an empty or whitespace-only message", () => {
    expect(deriveSessionTitle("   ")).toBe("New conversation");
    expect(deriveSessionTitle("")).toBe("New conversation");
  });
});
