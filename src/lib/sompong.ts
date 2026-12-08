import birthFortuneJson from "../data/birth-fortune.json";
import sompongJson from "../data/sompong.json";
import { isSupportedYear, isValidDateParts, toCommonEra, weekdayName } from "./civil-date";
import { formatThaiLunarLine, isLunarSupportedYear, LUNAR_YEAR_MAX, LUNAR_YEAR_MIN, thaiLunarFromGregorian, type ThaiLunarDate } from "./thai-lunar";
import {
  assignZodiac,
  DEFAULT_ZODIAC_RULE,
  zodiacDateNote,
  zodiacIdFromYearNumber,
  zodiacYearOnlyNote,
  type ZodiacId,
  type ZodiacRule,
} from "./zodiac-year";

/** สเกลคะแนนที่ไฟล์ข้อมูลกำหนด: 5 ดีมาก, 4 ดี, 3 ปานกลาง, 2 พออยู่ได้, 1 ไม่ดี */
export const SOMPONG_SCORE_LABEL: Record<number, string> = {
  5: "ดีมาก",
  4: "ดี",
  3: "ปานกลาง",
  2: "พออยู่ได้",
  1: "ไม่ดี",
};

const TIER_LABEL: Record<string, string> = {
  high: "สูง",
  mid: "กลาง",
  low: "ต่ำ",
};

type BirthYear = {
  id: ZodiacId;
  animal_th: string;
};

type NamedYear = { id: ZodiacId; name_th: string };

type TypeRule = {
  a: string;
  b: string;
  score: number;
  summary_th: string;
  uncertain?: boolean;
};

type ElementRule = {
  a: string;
  b: string;
  score: number;
  summary_th: string;
};

type SombatEntry = {
  a: string;
  b: string;
  role_th: string;
  tier: string;
  uncertain?: boolean;
};

type PictureMention = {
  section: number | string;
  score: number;
  uncertain?: boolean;
};

type PictureMatrixEntry = {
  a: string;
  b: string;
  mentions: PictureMention[];
  consistent: boolean;
  score: number | null;
};

type PicturePair = {
  a: string;
  b: string;
  summary_th: string;
  uncertain?: boolean;
};

type PictureSection = {
  n: number | string;
  label_th: string;
  pairs: PicturePair[];
};

type SompongFile = {
  years: NamedYear[];
  type_groups: { types: { id: string; name_th: string; years: string[] }[] };
  type_rules: { rules: TypeRule[] };
  element_groups: { elements: { id: string; name_th: string; years: string[] }[] };
  element_rules: { rules: ElementRule[]; note_th: string };
  sombat_matrix: { entries: SombatEntry[] };
  picture_sections: { sections: PictureSection[] };
  picture_pair_matrix: PictureMatrixEntry[];
};

const sompong = sompongJson as unknown as SompongFile;
const animals = birthFortuneJson as unknown as { years: BirthYear[] };

export type PersonQuery =
  | { kind: "date"; year: number; month: number; day: number }
  | { kind: "year"; year: number };

export type ScoreReading = {
  score: number;
  label: string;
  summary: string;
  uncertain: boolean;
};

export type PersonView = {
  yearName: string;
  animal: string;
  zodiacYear: number;
  fromYearOnly: boolean;
  zodiacNote: string;
  lunarLabel: string | null;
};

export type SombatView = {
  role: string;
  tierLabel: string;
  uncertain: boolean;
};

export type SompongReading = {
  people: [PersonView, PersonView];
  type:
    | { status: "missing"; left: string; right: string }
    | ({ status: "ready"; left: string; right: string } & ScoreReading);
  element:
    | { status: "gold"; left: string; right: string; note: string }
    | { status: "missing"; left: string; right: string }
    | ({ status: "ready"; left: string; right: string } & ScoreReading);
  sombat: { forward: SombatView; backward: SombatView } | null;
  picture:
    | { status: "missing" }
    | { status: "conflict"; mentions: { section: string; summary: string }[] }
    | ({ status: "ready" } & ScoreReading);
};

function shortName(nameTh: string): string {
  return nameTh.replace(/^ปี/, "");
}

function samePair(a: string, b: string, x: string, y: string): boolean {
  return (a === x && b === y) || (a === y && b === x);
}

function scoreReading(score: number, summary: string, uncertain = false): ScoreReading {
  return {
    score,
    label: SOMPONG_SCORE_LABEL[score] ?? String(score),
    summary,
    uncertain,
  };
}

function resolvePerson(
  query: PersonQuery,
  who: string,
  rule: ZodiacRule,
): { ok: true; person: PersonView; short: string } | { ok: false; message: string } {
  let zodiacYear: number;
  let fromYearOnly = false;
  let zodiacNote = "";
  let lunar: ThaiLunarDate | null = null;
  let civilWeekday = "";
  let id: ZodiacId;

  if (query.kind === "year") {
    if (!Number.isInteger(query.year)) {
      return { ok: false, message: `กรอกปีเกิดของ${who}เป็นตัวเลข` };
    }
    zodiacYear = toCommonEra(query.year);
    fromYearOnly = true;
    if (!isSupportedYear(zodiacYear)) {
      return { ok: false, message: `ปีเกิดของ${who}ควรเป็น ค.ศ. 1800–2199 หรือ พ.ศ. 2343–2742` };
    }
    id = zodiacIdFromYearNumber(zodiacYear);
    zodiacNote = zodiacYearOnlyNote(zodiacYear);
  } else {
    if (!isValidDateParts(query.year, query.month, query.day)) {
      return { ok: false, message: `วันเกิดของ${who}ไม่ถูกต้อง` };
    }
    if (!isLunarSupportedYear(query.year)) {
      return {
        ok: false,
        message: `วันเกิดของ${who}ที่แปลงเป็นวันจันทรคติได้ในแอปนี้อยู่ระหว่าง ค.ศ. ${LUNAR_YEAR_MIN} ถึง ${LUNAR_YEAR_MAX}`,
      };
    }
    const zodiac = assignZodiac(query.year, query.month, query.day, rule);
    zodiacYear = zodiac.zodiacYear;
    id = zodiac.id;
    zodiacNote = zodiacDateNote(zodiac);
    lunar = thaiLunarFromGregorian(query.year, query.month, query.day);
    civilWeekday = weekdayName(query.year, query.month, query.day);
  }

  const named = sompong.years.find((item) => item.id === id);
  const animal = animals.years.find((item) => item.id === id);
  if (!named || !animal) {
    return { ok: false, message: `ไม่พบปีนักษัตรของ${who}` };
  }
  const lunarLabel = lunar
    ? formatThaiLunarLine({
        weekday: civilWeekday,
        phase: lunar.phase,
        kham: lunar.kham,
        lunarMonth: lunar.lunarMonth,
        yearName: named.name_th,
      })
    : null;

  return {
    ok: true,
    short: shortName(named.name_th),
    person: {
      yearName: named.name_th,
      animal: animal.animal_th,
      zodiacYear,
      fromYearOnly,
      zodiacNote,
      lunarLabel,
    },
  };
}

function groupName(
  groups: { id: string; name_th: string; years: string[] }[],
  short: string,
): { id: string; name: string } | undefined {
  const found = groups.find((group) => group.years.includes(short));
  return found ? { id: found.id, name: found.name_th } : undefined;
}

function sombatView(entry: SombatEntry | undefined): SombatView | null {
  if (!entry) return null;
  return {
    role: entry.role_th,
    tierLabel: TIER_LABEL[entry.tier] ?? entry.tier,
    uncertain: entry.uncertain === true,
  };
}

export function readSompong(
  first: PersonQuery,
  second: PersonQuery,
  zodiacRule: ZodiacRule = DEFAULT_ZODIAC_RULE,
): { ok: true; reading: SompongReading } | { ok: false; message: string } {
  const left = resolvePerson(first, "คนที่ 1", zodiacRule);
  if (!left.ok) return left;
  const right = resolvePerson(second, "คนที่ 2", zodiacRule);
  if (!right.ok) return right;

  const typeLeft = groupName(sompong.type_groups.types, left.short);
  const typeRight = groupName(sompong.type_groups.types, right.short);
  const elementLeft = groupName(sompong.element_groups.elements, left.short);
  const elementRight = groupName(sompong.element_groups.elements, right.short);
  if (!typeLeft || !typeRight || !elementLeft || !elementRight) {
    return { ok: false, message: "ไม่พบประเภทหรือธาตุของปีที่กรอก" };
  }

  const typeRule = sompong.type_rules.rules.find((rule) => samePair(rule.a, rule.b, typeLeft.id, typeRight.id));
  const gold = elementLeft.id === "gold" || elementRight.id === "gold";
  const elementRule = sompong.element_rules.rules.find((rule) =>
    samePair(rule.a, rule.b, elementLeft.id, elementRight.id),
  );

  const forwardEntry = sompong.sombat_matrix.entries.find((entry) => entry.a === left.short && entry.b === right.short);
  const backwardEntry = sompong.sombat_matrix.entries.find((entry) => entry.a === right.short && entry.b === left.short);
  const forward = sombatView(forwardEntry);
  const backward = sombatView(backwardEntry);

  const matrix = sompong.picture_pair_matrix.find((entry) => samePair(entry.a, entry.b, left.short, right.short));
  let picture: SompongReading["picture"] = { status: "missing" };
  if (matrix) {
    const mentions = matrix.mentions.flatMap((mention) => {
      const section = sompong.picture_sections.sections.find((item) => String(item.n) === String(mention.section));
      const pair = section?.pairs.find((item) => samePair(item.a, item.b, left.short, right.short));
      if (!section || !pair) return [];
      return [
        {
          section: section.label_th,
          summary: pair.summary_th,
          uncertain: mention.uncertain === true || pair.uncertain === true,
        },
      ];
    });
    if (!matrix.consistent || matrix.score == null) {
      picture = { status: "conflict", mentions: mentions.map(({ section, summary }) => ({ section, summary })) };
    } else {
      const clean = mentions.filter((mention) => !mention.uncertain);
      const chosen = [...(clean.length > 0 ? clean : mentions)].sort((a, b) => b.summary.length - a.summary.length)[0];
      picture = {
        status: "ready",
        ...scoreReading(matrix.score, chosen?.summary ?? "", clean.length === 0),
      };
    }
  }

  return {
    ok: true,
    reading: {
      people: [left.person, right.person],
      type: typeRule
        ? {
            status: "ready",
            left: typeLeft.name,
            right: typeRight.name,
            ...scoreReading(typeRule.score, typeRule.summary_th, typeRule.uncertain === true),
          }
        : { status: "missing", left: typeLeft.name, right: typeRight.name },
      element: gold
        ? { status: "gold", left: elementLeft.name, right: elementRight.name, note: sompong.element_rules.note_th }
        : elementRule
          ? {
              status: "ready",
              left: elementLeft.name,
              right: elementRight.name,
              ...scoreReading(elementRule.score, elementRule.summary_th),
            }
          : { status: "missing", left: elementLeft.name, right: elementRight.name },
      sombat: forward && backward ? { forward, backward } : null,
      picture,
    },
  };
}
