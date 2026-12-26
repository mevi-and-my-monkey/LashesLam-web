"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const BANNERS = [
  { kicker: "Nuevo curso", title: "Lash Lifting Profesional", sub: "19 de diciembre · Iguala, Gro", href: "/cursos/c1", bg: "from-[#FEEEEE] to-[#FACCCE]", fg: "text-[#9c4a5a]" },
  { kicker: "Certificación", title: "Volumen Ruso Avanzado", sub: "Aparta tu lugar con $1,500", href: "/cursos/c3", bg: "from-[#f3eaf7] to-[#e9d9f0]", fg: "text-[#7d5ba6]" },
  { kicker: "Boutique", title: "Más vendidos de la semana", sub: "Kits de cuidado y adhesivos", href: "/productos", bg: "from-[#fbf3e7] to-[#f6e2c9]", fg: "text-[#8c6a3f]" },
];

export function Banner({ isAdmin }: { isAdmin: boolean }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % BANNERS.length), 5000);
    return () => clearInterval(timer);
  }, []);
  const b = BANNERS[index];

  return (
    <section className="px-4 pt-4">
      <Link href={b.href} className={`flex h-[200px] w-full items-center justify-between overflow-hidden rounded-2xl bg-linear-120 px-7 py-6 ${b.bg}`}>
        <div className="max-w-[60%]">
          <div className={`text-[12px] font-bold uppercase tracking-[0.14em] ${b.fg}`}>{b.kicker}</div>
          <div className="title mt-1.5 text-[clamp(24px,3.4vw,38px)] font-bold leading-[1.05]">{b.title}</div>
          <div className="mt-2 text-[14px] text-[#4a3a3d]">{b.sub}</div>
        </div>
        <div className={`flex aspect-square w-[min(34%,240px)] items-center justify-center rounded-full bg-white/55 p-3 text-center font-mono text-[11px] ${b.fg}`}>
          imagen del banner
        </div>
      </Link>
      <div className="mt-2.5 flex justify-center gap-1.5">
        {BANNERS.map((x, i) => (
          <button
            key={x.title}
            type="button"
            aria-label={`Banner ${i + 1}`}
            onClick={() => setIndex(i)}
            className={`h-1.5 rounded-[3px] ${i === index ? "w-[18px] bg-rose" : "w-1.5 bg-[#E8C3CA]"}`}
          />
        ))}
      </div>
      {isAdmin && (
        <div className="text-right">
          <button type="button" className="p-2 text-[14px] font-medium text-rose-deep">Editar</button>
        </div>
      )}
    </section>
  );
}
