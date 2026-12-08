import { THAI_MONTHS } from "../lib/civil-date";

/**
 * จุดเดียวที่ผูกเลขเดือนในตำรากับปฏิทิน
 *
 * ตำราไม่ได้บอกว่าเลขเดือนเป็นจันทรคติหรือสุริยคติ
 * โหมดเริ่มต้น "gregorian" ให้เดือน 1 = มกราคม ... เดือน 12 = ธันวาคม
 * ถ้าภายหลังจะสลับเป็นเดือนแบบอื่น ให้เพิ่มโหมดและตารางแปลงในไฟล์นี้
 */
export const monthCalendarMode = "gregorian" as const;

export type MonthCalendarMode = typeof monthCalendarMode;

export type MonthGroupId = "g1" | "g2" | "g3" | "g4";

/** เดือนปฏิทินเกรกอเรียน → เลขเดือนที่ตำราใช้ */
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

export function calendarMonthToBookMonth(
  calendarMonth: number,
  mode: MonthCalendarMode = monthCalendarMode,
): number {
  if (!Number.isInteger(calendarMonth) || calendarMonth < 1 || calendarMonth > 12) {
    throw new Error(`เดือนไม่ถูกต้อง: ${calendarMonth}`);
  }
  if (mode === "gregorian") {
    return gregorianMonthToBookMonth[calendarMonth as keyof typeof gregorianMonthToBookMonth];
  }
  const unreachable: never = mode;
  return unreachable;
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

export function monthGroupIdForCalendarMonth(
  calendarMonth: number,
  lookup: Readonly<Record<string, { group: string }>>,
  mode?: MonthCalendarMode,
): MonthGroupId {
  return monthGroupIdForBookMonth(calendarMonthToBookMonth(calendarMonth, mode), lookup);
}

/** ชื่อเดือนสำหรับโชว์ ผูกกับโหมดปฏิทินปัจจุบัน */
export function describeBookMonth(bookMonth: number, mode: MonthCalendarMode = monthCalendarMode): string {
  if (mode === "gregorian") {
    return THAI_MONTHS[bookMonth - 1] ?? String(bookMonth);
  }
  const unreachable: never = mode;
  return unreachable;
}
