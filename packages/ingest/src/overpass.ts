// The main public instance is often at capacity, so back off and retry. One query a
// week is within its fair-use expectations. Mirrors (overpass.private.coffee,
// overpass.kumi.systems) were broken when tested; set OVERPASS_URL to try another.
const DEFAULT_ENDPOINT = "https://overpass-api.de/api/interpreter";

const USER_AGENT =
  "table-for-one/0.1 (https://github.com/yenul-W/table-for-one)";

export async function queryOverpass<T>(
  query: string,
  { attempts = 6, firstDelayMs = 10_000 } = {},
): Promise<T> {
  const endpoint = process.env.OVERPASS_URL || DEFAULT_ENDPOINT;
  let delay = firstDelayMs;
  let lastError = "";

  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "User-Agent": USER_AGENT },
        body: new URLSearchParams({ data: query }),
        // A little over the query's own [timeout:600].
        signal: AbortSignal.timeout(660_000),
      });
      const text = await res.text();
      // Overpass reports some errors (e.g. a broken mirror) as HTML with status 200.
      if (res.ok && text.trimStart().startsWith("{"))
        return JSON.parse(text) as T;
      lastError = `${endpoint}: HTTP ${res.status} ${summarise(text)}`;
    } catch (err) {
      lastError = `${endpoint}: ${(err as Error).message}`;
    }
    console.warn(
      `Overpass attempt ${attempt + 1}/${attempts} failed (${lastError})`,
    );
    if (attempt < attempts - 1) {
      await new Promise((r) => setTimeout(r, delay));
      delay *= 2;
    }
  }
  throw new Error(
    `Overpass failed after ${attempts} attempts. Last error: ${lastError}`,
  );
}

function summarise(body: string): string {
  return body
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);
}
