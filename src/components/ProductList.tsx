"use client";

import Link from "next/link";
import { useState } from "react";
import { ALL, Chips, inCategory } from "@/components/Chips";
import { useStore } from "@/components/store";
import { EmptyText, FavoriteButton, Loading, Photo } from "@/components/ui";
import { money } from "@/lib/format";

export function ProductList() {
  const { products, productCategories } = useStore();
  const [category, setCategory] = useState(ALL.id);
  if (!products) return <Loading />;
  const visible = products.filter((p) => inCategory(p.category, category));
  const best = products.filter((p) => p.bestSeller);

  return (
    <>
      <Chips options={[ALL, ...productCategories]} value={category} onChange={setCategory} />

      {best.length > 0 && <h2 className="title mx-4 mb-1 mt-2 text-[22px] text-page-text">Más vendidos</h2>}
      <div className="scroll-x gap-4 px-4 pb-3 pt-1">
        {best.map((p) => (
          <div key={p.id} className="relative isolate w-[100px] shrink-0">
            <Photo src={p.images[0]} sizes="100px" className="size-[100px] rounded-xl" />
            <FavoriteButton id={p.id} type="PRODUCT" variant="bestSeller" className="absolute left-1 top-1 z-10" />
            <Link href={`/productos/${p.id}`} className="mt-1 block truncate text-[14px] text-page-text after:absolute after:inset-0">{p.title}</Link>
            <div className="text-[12px] font-medium text-rose-deep">{money(p.price)}</div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between px-4 py-1">
        <h2 className="title text-[24px] text-page-text">Boutique LashesLam</h2>
        <span className="text-[14px] font-bold text-rose-deep">{visible.length} productos</span>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] px-2">
        {visible.length === 0 && <EmptyText>No hay productos en esta categoría.</EmptyText>}
        {visible.map((p) => {
          const soldOut = p.stock !== null && p.stock <= 0;
          return (
            <article key={p.id} className={`relative isolate m-2 rounded-xl p-3 shadow-[0_4px_12px_rgba(0,0,0,0.14)] ${soldOut ? "bg-[#F0EEEE]" : "bg-white"}`}>
              <div className="relative h-[100px]">
                <Photo src={p.images[0]} sizes="(max-width: 500px) 50vw, 240px" className={`!absolute inset-0 rounded-lg ${soldOut ? "opacity-40" : ""}`} />
                <FavoriteButton id={p.id} type="PRODUCT" variant="product" className="absolute left-1.5 top-1.5 z-10" />
                {soldOut && (
                  <span className="absolute right-1.5 top-1.5 rounded-full bg-[rgba(110,110,110,0.9)] px-2 py-1 text-[11px] font-bold text-white">Agotado</span>
                )}
              </div>
              <h3 className="title truncate p-2 text-[20px] text-black">
                <Link href={`/productos/${p.id}`} className="after:absolute after:inset-0">{p.title}</Link>
              </h3>
              <div className="px-2 pb-2">
                {p.oldPrice > 0 && <div className="text-[14px] text-hint line-through">{money(p.oldPrice)}</div>}
                <div className="text-[16px] font-bold text-rose-deep">{money(p.price)}</div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
