"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { isUpcoming, useStore } from "@/components/store";
import { Loading, Photo, RememberList, RoundButton } from "@/components/ui";
import { money, moneyShort } from "@/lib/format";

/** Ignora mayúsculas y acentos: "pestanas" encuentra "Pestañas". */
const normalize = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function SearchScreen() {
  const { courses, products, services } = useStore();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const loading = !courses || !products || !services;
  const items = loading ? [] : [
    ...courses.filter(isUpcoming).map((c) => ({ href: `/cursos/${c.id}`, kind: "Curso", title: c.title, price: moneyShort(c.cost), image: c.image })),
    ...products.map((p) => ({ href: `/productos/${p.id}`, kind: "Producto", title: p.title, price: money(p.price), image: p.images[0] })),
    ...services.map((s) => ({ href: `/servicios/${s.id}`, kind: "Servicio", title: s.title, price: moneyShort(s.price), image: s.image })),
  ];
  const results = items.filter((i) => normalize(i.title).includes(normalize(query.trim())));

  return (
    <main className="mx-auto max-w-[1180px] px-4 pb-10 pt-4">
      <RememberList />
      <div className="flex items-center gap-2">
        <RoundButton icon="back" label="Regresar" iconSize={24} onClick={() => router.push("/")} className="size-12 text-page-text" />
        <label className="flex h-14 min-w-0 flex-1 items-center gap-2 rounded-2xl border border-field bg-white px-3.5">
          <Icon name="search" size={22} className="text-mauve" />
          <input
            type="search"
            aria-label="Buscar"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar productos..."
            className="min-w-0 flex-1 bg-transparent text-[16px] outline-none"
          />
        </label>
      </div>
      <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(100%,440px),1fr))] gap-x-4 gap-y-1">
        {results.map((r) => (
          <Link key={r.href} href={r.href} className="my-1.5 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-[0_1px_5px_rgba(0,0,0,0.08)]">
            <Photo src={r.image} sizes="64px" className="size-16 rounded-[14px]" />
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-gold-deep">{r.kind}</div>
              <div className="title text-[19px]">{r.title}</div>
              <div className="text-[14px] font-bold text-rose-deep">{r.price}</div>
            </div>
            <Icon name="chevron" size={20} className="text-[#C7C7C7]" />
          </Link>
        ))}
      </div>
      {loading && <Loading />}
      {!loading && results.length === 0 && <p className="mt-10 text-center text-hint">Sin resultados para tu búsqueda.</p>}
    </main>
  );
}
