"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { NAV_LINKS } from "@/lib/site";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <nav className="sticky top-0 z-50 flex items-center justify-between gap-4 border-b border-blush-line bg-blush/90 px-5 py-4 backdrop-blur-md sm:px-8">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <Image src="/logo.webp" alt="LashesLam" width={38} height={38} className="rounded-full" priority />
          <span className="whitespace-nowrap font-serif text-[22px] font-semibold italic text-ink-soft">
            LashesLam
          </span>
        </Link>

        <div className="hidden gap-7 text-[15px] font-semibold md:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`border-b-2 pb-1 transition-colors ${
                  active ? "border-rose text-rose" : "border-transparent text-body hover:text-rose"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/reservar"
            onClick={() => setOpen(false)}
            className="whitespace-nowrap rounded-full bg-rose px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-rose-dark"
          >
            Reservar cita
          </Link>
          <button
            type="button"
            aria-label="Abrir menú"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex flex-col gap-[5px] p-2 md:hidden"
          >
            <span className="h-0.5 w-[22px] rounded bg-ink-soft" />
            <span className="h-0.5 w-[22px] rounded bg-ink-soft" />
            <span className="h-0.5 w-[22px] rounded bg-ink-soft" />
          </button>
        </div>
      </nav>

      {open && (
        <div className="flex flex-col border-b border-blush-line bg-blush px-8 pb-5 pt-2 md:hidden">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="border-b border-blush-soft py-3.5 text-base font-semibold text-ink-soft last:border-b-0"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
