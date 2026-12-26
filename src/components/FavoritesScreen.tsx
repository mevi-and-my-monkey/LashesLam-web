"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/components/store";
import { BottomNav, Photo, RoundButton, TabbedHeader } from "@/components/ui";
import type { Tone } from "@/lib/catalog";

type Item = { id: string; title: string; sub: string; price: string; tone: Tone };

export function FavoritesScreen({ groups, isAdmin }: { groups: { key: string; label: string; items: Item[] }[]; isAdmin: boolean }) {
  const { favorites, toggleFavorite } = useStore();
  const [tab, setTab] = useState(groups[0].key);
  const saved = groups.map((g) => ({ ...g, items: g.items.filter((i) => favorites[i.id]) }));
  const items = saved.find((g) => g.key === tab)?.items ?? [];

  return (
    <div className="pb-[130px]">
      <TabbedHeader title="Favoritos" current={tab} onSelect={setTab} tabs={saved.map((g) => ({ key: g.key, label: g.label, count: g.items.length }))} />
      <main className="mx-auto max-w-[1180px] py-2">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,440px),1fr))]">
          {items.map((i) => (
            <article key={i.id} className="relative isolate mx-4 my-2 flex items-center gap-3 rounded-3xl bg-white p-3 shadow-[0_1px_5px_rgba(0,0,0,0.1)]">
              <Photo tone={i.tone} className="size-[84px] rounded-[18px]" />
              <div className="min-w-0 flex-1">
                <h2 className="title text-[20px] font-bold text-rose-deep">
                  <Link href={`/${tab}/${i.id}`} className="after:absolute after:inset-0">{i.title}</Link>
                </h2>
                <div className="mt-0.5 text-[13px] text-muted">{i.sub}</div>
                <div className="mt-1 text-[16px] font-black">{i.price}</div>
              </div>
              <RoundButton icon="heart" label="Quitar de favoritos" iconSize={22} onClick={() => toggleFavorite(i.id)} className="z-10 size-10 bg-blush-soft text-[#E53935]" />
            </article>
          ))}
        </div>
        {items.length === 0 && (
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
      <BottomNav current="favorites" isAdmin={isAdmin} />
    </div>
  );
}
