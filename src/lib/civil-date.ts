const THAI_DIGITS = "๐๑๒๓๔๕๖๗๘๙";

export const THAI_MONTHS = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
] as const;

/** 0 = อาทิตย์ ตามลำดับของ Date.getUTCDay */
export const WEEKDAYS = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"] as const;

export type WeekdayName = (typeof WEEKDAYS)[number];

export const YEAR_MIN = 1800;
export const YEAR_MAX = 2199;

/** ปีที่เป็น พ.ศ. ชัดเจน ต่ำกว่านี้ถือเป็น ค.ศ. */
export const BUDDHIST_YEAR_MIN = 2400;

export function toAsciiDigits(input: string): string {
  return [...input]
    .map((char) => {
      const index = THAI_DIGITS.indexOf(char);
      return index >= 0 ? String(index) : char;
    })
    .join("");
}

export function isValidDateParts(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function isSupportedYear(year: number): boolean {
  return Number.isInteger(year) && year >= YEAR_MIN && year <= YEAR_MAX;
}

/** 0 = อาทิตย์ คำนวณด้วยปฏิทิน UTC จึงไม่เลื่อนตามเขตเวลาของเครื่อง */
export function weekdayIndex(year: number, month: number, day: number): number {
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function weekdayName(year: number, month: number, day: number): WeekdayName {
  return WEEKDAYS[weekdayIndex(year, month, day)];
}

export function parseIsoDate(value: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!isValidDateParts(year, month, day)) return null;
  return { year, month, day };
}

export function toCommonEra(year: number): number {
  return year >= BUDDHIST_YEAR_MIN ? year - 543 : year;
}

export function formatThaiDate(year: number, month: number, day: number, weekday?: WeekdayName): string {
  const core = `${day} ${THAI_MONTHS[month - 1]} ${year + 543}`;
  return weekday ? `วัน${weekday}ที่ ${core}` : core;
}

const BANGKOK_WEEKDAY: Record<string, WeekdayName> = {
  Sun: "อาทิตย์",
  Mon: "จันทร์",
  Tue: "อังคาร",
  Wed: "พุธ",
  Thu: "พฤหัสบดี",
  Fri: "ศุกร์",
  Sat: "เสาร์",
};

/** วันตามเวลาประเทศไทย ใช้กับสีประจำวัน */
export function bangkokDateParts(now: Date): { year: number; month: number; day: number; weekday: WeekdayName } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  }).formatToParts(now);
  const read = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  const weekday = BANGKOK_WEEKDAY[read("weekday")];
  if (!weekday) {
    throw new Error("อ่านวันตามเวลาประเทศไทยไม่ได้");
  }
  return {
    year: Number(read("year")),
    month: Number(read("month")),
    day: Number(read("day")),
    weekday,
  };
}
