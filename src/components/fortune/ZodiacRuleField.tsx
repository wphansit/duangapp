import type { ZodiacRule } from "@/lib/zodiac-year";

export function ZodiacRuleField({
  name,
  value,
  onChange,
}: {
  name: string;
  value: ZodiacRule;
  onChange: (rule: ZodiacRule) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-cream">เกณฑ์ปีนักษัตร</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="flex items-start gap-2 rounded-2xl border border-gold/20 px-3 py-2 text-sm text-mist">
          <input
            type="radio"
            name={name}
            value="month-5"
            checked={value === "month-5"}
            onChange={() => onChange("month-5")}
            className="mt-1 accent-gold"
          />
          <span>
            โหราศาสตร์ไทย
            <span className="mt-1 block text-cream">ขึ้น ๑ ค่ำ เดือน ๕</span>
          </span>
        </label>
        <label className="flex items-start gap-2 rounded-2xl border border-gold/20 px-3 py-2 text-sm text-mist">
          <input
            type="radio"
            name={name}
            value="month-1"
            checked={value === "month-1"}
            onChange={() => onChange("month-1")}
            className="mt-1 accent-gold"
          />
          <span>
            สูติบัตร / ปฏิทินหลวง
            <span className="mt-1 block text-cream">ขึ้น ๑ ค่ำ เดือนอ้าย</span>
          </span>
        </label>
      </div>
    </fieldset>
  );
}
