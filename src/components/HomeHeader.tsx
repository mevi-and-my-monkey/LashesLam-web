"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, Icon } from "@/components/icons";
import { HEADER } from "@/components/ui";
import { DEMO_PRODUCT_ORDERS, DEMO_USER } from "@/lib/demo";

const SECTIONS = [
  { href: "/", label: "Cursos", icon: "cat_cursos" },
  { href: "/productos", label: "Productos", icon: "cat_productos" },
  { href: "/servicios", label: "Servicios", icon: "cat_servicios" },
];

export function HomeHeader({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  return (
    <header className={`${HEADER} px-4 pb-3.5 pt-3`}>
      <div className="mx-auto max-w-[1180px]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar size={46} className="size-12" />
            <div className="min-w-0">
              <div className="text-[14px] text-black/90">¡Bienvenida!</div>
              <div className="title truncate text-[20px] font-bold text-black">{DEMO_USER.name}</div>
            </div>
          </div>
          <Link
            href="/ordenes"
            aria-label="Solicitudes"
            className="relative flex size-9 items-center justify-center rounded-2xl border border-[rgba(128,128,128,0.5)] bg-white/50 text-black"
          >
            <Icon name="bag" size={22} />
            <span className={`absolute -right-[7px] -top-[7px] flex h-[18px] min-w-[18px] items-center justify-center rounded-[9px] px-[5px] text-[11px] font-bold text-white ${isAdmin ? "bg-[#E53935]" : "bg-[#2196F3]"}`}>
              {DEMO_PRODUCT_ORDERS.length}
            </span>
          </Link>
        </div>

        <Link href="/buscar" className="mt-4 flex h-[50px] w-full items-center gap-2 rounded-2xl border border-[#808080] bg-white/20 px-3 text-black">
          <Icon name="search" />
          <span className="text-[16px] text-black/80">Buscar…</span>
        </Link>

        <nav aria-label="Secciones" className="mx-auto mt-5 flex max-w-[560px] justify-around">
          {SECTIONS.map((s) => {
            const active = pathname === s.href;
            return (
              <Link key={s.href} href={s.href} scroll={false} aria-current={active ? "page" : undefined} className="flex flex-col items-center gap-0.5">
                <Image src={`/assets/${s.icon}.webp`} alt="" width={48} height={48} className="size-12 rounded-full bg-white object-cover" />
                <span className={`text-[13px] ${active ? "font-bold text-white" : "text-black/60"}`}>{s.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
