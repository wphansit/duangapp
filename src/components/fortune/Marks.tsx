import type { TextField } from "@/lib/birth-reading";

export const SOURCE_CREDIT = "เรียบเรียงจากความรู้ในตำราพรหมชาติ";

export function UncertainMark() {
  return <span className="text-xs font-medium text-clay">ตำราระบุไม่ชัด</span>;
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 space-y-1.5">
      {items.map((item) => (
        <li key={item} className="flex gap-2 text-sm leading-relaxed text-mist">
          <span className="text-gold" aria-hidden="true">
            ·
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function FieldList({ fields }: { fields: TextField[] }) {
  if (fields.length === 0) return null;
  return (
    <dl className="mt-3 space-y-3">
      {fields.map((field) => (
        <div key={field.label}>
          <dt className="text-xs tracking-wide text-gold">{field.label}</dt>
          <dd className="mt-1 text-sm leading-relaxed text-cream">
            {field.value}
            {field.uncertain ? (
              <span className="ml-2 inline-block align-middle">
                <UncertainMark />
              </span>
            ) : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}
