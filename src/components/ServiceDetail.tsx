"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { Photo, PRIMARY, RoundButton, useGoBack } from "@/components/ui";
import type { Service } from "@/lib/catalog";
import { money } from "@/lib/format";

export function ServiceDetail({ service: s, isAdmin }: { service: Service; isAdmin: boolean }) {
  const goBack = useGoBack();
  const facts = [["PRECIO", money(s.price)], ["DURACIÓN", `${s.hours} h`], ["CATEGORÍA", s.category]];
  return (
    <div className="min-h-screen bg-white">
      <main className="relative mx-auto max-w-[820px] pb-[110px]">
        <Photo tone={s.tone} label="foto del servicio" className="h-[260px] text-[12px]" />
        <div className="absolute inset-x-4 top-6 flex justify-between">
          <RoundButton icon="back" label="Regresar" onClick={goBack} />
          {isAdmin && <RoundButton icon="edit" label="Editar servicio" iconSize={18} />}
        </div>
        <div className="relative mx-4 -mt-12 rounded-3xl bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.12)]">
          <h1 className="title text-[26px] font-bold">{s.title}</h1>
          <div className="mt-0.5 text-[14px] text-muted">{s.subtitle}</div>
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {facts.map(([label, value]) => (
              <div key={label} className="rounded-[14px] bg-rose/8 px-1.5 py-3 text-center">
                <div className="text-[11px] tracking-[0.1em] text-muted">{label}</div>
                <div className="text-[16px] font-bold text-rose-deep">{value}</div>
              </div>
            ))}
          </div>
          <div className="mt-3.5 text-[14px] text-[#8C5F14]">Anticipo para apartar: {money(s.deposit)}</div>
        </div>
        <div className="p-6">
          <h2 className="title mb-1.5 text-[20px] font-bold">Sobre el servicio</h2>
          <p className="text-[14px] leading-[1.6] text-[#333]">{s.description}</p>
          <h2 className="title mb-1.5 mt-5 text-[20px] font-bold">Incluye</h2>
          {s.includes.map((x) => (
            <div key={x} className="flex items-center gap-2 py-1 text-[14px]">
              <Icon name="check" size={16} className="text-rose" />
              {x}
            </div>
          ))}
        </div>
      </main>
      <div className="fixed inset-x-0 bottom-0 z-20 flex justify-center">
        <div className="flex w-full max-w-[820px] items-center gap-4 rounded-t-3xl bg-white p-4 shadow-[0_-4px_16px_rgba(0,0,0,0.12)]">
          <div>
            <div className="text-[11px] tracking-[0.1em] text-muted">TOTAL</div>
            <div className="title text-[24px] font-bold">{money(s.price)}</div>
          </div>
          <Link href={`/servicios/${s.id}/reservar`} className={`${PRIMARY} flex h-[52px] flex-1 items-center justify-center text-[15px]`}>
            Reservar cita
          </Link>
        </div>
      </div>
    </div>
  );
}
