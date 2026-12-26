"use client";

import { Field, INPUT } from "@/components/ui";
import { validateAddress, type Address } from "@/lib/validation";

const FIELDS: { key: keyof Address; label: string; autoComplete?: string; half?: boolean; inputMode?: "numeric" }[] = [
  { key: "street", label: "Calle", autoComplete: "address-line1" },
  { key: "ext", label: "Número exterior", half: true },
  { key: "int", label: "Número interior (opcional)", half: true },
  { key: "suburb", label: "Colonia", autoComplete: "address-line2" },
  { key: "city", label: "Ciudad", autoComplete: "address-level2", half: true },
  { key: "cp", label: "Código Postal", autoComplete: "postal-code", half: true, inputMode: "numeric" },
];

/** Dirección reutilizada en perfil, registro y carrito. */
export function AddressFields({ value, onChange, showErrors }: { value: Address; onChange: (a: Address) => void; showErrors: boolean }) {
  const errors = showErrors ? validateAddress(value) : {};
  return (
    <div className="grid grid-cols-2 gap-x-3">
      {FIELDS.map((f) => (
        <div key={f.key} className={f.half ? "" : "col-span-2"}>
          <Field label={f.label} error={errors[f.key]}>
            <input
              autoComplete={f.autoComplete}
              inputMode={f.inputMode}
              maxLength={f.key === "cp" ? 5 : 80}
              value={value[f.key]}
              onChange={(e) => onChange({ ...value, [f.key]: e.target.value })}
              className={INPUT}
            />
          </Field>
        </div>
      ))}
    </div>
  );
}
