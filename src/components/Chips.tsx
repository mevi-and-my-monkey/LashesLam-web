"use client";

export function Chips({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="scroll-x gap-2 px-4 py-2">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={o === value}
          onClick={() => onChange(o)}
          className={`h-8 shrink-0 rounded-lg border px-4 text-[14px] font-medium ${o === value ? "border-ink bg-ink text-white" : "border-field bg-white text-mauve"}`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
