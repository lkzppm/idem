import { describe, expect, it } from "vitest";
import { clampSlide, hashFor, keyAction, slideFromHash } from "./deck";

describe("deck navigation", () => {
  it("keeps the index on a slide that exists", () => {
    expect(clampSlide(-3, 10)).toBe(0);
    expect(clampSlide(12, 10)).toBe(9);
    expect(clampSlide(4.7, 10)).toBe(4);
    expect(clampSlide(Number.NaN, 10)).toBe(0);
    expect(clampSlide(3, 0)).toBe(0);
  });

  it("reads and writes the slide in the hash, 1-based", () => {
    expect(slideFromHash("#3", 10)).toBe(2);
    expect(slideFromHash("3", 10)).toBe(2);
    expect(slideFromHash("#0", 10)).toBeUndefined();
    expect(slideFromHash("#11", 10)).toBeUndefined();
    expect(slideFromHash("#intro", 10)).toBeUndefined();
    expect(slideFromHash("", 10)).toBeUndefined();
    expect(hashFor(2)).toBe("#3");
  });

  it("maps keys to actions", () => {
    expect(keyAction("ArrowRight")).toBe("next");
    expect(keyAction(" ")).toBe("next");
    expect(keyAction(" ", true)).toBe("prev");
    expect(keyAction("PageUp")).toBe("prev");
    expect(keyAction("Home")).toBe("first");
    expect(keyAction("End")).toBe("last");
    expect(keyAction("f")).toBe("fullscreen");
    expect(keyAction("a")).toBeNull();
  });
});
