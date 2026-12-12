import { describe, expect, it } from "vitest";
import { formatOpeningHours } from "./hours";

// Real values from the venues table.
describe("formatOpeningHours", () => {
  it.each([
    ["Mo-Fr 06:00-15:30", ["Mon–Fri 06:00–15:30"]],
    ["Mo-Su 10:00-21:00", ["Every day 10:00–21:00"]],
    [
      "Mo-Th,Su 11:00-22:00; Fr-Sa 11:00-23:00",
      ["Mon–Thu, Sun 11:00–22:00", "Fri–Sat 11:00–23:00"],
    ],
    [
      "Mo-Tu off; We 17:30-24:00; Th-Sa 12:00-24:00; Su 12:00-22:00",
      [
        "Mon–Tue Closed",
        "Wed 17:30–24:00",
        "Thu–Sat 12:00–24:00",
        "Sun 12:00–22:00",
      ],
    ],
    [
      "Mo-Fr 16:00-24:00, Sa,Su 11:00-24:00",
      ["Mon–Fri 16:00–24:00", "Sat, Sun 11:00–24:00"],
    ],
    [
      "Mo-Th 09:00-23:00, Fr 09:00-23:30, Sa 07:00-23:30, Su 07:00-23:00",
      [
        "Mon–Thu 09:00–23:00",
        "Fri 09:00–23:30",
        "Sat 07:00–23:30",
        "Sun 07:00–23:00",
      ],
    ],
    [
      "Mo-Sa 07:00-15:00; PH off",
      ["Mon–Sat 07:00–15:00", "Public holidays Closed"],
    ],
    ["Mo-Fr 12:00+; Sa 12:00-24:00", ["Mon–Fri from 12:00", "Sat 12:00–24:00"]],
    [
      "Mo-Fr 08:00-15:00; Sa-Su 08:00-sunset",
      ["Mon–Fri 08:00–15:00", "Sat–Sun 08:00–sunset"],
    ],
    ["Mo 11:30-14:30,17:30-21:00", ["Mon 11:30–14:30, 17:30–21:00"]],
    ["Su closed", ["Sun Closed"]],
  ])("%s", (raw, lines) => {
    expect(formatOpeningHours(raw)).toEqual(lines);
  });

  it("handles always-open and times without days", () => {
    expect(formatOpeningHours("24/7")).toEqual(["Open 24 hours"]);
    expect(formatOpeningHours("07:00+")).toEqual(["from 07:00"]);
    expect(formatOpeningHours("09:00-17:00")).toEqual(["09:00–17:00"]);
  });

  it("shows quoted free text without the quotes", () => {
    expect(formatOpeningHours('"See Website for Hours"')).toEqual([
      "See Website for Hours",
    ]);
  });

  it("falls back to the raw text when it can't make sense of it", () => {
    expect(
      formatOpeningHours("Temporarily closed, was supposed to reopen in Dec"),
    ).toEqual(["Temporarily closed, was supposed to reopen in Dec"]);
    expect(formatOpeningHours("   ")).toEqual([]);
  });

  it.each([
    [
      "Mo-Fr 06:30-13:30; Sa, Su 06:30-14:00",
      ["Mon–Fri 06:30–13:30", "Sat, Sun 06:30–14:00"],
    ],
    [
      "Mo-Fr 07:30-15:30,Sa 10:00-15:00",
      ["Mon–Fri 07:30–15:30", "Sat 10:00–15:00"],
    ],
    [
      "Mo, We-Su 11:30-14:00; Mo, We-Su 17:30-21:00",
      ["Mon, Wed–Sun 11:30–14:00", "Mon, Wed–Sun 17:30–21:00"],
    ],
    ["Tu-Su 16:30-21:30+", ["Tue–Sun 16:30–21:30 or later"]],
    [
      "Mo-Su 11:00-22:00; PH open",
      ["Every day 11:00–22:00", "Public holidays Open"],
    ],
    ["Su-Th 17:00-23:00; Fr-Sa", ["Sun–Thu 17:00–23:00", "Fri–Sat Open"]],
    [
      'Tu-Su 17:00-22:00; PH open "4-10pm"',
      ["Tue–Sun 17:00–22:00", "Public holidays Open (4-10pm)"],
    ],
    [
      'closed "Temporarily closed, was supposed to reopen somewhere in 2021"',
      ["Closed (Temporarily closed, was supposed to reopen somewhere in 2021)"],
    ],
    [
      "Mo-Su 11:30-14:30, 09:00-18:00; Fr, Sa 17:30-02:00",
      ["Every day 11:30–14:30, 09:00–18:00", "Fri, Sat 17:30–02:00"],
    ],
  ])("also handles %s", (raw, lines) => {
    expect(formatOpeningHours(raw)).toEqual(lines);
  });

  it("handles public holidays falling on certain days", () => {
    expect(
      formatOpeningHours(
        "Sa 05:30-14:00; PH Mo-Fr 05:30-13:30; PH Su 06:30-14:00",
      ),
    ).toEqual([
      "Sat 05:30–14:00",
      "Public holidays (Mon–Fri) 05:30–13:30",
      "Public holidays (Sun) 06:30–14:00",
    ]);
  });

  it("expands day codes even when it can't parse the rest", () => {
    expect(formatOpeningHours("Mo-Fr lunch only, ask staff")).toEqual([
      "Mon–Fri lunch only, ask staff",
    ]);
  });

  it("splits unparsed hours into lines and tidies their times", () => {
    expect(formatOpeningHours("Mo-Su 10:00-24:00; Dec 25 off")).toEqual([
      "Mon–Sun 10:00–24:00",
      "Dec 25 off",
    ]);
  });

  it("never leaves two-letter day codes behind", () => {
    const out = formatOpeningHours(
      "Mo,We,Fr 10:00-14:00; Tu,Th 10:00-18:00",
    ).join(" ");
    expect(out).toBe("Mon, Wed, Fri 10:00–14:00 Tue, Thu 10:00–18:00");
    expect(out).not.toMatch(/\b(Mo|Tu|We|Th|Fr|Sa|Su)\b/);
  });
});
