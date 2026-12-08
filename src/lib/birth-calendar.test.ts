import assert from "node:assert/strict";
import { describe, it } from "node:test";
import birthFortune from "../data/birth-fortune.json" with { type: "json" };
import {
  calendarMonthToBookMonth,
  describeBookMonth,
  monthCalendarMode,
  monthGroupIdForCalendarMonth,
} from "../config/month-calendar";
import { bangkokDateParts, isValidDateParts, weekdayName } from "./civil-date";
import { readBirth } from "./birth-reading";
import { isBeforeSongkran, zodiacIdFromDate, zodiacIdFromYearNumber, zodiacYearNumber } from "./zodiac-year";

const lookup = birthFortune.month_group_lookup as Record<string, { group: string }>;

const expectedGroup: Record<number, string> = {
  1: "g3",
  2: "g4",
  3: "g4",
  4: "g4",
  5: "g1",
  6: "g1",
  7: "g1",
  8: "g2",
  9: "g2",
  10: "g2",
  11: "g3",
  12: "g3",
};

describe("zodiac year", () => {
  it("uses the year itself from 13 April onward", () => {
    assert.equal(isBeforeSongkran(4, 13), false);
    assert.equal(zodiacYearNumber(2024, 4, 13), 2024);
    assert.equal(zodiacIdFromDate(2024, 4, 13), "marong");
    assert.equal(zodiacIdFromDate(2020, 4, 13), "chuad");
    assert.equal(zodiacIdFromDate(1984, 4, 13), "chuad");
    assert.equal(zodiacIdFromDate(2016, 4, 13), "wok");
    assert.equal(zodiacIdFromDate(2026, 12, 8), "mamia");
  });

  it("uses the previous year before Songkran on 13 April", () => {
    assert.equal(isBeforeSongkran(4, 12), true);
    assert.equal(isBeforeSongkran(1, 1), true);
    assert.equal(zodiacYearNumber(2024, 4, 12), 2023);
    assert.equal(zodiacIdFromDate(2024, 4, 12), "tho");
    assert.equal(zodiacIdFromDate(2024, 1, 1), "tho");
    assert.equal(zodiacIdFromDate(2020, 4, 12), "kun");
    assert.equal(zodiacIdFromDate(1996, 3, 1), "kun");
    assert.equal(zodiacIdFromDate(2000, 2, 29), "tho");
  });

  it("maps a bare calendar year as the post-Songkran animal of that year", () => {
    assert.equal(zodiacIdFromYearNumber(2019), "kun");
    assert.equal(zodiacIdFromYearNumber(2025), "masaeng");
    assert.equal(zodiacIdFromYearNumber(1991), "mamae");
  });
});

describe("weekday", () => {
  it("names weekdays from the civil date, independent of the machine timezone", () => {
    assert.equal(weekdayName(2000, 1, 1), "เสาร์");
    assert.equal(weekdayName(1970, 1, 1), "พฤหัสบดี");
    assert.equal(weekdayName(2000, 2, 29), "อังคาร");
    assert.equal(weekdayName(2024, 4, 13), "เสาร์");
    assert.equal(weekdayName(2026, 12, 8), "อังคาร");
  });

  it("rejects dates that are not on the calendar", () => {
    assert.equal(isValidDateParts(2000, 2, 29), true);
    assert.equal(isValidDateParts(1900, 2, 29), false);
    assert.equal(isValidDateParts(2024, 4, 31), false);
  });

  it("reads the Thailand calendar day across the UTC offset", () => {
    const stillTuesday = bangkokDateParts(new Date("2026-12-08T16:30:00Z"));
    assert.deepEqual(
      { year: stillTuesday.year, month: stillTuesday.month, day: stillTuesday.day, weekday: stillTuesday.weekday },
      { year: 2026, month: 12, day: 8, weekday: "อังคาร" },
    );
    const nextMorning = bangkokDateParts(new Date("2026-12-08T18:30:00Z"));
    assert.equal(nextMorning.day, 9);
    assert.equal(nextMorning.weekday, "พุธ");
  });
});

describe("month group", () => {
  it("defaults to Gregorian months and keeps the book lookup", () => {
    assert.equal(monthCalendarMode, "gregorian");
    for (let month = 1; month <= 12; month += 1) {
      assert.equal(calendarMonthToBookMonth(month), month);
      assert.equal(monthGroupIdForCalendarMonth(month, lookup), expectedGroup[month]);
    }
    assert.equal(describeBookMonth(1), "มกราคม");
    assert.equal(describeBookMonth(4), "เมษายน");
  });

  it("rejects a month outside 1–12", () => {
    assert.throws(() => calendarMonthToBookMonth(0));
    assert.throws(() => calendarMonthToBookMonth(13));
  });
});

describe("birth reading composition", () => {
  it("joins zodiac, weekday, and month group for a date after Songkran", () => {
    const result = readBirth({ year: 1988, month: 11, day: 5 });
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.reading.yearName, "ปีมะโรง");
    assert.equal(result.reading.weekday, "เสาร์");
    assert.equal(result.reading.beforeSongkran, false);
    assert.deepEqual(result.reading.monthGroup.monthNames, ["พฤศจิกายน", "ธันวาคม", "มกราคม"]);
    assert.equal(result.reading.pair.status, "ready");
  });

  it("steps the zodiac year back when the birthday is before 13 April", () => {
    const result = readBirth({ year: 1996, month: 3, day: 1 });
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.reading.yearName, "ปีกุน");
    assert.equal(result.reading.zodiacYear, 1995);
    assert.equal(result.reading.beforeSongkran, true);
    assert.equal(result.reading.weekday, "ศุกร์");
    assert.equal(result.reading.pair.status, "missing");
  });

  it("keeps an uncertain weekday reading visible", () => {
    const result = readBirth({ year: 1990, month: 4, day: 15 });
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.reading.yearName, "ปีมะเมีย");
    assert.equal(result.reading.weekdayReading.uncertain, true);
    assert.equal(result.reading.pair.status, "missing");
  });
});
