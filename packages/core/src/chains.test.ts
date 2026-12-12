import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { CHAINS, chainFor } from "./chains";

const PUBLIC = fileURLToPath(
  new URL("../../../apps/web/public", import.meta.url),
);

describe("CHAINS", () => {
  it("covers Sydney's top 41 chains, once each", () => {
    expect(CHAINS).toHaveLength(41);
    expect(new Set(CHAINS.map((c) => c.wikidata)).size).toBe(41);
    for (const c of CHAINS) expect(c.wikidata).toMatch(/^Q\d+$/);
  });

  it("gives every chain a short tagline and exactly one image", () => {
    for (const c of CHAINS) {
      expect(c.tagline.length).toBeGreaterThan(10);
      expect(c.tagline.length).toBeLessThanOrEqual(48);
      expect(c.tagline).not.toMatch(/[.!]$/);
      expect(Boolean(c.logo) !== Boolean(c.icon)).toBe(true);
    }
  });

  it("links every chain to its main https site", () => {
    for (const c of CHAINS)
      expect(c.website).toMatch(/^https:\/\/[^/]+\.[a-z]+\//);
  });

  it("has every logo file in apps/web/public, with its public-domain source", () => {
    for (const { logo } of CHAINS) {
      if (!logo) continue;
      expect(existsSync(`${PUBLIC}${logo.file}`), logo.file).toBe(true);
      expect(logo.source).toMatch(
        /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/,
      );
      expect(logo.license).toBe("Public domain");
    }
  });

  it("includes the bakery chains", () => {
    expect(chainFor("Q4849261")?.name).toBe("Bakers Delight");
    expect(chainFor("Q4849261")?.icon).toBe("bread");
  });

  it("uses the line you asked for on McDonald's", () => {
    expect(chainFor("Q38076")?.tagline).toBe("The Big M everyone knows");
  });
});

describe("chainFor", () => {
  it("finds a chain by Wikidata id and ignores everything else", () => {
    expect(chainFor("Q23019759")?.name).toBe("Guzman y Gomez");
    expect(chainFor("Q1")).toBeNull();
    expect(chainFor(null)).toBeNull();
    expect(chainFor(undefined)).toBeNull();
  });
});
