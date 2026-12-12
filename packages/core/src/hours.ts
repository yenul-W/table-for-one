// Turns OpenStreetMap `opening_hours` into lines people read easily:
// "Mo-Fr 07:00-15:00; Sa,Su 08:00-14:00" → ["Mon–Fri 07:00–15:00", "Sat, Sun 08:00–14:00"].
// Covers the common subset of the OSM syntax. Anything else is shown as written,
// with its day codes expanded, so "Mo" never reaches the page.

const DAY_NAMES: Record<string, string> = {
  Mo: "Mon",
  Tu: "Tue",
  We: "Wed",
  Th: "Thu",
  Fr: "Fri",
  Sa: "Sat",
  Su: "Sun",
  PH: "Public holidays",
};

const DAY = String.raw`(?:Mo|Tu|We|Th|Fr|Sa|Su|PH)`;
const DAYS = String.raw`${DAY}(?:-${DAY})?(?:,\s*${DAY}(?:-${DAY})?)*`;
const POINT = String.raw`(?:\d{1,2}:\d{2}|sunrise|sunset)`;
const SPAN = String.raw`${POINT}(?:-${POINT})?\+?`;
const TIMES = String.raw`${SPAN}(?:,\s*${SPAN})*`;
const STATE = String.raw`(?:open|off|closed)`;
const COMMENT = String.raw`"[^"]*"`;
const RULE = new RegExp(
  String.raw`^(PH\s+(?=${DAY}\b))?(?:(${DAYS})(?:\s+|$))?(${TIMES}|${STATE})?\s*(${COMMENT})?$`,
  "i",
);
// A new rule starts after ";" or after a comma that follows a time or state and comes
// before a day. Other commas join days ("Sa, Su") or times ("11:30-14:30, 17:30-21:00").
const RULE_SPLIT = new RegExp(
  String.raw`\s*;\s*|(?<=\d|\+|sunset|sunrise|open|off|closed),\s*(?=${DAY}\b)`,
  "i",
);
const DAY_CODE = new RegExp(String.raw`\b(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b`, "g");

export function formatOpeningHours(raw: string): string[] {
  const text = raw.trim();
  if (!text) return [];
  if (/^"[^"]*"$/.test(text)) return [text.slice(1, -1).trim()];
  if (text === "24/7") return ["Open 24 hours"];

  const lines: string[] = [];
  for (const rule of text.split(RULE_SPLIT).filter(Boolean)) {
    const m = RULE.exec(rule.trim());
    if (!m || (!m[2] && !m[3] && !m[4])) return fallback(text);
    const [, holidayOn, days, when, comment] = m;
    // "PH Mo-Fr …": public holidays that fall on those days.
    const label =
      holidayOn && days
        ? `Public holidays (${formatDays(days)})`
        : days && formatDays(days);
    const state = when ? formatWhen(when) : days ? "Open" : "";
    const note = comment ? `(${comment.slice(1, -1).trim()})` : "";
    lines.push([label, state, note].filter(Boolean).join(" "));
  }
  return lines;
}

function formatDays(days: string): string {
  if (days === "Mo-Su") return "Every day";
  return days
    .split(/,\s*/)
    .map((part) =>
      part
        .split("-")
        .map((d) => DAY_NAMES[d] ?? d)
        .join("–"),
    )
    .join(", ");
}

function formatWhen(when: string): string {
  if (/^(off|closed)$/i.test(when)) return "Closed";
  if (/^open$/i.test(when)) return "Open";
  return when
    .split(/,\s*/)
    .map((span) => {
      const openEnded = span.endsWith("+");
      const core = openEnded ? span.slice(0, -1) : span;
      if (!openEnded) return core.replace("-", "–");
      return core.includes("-")
        ? `${core.replace("-", "–")} or later`
        : `from ${core}`;
    })
    .join(", ");
}

/** Unparsed hours: one line per ";" rule, with day codes and time ranges tidied. */
function fallback(text: string): string[] {
  return text
    .split(/\s*;\s*/)
    .filter(Boolean)
    .map((line) =>
      expandDayCodes(line).replace(/(\d{1,2}:\d{2})-(\d{1,2}:\d{2})/g, "$1–$2"),
    );
}

function expandDayCodes(text: string): string {
  return text
    .replace(DAY_CODE, (code) => DAY_NAMES[code] ?? code)
    .replace(
      /\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)-(?=(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b)/g,
      "$1–",
    );
}
