// Sydney's 20 most common chains (by OSM brand:wikidata), each with a friendly line
// and a logo (public-domain files from Wikimedia Commons, stored in
// apps/web/public/chains/) or, where Commons has none, a drawn badge.

export type ChainIcon =
  | "burger"
  | "chicken"
  | "burrito"
  | "bubble-tea"
  | "coffee"
  | "pizza"
  | "donut"
  | "juice";

export interface Chain {
  /** OSM brand:wikidata, e.g. Q38076. */
  wikidata: string;
  name: string;
  tagline: string;
  /** Soft background for the badge or logo square. */
  tile: string;
  logo?: { file: string; source: string; license: "Public domain" };
  icon?: ChainIcon;
}

const commons = (title: string) =>
  `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(title.replaceAll(" ", "_"))}`;

const logo = (file: string, title: string) => ({
  file: `/chains/${file}`,
  source: commons(title),
  license: "Public domain" as const,
});

export const CHAINS: Chain[] = [
  { wikidata: "Q38076", name: "McDonald's", tagline: "The Big M everyone knows", tile: "#ffffff", logo: logo("mcdonalds.svg", "McDonald's Golden Arches.svg") },
  { wikidata: "Q524757", name: "KFC", tagline: "The Colonel's fried chicken", tile: "#ffffff", logo: logo("kfc.svg", "KFC logo.svg") },
  { wikidata: "Q244457", name: "Subway", tagline: "Sandwiches built your way at the counter", tile: "#ffffff", logo: logo("subway.svg", "Subway 2016 logo.svg") },
  { wikidata: "Q839466", name: "Domino's", tagline: "The pizza place on every high street", tile: "#ffffff", logo: logo("dominos.svg", "Domino's pizza logo.svg") },
  { wikidata: "Q4412342", name: "Oporto", tagline: "Portuguese-style chicken, done quick", tile: "#fde7d4", icon: "chicken" },
  { wikidata: "Q3036373", name: "Hungry Jack's", tagline: "Australia's home of the flame-grilled burger", tile: "#fde2cf", icon: "burger" },
  { wikidata: "Q191615", name: "Pizza Hut", tagline: "The red-roof pizza classic", tile: "#ffffff", logo: logo("pizza-hut.svg", "Pizza Hut classic logo.svg") },
  { wikidata: "Q23019759", name: "Guzman y Gomez", tagline: "Burritos and bowls, fast and fresh", tile: "#fff0c7", icon: "burrito" },
  { wikidata: "Q5581670", name: "Gong Cha", tagline: "Bubble tea with a milk-foam top", tile: "#f3e3d3", icon: "bubble-tea" },
  { wikidata: "Q2666365", name: "Gloria Jean's", tagline: "The shopping-centre coffee stop", tile: "#eadfd6", icon: "coffee" },
  { wikidata: "Q376466", name: "Red Rooster", tagline: "Aussie roast chicken since 1972", tile: "#ffffff", logo: logo("red-rooster.svg", "Red Rooster logo.svg") },
  { wikidata: "Q37158", name: "Starbucks", tagline: "Big cups and a corner to yourself", tile: "#ffffff", logo: logo("starbucks.png", "Starbucks coffee wordmark.png") },
  { wikidata: "Q3114287", name: "McCafé", tagline: "Maccas' coffee counter", tile: "#ffffff", logo: logo("mccafe.svg", "McCafé logo 2026.svg") },
  { wikidata: "Q16829306", name: "Chatime", tagline: "Taiwanese bubble tea, made to order", tile: "#ece3f4", icon: "bubble-tea" },
  { wikidata: "Q100792715", name: "Crust", tagline: "Gourmet pizza from the local shop", tile: "#fbe0dc", icon: "pizza" },
  { wikidata: "Q5296921", name: "Donut King", tagline: "Hot cinnamon donuts at the shops", tile: "#fde3ee", icon: "donut" },
  { wikidata: "Q4943789", name: "Boost Juice", tagline: "Smoothies and juices on the go", tile: "#f3e6f6", icon: "juice" },
  { wikidata: "Q18636431", name: "Zambrero", tagline: "Burritos and bowls, quick and filling", tile: "#ffffff", logo: logo("zambrero.png", "Zambrero logo.png") },
  { wikidata: "Q64827032", name: "Sharetea", tagline: "Bubble tea with plenty to choose from", tile: "#e7efe0", icon: "bubble-tea" },
  { wikidata: "Q18165852", name: "Grill'd", tagline: "Burgers with a side of herbed chips", tile: "#ffffff", logo: logo("grilld.png", "Grill'd logo.png") },
]; // prettier-ignore

const BY_ID = new Map(CHAINS.map((c) => [c.wikidata, c]));

export function chainFor(
  brandWikidata: string | null | undefined,
): Chain | null {
  return (brandWikidata && BY_ID.get(brandWikidata)) || null;
}
