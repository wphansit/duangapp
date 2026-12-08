import { THAI_MONTHS } from "../lib/civil-date";
import { thaiLunarFromGregorian } from "../lib/thai-lunar";

/**
 * จุดเดียวที่ผูกเลขเดือนในตำรากับปฏิทิน
 *
 * โหมด "thai-lunar" (ค่าเริ่มต้น): เดือน 1 = เดือนอ้าย ... เดือน 12 = เดือนสิบสอง
 * ปีอธิกมาสมีเดือน ๘๘ ตำราไม่ได้แยกกลุ่มเดือนไว้ จึงนับเดือน ๘๘ รวมกับเดือน 8
 * โหมด "gregorian": เดือน 1 = มกราคม ... เดือน 12 = ธันวาคม
 */
export type MonthCalendarMode = "thai-lunar" | "gregorian";

export const monthCalendarMode: MonthCalendarMode = "thai-lunar";

export type MonthGroupId = "g1" | "g2" | "g3" | "g4";

export const gregorianMonthToBookMonth = {
  1: 1,
  2: 2,
  3: 3,
  4: 4,
  5: 5,
  6: 6,
  7: 7,
  8: 8,
  9: 9,
  10: 10,
  11: 11,
  12: 12,
} as const;

export const lunarBookMonthNames: Record<number, string> = {
  1: "เดือนอ้าย",
  2: "เดือนยี่",
  3: "เดือน 3",
  4: "เดือน 4",
  5: "เดือน 5",
  6: "เดือน 6",
  7: "เดือน 7",
  8: "เดือน 8",
  9: "เดือน 9",
  10: "เดือน 10",
  11: "เดือน 11",
  12: "เดือน 12",
  88: "เดือน ๘๘",
};

export function bookMonthForDate(
  year: number,
  month: number,
  day: number,
  mode: MonthCalendarMode = monthCalendarMode,
): number {
  if (mode === "gregorian") {
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      throw new Error(`เดือนไม่ถูกต้อง: ${month}`);
    }
    return gregorianMonthToBookMonth[month as keyof typeof gregorianMonthToBookMonth];
  }
  const lunarMonth = thaiLunarFromGregorian(year, month, day).lunarMonth;
  return lunarMonth === 88 ? 8 : lunarMonth;
}

export function monthGroupIdForBookMonth(
  bookMonth: number,
  lookup: Readonly<Record<string, { group: string }>>,
): MonthGroupId {
  const group = lookup[String(bookMonth)]?.group;
  if (group !== "g1" && group !== "g2" && group !== "g3" && group !== "g4") {
    throw new Error(`ไม่พบกลุ่มเดือนของเดือน ${bookMonth}`);
  }
  return group;
}

export function describeBookMonth(bookMonth: number, mode: MonthCalendarMode = monthCalendarMode): string {
  if (mode === "gregorian") {
    return THAI_MONTHS[bookMonth - 1] ?? String(bookMonth);
  }
  return lunarBookMonthNames[bookMonth] ?? String(bookMonth);
}
