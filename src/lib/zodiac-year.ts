/**
 * ปีนักษัตรในแอปนี้เปลี่ยนวันสงกรานต์ที่ 13 เมษายน
 * คนเกิดก่อนวันที่ 13 ใช้ปีนักษัตรของปี ค.ศ. ก่อนหน้า
 * คนเกิดตั้งแต่วันที่ 13 เมษายน ใช้ปีนักษัตรของปีนั้น
 *
 * ไม่ใช้เส้นตรุษจีน และไม่ใช้วันที่ 1 มกราคม
 * ปีที่กรอกเฉพาะตัวเลข (ไม่มีวันเดือน) ถือเป็นปีหลังสงกรานต์ของเลขปีนั้น
 */

export const SONGKRAN_MONTH = 4;
export const SONGKRAN_DAY = 13;

/**
 * ดัชนี = (ค.ศ. ของปีนักษัตร) mod 12
 * ตรวจกับปีที่รู้จัก: 1980/2016 วอก, 1984/1996/2020 ชวด, 2019 กุน, 2023 เถาะ, 2024 มะโรง, 2025 มะเส็ง, 2026 มะเมีย
 */
export const ZODIAC_BY_MOD = [
  "wok",
  "raka",
  "cho",
  "kun",
  "chuad",
  "chalu",
  "khan",
  "tho",
  "marong",
  "masaeng",
  "mamia",
  "mamae",
] as const;

export type ZodiacId = (typeof ZODIAC_BY_MOD)[number];

export function isBeforeSongkran(month: number, day: number): boolean {
  return month < SONGKRAN_MONTH || (month === SONGKRAN_MONTH && day < SONGKRAN_DAY);
}

/** ปี ค.ศ. ที่ใช้หานักษัตรของวันเกิดนั้น */
export function zodiacYearNumber(year: number, month: number, day: number): number {
  return isBeforeSongkran(month, day) ? year - 1 : year;
}

export function zodiacIdFromYearNumber(zodiacYear: number): ZodiacId {
  const mod = ((zodiacYear % 12) + 12) % 12;
  return ZODIAC_BY_MOD[mod];
}

export function zodiacIdFromDate(year: number, month: number, day: number): ZodiacId {
  return zodiacIdFromYearNumber(zodiacYearNumber(year, month, day));
}
