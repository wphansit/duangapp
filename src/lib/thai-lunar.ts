/**
 * แปลงวันที่เกรกอเรียนเป็นวันจันทรคติไทย (ข้างขึ้น/ข้างแรม, ค่ำ, เดือน รวมเดือน ๘๘)
 *
 * วิธีคำนวณคือสุริยยาตร์ตามที่อธิบายใน
 * - J.C. Eade, "Rules for interpolation in the Thai calendar: Suriyayatra versus
 *   the Sasana", Journal of the Siam Society 88 (2000)
 * - Lars Gislén & J.C. Eade, "The Calendars of Southeast Asia. 2: Burma, Thailand,
 *   Laos and Cambodia", Journal of Astronomical History and Heritage 22 (2019)
 *
 * หรคุณขึ้นปีใหม่: h = ⌊(จ.ศ. × 292207 + 373) / 800⌋ + 1
 * กัมมัชพล ≤ 207 เป็นอธิกสุรทิน
 * อโวมาสต้นปีบอกอธิกวาร (ปีธรรมดา ≤ 137, ปีอธิกสุรทิน ≤ 126)
 * ปีอธิกมาสเกิดเมื่อดิถีต้นปีหลุดช่วงที่เถลิงศกจะตกเดือน 5–6
 * ปีหนึ่งมีได้อย่างใดอย่างหนึ่งระหว่างอธิกมาสกับอธิกวาร ถ้าสูตรให้ทั้งคู่
 * วันอธิกวารจะถูกย้ายไปปีข้างเคียง
 *
 * การวางวันในปีให้ลงเดือน (รวมเดือน ๘๘) และการย้ายอธิกวารไปปีข้างเคียง
 * ใช้ขั้นตอนเดียวกับไลบรารี pythaidate ของ Mark Hollow (สัญญาอนุญาต MIT)
 * https://github.com/hmmbug/pythaidate ซึ่งลงสูตรชุดนี้ไว้
 * จุดเริ่มจุลศักราชที่ใช้จัดหรคุณให้ตรงยุคคือเลขจูเลียน 1954167
 *
 * เลขเดือนเป็นแบบที่ปฏิทินไทยใช้: ปีอธิกมาสมีเดือน 8 สองหน
 * เดือนหลังเขียนเป็น 88 วันมาฆบูชาของปีนั้นเป็นขึ้น 15 ค่ำ เดือน 4
 * และวันอาสาฬหบูชาเป็นขึ้น 15 ค่ำ เดือน 88
 *
 * ตรวจกับวันมาฆบูชา วิสาขบูชา อาสาฬหบูชาที่ประกาศไว้แล้วในช่วง ค.ศ. 1900–2100
 * สูตรเดียวกันใช้ได้ต่อเนื่องทั้งช่วง วันที่อยู่นอกช่วงนี้แอปไม่รับ
 */

export const LUNAR_YEAR_MIN = 1900;
export const LUNAR_YEAR_MAX = 2100;

const DAYS_IN_800_YEARS = 292207;
const TIME_UNITS_IN_ONE_DAY = 800;
const EPOCH_OFFSET = 373;
/** เลขจูเลียนของวันก่อนหรคุณที่ 1 — จัดยุคจุลศักราชให้ตรงกับสูตรหรคุณด้านบน */
const CS_JULIAN_DAY_OFFSET = 1954167;

/**
 * ดัชนีในตารางวางวันของปี → เลขเดือน
 * ปีจันทรคติแบบสุโขทัยเริ่มที่เดือน 5 และ 88 คือเดือน 8 หนหลัง
 */
const LUNAR_MONTHS = [0, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 8, 88, 5, 6];

const THAI_DIGITS = "๐๑๒๓๔๕๖๗๘๙";

export type LunarPhase = "waxing" | "waning";

export type ThaiLunarDate = {
  year: number;
  month: number;
  day: number;
  /** 1–12 หรือ 88 สำหรับเดือน 8 หนหลังของปีอธิกมาส */
  lunarMonth: number;
  phase: LunarPhase;
  /** 1–15 ภายในข้างขึ้นหรือข้างแรม */
  kham: number;
  horakhun: number;
  julianDay: number;
};

type CalType = "A" | "B" | "C" | "c";

type LsYear = {
  horakhun: number;
  avoman: number;
  tithi: number;
  weekday: number;
  langsak: number;
  nyd: number;
  nextNyd: number;
  leapday: boolean;
  calType: CalType;
  offset: boolean;
};

type YearParts = LsYear & { offsetDays: number };

function floorDiv(a: number, b: number): number {
  return Math.floor(a / b);
}

function floorMod(a: number, b: number): number {
  return ((a % b) + b) % b;
}

/** เลขจูเลียนแบบมีอัส ใช้จุดเปลี่ยนปฏิทินเกรกอเรียนที่ 15 ตุลาคม 1582 ตามมีอุส */
export function gregorianToJulianDay(year: number, month: number, day: number): number {
  const shift = month <= 2;
  const yearp = shift ? year - 1 : year;
  const monthp = shift ? month + 12 : month;
  let b = 0;
  const beforeGregorian =
    year < 1582 || (year === 1582 && month < 10) || (year === 1582 && month === 10 && day < 15);
  if (!beforeGregorian) {
    const century = Math.trunc(yearp / 100);
    b = 2 - century + Math.trunc(century / 4);
  }
  const yearLength = yearp < 0 ? Math.trunc(365.25 * yearp - 0.75) : Math.trunc(365.25 * yearp);
  const monthLength = Math.trunc(30.6001 * (monthp + 1));
  return Math.trunc(b + yearLength + monthLength + day + 1720994.5 + 0.5);
}

export function julianDayToGregorian(jd: number): { year: number; month: number; day: number } {
  const z = jd;
  let a = z;
  if (jd >= 2299161) {
    const alpha = Math.trunc((z - 1867216.25) / 36524.25);
    a = z + 1 + alpha - Math.trunc(alpha / 4);
  }
  const b = a + 1524;
  const c = Math.trunc((b - 122.1) / 365.25);
  const d = Math.trunc(365.25 * c);
  const e = Math.trunc((b - d) / 30.6001);
  const day = Math.trunc(b - d - Math.trunc(30.6001 * e));
  const month = e < 14 ? e - 1 : e - 13;
  const year = month > 2 ? c - 4716 : c - 4715;
  return { year, month, day };
}

function newLsYear(year: number): LsYear {
  const horakhun = floorDiv(year * DAYS_IN_800_YEARS + EPOCH_OFFSET, TIME_UNITS_IN_ONE_DAY) + 1;
  const avoQuot = floorDiv(horakhun * 11 + 650, 692);
  let avoman = floorMod(horakhun * 11 + 650, 692);
  if (avoman === 0) avoman = 692;
  let tithi = floorMod(avoQuot + horakhun, 30);
  if (avoman === 692) tithi -= 1;

  const weekday = floorMod(horakhun, 7);
  const horakhunNext = floorDiv((year + 1) * DAYS_IN_800_YEARS + EPOCH_OFFSET, TIME_UNITS_IN_ONE_DAY) + 1;
  const quotNext = floorDiv(horakhunNext * 11 + 650, 692);
  const tithiNext = floorMod(quotNext + horakhunNext, 30);

  let langsak = tithi;
  if (langsak < 1) langsak = 1;
  let nydCount = langsak;
  if (nydCount < 6) nydCount += 29;
  const nyd = floorMod(weekday - nydCount + 1 + 35, 7);
  const leapday = TIME_UNITS_IN_ONE_DAY - floorMod(year * DAYS_IN_800_YEARS + EPOCH_OFFSET, TIME_UNITS_IN_ONE_DAY) <= 207;

  let calType: CalType = "A";
  if (tithi > 24 || tithi < 6) calType = "C";
  if (tithi === 25 && tithiNext === 5) calType = "A";
  if ((leapday && avoman <= 126) || (!leapday && avoman <= 137)) {
    calType = calType === "C" ? "c" : "B";
  }

  const shift = calType === "A" ? 4 : calType === "B" ? 5 : 6;
  return {
    horakhun,
    avoman,
    tithi,
    weekday,
    langsak,
    nyd,
    nextNyd: floorMod(nyd + shift, 7),
    leapday,
    calType,
    offset: false,
  };
}

/** ปักอธิกมาส/อธิกวารของปีนี้ให้สอดคล้องกับปีข้างเคียง แล้วคืนวันในปีที่นับจากเถลิงศก */
function calculateYear(year: number): YearParts {
  const years = [year - 2, year - 1, year, year + 1, year + 2].map((value) => newLsYear(value));
  if (years[2].tithi === 24 && years[3].tithi === 6) {
    for (const item of years) {
      item.calType = "C";
      item.nextNyd = floorMod(item.nextNyd + 2, 7);
    }
  }
  for (let i = 1; i <= 3; i += 1) {
    if (years[i].calType !== "c") continue;
    const handoff = years[i].nyd === years[i - 1].nextNyd ? 1 : -1;
    const target = years[i + handoff];
    target.calType = "B";
    target.nextNyd = floorMod(target.nextNyd + 1, 7);
  }
  for (let i = 1; i <= 3; i += 1) {
    if (years[i - 1].nextNyd === years[i].nyd || years[i].nextNyd === years[i + 1].nyd) continue;
    years[i].offset = true;
    years[i].langsak += 1;
    years[i].nyd = floorMod(years[i].nyd + 6, 7);
    years[i].nextNyd = floorMod(years[i].nextNyd + 6, 7);
  }
  const current = years[2];
  if (current.calType === "c") current.calType = "C";
  let offsetDays = current.langsak;
  if (offsetDays < 6 + (current.offset ? 1 : 0)) offsetDays += 29;
  return { ...current, offsetDays };
}

function findDate(calType: CalType, days: number): { month: number; day: number } {
  const tables: Record<Exclude<CalType, "c">, [number, number][]> = {
    A: [
      [383, 16],
      [354, 15],
      [324, 12],
      [295, 11],
      [265, 10],
      [236, 9],
      [206, 8],
      [177, 7],
      [147, 6],
      [118, 5],
      [88, 4],
      [59, 3],
      [29, 2],
    ],
    B: [
      [384, 16],
      [355, 15],
      [325, 12],
      [296, 11],
      [266, 10],
      [237, 9],
      [207, 8],
      [178, 7],
      [148, 6],
      [119, 5],
      [89, 4],
      [59, 3],
      [29, 2],
    ],
    C: [
      [384, 15],
      [354, 12],
      [325, 11],
      [295, 10],
      [266, 9],
      [236, 8],
      [207, 7],
      [177, 6],
      [148, 5],
      [118, 14],
      [88, 13],
      [59, 3],
      [29, 2],
    ],
  };
  const settled = calType === "c" ? "C" : calType;
  const month = LUNAR_MONTHS[1];
  for (const [limit, slot] of tables[settled]) {
    if (days > limit) {
      return { month: LUNAR_MONTHS[slot], day: days - limit };
    }
  }
  return { month, day: days };
}

function fromYearDay(year: number, days: number): { csYear: number; lunarMonth: number; lunarDay: number; horakhun: number } {
  let currentYear = year;
  let remaining = days;
  let yearParts = calculateYear(currentYear);
  let solarDays = yearParts.leapday ? 366 : 365;
  while (remaining > solarDays) {
    currentYear += 1;
    remaining -= solarDays;
    yearParts = calculateYear(currentYear);
    solarDays = yearParts.leapday ? 366 : 365;
  }
  const placed = findDate(yearParts.calType, yearParts.offsetDays + remaining);
  return {
    csYear: currentYear,
    lunarMonth: placed.month,
    lunarDay: placed.day,
    horakhun: yearParts.horakhun + remaining,
  };
}

export function isLunarSupportedYear(year: number): boolean {
  return Number.isInteger(year) && year >= LUNAR_YEAR_MIN && year <= LUNAR_YEAR_MAX;
}

export function thaiLunarFromGregorian(year: number, month: number, day: number): ThaiLunarDate {
  const julianDay = gregorianToJulianDay(year, month, day);
  const horakhun = julianDay - CS_JULIAN_DAY_OFFSET;
  if (horakhun < 1) {
    throw new Error("วันนี้อยู่ก่อนยุคจุลศักราช");
  }
  let csYear = floorDiv(horakhun * 800 - 373, DAYS_IN_800_YEARS);
  let dayInYear: number;
  if (floorMod(horakhun, DAYS_IN_800_YEARS) === 95333) {
    csYear -= 1;
    dayInYear = 365;
  } else {
    dayInYear = horakhun - calculateYear(csYear).horakhun;
  }
  const placed = fromYearDay(csYear, dayInYear);
  const phase: LunarPhase = placed.lunarDay > 15 ? "waning" : "waxing";
  const kham = placed.lunarDay > 15 ? placed.lunarDay - 15 : placed.lunarDay;
  return {
    year,
    month,
    day,
    lunarMonth: placed.lunarMonth,
    phase,
    kham,
    horakhun: placed.horakhun,
    julianDay: placed.horakhun + CS_JULIAN_DAY_OFFSET,
  };
}

export function toThaiDigits(value: number): string {
  return String(value)
    .split("")
    .map((digit) => THAI_DIGITS[Number(digit)] ?? digit)
    .join("");
}

export function formatLunarMonth(lunarMonth: number): string {
  return lunarMonth === 88 ? "๘๘" : toThaiDigits(lunarMonth);
}

/** เช่น วันอาทิตย์ ขึ้น ๕ ค่ำ เดือน ๑๒ ปีมะเมีย */
export function formatThaiLunarLine(input: {
  weekday: string;
  phase: LunarPhase;
  kham: number;
  lunarMonth: number;
  yearName: string;
}): string {
  const phase = input.phase === "waxing" ? "ขึ้น" : "แรม";
  return `วัน${input.weekday} ${phase} ${toThaiDigits(input.kham)} ค่ำ เดือน ${formatLunarMonth(input.lunarMonth)} ${input.yearName}`;
}

export type CivilParts = { year: number; month: number; day: number };

export function addCivilDays(parts: CivilParts, delta: number): CivilParts {
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + delta));
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

export function compareCivil(a: CivilParts, b: CivilParts): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

export function eachCivilDay(start: CivilParts, end: CivilParts): CivilParts[] {
  const days: CivilParts[] = [];
  let cursor = start;
  while (compareCivil(cursor, end) <= 0) {
    days.push(cursor);
    cursor = addCivilDays(cursor, 1);
  }
  return days;
}

/** ขึ้น ๑ ค่ำของเลขเดือนที่กำหนด ภายในช่วงวันที่รวมปลายทั้งสองด้าน */
export function findWaxingFirst(start: CivilParts, end: CivilParts, lunarMonth: number): CivilParts[] {
  return eachCivilDay(start, end).filter((parts) => {
    const lunar = thaiLunarFromGregorian(parts.year, parts.month, parts.day);
    return lunar.lunarMonth === lunarMonth && lunar.phase === "waxing" && lunar.kham === 1;
  });
}
