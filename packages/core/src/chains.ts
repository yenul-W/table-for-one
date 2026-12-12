// Sydney's 41 most common chains (by OSM brand:wikidata), each with a friendly line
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
  | "juice"
  | "bread"
  | "cake"
  | "bowl"
  | "pie"
  | "taco";

export interface Chain {
  /** OSM brand:wikidata, e.g. Q38076. */
  wikidata: string;
  name: string;
  tagline: string;
  /** The chain's main Australian site, shown when a branch lists none of its own. */
  website: string;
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
  { wikidata: "Q38076", name: "McDonald's", tagline: "The Big M everyone knows", website: "https://mcdonalds.com.au/", tile: "#ffffff", logo: logo("mcdonalds.svg", "McDonald's Golden Arches.svg") },
  { wikidata: "Q524757", name: "KFC", tagline: "The Colonel's fried chicken", website: "https://www.kfc.com.au/", tile: "#ffffff", logo: logo("kfc.svg", "KFC logo.svg") },
  { wikidata: "Q244457", name: "Subway", tagline: "Sandwiches built your way at the counter", website: "https://www.subway.com.au/", tile: "#ffffff", logo: logo("subway.svg", "Subway 2016 logo.svg") },
  { wikidata: "Q839466", name: "Domino's", tagline: "The pizza place on every high street", website: "https://www.dominos.com.au/", tile: "#ffffff", logo: logo("dominos.svg", "Domino's pizza logo.svg") },
  { wikidata: "Q4412342", name: "Oporto", tagline: "Portuguese-style chicken, done quick", website: "https://www.oporto.com.au/", tile: "#fde7d4", icon: "chicken" },
  { wikidata: "Q3036373", name: "Hungry Jack's", tagline: "Australia's home of the flame-grilled burger", website: "https://www.hungryjacks.com.au/", tile: "#fde2cf", icon: "burger" },
  { wikidata: "Q191615", name: "Pizza Hut", tagline: "The red-roof pizza classic", website: "https://www.pizzahut.com.au/", tile: "#ffffff", logo: logo("pizza-hut.svg", "Pizza Hut classic logo.svg") },
  { wikidata: "Q23019759", name: "Guzman y Gomez", tagline: "Burritos and bowls, fast and fresh", website: "https://www.guzmanygomez.com.au/", tile: "#fff0c7", icon: "burrito" },
  { wikidata: "Q5581670", name: "Gong Cha", tagline: "Bubble tea with a milk-foam top", website: "https://www.gongcha.com.au/", tile: "#f3e3d3", icon: "bubble-tea" },
  { wikidata: "Q2666365", name: "Gloria Jean's", tagline: "The shopping-centre coffee stop", website: "https://www.gloriajeans.com.au/", tile: "#eadfd6", icon: "coffee" },
  { wikidata: "Q376466", name: "Red Rooster", tagline: "Aussie roast chicken since 1972", website: "https://www.redrooster.com.au/", tile: "#ffffff", logo: logo("red-rooster.svg", "Red Rooster logo.svg") },
  { wikidata: "Q37158", name: "Starbucks", tagline: "Big cups and a corner to yourself", website: "https://www.starbucks.com.au/", tile: "#ffffff", logo: logo("starbucks.png", "Starbucks coffee wordmark.png") },
  { wikidata: "Q3114287", name: "McCafé", tagline: "Maccas' coffee counter", website: "https://mcdonalds.com.au/", tile: "#ffffff", logo: logo("mccafe.svg", "McCafé logo 2026.svg") },
  { wikidata: "Q16829306", name: "Chatime", tagline: "Taiwanese bubble tea, made to order", website: "https://chatime.com.au/", tile: "#ece3f4", icon: "bubble-tea" },
  { wikidata: "Q100792715", name: "Crust", tagline: "Gourmet pizza from the local shop", website: "https://www.crust.com.au/", tile: "#fbe0dc", icon: "pizza" },
  { wikidata: "Q5296921", name: "Donut King", tagline: "Hot cinnamon donuts at the shops", website: "https://www.donutking.com.au/", tile: "#fde3ee", icon: "donut" },
  { wikidata: "Q4943789", name: "Boost Juice", tagline: "Smoothies and juices on the go", website: "https://www.boostjuice.com.au/", tile: "#f3e6f6", icon: "juice" },
  { wikidata: "Q18636431", name: "Zambrero", tagline: "Burritos and bowls, quick and filling", website: "https://www.zambrero.com.au/", tile: "#ffffff", logo: logo("zambrero.png", "Zambrero logo.png") },
  { wikidata: "Q64827032", name: "Sharetea", tagline: "Bubble tea with plenty to choose from", website: "https://sharetea.com.au/", tile: "#e7efe0", icon: "bubble-tea" },
  { wikidata: "Q18165852", name: "Grill'd", tagline: "Burgers with a side of herbed chips", website: "https://grilld.com.au/", tile: "#ffffff", logo: logo("grilld.png", "Grill'd logo.png") },
  // Next tier (added with bakeries).
  { wikidata: "Q4849261", name: "Bakers Delight", tagline: "The neighbourhood bread shop", website: "https://www.bakersdelight.com.au/", tile: "#f6e6cf", icon: "bread" },
  { wikidata: "Q110785465", name: "Fishbowl", tagline: "Fresh salad bowls to go", website: "https://fishbowl.com.au/", tile: "#e3efe6", icon: "bowl" },
  { wikidata: "Q4959217", name: "Breadtop", tagline: "Asian-style buns and sweet breads", website: "https://www.breadtop.com.au/", tile: "#f7e9d2", icon: "bread" },
  { wikidata: "Q117717103", name: "The Cheesecake Shop", tagline: "Cheesecakes and celebration cakes", website: "https://www.cheesecake.com.au/", tile: "#fbe6e9", icon: "cake" },
  { wikidata: "Q96377069", name: "El Jannah", tagline: "Charcoal chicken and that garlic sauce", website: "https://eljannah.com.au/", tile: "#fde7d4", icon: "chicken" },
  { wikidata: "Q19589766", name: "Mad Mex", tagline: "Burritos and nachos, fresh and quick", website: "https://www.madmex.com.au/", tile: "#ffffff", logo: logo("mad-mex.png", "Mad Mex Fresh Mexican.png") },
  { wikidata: "Q3472954", name: "Nando's", tagline: "Peri-peri chicken, your heat level", website: "https://www.nandos.com.au/", tile: "#ffffff", logo: logo("nandos.svg", "Nando's wordmark.svg") },
  { wikidata: "Q1192805", name: "Krispy Kreme", tagline: "Glazed doughnuts, warm off the line", website: "https://www.krispykreme.com.au/", tile: "#e6efe6", icon: "donut" },
  { wikidata: "Q109406096", name: "Betty's Burgers", tagline: "Beachy burgers and thick shakes", website: "https://www.bettysburgers.com.au/", tile: "#fde2cf", icon: "burger" },
  { wikidata: "Q110910956", name: "Cali Press", tagline: "Cold-pressed juice and açaí bowls", website: "https://www.calipress.com.au/", tile: "#e7efe0", icon: "juice" },
  { wikidata: "Q65084369", name: "CoCo", tagline: "Bubble tea and fresh fruit teas", website: "https://www.coco-tea.com.au/", tile: "#fde9d6", icon: "bubble-tea" },
  { wikidata: "Q114828290", name: "machi machi", tagline: "Milk tea in a cute bottle", website: "https://www.machitea.com/", tile: "#fbe3ec", icon: "bubble-tea" },
  { wikidata: "Q110473093", name: "Soul Origin", tagline: "Salads, wraps and coffee on the go", website: "https://www.soulorigin.com.au/", tile: "#e3ece3", icon: "coffee" },
  { wikidata: "Q7726599", name: "The Coffee Club", tagline: "All-day breakfast and a good coffee", website: "https://coffeeclub.com.au/", tile: "#eadfd6", icon: "coffee" },
  { wikidata: "Q113114631", name: "Roll'd", tagline: "Vietnamese rolls, pho and banh mi", website: "https://rolld.com.au/", tile: "#e9f0df", icon: "bowl" },
  { wikidata: "Q11172707", name: "Meet Fresh", tagline: "Taiwanese taro balls and grass jelly", website: "https://www.meetfresh.com.au/", tile: "#ece3f4", icon: "bowl" },
  { wikidata: "Q18166370", name: "Pie Face", tagline: "Aussie pies with a face on top", website: "https://pieface.com.au/", tile: "#f6e6cf", icon: "pie" },
  { wikidata: "Q752941", name: "Taco Bell", tagline: "Tacos and burritos, Tex-Mex style", website: "https://tacobell.com.au/", tile: "#ece3f4", icon: "taco" },
  { wikidata: "Q24965819", name: "Jamaica Blue", tagline: "A sit-down coffee at the shops", website: "https://jamaicablue.com.au/", tile: "#e1e9f2", icon: "coffee" },
  { wikidata: "Q117006060", name: "Toby's Estate", tagline: "Specialty coffee, roasted in Sydney", website: "https://www.tobysestate.com.au/", tile: "#eadfd6", icon: "coffee" },
  { wikidata: "Q95721282", name: "PappaRich", tagline: "Malaysian roti, laksa and teh tarik", website: "https://www.papparich.net.au/", tile: "#ffffff", logo: logo("papparich.png", "PappaRich logo.png") },
]; // prettier-ignore

const BY_ID = new Map(CHAINS.map((c) => [c.wikidata, c]));

export function chainFor(
  brandWikidata: string | null | undefined,
): Chain | null {
  return (brandWikidata && BY_ID.get(brandWikidata)) || null;
}
