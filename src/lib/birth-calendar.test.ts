import assert from "node:assert/strict";
import { describe, it } from "node:test";
import birthFortune from "../data/birth-fortune.json" with { type: "json" };
import { bookMonthForDate, describeBookMonth, monthCalendarMode, monthGroupIdForBookMonth } from "../config/month-calendar";
import { bangkokDateParts, isValidDateParts, weekdayName } from "./civil-date";
import { readBirth } from "./birth-reading";
import { assignZodiac, zodiacIdFromYearNumber } from "./zodiac-year";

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
  it("starts the astrology year on waxing 1 of lunar month 5", () => {
    const before = assignZodiac(2026, 3, 18, "month-5");
    const onBoundary = assignZodiac(2026, 3, 19, "month-5");
    assert.equal(before.id, "masaeng");
    assert.equal(before.zodiacYear, 2025);
    assert.deepEqual(onBoundary.boundary, { year: 2026, month: 3, day: 19 });
    assert.equal(onBoundary.id, "mamia");
    assert.equal(onBoundary.zodiacYear, 2026);
    assert.equal(assignZodiac(2024, 12, 31, "month-5").id, "marong");
    assert.equal(assignZodiac(2020, 6, 1, "month-5").id, "chuad");
  });

  it("starts the birth-certificate year on waxing 1 of lunar month 1", () => {
    const january = assignZodiac(2026, 1, 3, "month-1");
    assert.equal(january.id, "mamia");
    assert.equal(january.zodiacYear, 2026);
    assert.deepEqual(january.boundary, { year: 2025, month: 11, day: 21 });
    const stillPrevious = assignZodiac(2025, 11, 20, "month-1");
    assert.equal(stillPrevious.id, "masaeng");
    assert.equal(stillPrevious.zodiacYear, 2025);
  });

  it("maps a bare calendar year to that year's animal, without a boundary", () => {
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
  it("defaults to the Thai lunar month and keeps the book lookup", () => {
    assert.equal(monthCalendarMode, "thai-lunar");
    assert.equal(bookMonthForDate(2026, 1, 3), 2);
    assert.equal(bookMonthForDate(2023, 8, 1), 8);
    assert.equal(monthGroupIdForBookMonth(2, lookup), "g4");
    assert.equal(monthGroupIdForBookMonth(8, lookup), "g2");
    assert.equal(describeBookMonth(1), "เดือนอ้าย");
    assert.equal(describeBookMonth(2), "เดือนยี่");
    assert.equal(describeBookMonth(12), "เดือน 12");
  });

  it("can still map a Gregorian month when that mode is selected", () => {
    for (let month = 1; month <= 12; month += 1) {
      assert.equal(bookMonthForDate(2026, month, 1, "gregorian"), month);
      assert.equal(monthGroupIdForBookMonth(month, lookup), expectedGroup[month]);
    }
    assert.equal(describeBookMonth(1, "gregorian"), "มกราคม");
    assert.equal(describeBookMonth(4, "gregorian"), "เมษายน");
  });

  it("rejects a Gregorian month outside 1–12", () => {
    assert.throws(() => bookMonthForDate(2026, 0, 1, "gregorian"));
    assert.throws(() => bookMonthForDate(2026, 13, 1, "gregorian"));
  });
});

describe("birth reading composition", () => {
  it("joins the lunar date, astrology zodiac, and lunar month group", () => {
    const result = readBirth({ year: 1988, month: 11, day: 5 });
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.reading.lunarLabel, "วันเสาร์ แรม ๑๑ ค่ำ เดือน ๑๑ ปีมะโรง");
    assert.equal(result.reading.yearName, "ปีมะโรง");
    assert.equal(result.reading.weekday, "เสาร์");
    assert.equal(result.reading.zodiacRule, "gregorian");
    assert.deepEqual(result.reading.monthGroup.monthNames, ["เดือน 11", "เดือน 12", "เดือนอ้าย"]);
    assert.equal(result.reading.pair.status, "ready");
  });

  it("uses the Gregorian year by default, so 1 January starts the new animal", () => {
    const newYearsEve = readBirth({ year: 1995, month: 12, day: 31 });
    const newYearsDay = readBirth({ year: 1996, month: 1, day: 1 });
    assert.equal(newYearsEve.ok && newYearsDay.ok, true);
    if (!newYearsEve.ok || !newYearsDay.ok) return;
    assert.equal(newYearsEve.reading.yearName, "ปีกุน");
    assert.equal(newYearsDay.reading.yearName, "ปีชวด");
    assert.equal(newYearsDay.reading.zodiacYear, 1996);
    assert.match(newYearsDay.reading.zodiacNote, /1 มกราคม/);
  });

  it("keeps the previous animal before waxing 1 of month 5, and switches with the certificate rule", () => {
    const astrology = readBirth({ year: 1996, month: 3, day: 1, zodiacRule: "month-5" });
    assert.equal(astrology.ok, true);
    if (!astrology.ok) return;
    assert.equal(astrology.reading.yearName, "ปีกุน");
    assert.equal(astrology.reading.zodiacYear, 1995);
    assert.equal(astrology.reading.weekday, "ศุกร์");
    assert.match(astrology.reading.zodiacNote, /เดือน ๕/);

    const certificate = readBirth({ year: 1996, month: 3, day: 1, zodiacRule: "month-1" });
    assert.equal(certificate.ok, true);
    if (!certificate.ok) return;
    assert.equal(certificate.reading.yearName, "ปีชวด");
    assert.equal(certificate.reading.zodiacYear, 1996);
    assert.match(certificate.reading.zodiacNote, /เดือนอ้าย/);
  });

  it("counts month 88 with month 8 and keeps an uncertain weekday reading visible", () => {
    const leap = readBirth({ year: 2023, month: 8, day: 1 });
    assert.equal(leap.ok, true);
    if (!leap.ok) return;
    assert.equal(leap.reading.lunarLabel, "วันอังคาร ขึ้น ๑๕ ค่ำ เดือน ๘๘ ปีเถาะ");
    assert.equal(leap.reading.lunarMonth, 88);
    assert.equal(leap.reading.countedAsBookMonth, true);
    assert.deepEqual(leap.reading.monthGroup.monthNames, ["เดือน 8", "เดือน 9", "เดือน 10"]);

    const uncertain = readBirth({ year: 1990, month: 4, day: 15 });
    assert.equal(uncertain.ok, true);
    if (!uncertain.ok) return;
    assert.equal(uncertain.reading.yearName, "ปีมะเมีย");
    assert.equal(uncertain.reading.weekdayReading.uncertain, true);
  });
});
