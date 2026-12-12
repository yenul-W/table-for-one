// One-off: downloads chain logos from Wikimedia Commons into public/chains/ so the
// site never hotlinks Commons. Refuses any file whose licence isn't public domain.
// Keep in sync with packages/core/src/chains.ts. Run: node scripts/fetch-chain-logos.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const LOGOS = {
  "mcdonalds.svg": "McDonald's Golden Arches.svg",
  "kfc.svg": "KFC logo.svg",
  "subway.svg": "Subway 2016 logo.svg",
  "dominos.svg": "Domino's pizza logo.svg",
  "pizza-hut.svg": "Pizza Hut classic logo.svg",
  "red-rooster.svg": "Red Rooster logo.svg",
  "starbucks.png": "Starbucks coffee wordmark.png",
  "mccafe.svg": "McCafé logo 2026.svg",
  "zambrero.png": "Zambrero logo.png",
  "grilld.png": "Grill'd logo.png",
  "mad-mex.png": "Mad Mex Fresh Mexican.png",
  "nandos.svg": "Nando's wordmark.svg",
  "papparich.png": "PappaRich logo.png",
};
const UA = "table-for-one/0.1 (https://github.com/yenul-W/table-for-one)";
const out = new URL("../public/chains/", import.meta.url);
mkdirSync(out, { recursive: true });

const api = new URL("https://commons.wikimedia.org/w/api.php");
api.search = new URLSearchParams({
  action: "query",
  format: "json",
  prop: "imageinfo",
  iiprop: "url|extmetadata",
  titles: Object.values(LOGOS)
    .map((t) => `File:${t}`)
    .join("|"),
}).toString();
const { query } = await (
  await fetch(api, { headers: { "User-Agent": UA } })
).json();
const byTitle = new Map(
  Object.values(query.pages).map((p) => [p.title.slice(5), p.imageinfo?.[0]]),
);

for (const [file, title] of Object.entries(LOGOS)) {
  const info = byTitle.get(title);
  const license = info?.extmetadata?.LicenseShortName?.value;
  if (!info || license !== "Public domain") {
    throw new Error(
      `${title}: expected a public-domain file, got ${license ?? "nothing"}`,
    );
  }
  const res = await fetch(info.url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${title}: HTTP ${res.status}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  writeFileSync(new URL(file, out), bytes);
  console.log(
    `${file.padEnd(16)} ${String(bytes.length).padStart(7)} bytes  ${license}  ← ${title}`,
  );
}
