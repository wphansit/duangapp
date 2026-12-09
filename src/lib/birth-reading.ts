import birthFortuneJson from "../data/birth-fortune.json";
import weekdayFortuneJson from "../data/weekday-fortune.json";
import { bookMonthForDate, describeBookMonth, monthCalendarMode, monthGroupIdForBookMonth } from "../config/month-calendar";
import {
  formatThaiDate,
  isValidDateParts,
  weekdayName,
  type WeekdayName,
} from "./civil-date";
import { formatThaiLunarLine, isLunarSupportedYear, LUNAR_YEAR_MAX, LUNAR_YEAR_MIN, thaiLunarFromGregorian } from "./thai-lunar";
import {
  assignZodiac,
  DEFAULT_ZODIAC_RULE,
  zodiacDateNote,
  type ZodiacId,
  type ZodiacRule,
} from "./zodiac-year";

type MonthGroup = {
  id: string;
  months: number[];
  form_th: string;
  element_note_th: string;
  summary: string;
  career?: string;
  money?: string;
  love?: string;
  health?: string;
  character?: string;
  element_uncertain?: boolean;
  form_uncertain?: boolean;
  uncertain?: boolean;
};

type YearWeekday = {
  day: string;
  rating: string;
  summary: string;
  uncertain?: boolean;
};

type DayMonthPair = {
  n: number;
  days: string[];
  months: number[];
  figure_th: string;
  summary: string;
  love?: string;
  luck?: string;
  career?: string;
  money?: string;
  character?: string;
  health?: string;
  uncertain?: boolean;
  figure_uncertain?: boolean;
};

type BirthYear = {
  id: ZodiacId;
  name_th: string;
  animal_th: string;
  element_th: string;
  group_th: string;
  kwan_tree_th: string;
  kwan_tree_uncertain?: boolean;
  overview: {
    summary: string;
    male?: string;
    female?: string;
    uncertain?: boolean;
  };
  month_groups: MonthGroup[];
  weekdays: YearWeekday[];
  day_month_pairs: DayMonthPair[];
};

type BirthFile = {
  month_group_lookup: Record<string, { group: string }>;
  years: BirthYear[];
};

type WeekdayInfo = {
  day_th: WeekdayName;
  buddha_pose_th: string;
  element_th: string;
  creature_th: string;
  traits_th: string[];
  life_th: string[];
  caution_th: string;
  reading_confidence: string;
  uncertain_fields?: string[];
};

type WeekdayFile = {
  days: WeekdayInfo[];
};

const birthFortune = birthFortuneJson as unknown as BirthFile;
const weekdayFortune = weekdayFortuneJson as unknown as WeekdayFile;

export type TextField = {
  label: string;
  value: string;
  uncertain?: boolean;
};

export type BirthReading = {
  dateLabel: string;
  lunarLabel: string;
  lunarMonth: number;
  countedAsBookMonth: boolean;
  weekday: WeekdayName;
  zodiacYear: number;
  zodiacRule: ZodiacRule;
  zodiacNote: string;
  yearName: string;
  animal: string;
  yearElement: string;
  group: string;
  kwanTree: string;
  kwanTreeUncertain: boolean;
  overview: {
    summary: string;
    male?: string;
    female?: string;
    uncertain: boolean;
  };
  weekdayReading: {
    rating: string;
    summary: string;
    uncertain: boolean;
  };
  monthGroup: {
    monthNames: string[];
    form: TextField;
    element: TextField;
    fields: TextField[];
    uncertain: boolean;
  };
  pair:
    | { status: "missing" }
    | {
        status: "ready";
        figure: TextField;
        fields: TextField[];
        uncertain: boolean;
      };
  weekdayInfo: {
    buddha: string;
    element: TextField;
    creature: string;
    traits: string[];
    life: string[];
    caution: string;
    softUncertain: boolean;
  };
};

const DETAIL_LABELS: [string, string][] = [
  ["summary", "ภาพรวม"],
  ["career", "การงาน"],
  ["money", "การเงิน"],
  ["love", "ความรัก"],
  ["health", "สุขภาพ"],
  ["character", "นิสัย"],
  ["luck", "โชค"],
];

function detailFields(record: object): TextField[] {
  const source = record as Record<string, string | undefined>;
  return DETAIL_LABELS.flatMap(([key, label]) => {
    const value = source[key];
    return typeof value === "string" && value.length > 0 ? [{ label, value }] : [];
  });
}

export function readBirth(input: {
  year: number;
  month: number;
  day: number;
  zodiacRule?: ZodiacRule;
}): { ok: true; reading: BirthReading } | { ok: false; message: string } {
  if (!isValidDateParts(input.year, input.month, input.day)) {
    return { ok: false, message: "วันเกิดไม่ถูกต้อง" };
  }
  if (!isLunarSupportedYear(input.year)) {
    return { ok: false, message: `วันเกิดที่แปลงเป็นวันจันทรคติได้ในแอปนี้อยู่ระหว่าง ค.ศ. ${LUNAR_YEAR_MIN} ถึง ${LUNAR_YEAR_MAX}` };
  }

  const rule = input.zodiacRule ?? DEFAULT_ZODIAC_RULE;
  const zodiac = assignZodiac(input.year, input.month, input.day, rule);
  const year = birthFortune.years.find((item) => item.id === zodiac.id);
  const weekday = weekdayName(input.year, input.month, input.day);
  const lunar = thaiLunarFromGregorian(input.year, input.month, input.day);
  const bookMonth = bookMonthForDate(input.year, input.month, input.day);
  const groupId = monthGroupIdForBookMonth(bookMonth, birthFortune.month_group_lookup);
  const monthGroup = year?.month_groups.find((item) => item.id === groupId);
  const weekdayReading = year?.weekdays.find((item) => item.day === weekday);
  const pair = year?.day_month_pairs.find((item) => item.days.includes(weekday) && item.months.includes(bookMonth));
  const info = weekdayFortune.days.find((item) => item.day_th === weekday);

  if (!year || !monthGroup || !weekdayReading || !info) {
    return { ok: false, message: "ไม่พบคำอ่านของวันนี้ในข้อมูล" };
  }

  const elementUncertain = info.uncertain_fields?.includes("element_th") ?? false;

  return {
    ok: true,
    reading: {
      dateLabel: formatThaiDate(input.year, input.month, input.day, weekday),
      lunarLabel: formatThaiLunarLine({
        weekday,
        phase: lunar.phase,
        kham: lunar.kham,
        lunarMonth: lunar.lunarMonth,
        yearName: year.name_th,
      }),
      lunarMonth: lunar.lunarMonth,
      countedAsBookMonth: monthCalendarMode === "thai-lunar" && lunar.lunarMonth === 88,
      weekday,
      zodiacYear: zodiac.zodiacYear,
      zodiacRule: rule,
      zodiacNote: zodiacDateNote(zodiac),
      yearName: year.name_th,
      animal: year.animal_th,
      yearElement: year.element_th,
      group: year.group_th,
      kwanTree: year.kwan_tree_th,
      kwanTreeUncertain: year.kwan_tree_uncertain === true,
      overview: {
        summary: year.overview.summary,
        male: year.overview.male,
        female: year.overview.female,
        uncertain: year.overview.uncertain === true,
      },
      weekdayReading: {
        rating: weekdayReading.rating,
        summary: weekdayReading.summary,
        uncertain: weekdayReading.uncertain === true,
      },
      monthGroup: {
        monthNames: monthGroup.months.map((month) => describeBookMonth(month)),
        form: { label: "ลักษณะ", value: monthGroup.form_th, uncertain: monthGroup.form_uncertain === true },
        element: {
          label: "ธาตุตามกลุ่มเดือน",
          value: monthGroup.element_note_th,
          uncertain: monthGroup.element_uncertain === true,
        },
        fields: detailFields(monthGroup),
        uncertain: monthGroup.uncertain === true,
      },
      pair: pair
        ? {
            status: "ready",
            figure: { label: "ภาพ", value: pair.figure_th, uncertain: pair.figure_uncertain === true },
            fields: detailFields(pair),
            uncertain: pair.uncertain === true,
          }
        : { status: "missing" },
      weekdayInfo: {
        buddha: info.buddha_pose_th,
        element: { label: "ธาตุประจำวัน", value: info.element_th, uncertain: elementUncertain },
        creature: info.creature_th,
        traits: info.traits_th,
        life: info.life_th,
        caution: info.caution_th,
        softUncertain: info.reading_confidence !== "high",
      },
    },
  };
}
