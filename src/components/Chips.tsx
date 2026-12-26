"use client";

export type Option = { id: string; name: string };
export const ALL: Option = { id: "all", name: "Todos" };

/** Las categorías se comparan sin distinguir mayúsculas, igual que en la app. */
export const inCategory = (category: string, selected: string) =>
  selected === ALL.id || category.toLowerCase() === selected.toLowerCase();

export function Chips({ options, value, onChange, className = "px-4 py-2" }: {
  options: Option[]; value: string; onChange: (id: string) => void; className?: string;
}) {
  return (
    <div className={`scroll-x gap-2 ${className}`}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
          className={`h-8 shrink-0 rounded-lg border px-4 text-[14px] font-medium ${o.id === value ? "border-ink bg-ink text-white" : "border-field bg-white text-mauve"}`}
        >
          {o.name}
        </button>
      ))}
    </div>
  );
}
