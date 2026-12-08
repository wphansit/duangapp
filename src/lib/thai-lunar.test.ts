import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { weekdayName } from "./civil-date";
import {
  LUNAR_YEAR_MAX,
  LUNAR_YEAR_MIN,
  addCivilDays,
  compareCivil,
  findWaxingFirst,
  formatThaiLunarLine,
  gregorianToJulianDay,
  julianDayToGregorian,
  thaiLunarFromGregorian,
  type LunarPhase,
} from "./thai-lunar";

type Expectation = {
  year: number;
  month: number;
  day: number;
  lunarMonth: number;
  phase: LunarPhase;
  kham: number;
  weekday?: string;
};

/**
 * วันที่ด้านล่างคัดจากแหล่งที่เปิดอ่านได้ ไม่ได้สร้างจากสูตรเอง
 * - myhora ปฏิทินวันพระ พ.ศ. 2543 และ 2560
 * - myhora รายการวันอาสาฬหบูชา พ.ศ. 2560–2570
 * - ปฏิทิน 2550 ของ dhammathai.org ที่ระบุว่าตรวจกับสำนักพระราชวังและปักขคณนา
 * - duangma.com วันสำคัญ พ.ศ. 2566 และ 2570
 * - patithinthai.com ปฏิทิน พ.ศ. 2563
 * - ประกาศธนาคารแห่งประเทศไทยที่ 37/2569 (วันหยุดธนาคาร 2570) ตามที่มติชนรายงานจากราชกิจจานุเบกษา
 * - รายงานค้นคว้าที่อ้างตาราง myhora ปี 2569: 3 ม.ค. 2569 = ขึ้น 15 ค่ำ เดือนยี่, เดือน 5 เริ่ม 19 มี.ค. 2569
 */
const published: Expectation[] = [
  // อาสาฬหบูชา 2543 ตรงกับสูตร ส่วนมาฆบูชา/วิสาขบูชาของปีนั้นคลาดหนึ่งวัน ดูเทสต์ด้านล่าง
  { year: 2000, month: 7, day: 16, lunarMonth: 8, phase: "waxing", kham: 15, weekday: "อาทิตย์" },

  { year: 2007, month: 3, day: 3, lunarMonth: 4, phase: "waxing", kham: 15, weekday: "เสาร์" },
  { year: 2007, month: 5, day: 31, lunarMonth: 7, phase: "waxing", kham: 15, weekday: "พฤหัสบดี" },
  { year: 2007, month: 7, day: 29, lunarMonth: 88, phase: "waxing", kham: 15, weekday: "อาทิตย์" },

  { year: 2017, month: 1, day: 5, lunarMonth: 2, phase: "waxing", kham: 8, weekday: "พฤหัสบดี" },
  { year: 2017, month: 1, day: 12, lunarMonth: 2, phase: "waxing", kham: 15, weekday: "พฤหัสบดี" },
  { year: 2017, month: 1, day: 27, lunarMonth: 2, phase: "waning", kham: 15, weekday: "ศุกร์" },
  { year: 2017, month: 2, day: 11, lunarMonth: 3, phase: "waxing", kham: 15, weekday: "เสาร์" },
  { year: 2017, month: 2, day: 25, lunarMonth: 3, phase: "waning", kham: 14, weekday: "เสาร์" },
  { year: 2017, month: 4, day: 4, lunarMonth: 5, phase: "waxing", kham: 8, weekday: "อังคาร" },
  { year: 2017, month: 4, day: 25, lunarMonth: 5, phase: "waning", kham: 14, weekday: "อังคาร" },
  { year: 2017, month: 5, day: 10, lunarMonth: 6, phase: "waxing", kham: 15, weekday: "พุธ" },
  { year: 2017, month: 6, day: 23, lunarMonth: 7, phase: "waning", kham: 14, weekday: "ศุกร์" },
  { year: 2017, month: 7, day: 8, lunarMonth: 8, phase: "waxing", kham: 15, weekday: "เสาร์" },
  { year: 2017, month: 7, day: 9, lunarMonth: 8, phase: "waning", kham: 1, weekday: "อาทิตย์" },
  { year: 2017, month: 7, day: 31, lunarMonth: 9, phase: "waxing", kham: 8, weekday: "จันทร์" },

  { year: 2018, month: 7, day: 27, lunarMonth: 88, phase: "waxing", kham: 15 },
  { year: 2019, month: 7, day: 16, lunarMonth: 8, phase: "waxing", kham: 15 },
  { year: 2020, month: 2, day: 8, lunarMonth: 3, phase: "waxing", kham: 15, weekday: "เสาร์" },
  { year: 2020, month: 5, day: 6, lunarMonth: 6, phase: "waxing", kham: 15, weekday: "พุธ" },
  { year: 2020, month: 7, day: 5, lunarMonth: 8, phase: "waxing", kham: 15, weekday: "อาทิตย์" },
  { year: 2020, month: 7, day: 6, lunarMonth: 8, phase: "waning", kham: 1, weekday: "จันทร์" },
  { year: 2020, month: 10, day: 2, lunarMonth: 11, phase: "waxing", kham: 15, weekday: "ศุกร์" },
  { year: 2020, month: 10, day: 31, lunarMonth: 12, phase: "waxing", kham: 15, weekday: "เสาร์" },
  { year: 2021, month: 7, day: 24, lunarMonth: 88, phase: "waxing", kham: 15 },
  { year: 2022, month: 7, day: 13, lunarMonth: 8, phase: "waxing", kham: 15 },
  { year: 2023, month: 3, day: 6, lunarMonth: 4, phase: "waxing", kham: 15, weekday: "จันทร์" },
  { year: 2023, month: 6, day: 3, lunarMonth: 7, phase: "waxing", kham: 15, weekday: "เสาร์" },
  { year: 2023, month: 8, day: 1, lunarMonth: 88, phase: "waxing", kham: 15, weekday: "อังคาร" },
  { year: 2023, month: 8, day: 2, lunarMonth: 88, phase: "waning", kham: 1, weekday: "พุธ" },
  { year: 2023, month: 11, day: 27, lunarMonth: 12, phase: "waxing", kham: 15, weekday: "จันทร์" },
  { year: 2024, month: 7, day: 20, lunarMonth: 8, phase: "waxing", kham: 15 },
  { year: 2025, month: 7, day: 10, lunarMonth: 8, phase: "waxing", kham: 15 },
  { year: 2026, month: 1, day: 3, lunarMonth: 2, phase: "waxing", kham: 15 },
  { year: 2026, month: 3, day: 19, lunarMonth: 5, phase: "waxing", kham: 1 },
  { year: 2026, month: 7, day: 29, lunarMonth: 88, phase: "waxing", kham: 15 },
  { year: 2027, month: 2, day: 21, lunarMonth: 3, phase: "waxing", kham: 15, weekday: "อาทิตย์" },
  { year: 2027, month: 5, day: 20, lunarMonth: 6, phase: "waxing", kham: 15, weekday: "พฤหัสบดี" },
  { year: 2027, month: 7, day: 18, lunarMonth: 8, phase: "waxing", kham: 15, weekday: "อาทิตย์" },
  { year: 2027, month: 7, day: 19, lunarMonth: 8, phase: "waning", kham: 1, weekday: "จันทร์" },
  { year: 2027, month: 10, day: 15, lunarMonth: 11, phase: "waxing", kham: 15, weekday: "ศุกร์" },
  { year: 2027, month: 11, day: 13, lunarMonth: 12, phase: "waxing", kham: 15, weekday: "เสาร์" },
];

describe("julian day", () => {
  it("anchors 1 January 2000 at Julian Day 2451545", () => {
    assert.equal(gregorianToJulianDay(2000, 1, 1), 2451545);
    assert.deepEqual(julianDayToGregorian(2451545), { year: 2000, month: 1, day: 1 });
  });
});

describe("thai lunar date", () => {
  it("matches published waxing and waning days, including เดือน ๘๘", () => {
    for (const item of published) {
      const lunar = thaiLunarFromGregorian(item.year, item.month, item.day);
      assert.deepEqual(
        { lunarMonth: lunar.lunarMonth, phase: lunar.phase, kham: lunar.kham },
        { lunarMonth: item.lunarMonth, phase: item.phase, kham: item.kham },
        `${item.year}-${item.month}-${item.day}`,
      );
      if (item.weekday) {
        assert.equal(weekdayName(item.year, item.month, item.day), item.weekday);
      }
      const back = julianDayToGregorian(lunar.julianDay);
      assert.deepEqual(back, { year: item.year, month: item.month, day: item.day });
    }
  });

  it("matches Makha Bucha dates listed on the Thai Wikipedia and onab.go.th tables", () => {
    const makha: [number, number, number, number][] = [
      [1996, 3, 4, 4],
      [1997, 2, 22, 3],
      [1998, 2, 11, 3],
      [2001, 2, 8, 3],
      [2004, 3, 5, 4],
      [2008, 2, 21, 3],
      [2012, 3, 7, 4],
      [2018, 3, 1, 4],
      [2024, 2, 24, 3],
      [2025, 2, 12, 3],
    ];
    for (const [year, month, day, lunarMonth] of makha) {
      const lunar = thaiLunarFromGregorian(year, month, day);
      assert.deepEqual(
        { lunarMonth: lunar.lunarMonth, phase: lunar.phase, kham: lunar.kham },
        { lunarMonth, phase: "waxing", kham: 15 },
        `${year}`,
      );
    }
  });

  it("is one day later than published Makha dates when อธิกวาร sits in the neighbouring year", () => {
    // ปฏิทินที่เผยแพร่ (วิกิพีเดียและ myhora) ให้มาฆบูชาเหล่านี้เป็นขึ้น 15 ค่ำ
    // สูตรสุริยยาตร์ชุดนี้ไปถึงขึ้น 15 ในวันถัดไป เพราะวันอธิกวารของรอบนั้นอยู่คนละปี
    // อาสาฬหบูชาของปีเดียวกันยังตรง (เช่น 16 ก.ค. 2543)
    const makha = [
      [1999, 3, 1],
      [2000, 2, 19],
      [2015, 3, 4],
      [2016, 2, 22],
    ];
    for (const [year, month, day] of makha) {
      const publishedDay = thaiLunarFromGregorian(year, month, day);
      const next = thaiLunarFromGregorian(year, month, day + 1);
      assert.equal(publishedDay.phase, "waxing", `${year}`);
      assert.equal(publishedDay.kham, 14, `${year}`);
      assert.equal(next.phase, "waxing");
      assert.equal(next.kham, 15);
    }
  });

  it("formats a lunar line with Thai digits and keeps month 88 visible", () => {
    const line = formatThaiLunarLine({
      weekday: "อังคาร",
      phase: "waxing",
      kham: 15,
      lunarMonth: 88,
      yearName: "ปีเถาะ",
    });
    assert.equal(line, "วันอังคาร ขึ้น ๑๕ ค่ำ เดือน ๘๘ ปีเถาะ");
  });
});

describe("lunar calendar structure 1900–2100", () => {
  it("steps one horakhun per civil day and round-trips the date", () => {
    let previous = thaiLunarFromGregorian(LUNAR_YEAR_MIN, 1, 1);
    const end = { year: LUNAR_YEAR_MAX, month: 12, day: 31 };
    let cursor = { year: LUNAR_YEAR_MIN, month: 1, day: 2 };
    while (compareCivil(cursor, end) <= 0) {
      const lunar = thaiLunarFromGregorian(cursor.year, cursor.month, cursor.day);
      assert.equal(lunar.horakhun, previous.horakhun + 1, `${cursor.year}-${cursor.month}-${cursor.day}`);
      assert.ok(lunar.kham >= 1 && lunar.kham <= 15);
      assert.ok(lunar.lunarMonth === 88 || (lunar.lunarMonth >= 1 && lunar.lunarMonth <= 12));
      const back = julianDayToGregorian(lunar.julianDay);
      assert.deepEqual(back, cursor);
      previous = lunar;
      cursor = addCivilDays(cursor, 1);
    }
  });

  it("gives every year one ขึ้น ๑ ค่ำ เดือน ๕ between February and May", () => {
    for (let year = LUNAR_YEAR_MIN; year <= LUNAR_YEAR_MAX; year += 1) {
      const hits = findWaxingFirst({ year, month: 2, day: 1 }, { year, month: 5, day: 31 }, 5);
      assert.equal(hits.length, 1, String(year));
    }
  });

  it("places exactly one เดือนอ้าย between successive เดือน ๕ boundaries", () => {
    let previous = findWaxingFirst({ year: 1899, month: 2, day: 1 }, { year: 1899, month: 5, day: 31 }, 5)[0];
    assert.ok(previous);
    for (let year = LUNAR_YEAR_MIN; year <= LUNAR_YEAR_MAX + 1; year += 1) {
      const current = findWaxingFirst({ year, month: 2, day: 1 }, { year, month: 5, day: 31 }, 5)[0];
      assert.ok(current, String(year));
      const monthOne = findWaxingFirst(addCivilDays(previous, 1), addCivilDays(current, -1), 1);
      assert.equal(monthOne.length, 1, String(year));
      previous = current;
    }
  });
});
