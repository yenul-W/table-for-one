import { describe, expect, it } from "vitest";
import { SOLO_TAGS, isSoloTag } from "./solo-tags";

describe("isSoloTag", () => {
  it("accepts every known tag", () => {
    for (const tag of SOLO_TAGS) expect(isSoloTag(tag)).toBe(true);
  });

  it("rejects unknown strings", () => {
    expect(isSoloTag("romantic")).toBe(false);
    expect(isSoloTag("")).toBe(false);
  });
});
