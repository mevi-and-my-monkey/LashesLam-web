"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { useStore } from "@/components/store";
import { FavoriteButton, MoreInfo, Photo, QuantityStepper, RoundButton, useGoBack } from "@/components/ui";
import type { Product } from "@/lib/catalog";
import { moneyShort } from "@/lib/format";
import { waLink } from "@/lib/site";

const SHADOW = "shadow-[0_2px_6px_rgba(0,0,0,0.2)]";

export function ProductDetail({ product: p, isAdmin }: { product: Product; isAdmin: boolean }) {
  const goBack = useGoBack();
  const { cart, setQuantity } = useStore();
  const [quantity, setLocalQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const discount = p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;

  const add = () => {
    setQuantity(p.id, Math.min((cart[p.id] ?? 0) + quantity, p.stock));
    setLocalQuantity(1);
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="min-h-screen bg-white">
      <main className="relative mx-auto max-w-[820px] pb-[60px]">
        <Photo tone={p.tone} label="fotos del producto (carrusel)" className="h-[300px] rounded-b-2xl text-[12px]" />
        <div className="mt-2 flex justify-center gap-1.5">
          <span className="h-1.5 w-4 rounded-[3px] bg-rose" />
          <span className="size-1.5 rounded-[3px] bg-[#e8c3ca]" />
          <span className="size-1.5 rounded-[3px] bg-[#e8c3ca]" />
        </div>
        <div className="absolute right-3 top-4 flex gap-2">
          {isAdmin && <RoundButton icon="edit" label="Editar" className={`size-11 bg-[#FFD9DE] text-[#3E0014] ${SHADOW}`} />}
          <FavoriteButton id={p.id} variant="detail" />
          <RoundButton icon="close" label="Cerrar" iconSize={22} onClick={goBack} className={`size-11 bg-[#FEEEEE] text-mauve ${SHADOW}`} />
        </div>

        <div className="p-4">
          {p.bestSeller && (
            <span className="mb-2 inline-flex items-center gap-1 rounded-full border border-gold bg-blush-soft px-3 py-1 text-[11px] font-bold tracking-[0.04em] text-gold-deep">
              <Icon name="star" size={12} className="text-gold" />
              Más vendido
            </span>
          )}
          <h1 className="title mb-2 text-[28px] font-bold uppercase leading-[1.1]">{p.title}</h1>
          <ul className="mb-2 list-disc pl-[18px] text-[14px] text-[#444]">
            {p.features.map((f) => <li key={f}>{f}</li>)}
          </ul>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="title text-[32px] font-bold text-rose-deep">{moneyShort(p.price)}</span>
            {discount > 0 && (
              <>
                <span className="title text-[18px] text-[#9a9a9a] line-through">{moneyShort(p.oldPrice)}</span>
                <span className="rounded-full border-[0.5px] border-rose/30 bg-blush-soft px-2 py-0.5 text-[12px] font-bold text-rose-deep">-{discount}%</span>
              </>
            )}
          </div>

          {p.stock > 0 ? (
            <>
              <div className="mb-1 mt-2 text-[14px] font-bold text-[#4E7044]">Disponibles: {p.stock}</div>
              {!isAdmin && (
                <div className="flex items-center gap-3 py-2">
                  <QuantityStepper quantity={quantity} max={p.stock} onChange={setLocalQuantity} />
                  <button
                    type="button"
                    onClick={add}
                    className={`flex h-[46px] flex-1 items-center justify-center gap-2 rounded-full font-bold text-white ${added ? "bg-[#4E7044]" : "bg-rose"}`}
                  >
                    <Icon name="cart" size={18} />
                    {added ? "Agregado al carrito ✓" : "Agregar al carrito"}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="my-2 flex h-[46px] items-center justify-center rounded-full bg-[#EDEDED] font-medium text-muted">
              Sin stock disponible por el momento
            </div>
          )}

          <h2 className="title mb-1.5 mt-4 text-[22px] font-bold">Descripción</h2>
          <p className="text-[14px] leading-[1.6] text-[#333]">{p.description}</p>
          <MoreInfo whatsappHref={waLink(`Hola, quiero información de: ${p.title}`)} />
        </div>
      </main>
    </div>
  );
}
