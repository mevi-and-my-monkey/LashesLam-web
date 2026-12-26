"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { GuestNotice, useStore } from "@/components/store";
import { BottomNav, Loading, Photo, RoundButton, TabbedHeader } from "@/components/ui";
import { longDate, money, moneyShort } from "@/lib/format";

export function FavoritesScreen() {
  const { courses, products, services, productCategories, favorites, toggleFavorite, isGuest, ready } = useStore();
  const [tab, setTab] = useState("cursos");
  const loading = !ready || !courses || !products || !services;
  const categoryName = (id: string) => productCategories.find((c) => c.id === id)?.name ?? id;
  const groups = [
    { key: "cursos", label: "Cursos", type: "COURSE" as const, items: (courses ?? []).map((c) => ({ id: c.id, title: c.title, sub: [longDate(c.date), c.location].filter(Boolean).join(" · "), price: moneyShort(c.cost), image: c.image })) },
    { key: "productos", label: "Productos", type: "PRODUCT" as const, items: (products ?? []).map((p) => ({ id: p.id, title: p.title, sub: categoryName(p.category), price: money(p.price), image: p.images[0] })) },
    { key: "servicios", label: "Servicios", type: "SERVICE" as const, items: (services ?? []).map((s) => ({ id: s.id, title: s.title, sub: s.subtitle, price: moneyShort(s.price), image: s.image })) },
  ];
  const saved = groups.map((g) => ({ ...g, items: g.items.filter((i) => favorites.includes(i.id)) }));
  const { items, type } = saved.find((g) => g.key === tab)!;

  return (
    <div className="pb-[130px]">
      <TabbedHeader title="Favoritos" current={tab} onSelect={setTab} tabs={saved.map((g) => ({ key: g.key, label: g.label, count: g.items.length }))} />
      <main className="mx-auto max-w-[1180px] py-2">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,440px),1fr))]">
          {items.map((i) => (
            <article key={i.id} className="relative isolate mx-4 my-2 flex items-center gap-3 rounded-3xl bg-white p-3 shadow-[0_1px_5px_rgba(0,0,0,0.1)]">
              <Photo src={i.image} sizes="84px" className="size-[84px] rounded-[18px]" />
              <div className="min-w-0 flex-1">
                <h2 className="title text-[20px] font-bold text-rose-deep">
                  <Link href={`/${tab}/${i.id}`} className="after:absolute after:inset-0">{i.title}</Link>
                </h2>
                <div className="mt-0.5 text-[13px] text-muted">{i.sub}</div>
                <div className="mt-1 text-[16px] font-black">{i.price}</div>
              </div>
              <RoundButton icon="heart" label="Quitar de favoritos" iconSize={22} onClick={() => toggleFavorite(i.id, type)} className="z-10 size-10 bg-blush-soft text-[#E53935]" />
            </article>
          ))}
        </div>
        {loading && <Loading />}
        {isGuest && <GuestNotice text="Inicia sesión para guardar y ver tus favoritos, también en la app." />}
        {!loading && !isGuest && items.length === 0 && (
          <div className="flex flex-col items-center px-6 py-10 text-center">
            <div className="flex size-[180px] items-center justify-center overflow-hidden rounded-full bg-hot-light">
              <Image src="/assets/empty.webp" alt="" width={170} height={170} />
            </div>
            <h2 className="title mb-2 mt-5 text-[32px] font-bold text-page-text">No hay elementos por ahora.</h2>
            <p className="max-w-[480px] text-[18px] text-hint">
              Parece que aún no tienes nada aquí. ¡Empieza a explorar tus productos y servicios favoritos!
            </p>
          </div>
        )}
      </main>
      <BottomNav current="favorites" />
    </div>
  );
}
