/**
 * ปีนักษัตรมีสามเกณฑ์
 * - ปฏิทินสากล (ค่าที่แอปใช้): เปลี่ยนวันที่ 1 มกราคม ปีนักษัตรตรงกับเลขปี ค.ศ.
 * - โหราศาสตร์ไทย: เปลี่ยนวันขึ้น ๑ ค่ำ เดือน ๕ (ราวมีนาคม–เมษายน)
 * - สูติบัตร / ปฏิทินหลวง: เปลี่ยนวันขึ้น ๑ ค่ำ เดือนอ้าย (ราวพฤศจิกายน–ธันวาคม)
 *
 * ไม่ใช้เส้นตรุษจีน และไม่ใช้วันที่ 13 เมษายน
 * ปีที่กรอกเฉพาะตัวเลขใช้ปีนักษัตรของเลขปีนั้นตรง ๆ เพราะไม่มีวันให้เทียบรอยต่อ
 */

import { formatThaiDate } from "./civil-date";
import { addCivilDays, compareCivil, findWaxingFirst, type CivilParts } from "./thai-lunar";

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

/** gregorian = 1 มกราคม, month-5 = ขึ้น ๑ ค่ำ เดือน ๕, month-1 = ขึ้น ๑ ค่ำ เดือนอ้าย */
export type ZodiacRule = "gregorian" | "month-5" | "month-1";

export const DEFAULT_ZODIAC_RULE: ZodiacRule = "gregorian";

const month5Cache = new Map<number, CivilParts>();
const month1Cache = new Map<number, CivilParts>();

function month5Boundary(year: number): CivilParts {
  const cached = month5Cache.get(year);
  if (cached) return cached;
  const hits = findWaxingFirst({ year, month: 2, day: 1 }, { year, month: 5, day: 31 }, 5);
  if (hits.length !== 1) {
    throw new Error(`ไม่พบขึ้น ๑ ค่ำ เดือน ๕ ของ ค.ศ. ${year}`);
  }
  month5Cache.set(year, hits[0]);
  return hits[0];
}

/** ขึ้น ๑ ค่ำ เดือนอ้ายที่เริ่มปีนักษัตรของเลขปีนั้น อยู่ระหว่างเดือน ๕ ของปีก่อนกับเดือน ๕ ของปีนี้ */
function month1Boundary(animalYear: number): CivilParts {
  const cached = month1Cache.get(animalYear);
  if (cached) return cached;
  const start = addCivilDays(month5Boundary(animalYear - 1), 1);
  const end = addCivilDays(month5Boundary(animalYear), -1);
  const hits = findWaxingFirst(start, end, 1);
  if (hits.length !== 1) {
    throw new Error(`ไม่พบขึ้น ๑ ค่ำ เดือนอ้ายของปีนักษัตร ค.ศ. ${animalYear}`);
  }
  month1Cache.set(animalYear, hits[0]);
  return hits[0];
}

export function zodiacBoundary(animalYear: number, rule: ZodiacRule): CivilParts {
  if (rule === "gregorian") return { year: animalYear, month: 1, day: 1 };
  return rule === "month-5" ? month5Boundary(animalYear) : month1Boundary(animalYear);
}

export function zodiacIdFromYearNumber(zodiacYear: number): ZodiacId {
  const mod = ((zodiacYear % 12) + 12) % 12;
  return ZODIAC_BY_MOD[mod];
}

export type ZodiacAssignment = {
  id: ZodiacId;
  zodiacYear: number;
  boundary: CivilParts;
  rule: ZodiacRule;
};

export function assignZodiac(year: number, month: number, day: number, rule: ZodiacRule = DEFAULT_ZODIAC_RULE): ZodiacAssignment {
  const date = { year, month, day };
  let zodiacYear = year - 1;
  for (const candidate of [year - 1, year, year + 1]) {
    if (compareCivil(date, zodiacBoundary(candidate, rule)) >= 0) zodiacYear = candidate;
  }
  return {
    id: zodiacIdFromYearNumber(zodiacYear),
    zodiacYear,
    boundary: zodiacBoundary(zodiacYear, rule),
    rule,
  };
}

export function zodiacDateNote(assignment: ZodiacAssignment): string {
  if (assignment.rule === "gregorian") {
    return `ใช้ปฏิทินสากล ปีนักษัตรเปลี่ยนวันที่ 1 มกราคม จึงนับเป็นปีนักษัตร ค.ศ. ${assignment.zodiacYear}`;
  }
  const when = formatThaiDate(assignment.boundary.year, assignment.boundary.month, assignment.boundary.day);
  if (assignment.rule === "month-5") {
    return `ใช้เกณฑ์โหราศาสตร์ไทย วันขึ้น ๑ ค่ำ เดือน ๕ รอบนี้ตรงกับ ${when} จึงนับเป็นปีนักษัตร ค.ศ. ${assignment.zodiacYear}`;
  }
  return `ใช้เกณฑ์สูติบัตร วันขึ้น ๑ ค่ำ เดือนอ้าย รอบนี้ตรงกับ ${when} จึงนับเป็นปีนักษัตร ค.ศ. ${assignment.zodiacYear}`;
}

export function zodiacYearOnlyNote(zodiacYear: number): string {
  return `กรอกเฉพาะปี จึงใช้ปีนักษัตรของเลขปี ค.ศ. ${zodiacYear} โดยตรง ยังไม่มีวันเกิด`;
}
