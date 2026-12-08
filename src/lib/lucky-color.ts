import luckyColorsJson from "../data/lucky-colors.json";
import type { WeekdayName } from "./civil-date";

export type LuckyDay = {
  day: WeekdayName;
  color: string;
  uncertain: boolean;
};

type LuckyFile = {
  days: { day_th: WeekdayName; color_th: string; uncertain?: boolean }[];
};

const luckyColors = luckyColorsJson as unknown as LuckyFile;

export const LUCKY_DAYS: LuckyDay[] = luckyColors.days.map((day) => ({
  day: day.day_th,
  color: day.color_th,
  uncertain: day.uncertain === true,
}));

/** สีสวอชเป็นการแสดงชื่อสีในข้อมูล ไม่ได้เพิ่มชื่อสีใหม่ */
export const COLOR_SWATCH: Record<WeekdayName, string> = {
  อาทิตย์: "#b43333",
  จันทร์: "#f7f4ec",
  อังคาร: "#6d3d86",
  พุธ: "repeating-linear-gradient(90deg, #e07a2f 0 10px, #e6c56b 10px 20px)",
  พฤหัสบดี: "linear-gradient(135deg, #3f8f5a, #d6d35a)",
  ศุกร์: "linear-gradient(180deg, #d5dee4, #8ea0ae)",
  เสาร์: "#161616",
};

export function luckyDay(day: WeekdayName): LuckyDay | undefined {
  return LUCKY_DAYS.find((item) => item.day === day);
}
