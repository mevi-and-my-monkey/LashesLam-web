"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Icon } from "@/components/icons";
import { useStore } from "@/components/store";
import { Sheet } from "@/components/ui";

const OPTIONS = [
  { label: "Subir nuevo curso", href: "/admin/cursos/nuevo" },
  { label: "Subir nuevo producto", href: "/admin/productos/nuevo" },
  { label: "Subir nuevo servicio", href: "/admin/servicios/nuevo" },
];

export function AdminAddButton() {
  const { isAdmin } = useStore();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  if (!isAdmin) return null;
  return (
    <>
      <button
        type="button"
        aria-label="Agregar"
        onClick={() => setOpen(true)}
        className="fixed bottom-[124px] right-6 z-30 flex size-14 items-center justify-center rounded-2xl bg-hot text-white shadow-[0_6px_16px_rgba(0,0,0,0.25)]"
      >
        <Icon name="plus" size={26} />
      </button>
      {open && (
        <Sheet label="Administrar productos y servicios" onClose={close}>
          <h2 className="title mb-3 text-[22px] font-bold">Administrar productos y servicios</h2>
          {OPTIONS.map((o) => (
            <Link key={o.href} href={o.href} onClick={close} className="flex w-full items-center gap-3.5 border-b border-[#f3e6e8] px-1 py-3.5 text-left text-[16px]">
              <Icon name="plus" size={22} className="text-rose" />
              {o.label}
            </Link>
          ))}
        </Sheet>
      )}
    </>
  );
}
