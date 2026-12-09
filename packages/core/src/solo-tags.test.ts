import { describe, expect, expectTypeOf, it } from "vitest";
import { Constants, type Database } from "./database.types";
import { SOLO_TAGS, isSoloTag, type SoloTag } from "./solo-tags";

describe("SOLO_TAGS", () => {
  it("matches the solo_tag enum in the database", () => {
    expect([...SOLO_TAGS].sort()).toEqual(
      [...Constants.public.Enums.solo_tag].sort(),
    );
    expectTypeOf<SoloTag>().toEqualTypeOf<
      Database["public"]["Enums"]["solo_tag"]
    >();
  });
});

describe("isSoloTag", () => {
  it("accepts every known tag", () => {
    for (const tag of SOLO_TAGS) expect(isSoloTag(tag)).toBe(true);
  });

  it("rejects unknown strings", () => {
    expect(isSoloTag("romantic")).toBe(false);
    expect(isSoloTag("")).toBe(false);
  });
});
