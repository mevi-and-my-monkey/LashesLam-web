"use client";

import Link from "next/link";
import { useState } from "react";
import { ALL, Chips, inCategory } from "@/components/Chips";
import { Icon } from "@/components/icons";
import { useStore } from "@/components/store";
import { EmptyText, FavoriteButton, Loading, Photo } from "@/components/ui";
import { durationLabel, moneyShort } from "@/lib/format";

export function ServiceList() {
  const { services, serviceCategories } = useStore();
  const [category, setCategory] = useState(ALL.id);
  if (!services) return <Loading />;
  const visible = services.filter((s) => inCategory(s.category, category));

  return (
    <>
      <Chips options={[ALL, ...serviceCategories]} value={category} onChange={setCategory} />
      <div className="flex items-center justify-between px-4 py-1">
        <h2 className="title text-[24px] text-page-text">Reserva tu cita</h2>
        <span className="text-[14px] font-bold text-rose-deep">Servicios disponibles</span>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,500px),1fr))]">
        {visible.length === 0 && <EmptyText>No hay servicios en esta categoría.</EmptyText>}
        {visible.map((s) => (
          <article key={s.id} className="relative mx-4 my-2 flex items-center gap-3 rounded-3xl bg-white p-3 shadow-[0_1px_5px_rgba(0,0,0,0.1)]">
            <Photo src={s.image} sizes="80px" className="size-20 rounded-2xl" />
            <FavoriteButton id={s.id} type="SERVICE" variant="product" className="absolute left-1.5 top-1.5 z-10" />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex items-center gap-1">
                <h3 className="title text-[18px]">
                  <Link href={`/servicios/${s.id}`} className="after:absolute after:inset-0">{s.title}</Link>
                </h3>
                <span aria-hidden="true" className="text-[12px] text-gold">★</span>
              </div>
              <div className="truncate text-[12px] text-muted">{s.subtitle}</div>
              <div className="mt-1 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-blush px-2 py-0.5 text-[12px] font-bold text-rose-deep">
                  <Icon name="timer" size={14} className="text-rose" />
                  {durationLabel(s.hours)}
                </span>
                <span className="title text-[16px] font-bold text-rose-deep">{moneyShort(s.price)}</span>
              </div>
              {s.deposit > 0 && <div className="text-[12px] font-bold text-gold-deep">Anticipo: {moneyShort(s.deposit)}</div>}
            </div>
            <span className="flex h-[42px] shrink-0 items-center rounded-full bg-rose px-4 text-[14px] font-bold text-white">Reservar</span>
          </article>
        ))}
      </div>
    </>
  );
}
